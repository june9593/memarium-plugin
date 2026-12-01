import { readFileSync } from "node:fs";
import { join } from "node:path";
import { loadIndex } from "../_shared/index-store.js";
import { assertNoSymlinkedComponent } from "../qa/path-guard.js";
import { calendarDate, epochMs } from "./dates.js";
import { canonicalMemoryPath, supersedesId } from "./gate.js";
import { KNOWN_TOOLS, SESSION_ID_PREFIX_MIN } from "./known-sessions.js";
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
 *  - observation (this module): when the evidence was seen. Derived by CODE from
 *    the spool index (`.memarium/index.json`): the `endedAt` (else `startedAt`)
 *    that sync/import copied from the transcript of each session the entry cites
 *    in `sourceSessions`. Never parsed out of a session-id string, never taken
 *    from a field or flag the writer sets.
 *  - write time (`createdAt` / `updatedAt`): when the row was written. Authored,
 *    and a late import is written today about something seen months ago, so it is
 *    never used as observation time.
 *
 * A session the spool index does not vouch for (absent, pruned, from another
 * device, a short id matching several sessions, a missing or implausible time)
 * contributes nothing: an entry none of whose sessions resolve has an UNKNOWN
 * observation time, and callers handle that case explicitly.
 */

/** Full sessionId → observation instant (epoch ms) for every well-formed spool row. */
export type SessionTimes = ReadonlyMap<string, number>;

const MIN_PLAUSIBLE_MS = Date.UTC(2000, 0, 1);
const FUTURE_SLACK_MS = 24 * 3600 * 1000;

function plausible(t: number | null, nowMs: number): number | null {
  return t !== null && t >= MIN_PLAUSIBLE_MS && t <= nowMs + FUTURE_SLACK_MS ? t : null;
}

/** Observation instants from the spool index. A row counts only when it is
 *  well formed (non-empty sessionId, a supported tool, map key `${tool}:${id}`)
 *  and carries a plausible time: the extractors stamp epoch 0 when a transcript
 *  has no timestamps, and a time past tomorrow cannot be an observation. An
 *  absent or unreadable index yields an empty map: every observation unknown. */
export function loadSessionTimes(repoPath: string, nowMs: number = Date.now()): Map<string, number> {
  const out = new Map<string, number>();
  let rows: Record<string, unknown>;
  try {
    const spool = loadIndex(repoPath) as { entries?: unknown };
    rows = spool && typeof spool.entries === "object" && spool.entries !== null
      ? spool.entries as Record<string, unknown>
      : {};
  } catch {
    return out;
  }
  for (const [key, row] of Object.entries(rows)) {
    if (!row || typeof row !== "object") continue;
    const r = row as { tool?: unknown; sessionId?: unknown; startedAt?: unknown; endedAt?: unknown };
    if (typeof r.sessionId !== "string" || r.sessionId.length === 0) continue;
    if (typeof r.tool !== "string" || !KNOWN_TOOLS.has(r.tool) || key !== `${r.tool}:${r.sessionId}`) continue;
    const t = plausible(epochMs(r.endedAt), nowMs) ?? plausible(epochMs(r.startedAt), nowMs);
    if (t === null) continue;
    const prev = out.get(r.sessionId);
    out.set(r.sessionId, prev === undefined ? t : Math.max(prev, t));
  }
  return out;
}

/** Observation instant of one cited session, or null. Exact id first; a legacy
 *  short id (≥ SESSION_ID_PREFIX_MIN chars) resolves by prefix in either
 *  direction, but only when exactly one spool session matches. */
export function sessionObservedAt(sourceSession: unknown, times: SessionTimes): number | null {
  if (typeof sourceSession !== "string" || sourceSession.length === 0) return null;
  const exact = times.get(sourceSession);
  if (exact !== undefined) return exact;
  if (sourceSession.length < SESSION_ID_PREFIX_MIN) return null;
  let found: number | null = null;
  let matches = 0;
  for (const [id, t] of times) {
    if (id.length < SESSION_ID_PREFIX_MIN) continue;
    if (id.startsWith(sourceSession) || sourceSession.startsWith(id)) {
      matches++;
      if (matches > 1) return null;
      found = t;
    }
  }
  return found;
}

export interface Evidence {
  /** Latest observation among the cited sessions the spool vouches for; null = unknown. */
  observedAt: number | null;
  /** Cited sessions that resolved. */
  sessions: string[];
  /** Cited sessions that did not resolve (their time is unknown). */
  unverifiedSessions: string[];
}

export function evidenceOf(entry: Pick<MemoryEntry, "sourceSessions"> | null | undefined, times: SessionTimes): Evidence {
  const cited = entry && Array.isArray(entry.sourceSessions) ? entry.sourceSessions : [];
  let observedAt: number | null = null;
  const sessions: string[] = [];
  const unverifiedSessions: string[] = [];
  for (const s of cited) {
    const t = sessionObservedAt(s, times);
    if (t === null) { unverifiedSessions.push(String(s)); continue; }
    sessions.push(s);
    observedAt = observedAt === null ? t : Math.max(observedAt, t);
  }
  return { observedAt, sessions, unverifiedSessions };
}

/** The time signal ranking may use: the write time, but never later than the
 *  verified observation. A late import keeps the observation time of its
 *  evidence; an entry whose observation is unknown keeps its write time, as
 *  before. Null when neither is readable. */
export function rankingTime(entry: MemoryEntry, times: SessionTimes): number | null {
  const written = epochMs(entry.updatedAt);
  const seen = evidenceOf(entry, times).observedAt;
  if (seen === null) return written;
  return written === null ? seen : Math.min(written, seen);
}

// ── Replacement order ──────────────────────────────────────────────────────

/**
 * - `newer-or-equal`: both observation times verified; the replacement's is not older.
 * - `older`: both verified; the replacement was observed BEFORE the fact it replaces.
 * - `unverified-item`: the replaced fact has a verified observation time and the
 *   replacement has none — nothing shows it is not older.
 * - `unverified-target`: the replaced fact has no verified observation time, so
 *   no order can be shown either way.
 */
export type TimeOrder = "newer-or-equal" | "older" | "unverified-item" | "unverified-target";

export interface EvidenceView {
  observedAt: string | null; // ISO instant, or null when unknown
  sessions: string[];
  unverifiedSessions: string[];
}

export interface TimeOrderVerdict {
  itemId: string;
  targetId: string;
  /** `supersede`: the item names the target in `supersedes`. `rewrite`: the item
   *  rewrites the target's claim under the same id. */
  kind: "supersede" | "rewrite";
  order: TimeOrder;
  /** True when the replacement may not go live without human review. */
  blocked: boolean;
  item: EvidenceView;
  target: EvidenceView;
}

function view(e: Evidence): EvidenceView {
  return {
    observedAt: e.observedAt === null ? null : new Date(e.observedAt).toISOString(),
    sessions: e.sessions,
    unverifiedSessions: e.unverifiedSessions,
  };
}

export function compareEvidence(item: Evidence, target: Evidence): TimeOrder {
  if (target.observedAt === null) return "unverified-target";
  if (item.observedAt === null) return "unverified-item";
  return item.observedAt < target.observedAt ? "older" : "newer-or-equal";
}

export function isBlockedOrder(order: TimeOrder): boolean {
  return order === "older" || order === "unverified-item";
}

/** A fact is current unless it is superseded or archived. An authored status
 *  outside the known set is written as `active`, so it counts as current. */
function isCurrent(e: MemoryEntry): boolean {
  return e.status !== "superseded" && e.status !== "archived";
}

const text = (v: unknown): string => (typeof v === "string" ? v.replace(/\r\n/g, "\n").trim() : "");
const day = (v: unknown): string | null =>
  v === null || v === undefined || v === "" ? null : calendarDate(v) ?? String(v);
const authoredStatus = (v: unknown): string => (v === "superseded" || v === "pinned" ? v : "active");

/** Does writing `entry`/`body` over `prior` under the same id change what the
 *  fact says (text, validity or status)? Provenance, entities, importance,
 *  confidence and trust are not the claim. An unreadable prior body counts as a
 *  change. */
export function claimChanged(prior: MemoryEntry, priorBody: string | null, entry: MemoryEntry, body: unknown): boolean {
  if (priorBody === null) return true;
  return text(prior.title) !== text(entry.title)
    || text(prior.summary) !== text(entry.summary)
    || text(priorBody) !== text(body)
    || day(prior.validFrom) !== day(entry.validFrom)
    || day(prior.validTo) !== day(entry.validTo)
    || authoredStatus(prior.status) !== authoredStatus(entry.status);
}

/** The body of a stored entry (frontmatter and the title heading stripped), or
 *  null when it cannot be read safely. */
export function readStoredBody(repoPath: string, entry: MemoryEntry): string | null {
  try {
    const abs = join(repoPath, canonicalMemoryPath(entry));
    assertNoSymlinkedComponent(repoPath, abs, "evidence-time");
    const md = readFileSync(abs, "utf8").replace(/\r\n/g, "\n");
    const fm = md.match(/^---\n[\s\S]*?\n---\n?/);
    if (!fm) return null;
    return md.slice(fm[0].length).replace(/^\n+/, "").replace(/^# [^\n]*\n?/, "");
  } catch {
    return null;
  }
}

export interface ReplacementItem { entry: MemoryEntry; body: string; }

/**
 * Every replacement of a CURRENT fact in a batch, with its time order. A
 * replacement is an item that names a current entry in `supersedes`, or that
 * rewrites a current entry's claim under the same id. Batch-aware: an item may
 * replace one written earlier in the same batch. Malformed items are skipped
 * (the apply preflight rejects them).
 */
export function checkTimeOrder(
  items: readonly ReplacementItem[],
  live: Readonly<Record<string, MemoryEntry>>,
  times: SessionTimes,
  readBody: (entry: MemoryEntry) => string | null,
): Array<TimeOrderVerdict & { index: number }> {
  const willExist: Record<string, MemoryEntry> = { ...live };
  const batchBodies = new Map<string, string>();
  const out: Array<TimeOrderVerdict & { index: number }> = [];
  items.forEach((it, index) => {
    const entry = it?.entry;
    if (!entry || typeof entry !== "object" || typeof entry.id !== "string" || entry.id === "") return;
    const itemEv = evidenceOf(entry, times);
    const push = (targetId: string, kind: "supersede" | "rewrite", target: MemoryEntry) => {
      const targetEv = evidenceOf(target, times);
      const order = compareEvidence(itemEv, targetEv);
      out.push({ index, itemId: entry.id, targetId, kind, order, blocked: isBlockedOrder(order), item: view(itemEv), target: view(targetEv) });
    };
    const sup = supersedesId(entry);
    if (sup && sup !== entry.id) {
      const target = willExist[sup];
      if (target && isCurrent(target)) push(sup, "supersede", target);
    }
    const prior = willExist[entry.id];
    if (prior && isCurrent(prior)) {
      const priorBody = batchBodies.has(entry.id) ? batchBodies.get(entry.id)! : readBody(prior);
      if (claimChanged(prior, priorBody, entry, it.body)) push(entry.id, "rewrite", prior);
    }
    willExist[entry.id] = entry;
    batchBodies.set(entry.id, typeof it.body === "string" ? it.body : "");
  });
  return out;
}

const when = (v: EvidenceView): string =>
  v.observedAt ? `observed ${v.observedAt} (sessions: ${v.sessions.join(", ")})` : "with no verifiable observation time";

/** One line naming a blocked replacement and both observation times. */
export function describeBlocked(v: TimeOrderVerdict): string {
  const what = v.kind === "supersede"
    ? `"${v.itemId}" superseding "${v.targetId}"`
    : `"${v.itemId}" rewriting its current claim in place`;
  const why = v.order === "older" ? "is older than the fact it replaces" : "cannot be shown to be newer than the fact it replaces";
  return `${what}: the replacement's evidence ${why} — replacement ${when(v.item)}; current fact ${when(v.target)}`;
}
