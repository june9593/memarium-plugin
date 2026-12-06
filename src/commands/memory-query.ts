import { readFileSync } from "node:fs";
import { readPluginConfig } from "../spool/plugin-config.js";
import { loadSessionTimes } from "../memory/evidence-time.js";
import { resolveProjectFromCwd, resolveProjectFromCwdWithIndex } from "../_shared/project-resolve.js";
import { loadIndex } from "../_shared/index-store.js";
import { resolveMemoryView, resolveEntryAbsPath, type MemoryView } from "../memory/source-resolver.js";
import { scoreMemories, isArchived, usedIds, type ScoredMemory } from "../memory/score.js";
import { loadUsage, bumpUsage, overlayUsage } from "../memory/usage-store.js";
import { framedJson } from "../spool/writer.js";
// R2 cold-storage valve — SHARED with `recall` (src/memory/cold-pass.ts) so both
// primary recall surfaces honour archival's "wrongly-archived resurfaces on
// demand" guarantee identically.
import { runColdPass, renderColdHints, isContentHit, type ColdStorageHit } from "../memory/cold-pass.js";
import type { MemoryEntry, MemoryType } from "../memory/types.js";

export interface MemoryQueryOptions { cwd?: string; project?: string; type?: string; q?: string; dedupCheck?: boolean; input?: string; }

export type { ColdStorageHit };

/** The fields a reader uses to choose an entry and open it. */
export type QueryEntry = Pick<MemoryEntry, "id" | "type" | "scope" | "title" | "summary" | "path" | "status" | "trust" | "updatedAt">
  & Partial<Pick<MemoryEntry, "supersedes" | "validTo">>;
export interface QueryHit { entry: QueryEntry; score: number; whyRecalled: string }

const SECTIONS = ["core", "procedures", "semantic", "untrustedSemantic", "episodes", "conflicts"] as const;
type Section = typeof SECTIONS[number];

export interface MemoryQueryResult extends Record<Section, QueryHit[]> {
  project: string | null;
  coldStorage: ColdStorageHit[];
  /** `truncated`: how many entries each section left out past its first SECTION_LIMIT. */
  meta: { total: number; project: string | null; truncated: Partial<Record<Section, number>> };
}

/** Entries per section; the rest are counted in meta.truncated. */
const SECTION_LIMIT = 10;

function queryHit(entry: MemoryEntry, score: number, whyRecalled: string): QueryHit {
  const { id, type, scope, title, summary, path, status, trust, updatedAt, supersedes, validTo } = entry;
  return {
    entry: { id, type, scope, title, summary, path, status, trust, updatedAt,
      ...(supersedes ? { supersedes } : {}), ...(validTo ? { validTo } : {}) },
    score: Math.round(score * 10) / 10, whyRecalled,
  };
}

function isType(s: string | undefined): MemoryType | null {
  const ok = ["core", "semantic", "episodic", "procedural"];
  return s && ok.includes(s) ? (s as MemoryType) : null;
}

const DEDUP_TOP_N = 5;
const DEDUP_DECIDE = "Pick one for the item you are about to write. store: none of these says it; write it under a new id. " +
  "update: one says the same thing with a value that changed; rewrite that entry under its id. " +
  "merge: it adds to one of these; write the combined entry under that id. " +
  "update and merge keep the entry's sourceSessions and add the session that shows the change. " +
  "skip: one already covers it; write nothing (facts only, never an episodic). A core/procedural/pinned entry changes only through memory-propose.";

export type DedupCandidate = Pick<MemoryEntry, "id" | "type" | "scope" | "title" | "summary" | "status"> & { path: string | null };

export interface DedupCheckResult {
  project: string | null;
  query: string;
  candidates: DedupCandidate[];
  decide: string;
  note?: string;
}

/** `--dedup-check --input`: results in input order (an item with an `id` is
 *  named by it, one without by its `query`); items past the size budget are
 *  named in `unchecked` (id, or `#<index>`) for another call. */
export interface DedupBatchResult {
  project: string | null;
  results: Array<{ id?: string; query?: string; type?: MemoryType; candidates: DedupCandidate[]; note?: string }>;
  unchecked?: string[];
  decide: string;
  note?: string;
}

/** A batch prints at most this many UTF-8 bytes (so as many characters at
 *  most): Claude Code cuts Bash output near 30,000 characters, which would drop
 *  the closing frame. */
const BATCH_CHAR_BUDGET = 24_000;
/** Batch candidates' summaries are cut to this many characters. */
const BATCH_SUMMARY_MAX = 200;
const clipSummary = (s: string) => { const cp = Array.from(s); return cp.length > BATCH_SUMMARY_MAX ? cp.slice(0, BATCH_SUMMARY_MAX).join("") + "…" : s; };

const UNSCOPED_NOTE = "the cwd is not a synced project, so only global/user entries were compared; pass --project <slug>";

/** The DEDUP_TOP_N current entries most like `query`, most shared words first;
 *  see memoryDedupCheckCmd. Shared by the single and batch forms. */
function dedupCandidates(view: MemoryView, project: string | null, query: string, type: MemoryType | null, now: string): DedupCandidate[] {
  const shared = (s: ScoredMemory) => Number(/keyword×(\d+)/.exec(s.whyRecalled)?.[1] ?? 0);
  return scoreMemories(Object.values(view.entries), { project, text: query, type, now })
    .filter((s) => shared(s) > 0 && (type === "episodic" || s.entry.type !== "episodic")
      && (project !== null || s.entry.scope === "global" || s.entry.scope === "user"))
    .sort((a, b) => shared(b) - shared(a) || b.score - a.score)
    .slice(0, DEDUP_TOP_N)
    .map(({ entry: e }) => ({ id: e.id, type: e.type, scope: e.scope, title: e.title, summary: e.summary, status: e.status, path: resolveEntryAbsPath(view, e.id) }));
}

/** Before a write: the current entries most like `--q` (its title and summary),
 *  most shared words first. Episodic threads are left out unless asked for with
 *  --type episodic: facts are what get written twice. Without a resolved project
 *  only global/user entries are compared, never another project's. Read-only:
 *  records no usage, since nothing was recalled for use. */
export async function memoryDedupCheckCmd(opts: MemoryQueryOptions): Promise<DedupCheckResult> {
  const cfg = readPluginConfig();
  const project = opts.project?.trim() || resolveProjectFromCwd(opts.cwd ?? process.cwd(), cfg.repoPath);
  const view = resolveMemoryView(cfg.repoPath);
  const query = (opts.q ?? "").trim();
  const candidates = dedupCandidates(view, project, query, isType(opts.type), new Date().toISOString().slice(0, 10));
  const note = !query ? "pass --q with the new item's title and summary"
    : project === null ? UNSCOPED_NOTE : undefined;
  const result: DedupCheckResult = { project, query, candidates, decide: DEDUP_DECIDE, ...(note ? { note } : {}) };
  process.stdout.write(framedJson("recall", result));
  return result;
}

/** The input file of `--dedup-check --input`: a JSON array of `{ id?, q, type? }`,
 *  or `{ items: [...] }`. `id` is echoed back; `type` falls back to --type. */
function readDedupItems(path: string): Array<{ id?: string; q: string; type?: string }> {
  let parsed: unknown;
  try { parsed = JSON.parse(readFileSync(path, "utf8")); }
  catch (e) { throw new Error(`memory-query: --input ${path} is not readable JSON (${e instanceof Error ? e.message : String(e)})`); }
  const list = Array.isArray(parsed) ? parsed
    : parsed && typeof parsed === "object" && Array.isArray((parsed as { items?: unknown }).items) ? (parsed as { items: unknown[] }).items
    : null;
  if (!list) throw new Error("memory-query: --input must hold a JSON array of { id?, q, type? } or { items: [...] }");
  return list.map((it, i) => {
    const o = it !== null && typeof it === "object" ? it as { id?: unknown; q?: unknown; type?: unknown } : {};
    if (typeof o.q !== "string") throw new Error(`memory-query: --input item ${i} needs a string q`);
    return { ...(typeof o.id === "string" ? { id: o.id } : {}), q: o.q, ...(typeof o.type === "string" ? { type: o.type } : {}) };
  });
}

/** `--dedup-check --input`: the single check for every item, over one load of
 *  the memory view, printed as one framed JSON object. Records no usage. */
export async function memoryDedupBatchCmd(opts: MemoryQueryOptions & { input: string }): Promise<DedupBatchResult> {
  const items = readDedupItems(opts.input);
  const cfg = readPluginConfig();
  const project = opts.project?.trim() || resolveProjectFromCwd(opts.cwd ?? process.cwd(), cfg.repoPath);
  const view = resolveMemoryView(cfg.repoPath);
  const now = new Date().toISOString().slice(0, 10);
  const tail = { decide: DEDUP_DECIDE, ...(project === null ? { note: UNSCOPED_NOTE } : {}) };
  // Whole results in input order while they fit, with room kept to name every item as unchecked.
  let room = BATCH_CHAR_BUDGET - Buffer.byteLength(framedJson("recall", { project, results: [], unchecked: items.map((it, i) => it.id ?? `#${i}`), ...tail }));
  const results: DedupBatchResult["results"] = [], unchecked: string[] = [];
  for (const [i, it] of items.entries()) {
    const query = it.q.trim();
    const type = isType(it.type ?? opts.type);
    const r = { ...(it.id !== undefined ? { id: it.id } : { query }), ...(type ? { type } : {}),
      candidates: dedupCandidates(view, project, query, type, now).map((c) => ({ ...c, summary: clipSummary(c.summary) })),
      ...(query ? {} : { note: "pass q with the new item's title and summary" }) };
    const size = Buffer.byteLength(JSON.stringify(r)) + 1;
    if (unchecked.length > 0 || size > room) { unchecked.push(it.id ?? `#${i}`); continue; }
    results.push(r); room -= size;
  }
  const result: DedupBatchResult = { project, results, ...(unchecked.length > 0 ? { unchecked } : {}), ...tail };
  process.stdout.write(framedJson("recall", result));
  return result;
}

// Only content-hit results are recorded as an "access" (see cold-pass.ts for the
// marker list) — bumping baseline entries would let an unrelated query (e.g.
// "kubernetes helm") slowly inflate high-importance memories and poison local
// preference.
const BUMP_TOP_N = 5;

export async function memoryQueryCmd(opts: MemoryQueryOptions): Promise<MemoryQueryResult> {
  const cfg = readPluginConfig();
  const cwd = opts.cwd ?? process.cwd();
  const named = opts.project?.trim();
  const spool = named ? undefined : loadIndex(cfg.repoPath); // parsed once: project + session times
  const project = named || resolveProjectFromCwdWithIndex(cwd, spool!.entries);
  // Merge local + aggregated-overlay memory (P0b) so recall sees sibling-device
  // memory. Read-only; writes stay local; pending proposals (outside the repo)
  // are excluded for free; superseded kept (conflicts block needs them).
  const view = resolveMemoryView(cfg.repoPath);
  const entries = Object.values(view.entries);
  const now = new Date().toISOString().slice(0, 10);

  // Overlay device-local usage onto the in-memory entries BEFORE scoring, so
  // accessCount/lastAccess affect ranking. This runs on EVERY path (incl. the
  // empty-q load used by /memarium-context) — overlay is read-only and
  // never persisted back to the synced index. (Bumping is separate; see below.)
  const usage = loadUsage(cfg.repoPath);
  overlayUsage(entries, usage);

  const sessionTimes = loadSessionTimes(cfg.repoPath, { localIndex: spool });
  const scoreQuery = {
    project, text: opts.q ?? "", type: isType(opts.type), now, sessionTimes,
  };
  const scored = scoreMemories(entries, scoreQuery);

  const byType = (t: MemoryType): ScoredMemory[] => scored.filter((s) => s.entry.type === t);

  // Archived is out of recall on ALL read surfaces — exclude it here too. An
  // entry archived via the "expired" rule keeps validTo !== null, so without this
  // guard it would still match the time-bounded rule and leak into every payload's
  // conflicts section (the R2 cold-storage valve is the ONLY archived read path).
  // Scoped like the other sections: global/user, plus the resolved project's own.
  // Narrowed by --type like the other sections. With --q, the conflicts the
  // query hits come first, in relevance order; the rest follow newest first.
  const inScope = (e: MemoryEntry) => e.scope === "global" || e.scope === "user" || (project !== null && e.scope === `project:${project}`);
  const relevance = new Map<string, number>();
  if ((opts.q ?? "").trim() !== "") scored.forEach((s, i) => { if (isContentHit(s)) relevance.set(s.entry.id, i); });
  const rank = (e: MemoryEntry) => relevance.get(e.id) ?? Infinity;
  const conflicts = entries
    .filter((e) => !isArchived(e) && inScope(e) && (scoreQuery.type === null || e.type === scoreQuery.type)
      && (e.status === "superseded" || e.supersedes !== null || e.validTo !== null))
    .sort((a, b) => (rank(a) - rank(b) || 0) || String(b.updatedAt).localeCompare(String(a.updatedAt)) || String(a.id).localeCompare(String(b.id)))
    .map((e) => queryHit(e, 0,
      e.status === "superseded" ? "superseded"
      : e.supersedes !== null ? "supersedes-other"
      : "time-bounded"));

  // Split semantic by trust (#23): only `trusted` semantic is shown as plain
  // "Project facts"; untrusted/unknown semantic goes in a SEPARATE group so the
  // skill can surface it flagged ("⚠️ unverified source — don't treat as fact")
  // instead of silently mixing it in. Same split the primer auto-injection uses.
  const semanticAll = byType("semantic");
  const isTrusted = (s: ScoredMemory): boolean => (s.entry.trust ?? "unknown") === "trusted";

  // R2 resurrect valve (READ ONLY): if the active recall produced few
  // content-matched hits, surface the top strongly-matching ARCHIVED entries.
  // Shared with `recall` — see src/memory/cold-pass.ts for the gate, the scope/
  // type filtering and the trust handling. NEVER writes/mutates status. Passes
  // `view.entries` (the KEYED map) so each hit's origin resolves under the same
  // key `view.sources` is keyed with, never the row's untrusted `id`.
  //
  // SCOPE (round-34, SECURITY): SKIPPED when the cwd resolved to NO project.
  // `memory-query` has no `--all` escape hatch and `--project` only names one
  // project, so `project === null` here means exactly one thing — this cwd is
  // not a synced project and none was named — and
  // a null project means WHOLE STORE to the cold pass (`inScope` is true for
  // everything). Running /memarium-context from an unsynced directory therefore
  // used to surface every OTHER project's archived memory, complete with a
  // restore command per hit. Fail closed instead; the primary pass agrees about
  // scope by construction (same `scoreQuery`), and its own results already carry
  // `meta.project: null` so the skill knows the recall wasn't project-scoped.
  const cwdUnresolved = project === null;
  const coldStorage: ColdStorageHit[] = cwdUnresolved ? [] : runColdPass({
    entries: view.entries, scored, query: scoreQuery, sources: view.sources,
  });

  const hits = (list: ScoredMemory[]) => list.map((s) => queryHit(s.entry, s.score, s.whyRecalled));
  const full: Record<Section, QueryHit[]> = {
    core: hits(byType("core")),
    procedures: hits(byType("procedural")),
    semantic: hits(semanticAll.filter(isTrusted)),
    untrustedSemantic: hits(semanticAll.filter((s) => !isTrusted(s))),
    episodes: hits(byType("episodic")),
    conflicts,
  };
  const truncated: Partial<Record<Section, number>> = {};
  for (const s of SECTIONS) if (full[s].length > SECTION_LIMIT) truncated[s] = full[s].length - SECTION_LIMIT;
  const payload: MemoryQueryResult = {
    project,
    core: full.core.slice(0, SECTION_LIMIT),
    procedures: full.procedures.slice(0, SECTION_LIMIT),
    semantic: full.semantic.slice(0, SECTION_LIMIT),
    untrustedSemantic: full.untrustedSemantic.slice(0, SECTION_LIMIT),
    episodes: full.episodes.slice(0, SECTION_LIMIT),
    conflicts: full.conflicts.slice(0, SECTION_LIMIT),
    coldStorage,
    meta: { total: scored.length, project, truncated },
  };
  process.stdout.write(framedJson("recall", payload));

  // Human hint for cold storage → stderr, so the JSON on stdout stays a clean
  // machine payload for the skill (memory-query is consumed as JSON). Lines are
  // rendered by the shared cold pass so `recall` prints the identical hint.
  for (const line of renderColdHints(coldStorage)) console.error(line);

  // BUMP (the ONLY write side effect) — only on a real recall: non-empty query
  // AND a content hit. Take the top BUMP_TOP_N content-hit, finite-scored
  // results (scored is already sorted desc). Empty-q refreshes and pure
  // scope/importance/recency baseline hits never bump. Writes the local sidecar
  // only — never the synced index. Best-effort: usage tracking must never break
  // recall, so any sidecar write failure is swallowed.
  if ((opts.q ?? "").trim() !== "") {
    try {
      const bumpIds = usedIds(
        scored.filter((s) => Number.isFinite(s.score) && isContentHit(s)).map((s) => ({
          id: s.entry.id, whyRecalled: s.whyRecalled, title: s.entry.title, summary: s.entry.summary, entities: s.entry.entities,
        })),
        opts.q ?? "", BUMP_TOP_N);
      bumpUsage(cfg.repoPath, bumpIds, now);
    } catch { /* usage is non-essential telemetry; never fail a recall over it */ }
  }

  return payload;
}

