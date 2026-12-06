import { readPluginConfig } from "../spool/plugin-config.js";
import { resolveProjectFromCwd } from "../_shared/project-resolve.js";
import { loadQaIndex } from "../qa/index-store.js";
import { scoreQa } from "../qa/score.js";
import type { QaKind } from "../qa/types.js";
import { memariumMarker } from "../spool/writer.js";

export interface QaQueryOptions {
  cwd?: string;
  q?: string;
  kind?: string;
}

function isKind(s: string | undefined): QaKind | null {
  const ok: QaKind[] = ["compound", "troubleshooting", "decision", "operational"];
  return s && ok.includes(s as QaKind) ? (s as QaKind) : null;
}

/** Read-only, index-only: reads .memarium/index.qa.json, scores, emits ranked
 *  metadata + path. Never opens the .md bodies (so no read guard needed). */
export async function qaQueryCmd(opts: QaQueryOptions): Promise<void> {
  const cfg = readPluginConfig();
  const cwd = opts.cwd ?? process.cwd();
  const project = resolveProjectFromCwd(cwd, cfg.repoPath);
  const idx = loadQaIndex(cfg.repoPath);
  const now = new Date().toISOString().slice(0, 10);

  const scored = scoreQa(Object.values(idx.entries), {
    project,
    text: opts.q ?? "",
    kind: isKind(opts.kind),
    now,
  });

  const compact = scored.map((s) => ({
    entry: {
      id: s.entry.id,
      scope: s.entry.scope,
      project: s.entry.project,
      question: s.entry.question,
      answerSummary: s.entry.answerSummary,
      kind: s.entry.kind,
      path: s.entry.path,
    },
    score: s.score,
    whyMatched: s.whyMatched,
  }));
  // Framed like recall, so a transcript that captured it collapses in the spool.
  process.stdout.write(JSON.stringify({ memarium: memariumMarker("recall", "start"), project, qa: compact, memariumEnd: memariumMarker("recall", "end") }, null, 2) + "\n");
}
