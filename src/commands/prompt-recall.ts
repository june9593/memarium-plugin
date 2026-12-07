import { readFileSync, statSync } from "node:fs";
import { readPluginConfig } from "../spool/plugin-config.js";
import { loadIndex } from "../_shared/index-store.js";
import { resolveProjectFromCwdWithIndex } from "../_shared/project-resolve.js";
import { resolveMemoryView } from "../memory/source-resolver.js";
import { loadSessionTimes } from "../memory/evidence-time.js";
import { scoreMemories, type ScoredMemory } from "../memory/score.js";
import { driftedFiles } from "../memory/drift.js";
import { tokenize } from "../memory/tokenize.js";
import { loadUsage, overlayUsage } from "../memory/usage-store.js";
import { memariumMarker } from "../spool/writer.js";
import type { MemoryEntry } from "../memory/types.js";

/** The UserPromptSubmit event fields this hook reads. */
export interface PromptEvent { prompt?: unknown; cwd?: unknown }

const MAX_HITS = 3;
/** The whole stdout, frame lines included. */
const MAX_CHARS = 700;
/** A matched prompt word counts toward confidence only when at most this share
 *  of the ranked entries (at least one) contain it. The scorer's keyword weight
 *  is relative to the prompt's own words, so a prompt whose only stored words
 *  are common ones would otherwise look as strong as a specific one. */
const COMMON_SHARE = 1 / 8;
const SLASH_COMMAND = /^\/[\w:-]+(?:\s|$)/;
const ACK = /^(?:ok(?:ay)?|yes|yep|yeah|sure|thanks|thankyou|thx|lgtm|continue|goahead|next|done|hi|hello|hey|there|morning|good(?:morning|afternoon|evening|night)|好的?|行|嗯|对|是的?|可以|继续|谢谢|收到|没问题|确认|开始|下一步|你好|您好|早安|早上好|下午好|晚上好|晚安)+$/u;
/** Prompt words too ordinary to count toward confidence, however rare in memory. */
const STOPWORDS = new Set(("what when where which who why how the this that these those with from about into for and are was is it to " +
  "of in on do does can you your me my time good please thanks 帮我 看看 一下 怎么 什么 为什 如何 请问 可以 是否 这个 那个 我们 现在 问题 谢谢").split(" "));
const HEADER = "memarium: project memory matching this prompt (may be outdated; full entries: memarium:memarium-recall skill)";

/** Empty input, a slash command, or a bare acknowledgement or greeting: fewer
 *  than 4 characters once whitespace and punctuation are gone, or only such words. */
function isTrivialPrompt(prompt: string): boolean {
  const t = prompt.trim();
  if (t === "" || SLASH_COMMAND.test(t)) return true;
  const bare = t.toLowerCase().replace(/[\s\p{P}\p{S}]+/gu, "");
  return Array.from(bare).length < 4 || ACK.test(bare);
}

/** Core rules are already in the primer and untrusted facts never auto-inject
 *  (the primer's boundary). An exact code signal is enough; otherwise only this
 *  project's entries count, on two or more matched words that are not common.
 *  Scope, recency, importance and usage add no words, so they cannot lift a match. */
function isConfident(s: ScoredMemory, uncommonWords: number): boolean {
  const e = s.entry;
  if (e.type === "core" || (e.type === "semantic" && (e.trust ?? "unknown") !== "trusted")) return false;
  if (s.whyRecalled.includes("code×")) return true;
  if (e.scope === "global" || e.scope === "user") return false;
  return uncommonWords >= 2;
}

/** The prompt words in an entry's ranked text: title, summary and entities. */
const sharedWords = (e: MemoryEntry, words: Set<string>) => new Set(tokenize([e.title, e.summary,
  ...(Array.isArray(e.entities) ? e.entities : [])].filter((v) => typeof v === "string").join(" ")).filter((t) => words.has(t)));

const isDirectory = (p: string) => { try { return statSync(p).isDirectory(); } catch { return false; } };
const oneLine = (v: unknown) => String(v ?? "").replace(/\s+/g, " ").trim();
/** At most `n` UTF-16 units, never ending inside a surrogate pair. */
const clip = (s: string, n: number) => s.length <= n ? s : s.slice(0, n - 1).replace(/[\uD800-\uDBFF]$/, "") + "…";
const line = (e: MemoryEntry) => oneLine(`- [${e.type}] ${clip(oneLine(e.title), 80)} — ${e.summary ?? ""}`);

/** Frame markers on the first and last lines; one line per hit, each cut to an
 *  equal share of what MAX_CHARS leaves, so the end marker is never cut. */
function render(hits: ScoredMemory[]): string {
  const start = memariumMarker("recall", "start"), end = memariumMarker("recall", "end");
  const room = Math.floor((MAX_CHARS - start.length - end.length - HEADER.length - 3) / hits.length) - 1;
  return [start, HEADER, ...hits.map((s) => clip(line(s.entry), room)), end].join("\n") + "\n";
}

/** The framed hint for this prompt, or "" to print nothing. Reads only: no
 *  usage record, log, directory or legacy-config migration is written. */
export function promptRecallText(evt: PromptEvent, env: NodeJS.ProcessEnv = process.env): string {
  const prompt = typeof evt.prompt === "string" ? evt.prompt : "";
  if (env.MEMARIUM_PROMPT_RECALL === "0" || isTrivialPrompt(prompt)) return "";
  // A given cwd must be an existing directory; only a missing one falls back.
  const cwd = evt.cwd === undefined ? process.cwd() : evt.cwd;
  if (typeof cwd !== "string" || !isDirectory(cwd)) return "";
  const { repoPath } = readPluginConfig({ migrate: false });
  const spool = loadIndex(repoPath);
  const project = resolveProjectFromCwdWithIndex(cwd, spool.entries);
  if (!project) return "";
  const entries = Object.values(resolveMemoryView(repoPath).entries);
  if (entries.length === 0) return "";
  overlayUsage(entries, loadUsage(repoPath));
  const scored = scoreMemories(entries, { project, text: prompt, type: null,
    now: new Date().toISOString().slice(0, 10), sessionTimes: loadSessionTimes(repoPath, { localIndex: spool }),
    driftedIds: new Set(driftedFiles(entries, project, cwd).keys()) });
  const words = new Set(tokenize(prompt).filter((w) => !STOPWORDS.has(w)));
  const shared = scored.map((s) => sharedWords(s.entry, words));
  const df = new Map<string, number>();
  for (const ws of shared) for (const w of ws) df.set(w, (df.get(w) ?? 0) + 1);
  const common = Math.max(1, scored.length * COMMON_SHARE);
  const hits = scored.filter((s, i) => isConfident(s, [...shared[i]!].filter((w) => df.get(w)! <= common).length)).slice(0, MAX_HITS);
  return hits.length > 0 ? render(hits) : "";
}

/** UserPromptSubmit hook entry: reads the event on stdin and prints the hint,
 *  if any. Never throws, so it never blocks the prompt. */
export async function promptRecallCmd(): Promise<void> {
  try {
    if (process.env.MEMARIUM_PROMPT_RECALL === "0" || process.stdin.isTTY) return; // off: read nothing
    const evt: unknown = JSON.parse(readFileSync(0, "utf8"));
    const text = promptRecallText(evt !== null && typeof evt === "object" ? evt as PromptEvent : {});
    if (text) process.stdout.write(text);
  } catch { /* a recall hint must never block the prompt */ }
}
