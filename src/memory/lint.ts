import type { MemoryEntry, MemoryIndex } from "./types.js";
import type { EntityIndex } from "../entity/types.js";
import type { EntityPage } from "../entity/types.js";
import type { QaIndex } from "../qa/types.js";
import type { QaEntry } from "../qa/types.js";
import { scanLeaks } from "./leak-scan.js";
import { isStaleProvenance } from "./known-sessions.js";
import { calendarDate } from "./dates.js";

/** Returns a short, truncated, safe snapshot of an unknown entry for use in error details. */
function entrySnapshot(e: unknown): string {
  let s: string;
  try { s = JSON.stringify(e); } catch { s = String(e); }
  if (typeof s !== "string") s = String(s);
  return s.length > 120 ? s.slice(0, 120) + "…" : s;
}

/** Safely extract values from a Record-shaped unknown — returns [] for anything non-object/array/null.
 *  Array values are excluded: typeof [] === "object" but arrays are not valid entries. */
export function safeValues<T>(rec: unknown): T[] {
  if (!rec || typeof rec !== "object" || Array.isArray(rec)) return [];
  return Object.values(rec as Record<string, T>).filter(
    (v): v is T => v !== null && typeof v === "object" && !Array.isArray(v),
  );
}

/** Returns true only when rec[id] is a non-null, non-array object whose id field equals the lookup key.
 *  A truthy-but-corrupt value (string, number, array, empty object, or object with a mismatched id) returns false.
 *  An id/key mismatch is itself a corruption — treat the entry as not a valid target.
 *  Exported because the archival commands need the same key===id agreement check: they
 *  plan/resolve by `row.id` while looking rows up by KEY, and `writeMemoryEntryFile`
 *  derives the canonical .md path from `entry.id` — so a row filed under the wrong key
 *  would silently rewrite the UNRELATED record its id names. */
export function validEntryExists(rec: unknown, id: string): boolean {
  if (!rec || typeof rec !== "object" || Array.isArray(rec)) return false;
  const v = (rec as Record<string, unknown>)[id];
  return v !== null && typeof v === "object" && !Array.isArray(v) && (v as { id?: unknown }).id === id;
}

export interface LintFinding {
  check: string;
  severity: "error" | "warning" | "info";
  layer: "memory" | "entity" | "qa";
  id: string;
  detail: string;
  refs?: string[];
}
export interface LintReport {
  generatedAt: string;
  counts: { issues: number; suggestions: number };
  issues: LintFinding[];
  suggestions: LintFinding[];
}
export interface LintOptions {
  now: string;
  project: string | null;
  generatedAt?: string;
  dupThreshold?: number;
  clusterMin?: number;
  /** Full sessionIds known to the spool index (.memarium/index.json). When
   *  provided, a non-core/non-pinned memory NONE of whose sourceSessions matches
   *  a known session is flagged `stale-provenance` — its evidence is gone.
   *  Matching is id-form tolerant (short-id vs full sessionId) — see
   *  `isKnownSession` in known-sessions.ts. */
  knownSessions?: Set<string>;
  /** id → recorded source files that are all gone from the local repo (see
   *  memory/drift.ts). Each listed in-scope memory gets a `drifted-files`
   *  warning; nothing is changed or archived. */
  driftedFiles?: ReadonlyMap<string, string[]>;
}

/** scope is `unknown` because it comes from an untrusted (possibly corrupt) index at runtime. */
function inScope(scope: unknown, cwdProject: string | null): boolean {
  if (typeof scope !== "string") return cwdProject === null; // malformed scope: only in whole-store mode
  if (cwdProject === null) return true;
  if (scope === "global" || scope === "user") return true;
  const scopeProject = scope.startsWith("project:") ? scope.slice("project:".length) : null;
  return scopeProject === cwdProject;
}

const tokenize = (s: string): Set<string> =>
  new Set(s.toLowerCase().split(/[^a-z0-9_]+/).filter((t) => t.length > 1));

/** Round-36: `title` / `summary` are UNTRUSTED index values and are NOT
 *  guaranteed to be strings — an index row can carry `summary: ["type","array",
 *  "not","string"]` (hand-edited JSON, a merge from another device, a legacy
 *  writer). Interpolating that into a template COERCES it — `String(["a","b"])`
 *  is `"a,b"` — so a malformed row tokenized exactly like healthy prose and could
 *  pair as a near-duplicate, which the archival pass then acts on by ARCHIVING
 *  the losing side. The `try` around the comparison never fired: coercion does
 *  not throw. So validate the type instead of relying on it: a non-string
 *  contributes NOTHING to the token set (and a row with neither field a string
 *  ends up with an empty set, which `jaccard` scores 0 against everything). */
const textOf = (v: unknown): string => (typeof v === "string" ? v : "");

const jaccard = (a: Set<string>, b: Set<string>): number => {
  if (a.size === 0 && b.size === 0) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  return inter / (a.size + b.size - inter);
};

const daysBetween = (a: string, b: string): number =>
  (Date.parse(a) - Date.parse(b)) / 86400000;

/** One near-duplicate pair, WITH the score that produced it. */
export interface NearDuplicatePair {
  /** lexicographically first id of the pair */
  a: string;
  /** lexicographically second id */
  b: string;
  /** The Jaccard overlap that CAUSED this pair — the single source of truth for
   *  "how similar are these two".
   *
   *  ROUND-39: lint's `duplicate-like` finding used to RECOMPUTE this for its
   *  detail string, tokenizing `` `${e.title} ${e.summary}` `` directly. That is
   *  the very template-literal COERCION round-36 removed from the matcher: the
   *  matcher type-guards both fields and treats a non-string as EMPTY, the detail
   *  did not. So for any pair involving a malformed row the REPORTED overlap was
   *  not the overlap the decision was made on — it could report a plausible 0.50
   *  for a pair the matcher had scored 1.00 on the guarded (string-only) text, or
   *  a healthy-looking number for text the matcher saw as empty. Returning the
   *  decision's own score deletes the second implementation outright, so the two
   *  cannot drift again. */
  similarity: number;
}

/** Near-duplicate pairs by Jaccard over title+summary content tokens ≥ threshold.
 *  Pure + shared by lint (the `duplicate-like` check) and the archival engine.
 *  `candidateStatuses` selects which statuses count as duplicate candidates —
 *  DEFAULT is ACTIVE-only (lint's behavior, unchanged). The archival pass passes
 *  active+pinned so a PINNED entry can be a duplicate WINNER (its lower-value
 *  active dup then gets archived); pinned is never a loser because archive.ts's
 *  archivable() guard rejects it. Only compares within the same type/scope/project
 *  bucket (so a semantic and a procedural memory are never reported as duplicates).
 *  Each returned pair is lexicographically sorted (`a` < `b`) and carries its own
 *  `similarity`; order across pairs follows bucket/insertion order. Malformed
 *  pairs are skipped defensively. */
export function nearDuplicatePairs(
  entries: MemoryEntry[],
  threshold = 0.8,
  candidateStatuses: ReadonlySet<MemoryEntry["status"]> = new Set(["active"]),
): NearDuplicatePair[] {
  const candidates = entries.filter((e) => candidateStatuses.has(e.status));
  const buckets = new Map<string, { e: MemoryEntry; tokens: Set<string> }[]>();
  for (const e of candidates) {
    // ROUND-38 — the bucket key is STRUCTURAL (JSON-encoded tuple), never a
    // delimiter-joined string. A space-joined `${type} ${scope} ${project}` is
    // AMBIGUOUS because scope/project may legitimately CONTAIN SPACES
    // (`projectSlugFromPath` does not sanitize, so a checkout at
    // `~/code/my project` yields project `code-my project` — see the same note in
    // render.ts / gate.ts / apply.ts). `("project:a", "b c")` and
    // `("project:a b", "c")` then joined to the SAME key, so entries from
    // DIFFERENT projects were compared as near-duplicates — and this function
    // feeds `planArchival`, which ARCHIVES the losing side of a pair. A collision
    // could therefore archive a memory because of an unrelated project's entry.
    // `JSON.stringify` quotes and escapes each component, so no combination of
    // values can collide. Bucketing SEMANTICS are unchanged: same type + same
    // scope + same project bucket together, `_global` still standing in for a
    // null/absent project.
    const key = JSON.stringify([e.type, e.scope, e.project ?? "_global"]);
    const arr = buckets.get(key) ?? [];
    arr.push({ e, tokens: tokenize(`${textOf(e.title)} ${textOf(e.summary)}`) });
    buckets.set(key, arr);
  }
  const pairs: NearDuplicatePair[] = [];
  for (const group of buckets.values()) {
    for (let i = 0; i < group.length; i++) {
      for (let j = i + 1; j < group.length; j++) {
        try {
          const similarity = jaccard(group[i].tokens, group[j].tokens);
          if (similarity >= threshold) {
            const [a, b] = [group[i].e.id, group[j].e.id].slice().sort() as [string, string];
            pairs.push({ a, b, similarity });
          }
        } catch { /* defensive: skip malformed pair */ }
      }
    }
  }
  return pairs;
}

export function lintMemory(
  memoryIdx: MemoryIndex,
  entityIdx: EntityIndex,
  qaIdx: QaIndex,
  opts: LintOptions,
): LintReport {
  const issues: LintFinding[] = [];
  const suggestions: LintFinding[] = [];

  const memEntries = safeValues<MemoryEntry>(memoryIdx.entries)
    .filter((e) => inScope(e.scope, opts.project));

  for (const e of memEntries) {
    try {
      if (e.status === "active" && e.validTo !== null) {
        // Round-24: the same shared `calendarDate()` the archival planner, the
        // restorer and the read paths use (this check is where those semantics
        // came from — it just kept its own copy of them until now). null ⇒ we
        // cannot read the date at all: report it as malformed, never as expired.
        const vDate = calendarDate(e.validTo);
        if (vDate === null) {
          issues.push({ check: "malformed-date", severity: "warning", layer: "memory", id: e.id,
            detail: `unparseable validTo=${JSON.stringify(e.validTo)}` });
        } else if (vDate <= opts.now) {
          issues.push({ check: "expired", severity: "warning", layer: "memory", id: e.id,
            detail: `active memory expired at validTo=${e.validTo} (now ${opts.now})` });
        }
      }
      if (typeof e.supersedes === "string" && !validEntryExists(memoryIdx.entries, e.supersedes)) {
        issues.push({ check: "dangling-supersedes", severity: "error", layer: "memory", id: e.id,
          detail: `supersedes a memory not in the index`, refs: [e.supersedes] });
      }
      if (typeof e.supersedes === "string" && validEntryExists(memoryIdx.entries, e.supersedes)) {
        const target = (memoryIdx.entries as Record<string, MemoryEntry>)[e.supersedes];
        if (target.status === "active") {
          issues.push({ check: "superseded-conflict", severity: "error", layer: "memory", id: e.id,
            detail: `supersedes ${target.id} but that target is still status=active`, refs: [target.id] });
        }
      }
      const exemptProvenance = e.type === "core" || e.status === "pinned";
      if (!exemptProvenance &&
          e.sourceSessions.length === 0 && e.sourceCommits.length === 0 && e.sourceFiles.length === 0) {
        issues.push({ check: "missing-provenance", severity: "warning", layer: "memory", id: e.id,
          detail: `no sourceSessions/sourceCommits/sourceFiles — origin not traceable` });
      }
      // stale-provenance: evidence gone. A non-core, non-pinned memory whose
      // sourceSessions are NON-empty but NONE of which still matches a session
      // the spool index vouches for means its supporting raw sessions were
      // pruned/deleted (poisoning-persistence probe, #54-era). Only runs when
      // the caller supplies the known-session set.
      //
      // Matching goes through the SHARED, id-form-tolerant `isStaleProvenance`
      // rather than a `.has()` here: memories written by older versions store
      // 8-char SHORT ids while the index stores FULL sessionIds, and exact set
      // membership never matched those (see known-sessions.ts). This check must
      // stay in lockstep with planArchival's Rule 4 — it only warns, but the
      // planner ARCHIVES on the same predicate, and the two have drifted before.
      if (opts.knownSessions && e.type !== "core" && e.status !== "pinned") {
        const ss = Array.isArray(e.sourceSessions) ? e.sourceSessions : [];
        if (ss.length > 0 && isStaleProvenance(ss, opts.knownSessions)) {
          issues.push({ check: "stale-provenance", severity: "warning", layer: "memory", id: e.id,
            detail: `all ${ss.length} sourceSessions absent from the spool index — evidence gone`, refs: ss });
        }
      }
      const gone = opts.driftedFiles?.get(e.id);
      if (gone) {
        issues.push({ check: "drifted-files", severity: "warning", layer: "memory", id: e.id,
          detail: `all ${gone.length} sourceFiles are gone from the local repo`, refs: gone });
      }
      // leaky-content: a machine-specific path, secret, bare commit SHA, email,
      // or GUID sitting in a memory's title/summary. High-severity kinds
      // (home-path/secret) are blocked at write time by leak-scan; this surfaces
      // any that predate the filter, plus the warn-only kinds (SHA/email/GUID)
      // that the writer lets through. Index carries no body, so we scan the two
      // visible fields.
      for (const hit of scanLeaks(`${e.title}\n${e.summary}`)) {
        issues.push({ check: "leaky-content", severity: "warning", layer: "memory", id: e.id,
          detail: `${hit.kind} in title/summary: ${JSON.stringify(hit.sample)}` });
      }
      // Episodic is now the PRIMARY durable per-thread record (the digest
      // receipt that replaced chronicles), so it is NOT flagged stale by age —
      // that would wrongly imply pruning. We still catch a malformed date.
      // (The `promotion-candidate` clustering below still suggests promoting a
      // stable fact out of episodic clusters into semantic/procedural.)
      if (e.status === "active" && e.type === "episodic") {
        const age = daysBetween(opts.now, e.updatedAt);
        if (!isFinite(age)) {
          issues.push({ check: "malformed-date", severity: "warning", layer: "memory", id: e.id,
            detail: `unparseable updatedAt=${JSON.stringify(e.updatedAt)}` });
        }
      }
    } catch {
      const eid = (e && typeof (e as unknown as Record<string, unknown>).id === "string")
        ? (e as unknown as Record<string, unknown>).id as string : "<unknown>";
      issues.push({ check: "malformed-entry", severity: "error", layer: "memory", id: eid,
        detail: `entry has unexpected field types and was skipped (snapshot: ${entrySnapshot(e)})` });
    }
  }

  const dupThreshold = opts.dupThreshold ?? 0.6;
  const active = memEntries.filter((e) => e.status === "active");
  // Round-39: the reported overlap is the matcher's OWN score, not a second
  // computation over raw (uncoerced, unguarded) title/summary — see
  // `NearDuplicatePair.similarity`.
  for (const { a: id0, b: id1, similarity } of nearDuplicatePairs(active, dupThreshold)) {
    issues.push({ check: "duplicate-like", severity: "info", layer: "memory",
      id: id0, detail: `near-duplicate of ${id1} (overlap ${similarity.toFixed(2)})`, refs: [id0, id1] });
  }

  const entEntries = safeValues<EntityPage>(entityIdx.entries)
    .filter((e) => inScope(e.scope, opts.project));
  for (const e of entEntries) {
    try {
      if (Array.isArray(e.sourceMemoryIds)) {
        for (const mid of e.sourceMemoryIds) {
          if (typeof mid !== "string") continue;
          if (!validEntryExists(memoryIdx.entries, mid)) {
            issues.push({ check: "entity-dangling-sourceMemoryId", severity: "warning", layer: "entity",
              id: e.id, detail: `sourceMemoryId not in memory index`, refs: [mid] });
          }
        }
        // An entity page is derived from its source memories: once one of them is
        // archived, superseded or gone, the page may state outdated knowledge.
        // One warning per page; lint never edits it.
        const stale = new Map<string, string>();
        for (const mid of e.sourceMemoryIds) {
          if (typeof mid !== "string") continue;
          const status = validEntryExists(memoryIdx.entries, mid)
            ? (memoryIdx.entries as Record<string, MemoryEntry>)[mid].status : "missing";
          if (status === "archived" || status === "superseded" || status === "missing") stale.set(mid, status);
        }
        if (stale.size > 0) {
          issues.push({ check: "stale-entity", severity: "warning", layer: "entity", id: e.id,
            detail: `derived from ${stale.size} source memor${stale.size === 1 ? "y" : "ies"} no longer current (` +
              [...stale].map(([mid, status]) => `${mid}: ${status}`).join(", ") + `) — review this page`,
            refs: [...stale.keys()] });
        }
      }
      if (Array.isArray(e.relatedEntities)) {
        for (const rid of e.relatedEntities) {
          if (typeof rid !== "string") continue;
          if (!validEntryExists(entityIdx.entries, rid)) {
            issues.push({ check: "entity-unknown-relatedEntity", severity: "warning", layer: "entity",
              id: e.id, detail: `relatedEntity not in entity index`, refs: [rid] });
          }
        }
      }
    } catch {
      const eid = (e && typeof (e as unknown as Record<string, unknown>).id === "string")
        ? (e as unknown as Record<string, unknown>).id as string : "<unknown>";
      issues.push({ check: "malformed-entry", severity: "error", layer: "entity", id: eid,
        detail: `entry has unexpected field types and was skipped (snapshot: ${entrySnapshot(e)})` });
    }
  }

  const qaEntries = safeValues<QaEntry>(qaIdx.entries)
    .filter((e) => inScope(e.scope, opts.project));
  for (const e of qaEntries) {
    try {
      if (Array.isArray(e.sourceMemoryIds)) {
        for (const mid of e.sourceMemoryIds) {
          if (typeof mid !== "string") continue;
          if (!validEntryExists(memoryIdx.entries, mid)) {
            issues.push({ check: "qa-dangling-sourceMemoryId", severity: "warning", layer: "qa",
              id: e.id, detail: `sourceMemoryId not in memory index`, refs: [mid] });
          }
        }
      }
      if (Array.isArray(e.relatedEntities)) {
        for (const rid of e.relatedEntities) {
          if (typeof rid !== "string") continue;
          if (!validEntryExists(entityIdx.entries, rid)) {
            issues.push({ check: "qa-unknown-relatedEntity", severity: "warning", layer: "qa",
              id: e.id, detail: `relatedEntity not in entity index`, refs: [rid] });
          }
        }
      }
      const expectProject = e.scope.startsWith("project:") ? e.scope.slice("project:".length) : null;
      if (expectProject !== e.project) {
        issues.push({ check: "qa-scope-leak", severity: "error", layer: "qa", id: e.id,
          detail: `scope=${e.scope} implies project=${JSON.stringify(expectProject)} but stored project=${JSON.stringify(e.project)}` });
      }
    } catch {
      const eid = (e && typeof (e as unknown as Record<string, unknown>).id === "string")
        ? (e as unknown as Record<string, unknown>).id as string : "<unknown>";
      issues.push({ check: "malformed-entry", severity: "error", layer: "qa", id: eid,
        detail: `entry has unexpected field types and was skipped (snapshot: ${entrySnapshot(e)})` });
    }
  }

  const clusterMin = opts.clusterMin ?? 2;
  const epis = active.filter((e) => e.type === "episodic");
  const byEntity = new Map<string, MemoryEntry[]>();
  for (const e of epis) {
    if (!Array.isArray(e.entities)) continue;
    for (const tok of e.entities) {
      if (typeof tok !== "string") continue;   // skip non-string tokens in a corrupt index
      const key = `${e.project ?? "_global"}::${tok.toLowerCase()}`;
      const arr = byEntity.get(key) ?? [];
      arr.push(e);
      byEntity.set(key, arr);
    }
  }
  const seenClusters = new Set<string>();
  for (const group of byEntity.values()) {
    const ids = [...new Set(group.map((e) => e.id))].sort();
    if (ids.length < clusterMin) continue;
    const sig = ids.join("|");
    if (seenClusters.has(sig)) continue;
    seenClusters.add(sig);
    suggestions.push({ check: "promotion-candidate", severity: "info", layer: "memory",
      id: ids[0], detail: `${ids.length} episodic entries share an entity — consider promoting a stable fact to semantic/procedural (agent decides)`, refs: ids });
  }

  return {
    generatedAt: opts.generatedAt ?? opts.now,
    counts: { issues: issues.length, suggestions: suggestions.length },
    issues,
    suggestions,
  };
}
