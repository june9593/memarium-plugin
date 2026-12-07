import { readPluginConfig } from "../spool/plugin-config.js";
import { loadSessionTimes } from "../memory/evidence-time.js";
import { resolveProjectFromCwdWithIndex } from "../_shared/project-resolve.js";
import { loadIndex } from "../_shared/index-store.js";
import { resolveMemoryView } from "../memory/source-resolver.js";
import { renderPrimer, HOOK_PRIMER_MAX_CHARS } from "../memory/primer.js";
import { bodyLoader } from "../memory/body.js";

export interface MemoryPrimerOptions { cwd?: string; }

/** Read-only: print the cwd project's primer markdown to stdout. NEVER writes
 *  (backs the SessionStart hook). The output is the compact form — core rules
 *  with their full body (read from the tree each entry came from), facts and
 *  procedures by title — capped at HOOK_PRIMER_MAX_CHARS so the hook stays under
 *  Claude Code's inline limit. Renders LIVE from the merged local+overlay
 *  memory view (P0b) so the primer includes sibling-device memory; does NOT
 *  read the `memory/_primer/<project>.md` file — that's a per-device generated
 *  artifact (merge-books doesn't aggregate it) and would be a stale, local-only
 *  snapshot. Silent + exit-0 on any failure or when there's no project. */
export async function memoryPrimerCmd(opts: MemoryPrimerOptions): Promise<void> {
  const primer = cwdPrimer(opts.cwd);
  if (primer.trim()) process.stdout.write(primer);
}

/** The cwd project's compact primer, or "" when there is no project memory or
 *  anything fails. Read-only; never throws. Shared with the SessionStart hook. */
export function cwdPrimer(cwd: string = process.cwd()): string {
  try {
    const cfg = readPluginConfig();
    const spool = loadIndex(cfg.repoPath); // parsed once: project + session times
    const project = resolveProjectFromCwdWithIndex(cwd, spool.entries);
    if (!project) return "";
    const view = resolveMemoryView(cfg.repoPath);
    return renderPrimer(project, Object.values(view.entries), {
      compact: true, maxChars: HOOK_PRIMER_MAX_CHARS, coreBody: bodyLoader(view),
      sessionTimes: loadSessionTimes(cfg.repoPath, { localIndex: spool }),
    });
  } catch {
    return ""; /* read-only + non-fatal */
  }
}
