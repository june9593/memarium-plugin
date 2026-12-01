import { existsSync, readFileSync } from "node:fs";
import { readPluginConfig } from "../spool/plugin-config.js";
import { loadMemoryIndex } from "../memory/index-store.js";
import { isGatedChange, targetKey, deriveAction, canonicalMemoryPath } from "../memory/gate.js";
import { writeProposal, flatTargetKey, type MemoryProposal } from "../memory/proposal-store.js";
import { assertNoBlockingLeak } from "../memory/leak-scan.js";
import { checkTimeOrder, loadSessionTimes, readStoredBody } from "../memory/evidence-time.js";
import type { MemoryEntry } from "../memory/types.js";

export interface MemoryProposeOptions { inputPath?: string; }
export interface MemoryProposeReport { proposed: number; paths: string[]; targetKeys: string[]; proposedEntryIds: string[] }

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
  // spool index (never from the item's own fields). It decides which non-gated
  // items may be queued, and it is recorded on the proposal so the reviewer sees
  // when each side's evidence was observed. Each proposal is approved on its own,
  // so each item is ordered against live memory only, not against its batch.
  const times = loadSessionTimes(cfg.repoPath);
  const order = items.flatMap((it, i) =>
    checkTimeOrder([it], idx.entries, times, (e) => readStoredBody(cfg.repoPath, e)).map((v) => ({ ...v, index: i })));

  // Validate every item needs review before writing any proposal: a gated
  // change, or a replacement memory-write refuses because its evidence is not
  // verifiably newer than the fact it replaces.
  items.forEach(({ entry }, i) => {
    if (!isGatedChange(entry, idx.entries) && !order.some((v) => v.index === i && v.blocked)) {
      throw new Error(
        `memory-propose: "${entry.id}" is not a gated change (not core/procedural/pinned and does not edit/supersede one) ` +
        `and is not a replacement held back by observation time — use memory-write`,
      );
    }
  });

  const paths: string[] = [];
  const targetKeys: string[] = [];
  const proposedEntryIds: string[] = [];
  items.forEach(({ entry, body, rationale, sourceSession }, i) => {
    entry.path = canonicalMemoryPath(entry); // paths are non-authoritative; normalize so the queued item is always approvable
    const tKey = targetKey(entry);
    const evidence = order.filter((v) => v.index === i).map(({ index: _index, ...v }) => v);
    const p: MemoryProposal = {
      proposalId: flatTargetKey(tKey),
      targetKey: tKey,
      proposedEntryId: entry.id,
      action: deriveAction(entry, idx.entries),
      rationale: rationale ?? null,
      sourceSession: sourceSession ?? null,
      createdAt: new Date().toISOString(),
      ...(evidence.length > 0 ? { evidence } : {}),
      proposal: { entry, body },
    };
    paths.push(writeProposal(cfg.repoPath, p));
    targetKeys.push(tKey);
    proposedEntryIds.push(entry.id);
  });
  return { proposed: items.length, paths, targetKeys, proposedEntryIds };
}
