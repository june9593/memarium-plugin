import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { loadIndex } from "../_shared/index-store.js";
import type { IndexFile } from "../_shared/types.js";
import { REPO_DATA_DIR } from "../_shared/repo-data-dir.js";
import { assertNoSymlinkedComponent } from "../qa/path-guard.js";
import { calendarDate, epochMs } from "./dates.js";
import { canonicalMemoryPath, deriveMemoryIdentity, isUnsetIdentValue, supersedesId } from "./gate.js";
import { KNOWN_TOOLS, SESSION_ID_PREFIX_MIN } from "./known-sessions.js";
import { loadMemoryIndex } from "./index-store.js";
import { aggregatedOverlayPath, resolveMemoryView } from "./source-resolver.js";
import type { MemoryEntry } from "./types.js";

/**
 * Evidence time: WHEN the evidence behind a memory was observed.
 *
 * A memory carries three different times, and only this one can order two
 * observations of the same fact:
 *
 *  - validity (`validFrom` / `validTo`): when the fact holds in the world. It is
 *    authored, and a legitimate correction may reach back before the record it
 *    corrects, so it says nothing about which observation is newer.
 *  - observation (this module): when the evidence was seen, derived by CODE from
 *    session indexes that sync writes from the transcripts — the device's spool
 *    index (`.memarium/index.json`) and, when present, the cross-device index CI
 *    aggregates on main (`.memarium/index.aggregated.json` in the overlay). A
 *    cited session counts only when exactly one session identity (tool +
 *    sessionId) of the entry's project matches it. Never parsed out of a
 *    session-id string, never taken from a field or flag the writer sets.
 *  - write time (`createdAt` / `updatedAt`): when the row was written. Authored,
 *    and a late import is written today about something seen months ago, so it
 *    is never used as observation time.
 */

export const AGGREGATED_SESSION_INDEX_REL = `${REPO_DATA_DIR}/index.aggregated.json`;

const MIN_PLAUSIBLE_MS = Date.UTC(2000, 0, 1);
const FUTURE_SLACK_MS = 24 * 3600 * 1000;

function plausible(t: number | null, nowMs: number): number | null {
  return t !== null && t >= MIN_PLAUSIBLE_MS && t <= nowMs + FUTURE_SLACK_MS ? t : null;
}

export interface SessionRow {
  key: string;              // `${tool}:${sessionId}` — the session's identity
  sessionId: string;
  shortId: string | null;   // the short id the index recorded (a Codex one is a tail, not a prefix)
  project: string | null;
  /** Latest valid time across the copies (the device's and the aggregated
   *  one): how far the session is known to reach. Bounds a fact's evidence. */
  at: number | null;
  /** The device's own copy's time (null: invalid; undefined: no own copy). */
  local?: number | null;
  /** The aggregated copy's time (null: invalid; undefined: no such copy). */
  remote?: number | null;
}

/** The time a session can prove for a NEW observation: what this device itself
 *  recorded of it when it has a copy (a continuation recorded only elsewhere
 *  proves nothing about what was seen here), else the aggregated copy's. */
export function candidateAt(row: SessionRow): number | null {
  return row.local !== undefined ? row.local : row.remote ?? null;
}

const push = (m: Map<string, SessionRow[]>, k: string, r: SessionRow) => {
  const list = m.get(k);
  if (list) list.push(r); else m.set(k, [r]);
};

/** Observation instants of the sessions the indexes vouch for, one row per
 *  session identity. When the device's own index and the aggregated index both
 *  carry a session, the later time wins: a copy that stops earlier is stale.
 *  A row without a valid time still counts as an identity, so a bare id two
 *  tools share stays ambiguous instead of resolving to the other one. Lookups
 *  are cached per cited id, so a short or unknown id scans the index once. */
export class SessionTimes {
  private readonly byKey = new Map<string, SessionRow>();
  private readonly byId = new Map<string, SessionRow[]>();
  private readonly byShort = new Map<string, SessionRow[]>();
  private readonly memo = new Map<string, SessionRow[]>();
  /** byId's keys sorted, their lengths and their insertion order; rebuilt on
   *  the first prefix lookup after byId gains a key. */
  private prefixIndex: { sorted: string[]; lengths: number[]; order: Map<string, number> } | null = null;
  /** Lookups that fell back to prefix matching (exposed for tests). */
  scans = 0;

  add(row: SessionRow, origin: "local" | "aggregated" = "local"): void {
    this.memo.clear();
    const had = this.byKey.get(row.key);
    if (had) {
      if (origin === "local") had.local = row.at; else had.remote = row.at;
      if (row.at !== null && (had.at === null || row.at > had.at)) had.at = row.at;
      if (had.project === null && row.project !== null) had.project = row.project;
      if (had.shortId === null && row.shortId !== null) { had.shortId = row.shortId; push(this.byShort, row.shortId, had); }
      return;
    }
    const r: SessionRow = { ...row, ...(origin === "local" ? { local: row.at } : { remote: row.at }) };
    this.byKey.set(r.key, r);
    if (!this.byId.has(r.sessionId)) this.prefixIndex = null;
    push(this.byId, r.sessionId, r);
    if (r.shortId) push(this.byShort, r.shortId, r);
  }

  get size(): number { return this.byKey.size; }

  /** Rows a cited id may name: its exact sessionId; otherwise every row whose
   *  recorded shortId equals it, plus — for an id of at least
   *  SESSION_ID_PREFIX_MIN chars — every sessionId in a prefix relation. */
  private candidates(id: string): SessionRow[] {
    const hit = this.memo.get(id);
    if (hit) return hit;
    let rows = this.byId.get(id) ?? [];
    if (rows.length === 0) {
      const found = new Set<SessionRow>(this.byShort.get(id) ?? []);
      if (id.length >= SESSION_ID_PREFIX_MIN) {
        this.scans++;
        for (const sid of this.prefixRelated(id)) for (const r of this.byId.get(sid)!) found.add(r);
      }
      rows = [...found];
    }
    this.memo.set(id, rows);
    return rows;
  }

  /** Every sessionId of at least SESSION_ID_PREFIX_MIN chars that `id` is a
   *  prefix of or that is a prefix of `id`, in byId's insertion order (the
   *  order a scan of byId meets them). The first kind is one contiguous run
   *  of the sorted keys, found by binary search; the second takes one lookup
   *  per stored key length shorter than `id`. */
  private prefixRelated(id: string): string[] {
    const ix = this.prefixIndex ??= this.buildPrefixIndex();
    const out: string[] = [];
    let lo = 0, hi = ix.sorted.length;
    while (lo < hi) { const mid = (lo + hi) >>> 1; if (ix.sorted[mid]! < id) lo = mid + 1; else hi = mid; }
    for (let i = lo; i < ix.sorted.length && ix.sorted[i]!.startsWith(id); i++) out.push(ix.sorted[i]!);
    for (const len of ix.lengths) {
      if (len >= id.length) break;
      if (this.byId.has(id.slice(0, len))) out.push(id.slice(0, len));
    }
    return out.sort((a, b) => ix.order.get(a)! - ix.order.get(b)!);
  }

  private buildPrefixIndex(): { sorted: string[]; lengths: number[]; order: Map<string, number> } {
    const sorted: string[] = [], lengths = new Set<number>(), order = new Map<string, number>();
    for (const sid of this.byId.keys()) {
      order.set(sid, order.size);
      if (sid.length >= SESSION_ID_PREFIX_MIN) { sorted.push(sid); lengths.add(sid.length); }
    }
    return { sorted: sorted.sort(), lengths: [...lengths].sort((a, b) => a - b), order };
  }

  /** The one session identity a cited id names for an entry of `project`
   *  (null = any project), or null when none or more than one matches. The
   *  row's `at` is null when that session has no valid time. */
  resolve(id: unknown, project: string | null): SessionRow | null {
    if (typeof id !== "string" || id.length === 0) return null;
    let rows = this.candidates(id);
    if (project !== null) rows = rows.filter((r) => r.project === project);
    return rows.length === 1 ? rows[0]! : null;
  }
}

function readRows(read: () => unknown): Record<string, unknown> {
  try {
    const parsed = read() as { version?: unknown; entries?: unknown } | null;
    if (!parsed || parsed.version !== 1 || typeof parsed.entries !== "object" || parsed.entries === null) return {};
    return parsed.entries as Record<string, unknown>;
  } catch {
    return {};
  }
}

/** Load observation times from the device's spool index and, unless
 *  `overlayRoot` is null, the cross-device aggregated index. A row counts as
 *  an identity when it is well formed (non-empty sessionId, a supported tool,
 *  key `${tool}:${sessionId}`); its time counts only when plausible — the
 *  extractors stamp epoch 0 when a transcript has no timestamps, and a time
 *  past tomorrow cannot be an observation. An absent or unreadable index
 *  contributes nothing. `localIndex` is the spool index when the caller has
 *  already parsed it. */
export function loadSessionTimes(
  repoPath: string,
  opts: { nowMs?: number; overlayRoot?: string | null; localIndex?: IndexFile } = {},
): SessionTimes {
  const nowMs = opts.nowMs ?? Date.now();
  const times = new SessionTimes();
  const ingest = (rows: Record<string, unknown>, origin: "local" | "aggregated") => {
    for (const [key, row] of Object.entries(rows)) {
      if (!row || typeof row !== "object") continue;
      const r = row as { tool?: unknown; sessionId?: unknown; shortId?: unknown; project?: unknown; startedAt?: unknown; endedAt?: unknown };
      if (typeof r.sessionId !== "string" || r.sessionId.length === 0) continue;
      if (typeof r.tool !== "string" || !KNOWN_TOOLS.has(r.tool) || key !== `${r.tool}:${r.sessionId}`) continue;
      times.add({
        key, sessionId: r.sessionId,
        shortId: typeof r.shortId === "string" && r.shortId.length > 0 ? r.shortId : null,
        project: typeof r.project === "string" && r.project ? r.project : null,
        at: plausible(epochMs(r.endedAt), nowMs) ?? plausible(epochMs(r.startedAt), nowMs),
      }, origin);
    }
  };
  ingest(readRows(() => opts.localIndex ?? loadIndex(repoPath)), "local");
  const overlay = opts.overlayRoot === undefined ? aggregatedOverlayPath() : opts.overlayRoot;
  if (overlay && resolve(overlay) !== resolve(repoPath)) {
    const file = join(overlay, AGGREGATED_SESSION_INDEX_REL);
    if (existsSync(file)) ingest(readRows(() => JSON.parse(readFileSync(file, "utf8"))), "aggregated");
  }
  return times;
}

const realIdent = (v: unknown): string | null => (typeof v === "string" && !isUnsetIdentValue(v) ? v.trim() : null);

/** The scope an entry is persisted with: its own, else the one derived from
 *  its id exactly as the write path backfills it. */
export function effectiveScope(e: Pick<MemoryEntry, "id" | "project" | "scope">): string {
  return realIdent(e.scope) ?? deriveMemoryIdentity({ id: typeof e.id === "string" ? e.id : "", project: e.project ?? null }).scope;
}

/** The project an entry's evidence must come from, as the write path persists
 *  it (an omitted project/scope is derived from the id); null for global/user. */
export function entryProject(e: Pick<MemoryEntry, "project" | "scope"> & { id?: string } | null | undefined): string | null {
  if (!e) return null;
  const project = realIdent(e.project);
  if (project !== null) return project === "_global" ? null : project;
  const scope = effectiveScope({ id: e.id ?? "", project: e.project ?? null, scope: e.scope });
  return scope.startsWith("project:") && scope.length > "project:".length ? scope.slice("project:".length) : null;
}

const cited = (e: Pick<MemoryEntry, "sourceSessions"> | null | undefined): string[] =>
  e && Array.isArray(e.sourceSessions) ? e.sourceSessions.filter((s): s is string => typeof s === "string" && s.length > 0) : [];

export interface Evidence {
  /** Latest observation among the cited sessions that resolve; null = none resolves. */
  observedAt: number | null;
  /** Cited sessions that resolved. */
  sessions: string[];
  /** Cited sessions that did not resolve (unknown time). */
  unverifiedSessions: string[];
  /** Every cited session resolved, and there was at least one. */
  complete: boolean;
}

type EvidenceSource = Pick<MemoryEntry, "sourceSessions" | "project" | "scope"> & { id?: string };

/** `use: "fact"` (default) bounds an existing fact's evidence by how far each
 *  session is known to reach; `use: "candidate"` counts only what can prove a
 *  new observation (see candidateAt). */
export function evidenceOf(entry: EvidenceSource | null | undefined, times: SessionTimes, use: "fact" | "candidate" = "fact"): Evidence {
  const project = entryProject(entry);
  let observedAt: number | null = null;
  const sessions: string[] = [];
  const unverifiedSessions: string[] = [];
  for (const s of cited(entry)) {
    const row = times.resolve(s, project);
    const at = row ? (use === "candidate" ? candidateAt(row) : row.at) : null;
    if (at === null) { unverifiedSessions.push(s); continue; }
    sessions.push(s);
    observedAt = observedAt === null ? at : Math.max(observedAt, at);
  }
  return { observedAt, sessions, unverifiedSessions, complete: sessions.length > 0 && unverifiedSessions.length === 0 };
}

/** The time signal ranking may use: the write time, but never later than a
 *  fully verified observation. A late import keeps the observation time of its
 *  evidence; an entry without complete verified evidence keeps its write time. */
export function rankingTime(entry: MemoryEntry, times: SessionTimes): number | null {
  const written = epochMs(entry.updatedAt);
  const ev = evidenceOf(entry, times);
  if (!ev.complete || ev.observedAt === null) return written;
  return written === null ? ev.observedAt : Math.min(written, ev.observedAt);
}

// ── Replacement order ──────────────────────────────────────────────────────

/**
 * Order of a replacement that changes what a current fact says:
 * - `newer`: the replacement adds evidence the fact does not cite, and the
 *   latest of it was observed after every session the fact cites.
 * - `not-newer`: its new evidence was observed no later than the fact's.
 * - `no-new-evidence`: it cites nothing verifiable beyond the fact's own
 *   receipts (shared receipts support the current value, not the change).
 * - `unverified-target`: some evidence of the fact has no verified time, so
 *   the order cannot be shown.
 * Only `newer` may go live without review.
 */
export type TimeOrder = "newer" | "not-newer" | "no-new-evidence" | "unverified-target";

export interface EvidenceView {
  observedAt: string | null; // ISO instant, or null when unknown
  sessions: string[];
  unverifiedSessions: string[];
}

export interface TimeOrderVerdict {
  itemId: string;
  targetId: string;
  /** `supersede`: the item names the target in `supersedes`. `rewrite`: the
   *  item changes the target's claim under the same id. */
  kind: "supersede" | "rewrite";
  /** A supersede that restates the current value under a new id (dedup) but
   *  does not carry the fact's receipts: allowed only with newer evidence, so a
   *  restatement never moves the fact's evidence time backwards. */
  sameValue?: boolean;
  order: TimeOrder;
  /** True when the replacement may not go live without human review. */
  blocked: boolean;
  /** The replacement's NEW evidence: cited sessions the target does not cite. */
  item: EvidenceView;
  /** The current fact's evidence. */
  target: EvidenceView;
}

function view(e: Evidence): EvidenceView {
  return {
    observedAt: e.observedAt === null ? null : new Date(e.observedAt).toISOString(),
    sessions: e.sessions,
    unverifiedSessions: e.unverifiedSessions,
  };
}

/** Sessions the replacement cites that the target does not already cite (by
 *  string, or by resolving to the same session identity). */
export function newEvidence(item: EvidenceSource, target: EvidenceSource, times: SessionTimes): Evidence {
  const tProject = entryProject(target);
  const iProject = entryProject(item);
  const targetRaw = new Set(cited(target));
  const targetKeys = new Set<string>();
  for (const s of targetRaw) { const r = times.resolve(s, tProject); if (r) targetKeys.add(r.key); }
  const fresh = cited(item).filter((s) => {
    if (targetRaw.has(s)) return false;
    const r = times.resolve(s, iProject);
    return !(r && targetKeys.has(r.key));
  });
  return evidenceOf({ id: item.id, sourceSessions: fresh, project: item.project, scope: item.scope }, times, "candidate");
}

/** Does `item` cite every session `target` cites (by id or identity)? A target
 *  that cites nothing has nothing to carry, so this is false for it. */
export function carriesReceipts(item: EvidenceSource, target: EvidenceSource, times: SessionTimes): boolean {
  const theirs = cited(target);
  if (theirs.length === 0) return false;
  const ours = new Set(cited(item));
  const iProject = entryProject(item);
  const ourKeys = new Set<string>();
  for (const s of ours) { const r = times.resolve(s, iProject); if (r) ourKeys.add(r.key); }
  const tProject = entryProject(target);
  return theirs.every((s) => {
    if (ours.has(s)) return true;
    const r = times.resolve(s, tProject);
    return !!r && ourKeys.has(r.key);
  });
}

export function compareEvidence(fresh: Evidence, target: Evidence): TimeOrder {
  if (!target.complete || target.observedAt === null) return "unverified-target";
  if (fresh.observedAt === null) return "no-new-evidence";
  return fresh.observedAt > target.observedAt ? "newer" : "not-newer";
}

/** A fact is current unless it is superseded or archived. An authored status
 *  outside the known set is written as `active`, so it counts as current. */
export function isCurrent(e: MemoryEntry): boolean {
  return e.status !== "superseded" && e.status !== "archived";
}

const text = (v: unknown): string => (typeof v === "string" ? v.replace(/\r\n/g, "\n").trim() : "");
const day = (v: unknown): string | null =>
  v === null || v === undefined || v === "" ? null : calendarDate(v) ?? String(v);
const authoredStatus = (v: unknown): string => (v === "superseded" || v === "pinned" ? v : "active");

/** Does `entry`/`body` say something different from `prior`/`priorBody` (text,
 *  validity or status)? Provenance, entities, importance, confidence and trust
 *  are not the claim. An unreadable prior body counts as a change. */
export function claimChanged(prior: MemoryEntry, priorBody: string | null, entry: MemoryEntry, body: unknown): boolean {
  if (priorBody === null) return true;
  return text(prior.title) !== text(entry.title)
    || text(prior.summary) !== text(entry.summary)
    || text(priorBody) !== text(body)
    || day(prior.validFrom) !== day(entry.validFrom)
    || day(prior.validTo) !== day(entry.validTo)
    || authoredStatus(prior.status) !== authoredStatus(entry.status);
}

/** A short, stable fingerprint of a fact as the reader sees it (claim, status,
 *  validity, receipts, body), or "absent". Proposals record it so approval can
 *  tell whether the target changed while the proposal waited. */
export function factVersion(entry: MemoryEntry | null | undefined, body: string | null): string {
  if (!entry) return "absent";
  const canon = JSON.stringify([
    entry.id, entry.type, entry.scope, entry.project ?? null, text(entry.title), text(entry.summary), String(entry.status),
    day(entry.validFrom), day(entry.validTo), entry.supersedes ?? null, [...cited(entry)].sort(), body === null ? null : text(body),
  ]);
  return createHash("sha256").update(canon).digest("hex").slice(0, 12);
}

/** The body of a stored entry under `root` (frontmatter and title heading
 *  stripped), or null when it cannot be read safely. */
export function readStoredBody(root: string, entry: MemoryEntry): string | null {
  try {
    const abs = join(root, canonicalMemoryPath(entry));
    assertNoSymlinkedComponent(root, abs, "evidence-time");
    const md = readFileSync(abs, "utf8").replace(/\r\n/g, "\n");
    const fm = md.match(/^---\n[\s\S]*?\n---\n?/);
    if (!fm) return null;
    return md.slice(fm[0].length).replace(/^\n+/, "").replace(/^# [^\n]*\n?/, "");
  } catch {
    return null;
  }
}

/** The state a replacement is checked against. */
export interface FactState {
  /** The device's own index rows (what a same-id write merges its receipts with). */
  local: Readonly<Record<string, MemoryEntry>>;
  /** What readers see: the merged local + overlay view. */
  view: Readonly<Record<string, MemoryEntry>>;
  /** Which tree the view's copy of each id comes from (default: local when the
   *  device has the id, else overlay). */
  sources?: Readonly<Record<string, "local" | "overlay">>;
  /** The cross-device overlay's own rows (read-only), whose receipts a local
   *  write of the same id keeps. */
  overlay?: Readonly<Record<string, MemoryEntry>>;
  times: SessionTimes;
  /** Stored body of the entry the view shows for `id`. */
  readBody: (id: string, entry: MemoryEntry) => string | null;
}

export interface ReplacementItem { entry: MemoryEntry; body: string; }

/** The entry as applyMemoryItems will persist it: receipts unioned with its
 *  local row and with the overlay's copy of the same id (a local projection of
 *  a cross-device fact keeps that fact's evidence), status coerced, an archived
 *  local row kept archived. */
export function effectiveEntry(entry: MemoryEntry, prior: MemoryEntry | undefined, overlayCopy?: MemoryEntry): MemoryEntry {
  const e: MemoryEntry = { ...entry };
  if (prior && prior.status === "archived") e.status = "archived";
  else if (e.status !== "active" && e.status !== "superseded" && e.status !== "pinned") e.status = "active";
  const uni = (next: unknown, ...prev: unknown[]): string[] => Array.from(new Set([
    ...prev.flatMap((p) => (Array.isArray(p) ? p : [])), ...(Array.isArray(next) ? next : []),
  ]));
  e.sourceSessions = uni(e.sourceSessions, prior?.sourceSessions, overlayCopy?.sourceSessions);
  e.sourceFiles = uni(e.sourceFiles, prior?.sourceFiles, overlayCopy?.sourceFiles);
  e.sourceCommits = uni(e.sourceCommits, prior?.sourceCommits, overlayCopy?.sourceCommits);
  return e;
}

/** A restatement keeps the fact's evidence when it carries every receipt the
 *  fact cites, or when neither cites any (nothing to lose). */
function keepsEvidence(item: MemoryEntry, target: MemoryEntry, times: SessionTimes): boolean {
  return carriesReceipts(item, target, times) || (cited(item).length === 0 && cited(target).length === 0);
}

/**
 * Every replacement of a current fact in a batch, with its time order. A
 * replacement is an item that names a current fact in `supersedes`, or rewrites
 * a current fact under the same id, AND says something different from it —
 * creating new facts, same-value dedup and metadata-only updates are not
 * replacements. Batch-aware in the same way applyMemoryItems is: each item is
 * checked against the state the earlier items leave behind (receipts merged,
 * superseded targets flipped), so one batch and the same items split over
 * several calls reach the same decisions. Malformed items are skipped (the
 * apply preflight rejects them).
 */
export function checkTimeOrder(items: readonly ReplacementItem[], state: FactState): Array<TimeOrderVerdict & { index: number }> {
  const local: Record<string, MemoryEntry> = { ...state.local };
  const seen: Record<string, MemoryEntry> = { ...state.view };
  const source: Record<string, "local" | "overlay"> = { ...(state.sources ?? {}) };
  const sourceOf = (id: string) => source[id] ?? (state.local[id] ? "local" : "overlay");
  const batchBodies = new Map<string, string>();
  const bodyOf = (id: string, e: MemoryEntry) => (batchBodies.has(id) ? batchBodies.get(id)! : state.readBody(id, e));
  const out: Array<TimeOrderVerdict & { index: number }> = [];

  items.forEach((it, index) => {
    const entry = it?.entry;
    if (!entry || typeof entry !== "object" || typeof entry.id !== "string" || entry.id === "") return;
    const body = typeof it.body === "string" ? it.body : "";
    const verdict = (targetId: string, kind: "supersede" | "rewrite", target: MemoryEntry, sameValue: boolean) => {
      const fresh = newEvidence(entry, target, state.times);
      const targetEv = evidenceOf(target, state.times);
      const order = compareEvidence(fresh, targetEv);
      out.push({ index, itemId: entry.id, targetId, kind, ...(sameValue ? { sameValue } : {}), order, blocked: order !== "newer",
        item: view(fresh), target: view(targetEv) });
    };
    const sup = supersedesId(entry);
    const supTarget = sup && sup !== entry.id ? seen[sup] : undefined;
    if (sup && supTarget && isCurrent(supTarget)) {
      // A supersede always retires the target. A different value needs newer
      // evidence; the same value under a new id is a dedup, allowed when it
      // carries the target's receipts (its evidence time cannot drop), and
      // otherwise held to the same rule as a change.
      const changed = claimChanged(supTarget, bodyOf(sup, supTarget), entry, body)
        || effectiveScope(entry) !== effectiveScope(supTarget) || entryProject(entry) !== entryProject(supTarget);
      if (changed) verdict(sup, "supersede", supTarget, false);
      else if (!keepsEvidence(entry, supTarget, state.times)) verdict(sup, "supersede", supTarget, true);
    }
    const prior = seen[entry.id];
    if (prior && isCurrent(prior) && claimChanged(prior, bodyOf(entry.id, prior), entry, body)) verdict(entry.id, "rewrite", prior, false);

    const eff = effectiveEntry(entry, local[entry.id], state.overlay?.[entry.id]);
    local[entry.id] = eff;
    seen[entry.id] = eff;
    source[entry.id] = "local";
    batchBodies.set(entry.id, body);
    // applyMemoryItems flips a LOCAL supersede target (an archived one stays
    // archived); an overlay-only target is not touched by a local write.
    if (sup && sup !== entry.id && local[sup] && local[sup]!.status !== "archived") {
      const flipped: MemoryEntry = { ...local[sup]!, status: "superseded" };
      local[sup] = flipped;
      if (sourceOf(sup) === "local") seen[sup] = flipped;
    }
  });
  return out;
}

/** A supersede whose target readers see from the cross-device overlay. A local
 *  write cannot retire that copy, so both values would stay current. */
export interface OverlaySupersede { index: number; itemId: string; targetId: string; }

export function checkOverlaySupersedes(items: readonly ReplacementItem[], state: FactState): OverlaySupersede[] {
  const source: Record<string, "local" | "overlay"> = { ...(state.sources ?? {}) };
  const sourceOf = (id: string) => source[id] ?? (state.local[id] ? "local" : "overlay");
  const out: OverlaySupersede[] = [];
  items.forEach((it, index) => {
    const entry = it?.entry;
    if (!entry || typeof entry !== "object" || typeof entry.id !== "string" || entry.id === "") return;
    const sup = supersedesId(entry);
    const target = sup && sup !== entry.id ? state.view[sup] : undefined;
    if (sup && target && isCurrent(target) && sourceOf(sup) === "overlay") out.push({ index, itemId: entry.id, targetId: sup });
    source[entry.id] = "local";
  });
  return out;
}

export function describeOverlaySupersede(v: OverlaySupersede): string {
  return `[item ${v.index}] "${v.itemId}" supersedes "${v.targetId}", which readers see from another device's memory: ` +
    `a write here cannot retire that copy, so both values would stay current — write the change under the same id ` +
    `"${v.targetId}" instead (the local copy then replaces the one readers see)`;
}

// ── Review versions ────────────────────────────────────────────────────────

/** The rows applying `entry` can change: its own id and the fact it supersedes. */
export function affectedRows(entry: MemoryEntry): string[] {
  const ids = new Set<string>([entry.id]);
  const sup = supersedesId(entry);
  if (sup) ids.add(sup);
  return [...ids].sort();
}

/** factVersion of every affected row, as readers see it now. */
export function rowVersions(state: FactState, entry: MemoryEntry): Record<string, string> {
  return Object.fromEntries(affectedRows(entry).map((id) => {
    const e = state.view[id];
    return [id, factVersion(e, e ? state.readBody(id, e) : null)];
  }));
}

/** One fingerprint over all affected rows: any change to any of them changes it. */
export function combinedVersion(rows: Readonly<Record<string, string>>): string {
  const canon = JSON.stringify(Object.keys(rows).sort().map((k) => [k, rows[k]]));
  return createHash("sha256").update(canon).digest("hex").slice(0, 12);
}

const when = (v: EvidenceView): string =>
  v.observedAt ? `observed ${v.observedAt} (sessions: ${v.sessions.join(", ")})` : "no verified observation time";

const REASON: Record<TimeOrder, string> = {
  "newer": "its new evidence is newer than the current fact",
  "not-newer": "its new evidence is not newer than the current fact",
  "no-new-evidence": "it cites no verified evidence beyond the current fact's own receipts",
  "unverified-target": "the current fact's evidence time is not verified (no receipts, or receipts without a verified time), so the order cannot be shown",
};

/** One line naming a blocked replacement, why, and both observation times. */
export function describeBlocked(v: TimeOrderVerdict & { index?: number }): string {
  const at = typeof v.index === "number" ? `[item ${v.index}] ` : "";
  const what = v.kind === "supersede"
    ? `"${v.itemId}" superseding "${v.targetId}"${v.sameValue ? " with the same value" : ""}`
    : `"${v.itemId}" changing its current value in place`;
  const why = v.sameValue
    ? `it neither carries the current fact's receipts nor cites newer evidence, so the fact's evidence time would move backwards (${REASON[v.order]})`
    : REASON[v.order];
  return `${at}${what}: ${why} — new evidence ${when(v.item)}; current fact ${when(v.target)}`;
}

/** The replacement state for a repo: its own index, the merged view readers
 *  see, the session times of both, and a body reader for whichever tree the
 *  view's copy of an id lives in. */
export function loadFactState(repoPath: string, overlayRoot: string | null = aggregatedOverlayPath()): FactState {
  const merged = resolveMemoryView(repoPath, overlayRoot);
  const overlay = merged.roots.overlay;
  return {
    local: loadMemoryIndex(repoPath).entries,
    view: merged.entries,
    sources: merged.sources,
    overlay: overlay ? loadMemoryIndex(overlay).entries : {},
    times: loadSessionTimes(repoPath, { overlayRoot }),
    readBody: (id, e) => readStoredBody(merged.sources[id] === "overlay" && overlay ? overlay : repoPath, e),
  };
}
