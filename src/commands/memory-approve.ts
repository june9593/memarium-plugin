import { existsSync, readdirSync, rmSync } from "node:fs";
import { join } from "node:path";
import { readPluginConfig } from "../spool/plugin-config.js";
import { applyMemoryItems } from "../memory/apply.js";
import { readProposal, deleteProposal } from "../memory/proposal-store.js";
import { assertNoSymlinkedComponent } from "../qa/path-guard.js";
import { isSafePathSegment } from "../memory/gate.js";
import type { MemoryEntry } from "../memory/types.js";
import {
  checkOverlaySupersedes, combinedVersion, describeOverlaySupersede, loadFactState, rowVersions,
} from "../memory/evidence-time.js";

export interface MemoryApproveOptions {
  id?: string;
  /** The target's current version, as memory-diff shows it, when the reviewer
   *  approves over a target that changed after the proposal was queued. A list
   *  serves a batch: each proposal still needs its OWN current version in it. */
  confirmTarget?: string | string[];
}
export interface MemoryApproveReport {
  applied: number; written: number; superseded: number;
  primersRefreshed: string[]; path: string;
}

/** Versions `--confirm-target` confirms for `id`: a bare `<version>`, or `<targetKey>=<version>` naming this id. */
export const confirmedFor = (id: string, values: string[] = []): string[] =>
  values.flatMap((v) => { const at = v.lastIndexOf("="); return at < 0 ? [v] : v.slice(0, at) === id ? [v.slice(at + 1)] : []; });

/** Invalidate the cached primer(s) the approved entry affects. Only an explicit
 *  "project:<slug>" scope targets a single primer; anything else (global / user
 *  / unknown / malformed scope) invalidates ALL primers — matching the
 *  whole-store treatment elsewhere. Guards each delete with the symlink check
 *  and validates the derived slug so a crafted scope can't escape _primer/. */
function refreshPrimers(repoPath: string, entry: MemoryEntry): string[] {
  const dir = join(repoPath, "memory", "_primer");
  if (!existsSync(dir)) return [];
  assertNoSymlinkedComponent(repoPath, dir, "memory-approve");
  const deleted: string[] = [];
  const del = (file: string) => {
    if (!existsSync(file)) return;
    assertNoSymlinkedComponent(repoPath, file, "memory-approve");
    rmSync(file);
    deleted.push(file);
  };
  const deleteAll = () => {
    for (const name of readdirSync(dir)) if (name.endsWith(".md")) del(join(dir, name));
  };

  const scope = typeof entry.scope === "string" ? entry.scope : "";
  const project = scope.startsWith("project:") ? scope.slice("project:".length) : null;
  if (project && isSafePathSegment(project)) {
    del(join(dir, `${project}.md`));
  } else {
    deleteAll();
  }
  return deleted;
}

export async function memoryApproveCmd(opts: MemoryApproveOptions): Promise<MemoryApproveReport> {
  if (!opts.id) throw new Error("memory-approve: --id <targetKey> is required");
  const cfg = readPluginConfig();
  const prop = readProposal(cfg.repoPath, opts.id);
  if (!prop) throw new Error(`memory-approve: no pending proposal for "${opts.id}"`);

  const state = loadFactState(cfg.repoPath);

  // A different id cannot retire a fact readers see from another device: the
  // proposal stays queued, and the same-id path is named.
  const crossDevice = checkOverlaySupersedes([prop.proposal], state);
  if (crossDevice.length > 0) {
    throw new Error(`memory-approve: nothing was applied — ${describeOverlaySupersede(crossDevice[0]!)}; reject this proposal and propose the change under that id`);
  }

  // The reviewer judged the proposal against the rows as they were when it was
  // queued: the entry's own id and the fact it supersedes. If any of them
  // changed since (a newer fact landed, another approval, a sibling device), or
  // no version was recorded (queued before 0.22.11), applying could overwrite a
  // version nobody reviewed: refuse unless the reviewer confirms the CURRENT one.
  const rows = rowVersions(state, prop.proposal.entry);
  const now = combinedVersion(rows);
  const recorded = typeof prop.targetVersion === "string" ? prop.targetVersion : null;
  if (recorded !== now && ![opts.confirmTarget].flat().includes(now)) {
    const was = prop.targetRows && typeof prop.targetRows === "object" ? prop.targetRows : null;
    const changed = Object.keys(rows).filter((id) => !was || was[id] !== rows[id]);
    const describe = changed.map((id) => {
      const cur = state.view[id];
      return `${id}: ${cur ? `"${cur.summary}" [${cur.status}]` : "absent"}`;
    }).join("; ");
    throw new Error(
      `memory-approve: nothing was applied — ` +
      (recorded === null
        ? `"${prop.targetKey}" was queued without a version (before 0.22.11), so whether its rows changed cannot be checked`
        : `rows this proposal changes were updated after it was queued`) +
      ` (now: ${describe}; current version ${now}). Review them with memory-diff --id ${prop.targetKey}, then run ` +
      `memory-approve --id ${prop.targetKey} --confirm-target ${now} to apply over this version, or memory-reject it.`,
    );
  }

  // Controlled apply: call the gate-agnostic primitive directly (no gate
  // pre-check). This is the ONLY caller permitted to apply a gated change.
  const report = applyMemoryItems(cfg.repoPath, [prop.proposal], { overlay: state.overlay });

  // Dequeue BEFORE refreshing primers: if primer refresh throws (e.g. a
  // symlinked _primer trips the guard), the proposal is already removed so a
  // re-approve can't reapply the change.
  const path = deleteProposal(cfg.repoPath, prop.targetKey);
  if (!path) {
    throw new Error(
      `memory-approve: applied "${prop.targetKey}" to live memory, but its proposal could not be removed from the queue — remove it manually`,
    );
  }

  const primersRefreshed = refreshPrimers(cfg.repoPath, prop.proposal.entry);

  return {
    applied: 1, written: report.written, superseded: report.superseded,
    primersRefreshed, path,
  };
}
