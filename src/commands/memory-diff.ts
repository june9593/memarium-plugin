import { readPluginConfig } from "../spool/plugin-config.js";
import { loadMemoryIndex } from "../memory/index-store.js";
import { listProposals, readProposal, type MemoryProposal } from "../memory/proposal-store.js";
import type { MemoryEntry } from "../memory/types.js";
import {
  checkTimeOrder, combinedVersion, loadFactState, rowVersions, type FactState, type TimeOrderVerdict,
} from "../memory/evidence-time.js";

export interface MemoryDiffOptions { id?: string; json?: boolean; summary?: boolean; }

interface FieldChange { field: string; old: string | null; new: string | null; }
interface DiffDisplay {
  targetKey: string;
  proposedEntryId: string;
  action: MemoryProposal["action"];
  type: string;
  title: string;
  summary: string;
  scope: string;
  status: string;
  importance: number;
  confidence: number;
  rationale: string | null;
  sourceSession: string | null;
  changedFields: string[];   // [] for create
  bodyLineCount: number;
  bodyPreview: string;       // first 3 lines, capped at 240 chars
}
interface DiffView {
  targetKey: string;
  proposedEntryId: string;
  action: MemoryProposal["action"];
  rationale: string | null;
  sourceSession: string | null;
  /** When memory-propose queued it (null when the file has no date). */
  queuedAt: string | null;
  fieldChanges: FieldChange[];
  oldBody: string | null;   // reference to current live entry's file path (NOT its body); null on create
  newBody: string;
  /** Observation-time order recorded by memory-propose ([] when none). */
  evidence: TimeOrderVerdict[];
  /** The same order recomputed against the target as it is now. */
  evidenceNow: TimeOrderVerdict[];
  /** Version of the rows this proposal changes, recorded at queue time (null for
   *  proposals queued before 0.22.11). */
  targetVersion: string | null;
  /** Their version now; pass it to memory-approve --confirm-target when it changed. */
  currentTargetVersion: string;
  /** true: some row changed since queuing; null: no version was recorded, so
   *  it cannot be told (approval then needs --confirm-target too). */
  targetChanged: boolean | null;
  /** The rows that changed since queuing (all of them when nothing was recorded). */
  changedRows: Array<{ id: string; summary: string | null; status: string | null }>;
  /** The target as readers see it now (null when absent). */
  currentTarget: { summary: string; status: string } | null;
  display: DiffDisplay;
}

const FIELDS: (keyof MemoryEntry)[] = [
  "type", "scope", "project", "title", "summary", "status",
  "confidence", "importance", "supersedes", "validFrom", "validTo",
];

function str(v: unknown): string | null {
  return v === null || v === undefined ? null : String(v);
}

function bodyPreview(body: string): string {
  const first3 = body.split("\n").slice(0, 3).join("\n");
  return first3.length <= 240 ? first3 : first3.slice(0, 240);
}

function buildView(p: MemoryProposal, live: MemoryEntry | undefined, state: FactState): DiffView {
  const proposed = p.proposal.entry;
  const changes: FieldChange[] = [];
  for (const f of FIELDS) {
    const oldV = live ? str(live[f]) : null;
    const newV = str(proposed[f]);
    if (oldV !== newV) changes.push({ field: String(f), old: oldV, new: newV });
  }
  const isCreate = p.action === "create" || !live;
  const body = p.proposal.body;
  const display: DiffDisplay = {
    targetKey: p.targetKey,
    proposedEntryId: p.proposedEntryId,
    action: p.action,
    type: String(proposed.type),
    title: proposed.title,
    summary: proposed.summary,
    scope: String(proposed.scope),
    status: String(proposed.status),
    importance: proposed.importance,
    confidence: proposed.confidence,
    rationale: p.rationale,
    sourceSession: p.sourceSession,
    changedFields: isCreate ? [] : changes.map((c) => c.field),
    bodyLineCount: body.split("\n").length,
    bodyPreview: bodyPreview(body),
  };
  return {
    targetKey: p.targetKey, proposedEntryId: p.proposedEntryId, action: p.action,
    rationale: p.rationale, sourceSession: p.sourceSession,
    queuedAt: typeof p.createdAt === "string" ? p.createdAt : null,
    fieldChanges: changes, oldBody: live ? `(current: ${live.path})` : null, newBody: body,
    evidence: Array.isArray(p.evidence) ? p.evidence : [],
    ...now(p, state),
    display,
  };
}

/** The rows the proposal changes as they are now, and its time order against them. */
function now(p: MemoryProposal, state: FactState): Pick<DiffView, "evidenceNow" | "targetVersion" | "currentTargetVersion" | "targetChanged" | "changedRows" | "currentTarget"> {
  const current = state.view[p.targetKey];
  const rows = rowVersions(state, p.proposal.entry);
  const currentTargetVersion = combinedVersion(rows);
  const targetVersion = typeof p.targetVersion === "string" ? p.targetVersion : null;
  const was = p.targetRows && typeof p.targetRows === "object" ? p.targetRows : null;
  const targetChanged = targetVersion === null ? null : targetVersion !== currentTargetVersion;
  const changedRows = targetChanged === false ? [] : Object.keys(rows)
    .filter((id) => !was || was[id] !== rows[id])
    .map((id) => ({ id, summary: state.view[id] ? String(state.view[id]!.summary ?? "") : null, status: state.view[id] ? String(state.view[id]!.status) : null }));
  let evidenceNow: TimeOrderVerdict[] = [];
  try { evidenceNow = checkTimeOrder([p.proposal], state).map(({ index: _index, ...v }) => v); } catch { evidenceNow = []; }
  return {
    evidenceNow, targetVersion, currentTargetVersion, targetChanged, changedRows,
    currentTarget: current ? { summary: String(current.summary ?? ""), status: String(current.status) } : null,
  };
}

/** When each side's evidence was observed, against the target as it is NOW,
 *  and a warning when the target changed after the proposal was queued. */
function evidenceLines(v: DiffView, indent: string): string[] {
  const at = (x: { observedAt?: unknown } | undefined) => (x && typeof x.observedAt === "string" ? x.observedAt : "unverified");
  const lines = v.evidenceNow.map((e) =>
    `${indent}observed: new evidence ${at(e.item)} · current ${e.targetId} ${at(e.target)} → ${e.order}${e.blocked ? " (held for review)" : ""}`);
  const rowsNow = v.changedRows.map((r) => `${r.id} ${r.summary === null ? "absent" : `"${r.summary}" [${r.status}]`}`).join("; ");
  if (v.targetChanged === true) {
    lines.push(`${indent}CHANGED since queued: ${rowsNow} (version ${v.currentTargetVersion}); ` +
      `approving needs --confirm-target ${v.currentTargetVersion}`);
  } else if (v.targetChanged === null) {
    lines.push(`${indent}NOT VERIFIED: queued without a version, so changes since cannot be checked; now ${rowsNow} ` +
      `(version ${v.currentTargetVersion}); approving needs --confirm-target ${v.currentTargetVersion}`);
  }
  return lines;
}

function typeLabel(d: DiffDisplay): string {
  return d.status === "pinned" ? `[${d.type}] [pinned]` : `[${d.type}]`;
}

const STALE_DAYS = 30;

/** The queue's shape: counts per action, type and scope, and the proposals
 *  that need a closer look before anyone approves them. */
interface QueueSummary {
  total: number;
  byAction: Record<string, number>;
  byType: Record<string, number>;
  byScope: Record<string, number>;
  targetChanged: string[];
  unversioned: string[];
  evidenceHeld: string[];
  waitingOverStaleDays: string[];
}

function summarize(views: DiffView[]): QueueSummary {
  const count = (pick: (d: DiffDisplay) => string): Record<string, number> => {
    const out: Record<string, number> = {};
    for (const v of views) { const k = pick(v.display); out[k] = (out[k] ?? 0) + 1; }
    return out;
  };
  const keys = (test: (v: DiffView) => boolean) => views.filter(test).map((v) => v.targetKey);
  const staleBefore = Date.now() - STALE_DAYS * 86_400_000;
  return {
    total: views.length, byAction: count((d) => d.action), byType: count((d) => d.type), byScope: count((d) => d.scope),
    targetChanged: keys((v) => v.targetChanged === true),
    unversioned: keys((v) => v.targetChanged === null),
    evidenceHeld: keys((v) => v.evidenceNow.some((e) => e.blocked)),
    waitingOverStaleDays: keys((v) => Date.parse(v.queuedAt ?? "") < staleBefore),
  };
}

function summaryLines(s: QueueSummary): string[] {
  const groups = (c: Record<string, number>) => Object.entries(c)
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k, n]) => `${k} ${n}`).join(" · ");
  const flag = (label: string, keys: string[]) => keys.length === 0 ? [] :
    [`  ${label} (${keys.length}): ${keys.slice(0, 5).join(", ")}${keys.length > 5 ? ` +${keys.length - 5} more` : ""}`];
  return [
    `  action: ${groups(s.byAction)}`, `  type:   ${groups(s.byType)}`, `  scope:  ${groups(s.byScope)}`,
    ...flag("target changed since queued, needs --confirm-target", s.targetChanged),
    ...flag("queued without a version, needs --confirm-target", s.unversioned),
    ...flag("evidence not shown newer than the current fact", s.evidenceHeld),
    ...flag(`waiting over ${STALE_DAYS} days`, s.waitingOverStaleDays),
  ];
}

/** Default mode: the queue's shape (2+ proposals), then one proposal per 3
 *  short lines. No body, no ∅. `summaryOnly` stops after the shape. */
function renderList(views: DiffView[], summaryOnly = false): string {
  if (views.length === 0) return "No pending memory proposals.";
  const lines: string[] = [`${views.length} pending memory proposal(s) — review before approving (do NOT blind-approve)`];
  if (summaryOnly || views.length > 1) lines.push(...summaryLines(summarize(views)));
  if (summaryOnly) return [...lines, "", "Each proposal: memory-diff · Full body: memory-diff --id <targetKey>"].join("\n");
  lines.push("");
  views.forEach((v, i) => {
    const d = v.display;
    const changes = d.changedFields.length ? ` · changes: ${d.changedFields.join(", ")}` : "";
    lines.push(`[${i + 1}] ${typeLabel(d)} ${d.targetKey} (${d.action}${changes})`);
    lines.push(`    ${d.summary}`);
    const src = d.sourceSession ? `src ${d.sourceSession} · ` : "";
    lines.push(`    ${src}imp ${d.importance}${v.queuedAt ? ` · queued ${v.queuedAt.slice(0, 10)}` : ""}`);
    lines.push(...evidenceLines(v, "    "));
  });
  lines.push("");
  lines.push("Full body: memory-diff --id <targetKey>");
  lines.push("Apply: memory-approve --id <targetKey> (repeat --id for each one you reviewed) · Discard: memory-reject --id <targetKey>");
  return lines.join("\n");
}

/** --id mode: one proposal in full — body + (for updates) old→new field changes. */
function renderDetail(v: DiffView): string {
  const d = v.display;
  const lines: string[] = [
    `${typeLabel(d)} ${d.targetKey} (${d.action})`,
    `src ${d.sourceSession ?? "—"} · imp ${d.importance} · conf ${d.confidence}`,
  ];
  if (d.rationale) lines.push(`rationale: ${d.rationale}`);
  lines.push(...evidenceLines(v, ""));
  if (d.action !== "create" && v.fieldChanges.length) {
    lines.push("changes:");
    for (const c of v.fieldChanges) lines.push(`  ${c.field}: ${c.old ?? "(none)"} → ${c.new ?? "(none)"}`);
  }
  lines.push("--- proposed body ---");
  lines.push(v.newBody.split("\n").map((l) => `    ${l}`).join("\n"));
  lines.push("");
  lines.push(`Apply: memory-approve --id ${d.targetKey} · Discard: memory-reject --id ${d.targetKey}`);
  return lines.join("\n");
}

/** Read-only. Lists pending proposals (one if --id): a field-level diff against
 *  the CURRENT live entry, plus the proposed body and a reference (path) to the
 *  current live entry — NOT a line-by-line body diff. Never writes; exit 0 always. */
export async function memoryDiffCmd(opts: MemoryDiffOptions): Promise<void> {
  try {
    const cfg = readPluginConfig();
    const idx = loadMemoryIndex(cfg.repoPath);
    const state = loadFactState(cfg.repoPath);
    let proposals: MemoryProposal[];
    if (opts.id) {
      const one = readProposal(cfg.repoPath, opts.id);
      proposals = one ? [one] : [];
    } else {
      proposals = listProposals(cfg.repoPath);
    }
    // Compare against what readers see (local + overlay), so a rewrite of a
    // fact from another device shows as an update, not a create.
    const views = proposals.map((p) => buildView(p, state.view[p.targetKey] ?? idx.entries[p.targetKey], state));
    if (opts.json) { console.log(JSON.stringify(opts.summary ? summarize(views) : views, null, 2)); return; }
    if (opts.id) { console.log(views.length ? renderDetail(views[0]) : "No pending memory proposals."); return; }
    console.log(renderList(views, opts.summary));
  } catch (e) {
    // Read-only + non-fatal: never throw. But surface a clear message instead
    // of silently printing nothing, so a real misconfiguration is visible.
    if (opts.json) { console.log("[]"); return; }
    const msg = e instanceof Error ? e.message : String(e);
    console.error(`memory-diff: unable to read proposals (${msg})`);
  }
}
