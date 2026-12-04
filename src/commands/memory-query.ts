import { readPluginConfig } from "../spool/plugin-config.js";
import { loadSessionTimes } from "../memory/evidence-time.js";
import { resolveProjectFromCwd } from "../_shared/project-resolve.js";
import { resolveMemoryView, resolveEntryAbsPath } from "../memory/source-resolver.js";
import { scoreMemories, isArchived, usedIds, type ScoredMemory } from "../memory/score.js";
import { loadUsage, bumpUsage, overlayUsage } from "../memory/usage-store.js";
import { renderPrimer } from "../memory/primer.js";
// R2 cold-storage valve — SHARED with `recall` (src/memory/cold-pass.ts) so both
// primary recall surfaces honour archival's "wrongly-archived resurfaces on
// demand" guarantee identically.
import { runColdPass, renderColdHints, isContentHit, type ColdStorageHit } from "../memory/cold-pass.js";
import type { MemoryEntry, MemoryType } from "../memory/types.js";

export interface MemoryQueryOptions { cwd?: string; project?: string; type?: string; q?: string; dedupCheck?: boolean; }

export type { ColdStorageHit };

export interface MemoryQueryResult {
  project: string | null;
  primer: string;
  core: ScoredMemory[];
  procedures: ScoredMemory[];
  semantic: ScoredMemory[];
  untrustedSemantic: ScoredMemory[];
  episodes: ScoredMemory[];
  conflicts: { entry: MemoryEntry; score: number; whyRecalled: string }[];
  coldStorage: ColdStorageHit[];
  meta: { total: number; project: string | null };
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

export interface DedupCheckResult {
  project: string | null;
  query: string;
  candidates: Array<Pick<MemoryEntry, "id" | "type" | "title" | "summary" | "status"> & { path: string | null }>;
  decide: string;
  note?: string;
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
  const type = isType(opts.type);
  const shared = (s: ScoredMemory) => Number(/keyword×(\d+)/.exec(s.whyRecalled)?.[1] ?? 0);
  const candidates = scoreMemories(Object.values(view.entries), { project, text: query, type, now: new Date().toISOString().slice(0, 10) })
    .filter((s) => shared(s) > 0 && (type === "episodic" || s.entry.type !== "episodic")
      && (project !== null || s.entry.scope === "global" || s.entry.scope === "user"))
    .sort((a, b) => shared(b) - shared(a) || b.score - a.score)
    .slice(0, DEDUP_TOP_N)
    .map(({ entry: e }) => ({ id: e.id, type: e.type, title: e.title, summary: e.summary, status: e.status, path: resolveEntryAbsPath(view, e.id) }));
  const note = !query ? "pass --q with the new item's title and summary"
    : project === null ? "the cwd is not a synced project, so only global/user entries were compared; pass --project <slug>" : undefined;
  const result: DedupCheckResult = { project, query, candidates, decide: DEDUP_DECIDE, ...(note ? { note } : {}) };
  process.stdout.write(JSON.stringify(result, null, 2) + "\n");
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
  const project = opts.project?.trim() || resolveProjectFromCwd(cwd, cfg.repoPath);
  // Merge local + aggregated-overlay memory (P0b) so recall sees sibling-device
  // memory. Read-only; writes stay local; pending proposals (outside the repo)
  // are excluded for free; superseded kept (conflicts block needs them).
  const view = resolveMemoryView(cfg.repoPath);
  const entries = Object.values(view.entries);
  const now = new Date().toISOString().slice(0, 10);

  // Overlay device-local usage onto the in-memory entries BEFORE scoring, so
  // accessCount/lastAccess affect ranking. This runs on EVERY path (incl. the
  // empty-q primer refresh used by /memarium-context) — overlay is read-only and
  // never persisted back to the synced index. (Bumping is separate; see below.)
  const usage = loadUsage(cfg.repoPath);
  overlayUsage(entries, usage);

  const sessionTimes = loadSessionTimes(cfg.repoPath);
  const scoreQuery = {
    project, text: opts.q ?? "", type: isType(opts.type), now, sessionTimes,
  };
  const scored = scoreMemories(entries, scoreQuery);

  const byType = (t: MemoryType): ScoredMemory[] => scored.filter((s) => s.entry.type === t);

  // primer: render on query so it always reflects current memory (merged view).
  // We do NOT persist it to memory/_primer/<project>.md anymore — memory-primer
  // renders live from the same merged view, so a written file would just be a
  // stale, local-only snapshot of a cross-device render (P0b detail B).
  let primer = "";
  if (project) {
    primer = renderPrimer(project, entries, { sessionTimes });
  }

  // Archived is out of recall on ALL read surfaces — exclude it here too. An
  // entry archived via the "expired" rule keeps validTo !== null, so without this
  // guard it would still match the time-bounded rule and leak into every payload's
  // conflicts section (the R2 cold-storage valve is the ONLY archived read path).
  const conflicts = entries
    .filter((e) => !isArchived(e) && (e.status === "superseded" || e.supersedes !== null || e.validTo !== null))
    .map((e) => ({
      entry: e,
      score: 0,
      whyRecalled:
        e.status === "superseded" ? "superseded"
        : e.supersedes !== null ? "supersedes-other"
        : "time-bounded",
    }));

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

  const payload: MemoryQueryResult = {
    project,
    primer,
    core: byType("core"),
    procedures: byType("procedural"),
    semantic: semanticAll.filter(isTrusted),
    untrustedSemantic: semanticAll.filter((s) => !isTrusted(s)),
    episodes: byType("episodic"),
    conflicts,
    coldStorage,
    meta: { total: scored.length, project },
  };
  process.stdout.write(JSON.stringify(payload, null, 2) + "\n");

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

