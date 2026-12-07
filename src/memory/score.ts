import type { MemoryEntry, MemoryType } from "./types.js";
import { calendarDate, epochMs } from "./dates.js";
import { rankingTime, type SessionTimes } from "./evidence-time.js";
import { asciiWords, hanPairs, tokenize, codeSignalMatcher, CODE_SIGNAL_BONUS } from "./tokenize.js";

export interface MemoryQuery {
  project: string | null;   // cwd project slug
  text: string;             // free-text query (may be "")
  type: MemoryType | null;  // optional type filter
  now: string;              // ISO date for validTo comparison
  files?: string[];         // optional file paths in play
  commits?: string[];       // optional commit shas in play
  /** Spool observation times. When given, recency uses the write time capped
   *  at the verified observation time, so a late import of an old observation
   *  does not rank as recent. Absent → recency uses updatedAt as before. */
  sessionTimes?: SessionTimes;
  /** Ids whose recorded source files are all gone from the local repo. Their
   *  score is scaled by DRIFT_FACTOR, so a current memory outranks them while
   *  a query that names one still finds it. Absent → no change. */
  driftedIds?: ReadonlySet<string>;
}

/** Score kept by a memory whose source files are gone (see driftedIds). */
const DRIFT_FACTOR = 0.7;

export interface ScoredMemory {
  entry: MemoryEntry;
  score: number;
  whyRecalled: string;
}

/** Coerce a possibly-missing/NaN numeric field to a finite number (default 0).
 *  Defends the scorer against indexes whose entries lack a numeric field — one
 *  NaN term would otherwise propagate through `score` and corrupt the sort. */
function num(v: unknown, dflt = 0): number {
  return typeof v === "number" && isFinite(v) ? v : dflt;
}

/** Coerce a possibly-malformed COLLECTION field to an array (non-array → []).
 *  The index is read LENIENTLY on every read surface, so a parseable-but-
 *  malformed row (`entities: {}`, `sourceFiles: "src/a.ts"`, a missing key) does
 *  reach the ranker. Unguarded `.join()` / `.filter()` on such a value THROWS —
 *  and `scoreArchived` feeds EVERY archived row straight in, so ONE corrupt
 *  archived row would break `/memarium-recall` and `memory-query` entirely.
 *  That is worse than the equivalent write-path cases (which fail closed on a
 *  single command): recall is the primary user-facing READ. Ranking must
 *  DEGRADE — the corrupt row simply contributes no keyword/file/commit overlap —
 *  never abort. For a well-formed array this is the identity, so scoring and
 *  ordering of healthy rows are unchanged. */
function asArray(v: unknown): string[] {
  return Array.isArray(v) ? v : [];
}

type KeywordFields = Pick<MemoryEntry, "title" | "summary" | "entities">;

/** The text the keyword term scores: title, summary and entities. */
function keywordText(e: KeywordFields): string {
  const str = (v: unknown) => (typeof v === "string" ? v : "");
  return `${str(e.title)} ${str(e.summary)} ${asArray(e.entities).join(" ")}`;
}

/** The query's ASCII words (identifiers, English words), lower-cased. */
export function asciiQueryWords(text: string): Set<string> {
  return new Set(asciiWords(text));
}

/** Whether the entry's keyword text contains one of `words`. The cold-storage
 *  gate uses this to tell a live hit on the query's identifier from one made
 *  only of Chinese character pairs. */
export function matchesAnyAsciiWord(e: KeywordFields, words: Set<string>): boolean {
  return asciiWords(keywordText(e)).some((t) => words.has(t));
}

/** Chinese question words, modals, pronouns and connectives. A memory that
 *  shares only these with the query (怎么, 才能, 之前…) was not used, so usage
 *  counting drops them from the query before comparing character pairs. Ranking
 *  does not use this list. */
const CJK_FUNCTION_WORDS = new Set([
  "为什么", "怎么样", "有没有", "是不是", "会不会", "要不要", "能不能",
  "怎么", "怎样", "如何", "什么", "为何", "哪些", "哪个", "哪里", "是否", "能否",
  "可以", "能够", "才能", "需要", "应该",
  "之前", "以前", "上次", "之后", "以后", "时候", "现在", "已经", "一下", "一直", "然后",
  "我们", "你们", "他们", "这个", "那个", "这些", "那些", "这样", "那样", "这里", "那里",
  "如果", "但是", "因为", "所以", "或者", "还是", "而且", "并且",
]);

const FUNCTION_WORD_MAX = Math.max(...[...CJK_FUNCTION_WORDS].map((w) => w.length));
const Segmenter = (globalThis as { Intl?: { Segmenter?: typeof Intl.Segmenter } }).Intl?.Segmenter;
const WORD_SEGMENTER = Segmenter ? new Segmenter("zh", { granularity: "word" }) : null;

/** The query's Chinese character pairs after dropping function words. A
 *  function word must start and end on word boundaries, and may span several
 *  segments (ICU splits 有没有 as 有|没有). Matching whole segments, not
 *  substrings, keeps 统一下单 intact even though it contains 一下. Without a
 *  segmenter nothing is dropped. */
function contentHanPairs(queryText: string): string[] {
  if (!WORD_SEGMENTER) return hanPairs(queryText);
  const segs = Array.from(WORD_SEGMENTER.segment(queryText), (s) => s.segment);
  let text = "";
  for (let i = 0; i < segs.length;) {
    let end = -1;
    let joined = "";
    for (let j = i; j < segs.length && joined.length < FUNCTION_WORD_MAX; j++) {
      joined += segs[j];
      if (CJK_FUNCTION_WORDS.has(joined)) end = j;
    }
    if (end >= 0) { text += " "; i = end + 1; } else { text += segs[i]; i += 1; }
  }
  return hanPairs(text);
}

const QUOTE_MARKS: [string, string][] = [["「", "」"], ["『", "』"], ["“", "”"], ["‘", "’"], ["《", "》"], ['"', '"'], ["'", "'"], ["`", "`"]];
/** One pattern per kind of quote; matching left to right pairs each opening
 *  mark with the next closing one, so `"主库"测试"备库"` quotes 主库 and 备库,
 *  never the 测试 between them. */
const QUOTE_PATTERNS = QUOTE_MARKS.map(([l, r]) => new RegExp(`${l}([^${l}${r}]*)${r}`, "gu"));
/** Task markers that introduce a topic: "TODO：去重". Other prefixes such as
 *  "SQLite：" scope the query rather than label it. */
const TASK_LABEL = /^\s*(?:todo|fixme)\s*[:：]/iu;

/** Lower-cased, with whitespace and punctuation trimmed from both ends only. */
const trimEdges = (s: string) => s.toLowerCase().replace(/^[\s\p{P}]+|[\s\p{P}]+$/gu, "");

/** Whether the query names the memory: its title or a Chinese entity name is
 *  the whole query, the whole topic after TODO： or FIXME：, or the whole of a
 *  quotation in the query. A quotation is compared with the name as written,
 *  ignoring only whitespace at either end (「 回滚？ 」 names 回滚？; 「回滚」 and
 *  「测试仪」 do not). A name that merely occurs inside a longer query (数据 in
 *  数据库, 测试 in 怎样测试重连逻辑, 现在 in 现在怎样排查) does not count. */
function namedByQuery(e: KeywordFields, queryText: string): boolean {
  const query = trimEdges(queryText);
  const label = TASK_LABEL.exec(queryText);
  const topic = label ? trimEdges(queryText.slice(label[0].length)) : null;
  const quotes = QUOTE_PATTERNS.flatMap((re) => Array.from(queryText.matchAll(re), (m) => m[1]!.trim().toLowerCase()));
  return [e.title, ...asArray(e.entities)].some((raw) => {
    if (typeof raw !== "string" || hanPairs(raw).length === 0) return false;
    const name = trimEdges(raw);
    return name === query || name === topic || quotes.includes(raw.trim().toLowerCase());
  });
}

export interface UsageCandidate extends KeywordFields { id: string; whyRecalled: string }

/** Which content hits a query records as used (accessCount, and so the
 *  never-used archival rule): the real matches among the first `limit` of
 *  `hits`, the ranked content hits. Each hit is judged on its own evidence. A
 *  file or commit hit counts, and so does a keyword hit on one of the query's
 *  ASCII words, or a memory the query names by its title or a Chinese entity
 *  (现在时 → 现在时, TODO：去重 → 去重, 「测试」 → 测试; see namedByQuery). Otherwise Chinese is compared on
 *  character pairs after function words are dropped: a hit needs two of them,
 *  or, for a query with no ASCII words, its only one. Beside an English word a
 *  lone pair is a side word: 恢复字体设置 is not recorded for SQLite 怎么恢复. */
export function usedIds(hits: UsageCandidate[], queryText: string, limit: number): string[] {
  const words = asciiWords(queryText);
  const pairs = new Set(contentHanPairs(queryText));
  return hits.slice(0, limit).filter((h) => {
    if (h.whyRecalled.includes("file×") || h.whyRecalled.includes("commit×")) return true;
    const hay = new Set(tokenize(keywordText(h)));
    if (words.some((w) => hay.has(w))) return true;
    if (namedByQuery(h, queryText)) return true;
    let matched = 0;
    for (const pair of pairs) if (hay.has(pair)) matched++;
    return matched >= 2 || (matched === 1 && pairs.size === 1 && words.length === 0);
  }).map((h) => h.id);
}

/** Max score contribution from `importance`. Keeps it a secondary boost (file/
 *  commit/pinned tier) that can't outrank a keyword content match (+5). */
const IMPORTANCE_CAP = 3;

/** Single source of truth for "is this entry archived?". The archival invariant
 *  is "archived is out of recall", so every read surface that excludes archived
 *  (recall's isEligible, primer, memory-query's conflicts, entity-query's
 *  referencing lookup) checks the SAME predicate — a stray `status === "archived"`
 *  literal that gets forgotten at one site is exactly how archived leaked back
 *  into recall-adjacent reads. */
export function isArchived(e: MemoryEntry): boolean {
  return e.status === "archived";
}

function isEligible(e: MemoryEntry, q: MemoryQuery): boolean {
  if (e.status === "superseded" || isArchived(e)) return false;
  // Round-24: expiry is a CALENDAR-DATE compare through the shared helper, not a
  // raw string compare. Lexically, an ISO TIMESTAMP sorts AFTER the same day's
  // plain `YYYY-MM-DD`, so a same-day-expiring entry stayed recallable here while
  // planArchival/memory-lint already called it expired — and `validTo: ""` sorted
  // BEFORE any date and was dropped as "expired" though it is merely malformed.
  // A validTo we cannot parse yields null and is never treated as expired.
  const validToDate = calendarDate(e.validTo);
  if (validToDate !== null && validToDate <= (calendarDate(q.now) ?? q.now)) return false;
  if (q.type && e.type !== q.type) return false;
  // scope: global/user always eligible; project-scoped only for the cwd project
  if (e.scope === "global" || e.scope === "user") return true;
  if (q.project && e.scope === `project:${q.project}`) return true;
  // Project-scoped entries from OTHER projects are excluded when a cwd project
  // is set (return false below). They're only eligible when there's no cwd
  // project at all (q.project === null), in which case everything is eligible.
  return q.project === null;
}

export function scoreMemories(entries: MemoryEntry[], q: MemoryQuery): ScoredMemory[] {
  return rankMemories(entries.filter((e) => isEligible(e, q)), q);
}

/** Score ONLY archived entries (for the R2 cold-storage valve). Same ranking as
 *  scoreMemories, but the eligibility is inverted to status === "archived"
 *  (bypassing isEligible entirely). Pure — no mutation of `entries`. */
export function scoreArchived(entries: MemoryEntry[], q: MemoryQuery): ScoredMemory[] {
  return rankMemories(entries.filter(isArchived), q);
}

/** Shared ranking body: scores every entry in `list` and returns them sorted by
 *  score desc (id localeCompare tiebreak). The eligibility filter is the
 *  caller's concern — scoreMemories passes eligible entries, scoreArchived
 *  passes archived-only. Keeps keyword/scope/file/commit/recency/importance +
 *  the pinned boost all in one place so both entry points rank identically. */
function rankMemories(list: MemoryEntry[], q: MemoryQuery): ScoredMemory[] {
  const qTokens = new Set(tokenize(q.text));
  const codeHits = codeSignalMatcher(q.text);
  const out: ScoredMemory[] = [];
  // Round-20: DROP rows with no usable `id` before ranking them. The lenient
  // index reader can hand us a row whose `id` key is missing, empty, or not a
  // string; round-19 stopped such a row from THROWING in the sort tiebreak, but
  // it still RANKED it. A row without an id can never be ACTED on — cold
  // results are restored by `memory-unarchive <id>`, and every recall surface
  // cites the id — so in the cold path it would consume one of the three
  // COLD_TOP_K slots, hide a valid archived match, and render a restore hint
  // naming `undefined`. The same holds on the primary path (an id-less hit is
  // uncitable and unfollowable there too), so the filter lives here, in the
  // shared body. This is a filter, not a throw: the no-throw guarantee stands.
  const ranked = list.filter((e) => typeof e.id === "string" && e.id !== "");
  const texts = qTokens.size > 0 ? ranked.map(keywordText) : [];
  const keyword = keywordWeighting(texts.map(tokenize), qTokens);

  for (const [i, e] of ranked.entries()) {
    let score = 0;
    const why: string[] = [];

    // keyword: presence overlap over title+summary+entities, weighted by
    // keywordWeighting. An exact code signal of the query (identifier, path,
    // error name) adds a small bonus on top of a keyword match; it never makes
    // a match by itself.
    if (qTokens.size > 0) {
      const { hits, score: weighted } = keyword(i);
      // A base above the importance cap: any hit outscores importance alone,
      // and the weighted part keeps rare and multi-word hits apart.
      if (hits > 0) { score += IMPORTANCE_CAP + 0.1 + weighted; why.push(`keyword×${hits}`); }
      const code = hits > 0 ? codeHits(texts[i]!) : 0;
      if (code > 0) { score += code * CODE_SIGNAL_BONUS; why.push(`code×${code}`); }
    }

    // scope: same-project boost
    if (q.project && e.scope === `project:${q.project}`) { score += 4; why.push("scope:project"); }
    if (e.scope === "global" || e.scope === "user") { score += 2; why.push(`scope:${e.scope}`); }
    if (e.status === "pinned") { score += 3; why.push("pinned"); }

    // file / commit overlap
    const qf = new Set(q.files ?? []);
    const fileHit = asArray(e.sourceFiles).filter((f) => qf.has(f)).length;
    if (fileHit > 0) { score += fileHit * 3; why.push(`file×${fileHit}`); }
    const qc = new Set(q.commits ?? []);
    const commitHit = asArray(e.sourceCommits).filter((c) => qc.has(c)).length;
    if (commitHit > 0) { score += commitHit * 3; why.push(`commit×${commitHit}`); }

    // recency: a newer time signal scores a little higher. The signal is
    // updatedAt, capped at the verified observation time when spool times are given.
    score += recencyBoost(q.sessionTimes ? rankingTime(e, q.sessionTimes) : epochMs(e.updatedAt), q.now);

    // importance + prior usefulness.
    // Coerce optional numerics: an index written by the live write path can
    // carry a missing/non-number accessCount or importance (e.g. authored
    // entries that never set accessCount). Math.min(undefined,5)=NaN would
    // poison `score` and break the whole sort (NaN comparisons drop entries to
    // insertion order), so guard every numeric term to a finite default.
    const importance = num(e.importance);
    // importance is a SECONDARY boost, not an unbounded term. Cap its score
    // contribution (≤3, the same tier as file/commit/pinned) so a subjective
    // LLM-assigned importance can never outrank an actual content match — a
    // keyword hit scores above 3, so capped importance (≤3) can't beat it. The
    // real value is still shown in `why` for transparency.
    score += Math.min(importance, IMPORTANCE_CAP);
    score += Math.min(num(e.accessCount), 5) * 0.5;
    if (importance >= 3) why.push(`importance:${importance}`);
    if (q.driftedIds?.has(e.id)) { score *= DRIFT_FACTOR; why.push("drifted"); }

    out.push({ entry: e, score, whyRecalled: why.join(" ") || "scope-eligible" });
  }

  // Sort by score desc, id asc as a stable tiebreak. `id` is coerced through
  // String() for the same reason the collection accesses go through asArray:
  // the lenient index reader can hand us a row with no `id` key at all, and a
  // bare `.localeCompare` on it would throw HERE — after every entry already
  // scored fine — taking the whole recall down. For a real string id this is
  // the identity, so healthy ordering is untouched.
  out.sort((a, b) => b.score - a.score || String(a.entry.id ?? "").localeCompare(String(b.entry.id ?? "")));
  return out;
}

/** Keyword weight over the list being ranked, BM25-style but presence-based:
 *  a query token weighs its inverse document frequency, scaled so the matched
 *  query tokens average 1 (a hit stays worth about 5 beside the other boosts),
 *  so a rare word or name outweighs a common one; a mild length norm then
 *  favours an entry dense in matches over a long one that mentions everything. */
const LENGTH_K1 = 1.2;
const LENGTH_B = 0.3;
function keywordWeighting(docs: string[][], qTokens: Set<string>): (i: number) => { hits: number; score: number } {
  const sets = docs.map((d) => new Set(d));
  const idf = new Map<string, number>();
  for (const t of qTokens) {
    const df = sets.filter((d) => d.has(t)).length;
    if (df > 0) idf.set(t, Math.log(1 + (sets.length - df + 0.5) / (df + 0.5)));
  }
  const meanIdf = [...idf.values()].reduce((a, b) => a + b, 0) / (idf.size || 1);
  const avgLen = docs.reduce((a, d) => a + d.length, 0) / (docs.length || 1);
  return (i) => {
    let hits = 0, weight = 0;
    for (const [t, w] of idf) if (sets[i]!.has(t)) { hits++; weight += w / meanIdf; }
    const norm = avgLen > 0 ? (LENGTH_K1 + 1) / (1 + LENGTH_K1 * (1 - LENGTH_B + LENGTH_B * docs[i]!.length / avgLen)) : 1;
    return { hits, score: 5 * weight * norm };
  };
}

function recencyBoost(stampMs: number | null, now: string): number {
  if (stampMs === null) return 0;
  const days = (Date.parse(now) - stampMs) / 86400000;
  if (!isFinite(days)) return 0;
  if (days <= 7) return 2;
  if (days <= 30) return 1;
  return 0;
}
