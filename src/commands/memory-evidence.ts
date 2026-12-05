import { existsSync, readFileSync, realpathSync } from "node:fs";
import { isAbsolute, join, resolve, sep } from "node:path";
import { readPluginConfig } from "../spool/plugin-config.js";
import { loadIndex } from "../_shared/index-store.js";
import { AGGREGATED_SESSION_INDEX_REL } from "../memory/evidence-time.js";
import { aggregatedOverlayPath, resolveMemoryView } from "../memory/source-resolver.js";
import { memariumMarker } from "../spool/writer.js";

/**
 * `memory-evidence --id <memoryId>` — READ-ONLY. Resolves a memory's `evidence`
 * anchors (`<tool>:<sessionId>#L<start>[-L<end>]`) to numbered excerpts of the
 * raw_sessions/*.md they point at. An anchor never names a path: its session key
 * is looked up in the spool index (this device's, then the aggregated overlay's),
 * and the file it resolves to must realpath inside that tree's raw_sessions/.
 * Each anchor degrades on its own; nothing is written.
 */

export const MAX_EXCERPT_LINES = 60;
const ANCHOR = /^([a-z]+:[^#\s]+)#L(\d+)(?:-L(\d+))?$/;

export type EvidenceStatus = "ok" | "invalid-anchor" | "source-missing" | "lines-out-of-range";
export interface EvidenceItem {
  anchor: string;
  status: EvidenceStatus;
  /** raw_sessions/… path as the spool index records it (null when unresolved). */
  path: string | null;
  startLine: number | null;
  /** Last line shown: clamped to the file's end and to MAX_EXCERPT_LINES. */
  endLine: number | null;
  truncated: boolean;
  excerpt: string | null;
}
export interface EvidenceReport { id: string; title: string; evidence: EvidenceItem[] }

type Rows = Record<string, unknown>;
interface Tree { root: string; rows: Rows }

function rowsOf(read: () => unknown): Rows {
  try {
    const entries = (read() as { entries?: unknown } | null)?.entries;
    return entries && typeof entries === "object" ? entries as Rows : {};
  } catch { return {}; } // absent / corrupt index → nothing resolves through it
}

function sessionTrees(repoPath: string): Tree[] {
  const trees: Tree[] = [{ root: repoPath, rows: rowsOf(() => loadIndex(repoPath)) }];
  const overlay = aggregatedOverlayPath();
  const file = join(overlay, AGGREGATED_SESSION_INDEX_REL);
  if (resolve(overlay) !== resolve(repoPath) && existsSync(file)) {
    trees.push({ root: overlay, rows: rowsOf(() => JSON.parse(readFileSync(file, "utf8"))) });
  }
  return trees;
}

/** First tree whose index row for `key` resolves to a readable file inside that
 *  tree's raw_sessions/ (realpath, so `..` and symlink escapes fail closed). */
function readSource(trees: Tree[], key: string): { path: string; lines: string[] } | null {
  for (const t of trees) {
    const row = Object.hasOwn(t.rows, key) ? t.rows[key] as { relativePath?: unknown } | null : null;
    const raw = row?.relativePath;
    // Legacy rows name the `.raw.json(.enc)` sibling; read its `.md` render (same swap as prepare.ts).
    const rel = typeof raw === "string" ? raw.replace(/\.raw\.json(?:\.enc)?$/, ".md") : "";
    if (!rel.endsWith(".md") || isAbsolute(rel)) continue;
    try {
      const real = realpathSync(join(t.root, rel));
      if (!real.startsWith(join(realpathSync(t.root), "raw_sessions") + sep)) continue;
      const text = readFileSync(real, "utf8").replace(/\r\n/g, "\n").replace(/\n$/, "");
      return { path: rel.replace(/\\/g, "/"), lines: text.split("\n") };
    } catch { /* missing or unreadable here → try the next tree */ }
  }
  return null;
}

function resolveAnchor(trees: Tree[], anchor: string): EvidenceItem {
  const item: EvidenceItem = { anchor, status: "invalid-anchor", path: null, startLine: null, endLine: null, truncated: false, excerpt: null };
  const m = ANCHOR.exec(anchor.trim());
  const start = m ? Number(m[2]) : 0;
  const end = m?.[3] !== undefined ? Number(m[3]) : start;
  if (!m || start < 1 || end < start) return item;
  item.startLine = start;
  item.endLine = end;
  const src = readSource(trees, m[1]!);
  if (!src) return { ...item, status: "source-missing" };
  item.path = src.path;
  const total = src.lines.length;
  if (start > total) return { ...item, status: "lines-out-of-range" };
  const last = Math.min(end, total, start + MAX_EXCERPT_LINES - 1);
  const width = String(last).length;
  return {
    ...item,
    status: end > total ? "lines-out-of-range" : "ok",
    endLine: last,
    truncated: last < Math.min(end, total),
    excerpt: src.lines.slice(start - 1, last).map((l, i) => `${String(start + i).padStart(width)}  ${l}`).join("\n"),
  };
}

export function buildEvidenceReport(id: string): EvidenceReport {
  const cfg = readPluginConfig();
  const view = resolveMemoryView(cfg.repoPath);
  const entry = Object.hasOwn(view.entries, id) ? view.entries[id] : undefined;
  if (!entry) throw new Error(`memory-evidence: no memory with id ${JSON.stringify(id)}`);
  const anchors = Array.isArray(entry.evidence) ? entry.evidence.filter((a): a is string => typeof a === "string") : [];
  const trees = anchors.length > 0 ? sessionTrees(cfg.repoPath) : [];
  return { id, title: String(entry.title ?? ""), evidence: anchors.map((a) => resolveAnchor(trees, a)) };
}

/** CLI entry. Output is framed like recall's, so a transcript that captured these
 *  excerpts collapses them instead of digesting old session text back in. */
export function memoryEvidenceCmd(opts: { id: string; json?: boolean }): void {
  const report = buildEvidenceReport(opts.id);
  const start = memariumMarker("recall", "start"), end = memariumMarker("recall", "end");
  if (opts.json) {
    process.stdout.write(JSON.stringify({ memarium: start, ...report, memariumEnd: end }, null, 2) + "\n");
    return;
  }
  const out = [start, `${report.id} — ${report.title}`];
  if (report.evidence.length === 0) out.push("(no evidence anchors recorded for this memory)");
  for (const e of report.evidence) {
    out.push(`[${e.status.replace(/-/g, " ")}] ${e.anchor}${e.path ? ` → ${e.path}` : ""}`);
    if (e.excerpt !== null) out.push(e.excerpt);
    if (e.truncated) out.push(`… truncated to ${MAX_EXCERPT_LINES} lines`);
  }
  out.push(end);
  process.stdout.write(out.join("\n") + "\n");
}
