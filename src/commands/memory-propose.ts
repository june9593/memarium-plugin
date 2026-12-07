import { existsSync, readFileSync } from "node:fs";
import { readPluginConfig } from "../spool/plugin-config.js";
import { loadMemoryIndex } from "../memory/index-store.js";
import { isGatedChange, targetKey, deriveAction, canonicalMemoryPath } from "../memory/gate.js";
import { publishProposal, readProposal, sameChange, flatTargetKey, type MemoryProposal } from "../memory/proposal-store.js";
import { readFileSync as readFile, unlinkSync } from "node:fs";
import { assertNoBlockingLeak } from "../memory/leak-scan.js";
import {
  checkOverlaySupersedes, checkTimeOrder, combinedVersion, describeOverlaySupersede, loadFactState, rowVersions,
} from "../memory/evidence-time.js";
import type { MemoryEntry } from "../memory/types.js";

export interface MemoryProposeOptions { inputPath?: string; }
export interface MemoryProposeReport {
  proposed: number; paths: string[]; targetKeys: string[]; proposedEntryIds: string[];
  /** Batch indexes (0-based) that repeated an earlier item's change and were queued once. */
  duplicateItems?: number[];
  /** Targets whose exact same change was already pending: left untouched (not counted in `proposed`). */
  alreadyPending?: string[];
}

interface InputItem { entry: MemoryEntry; body: string; rationale?: string; sourceSession?: string; }

export async function memoryProposeCmd(opts: MemoryProposeOptions): Promise<MemoryProposeReport> {
  if (!opts.inputPath || !existsSync(opts.inputPath)) {
    throw new Error(`memory-propose: --input JSON not found: ${opts.inputPath}`);
  }
  const items = JSON.parse(readFileSync(opts.inputPath, "utf8")) as InputItem[];
  const cfg = readPluginConfig();
  const idx = loadMemoryIndex(cfg.repoPath);

  // Fail-closed leak guard (runs first): a gated proposal must not carry a
  // machine-specific absolute home path or a secret-shaped token either.
  assertNoBlockingLeak(items, "memory-propose");

  // Observation-time order of every replacement, computed by code from the
  // session indexes (never from the item's own fields). It decides which
  // non-gated items may be queued, and it is recorded on the proposal for the
  // reviewer. Each proposal is approved on its own, so each item is ordered
  // against what readers see now, not against the rest of its batch.
  const state = loadFactState(cfg.repoPath);
  const order = items.flatMap((it, i) => checkTimeOrder([it], state).map((v) => ({ ...v, index: i })));

  // A different id cannot retire a fact readers see from another device: an
  // approval would leave both values current, so such an item is not queued.
  const crossDevice = items.flatMap((it, i) => checkOverlaySupersedes([it], state).map((v) => ({ ...v, index: i })));
  if (crossDevice.length > 0) {
    throw new Error(
      `memory-propose: nothing was queued — ${crossDevice.length} item(s) supersede a fact from another device:\n` +
      crossDevice.map((v) => `  - ${describeOverlaySupersede(v)}`).join("\n"),
    );
  }

  // Validate every item needs review before writing any proposal: a gated
  // change (judged against the merged view too), or a change memory-write
  // refuses for lack of verified newer evidence.
  items.forEach(({ entry }, i) => {
    // A new procedural no longer needs review, but may still ask for it.
    const gated = entry.type === "procedural" || isGatedChange(entry, idx.entries) || isGatedChange(entry, state.view);
    if (!gated && !order.some((v) => v.index === i && v.blocked)) {
      throw new Error(
        `memory-propose: "${entry.id}" is not a gated change (not core/procedural/pinned and does not edit/supersede one) ` +
        `and is not a change held back for lack of verified newer evidence — use memory-write`,
      );
    }
  });

  // One pending proposal per target, checked before anything is queued: two
  // items of this batch, or an item and an already-pending proposal, that make
  // DIFFERENT changes to the same target are refused, and the pending one is
  // kept. The same change repeated is queued once.
  const keys = items.map(({ entry }) => targetKey(entry));
  const firstOf = new Map<string, number>();
  const duplicateItems: number[] = [];
  items.forEach((it, i) => {
    const k = keys[i]!;
    const j = firstOf.get(k);
    if (j === undefined) { firstOf.set(k, i); return; }
    if (!sameChange(items[j]!, it)) {
      throw new Error(
        `memory-propose: items ${j} and ${i} make different changes to "${k}"; nothing was queued — ` +
        `queue one, have it reviewed (memory-approve / memory-reject), then propose the other`,
      );
    }
    duplicateItems.push(i);
  });
  const alreadyPending: string[] = [];
  for (const [k, i] of firstOf) {
    const pending = readProposal(cfg.repoPath, k);
    if (pending && sameChange(pending.proposal, items[i]!)) { alreadyPending.push(k); continue; }
    if (pending) {
      throw new Error(
        `memory-propose: a different proposal for "${k}" is already pending (proposed entry "${pending.proposedEntryId}", ` +
        `queued ${pending.createdAt}); nothing was queued — review it with memory-diff --id ${k}, ` +
        `memory-approve or memory-reject it, then propose again`,
      );
    }
  }

  const paths: string[] = [];
  const targetKeys: string[] = [];
  const proposedEntryIds: string[] = [];
  const created: Array<{ path: string; data: string }> = [];
  try {
    for (const [tKey, i] of firstOf) {
      // The same change already waiting keeps its first queue time, target
      // version and time order: re-queuing must not refresh what the reviewer
      // is asked to confirm.
      if (alreadyPending.includes(tKey)) continue;
      const { entry, body, rationale, sourceSession } = items[i]!;
      entry.path = canonicalMemoryPath(entry); // paths are non-authoritative; normalize so the queued item is always approvable
      const evidence = order.filter((v) => v.index === i).map(({ index: _index, ...v }) => v);
      // Every row approval can change (the entry's own id and the fact it
      // supersedes), as readers see them now.
      const targetRows = rowVersions(state, entry);
      const p: MemoryProposal = {
        proposalId: flatTargetKey(tKey),
        targetKey: tKey,
        proposedEntryId: entry.id,
        action: deriveAction(entry, state.view),
        rationale: rationale ?? null,
        sourceSession: sourceSession ?? null,
        createdAt: new Date().toISOString(),
        ...(evidence.length > 0 ? { evidence } : {}),
        targetVersion: combinedVersion(targetRows),
        targetRows,
        proposal: { entry, body },
      };
      // Atomic, no-overwrite publication: another writer may have filled the
      // slot since the check above.
      const r = publishProposal(cfg.repoPath, p);
      if (!r.created) { alreadyPending.push(tKey); continue; }
      created.push({ path: r.path, data: readFile(r.path, "utf8") });
      paths.push(r.path);
      targetKeys.push(tKey);
      proposedEntryIds.push(entry.id);
    }
  } catch (err) {
    // All or nothing: take back what this call published (only files still
    // exactly as written), then report the refusal.
    for (const c of created) {
      try { if (readFile(c.path, "utf8") === c.data) unlinkSync(c.path); } catch { /* gone or changed: leave it */ }
    }
    const msg = err instanceof Error ? err.message : String(err);
    throw new Error(`memory-propose: nothing was queued — ${msg}`);
  }
  return {
    proposed: paths.length, paths, targetKeys, proposedEntryIds,
    ...(duplicateItems.length ? { duplicateItems } : {}),
    ...(alreadyPending.length ? { alreadyPending } : {}),
  };
}
