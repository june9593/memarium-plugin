import { existsSync, readFileSync } from "node:fs";
import { readPluginConfig } from "../spool/plugin-config.js";
import { loadMemoryIndex } from "../memory/index-store.js";
import { applyMemoryItems, assertNoMergedLeak, type MemoryApplyItem } from "../memory/apply.js";
import { isGatedChange, targetKey } from "../memory/gate.js";
import {
  checkOverlaySupersedes, checkTimeOrder, describeBlocked, describeOverlaySupersede, loadFactState, type TimeOrderVerdict,
} from "../memory/evidence-time.js";
import type { MemoryEntry } from "../memory/types.js";

export interface MemoryWriteOptions { inputPath?: string; }
export interface MemoryWriteReport {
  written: number; superseded: number; paths: string[];
  /** Present when the batch replaced current facts: each replacement with the
   *  observation times that let it go live. */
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
  // What readers see: local rows merged with the cross-device overlay.
  const state = loadFactState(cfg.repoPath);

  // Hard gate (fail closed): if ANY item is a gated change, reject the whole
  // batch before writing anything. Gated changes must go through memory-propose.
  // Judged against the merged view, so a protected fact from another device is
  // protected here too. Each item is judged against the views as earlier items
  // leave them, so a later item cannot edit or supersede a procedural the same
  // batch just created.
  const views = [{ ...state.view }, { ...idx.entries }];
  for (const { entry } of items) {
    if (views.some((v) => isGatedChange(entry, v))) {
      throw new Error(
        `memory-write: refusing gated change targeting "${targetKey(entry)}" (core/pinned, an edit or supersede of a core/procedural/pinned entry, or a trust raise) — use memory-propose`,
      );
    }
    for (const v of views) v[entry.id] = entry;
  }

  // A leak is reported before any other refusal (the apply sink checks again).
  assertNoMergedLeak(idx.entries, items as MemoryApplyItem[], "memory-apply", state.overlay);

  // A different id cannot retire a fact readers see from another device's
  // memory: both values would stay current. Refuse, naming the same-id path.
  const crossDevice = checkOverlaySupersedes(items, state);
  if (crossDevice.length > 0) {
    throw new Error(
      `memory-write: refused the whole batch, nothing was written — ${crossDevice.length} item(s) supersede a fact from another device:\n` +
      crossDevice.map((v) => `  - ${describeOverlaySupersede(v)}`).join("\n"),
    );
  }

  // Observation-time order (fail closed, whole batch). A change to what a
  // current fact says — via `supersedes`, or under the same id — goes live only
  // when it cites evidence the fact does not already cite, observed after all
  // of the fact's evidence. Times come from the session indexes, never from
  // validFrom, write dates or session-id strings; shared receipts support the
  // current value, not the change; a fact whose evidence time is unknown keeps
  // its value until a human reviews the change. Checked against what readers
  // see (local + overlay) and the state earlier items in this batch leave, so
  // one batch and the same items split over several calls agree.
  const order = checkTimeOrder(items, state);
  const blocked = order.filter((v) => v.blocked);
  if (blocked.length > 0) {
    const listed = [...new Set(blocked.map((v) => v.index))].sort((a, b) => a - b).join(", ");
    throw new Error(
      `memory-write: refused the whole batch, nothing was written — ${blocked.length} change(s) to a current fact lack verified newer evidence ` +
      `(item index ${listed}, 0-based):\n` +
      blocked.map((v) => `  - ${describeBlocked(v)}`).join("\n") +
      `\nWrite the other items with memory-write, and queue only the listed items with memory-propose for review. ` +
      `Observation time comes from the session index of sourceSessions; do not change sourceSessions to get past this.`,
    );
  }

  const report: MemoryWriteReport = applyMemoryItems(cfg.repoPath, items as MemoryApplyItem[], { overlay: state.overlay });
  if (order.length > 0) report.timeOrder = order.map(({ index: _index, ...v }) => v);
  return report;
}
