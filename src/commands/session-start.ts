import { cwdPrimer } from "./memory-primer.js";
import { memariumMarker } from "../spool/writer.js";

const RECALL_NOTE = 'This primer is automatic context, not a ranked recall query. Before exploring a relevant new task or prior decision, invoke the Skill tool with skill: "memarium:memarium-recall" to surface matching episodes, decisions and dead ends. For broader project context, use skill: "memarium:memarium-context". Reuse recall already done for the same task. Project facts and procedures are listed by title only; recall returns their summaries and the paths to their full bodies.';
const NO_MEMORY_NOTE = "memarium has no memory for this project yet. If the user wants it, /memarium builds it from this project's past sessions.";

/** SessionStart stdout for `primer` ("" = no project memory): the primer with a
 *  recall note, or one line. Framed so a recorded transcript collapses it and a
 *  digest never reads it back. */
export function sessionStartText(primer: string): string {
  const body = primer.trim()
    ? `## 📓 Project memory (memarium)\n\n${primer.replace(/\n+$/, "")}\n\n### Recall before you dig in\n${RECALL_NOTE}\n`
    : `${NO_MEMORY_NOTE}\n`;
  return `${memariumMarker("primer", "start")}\n${body}${memariumMarker("primer", "end")}\n`;
}

/** SessionStart hook entry. Read-only; never throws, so it never blocks a session. */
export async function sessionStartCmd(): Promise<void> {
  try { process.stdout.write(sessionStartText(cwdPrimer())); } catch { /* nonblocking */ }
}
