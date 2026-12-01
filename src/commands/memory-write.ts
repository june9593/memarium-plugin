import { existsSync, readFileSync } from "node:fs";
import { readPluginConfig } from "../spool/plugin-config.js";
import { loadMemoryIndex } from "../memory/index-store.js";
import { applyMemoryItems, type MemoryApplyItem } from "../memory/apply.js";
import { isGatedChange, targetKey } from "../memory/gate.js";
import { checkTimeOrder, describeBlocked, loadSessionTimes, readStoredBody, type TimeOrderVerdict } from "../memory/evidence-time.js";
import type { MemoryEntry } from "../memory/types.js";

export interface MemoryWriteOptions { inputPath?: string; }
export interface MemoryWriteReport {
  written: number; superseded: number; paths: string[];
  /** Present when the batch replaced current facts: each replacement's
   *  observation-time order (only non-blocking orders reach a write). */
  timeOrder?: TimeOrderVerdict[];
}

interface InputItem { entry: MemoryEntry; body: string; }

export async function memoryWriteCmd(opts: MemoryWriteOptions): Promise<MemoryWriteReport> {
  if (!opts.inputPath || !existsSync(opts.inputPath)) {
    throw new Error(`memory-write: --input JSON not found: ${opts.inputPath}`);
  }
  const items = JSON.parse(readFileSync(opts.inputPath, "utf8")) as InputItem[];
  const cfg = readPluginConfig();
  const idx = loadMemoryIndex(cfg.repoPath);

  // Hard gate (fail closed): if ANY item is a gated change, reject the whole
  // batch before writing anything. Gated changes must go through memory-propose.
  for (const { entry } of items) {
    if (isGatedChange(entry, idx.entries)) {
      throw new Error(
        `memory-write: refusing gated change targeting "${targetKey(entry)}" (core/procedural/pinned, or it edits/supersedes one) — use memory-propose`,
      );
    }
  }

  // Observation-time order (fail closed, whole batch): a replacement of a
  // current fact goes live only when its evidence is not older than the fact's.
  // Both times come from the spool index of the cited sessions — never from
  // validFrom, createdAt/updatedAt or a session-id string — so a late import of
  // an old observation cannot replace a newer fact, while a newer observation or
  // a user's correction made now (validFrom may reach back) still can. A fact
  // without a verified observation time cannot be ordered and is replaced as
  // before; the report names it.
  const order = checkTimeOrder(items, idx.entries, loadSessionTimes(cfg.repoPath), (e) => readStoredBody(cfg.repoPath, e));
  const blocked = order.filter((v) => v.blocked);
  if (blocked.length > 0) {
    throw new Error(
      `memory-write: refusing ${blocked.length} replacement(s) whose evidence is not verifiably newer than the current fact ` +
      `(observation time comes from the spool index of sourceSessions, not validFrom, write dates or session ids); ` +
      `nothing was written — queue them for human review with memory-propose:\n` +
      blocked.map((v) => `  - ${describeBlocked(v)}`).join("\n"),
    );
  }

  const report: MemoryWriteReport = applyMemoryItems(cfg.repoPath, items as MemoryApplyItem[]);
  if (order.length > 0) report.timeOrder = order.map(({ index: _index, ...v }) => v);
  return report;
}
