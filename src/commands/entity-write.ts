import { existsSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { readPluginConfig } from "../spool/plugin-config.js";
import { loadEntityIndex, saveEntityIndex, upsertEntity } from "../entity/index-store.js";
import { renderEntityMarkdown, normalizeEntityPageForWrite } from "../entity/render.js";
import type { EntityPage } from "../entity/types.js";

export interface EntityWriteOptions { inputPath?: string; }
/** `skippedLocked`: ids of pages left untouched because a human locked them. */
export interface EntityWriteReport { written: number; paths: string[]; skippedLocked: string[]; }

interface InputItem { entry: EntityPage; body: string; }

function entityPath(e: EntityPage): string {
  const scopeDir = e.project ?? "_global";
  const slug = e.id.split("/").pop() ?? e.id;
  return `memory/entities/${scopeDir}/${slug}.md`;
}

/** `locked: true` in the closed frontmatter block at the top of the file. Read
 *  directly rather than through parseEntityMarkdown, which refuses a hand-edited
 *  layout (e.g. an extra blank line before the H1) and would drop the lock. */
function lockedOnDisk(abs: string): boolean {
  if (!existsSync(abs)) return false;
  const fm = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(readFileSync(abs, "utf8"));
  return fm !== null && /^locked:[ \t]*true[ \t]*\r?$/m.test(fm[1]!);
}

export async function entityWriteCmd(opts: EntityWriteOptions): Promise<EntityWriteReport> {
  if (!opts.inputPath || !existsSync(opts.inputPath)) {
    throw new Error(`entity-write: --input JSON not found: ${opts.inputPath}`);
  }
  const items = JSON.parse(readFileSync(opts.inputPath, "utf8")) as InputItem[];
  const cfg = readPluginConfig();
  const idx = loadEntityIndex(cfg.repoPath);

  let written = 0;
  const paths: string[] = [];
  const skippedLocked: string[] = [];

  for (const { entry, body } of items) {
    // The lock is a human-only flag: a payload can neither set nor clear it.
    delete entry.locked;
    // Normalize optional fields so the persisted md + live index agree with a
    // later rebuild: unset project → null, missing dates → today. Without this the
    // renderer emits blanks/nulls that a rebuild would fill differently (#55).
    if (entry.project === undefined) entry.project = null;
    const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}/.test(v);
    const today = new Date().toISOString().slice(0, 10);
    if (!isDate(entry.createdAt)) entry.createdAt = today;
    if (!isDate(entry.updatedAt)) entry.updatedAt = today;
    // Arrays: default to [] so the persisted md and the live index agree with a
    // rebuild (an omitted array would otherwise serialize/upsert inconsistently). #55.
    for (const k of ["aliases", "sourceMemoryIds", "sourceSessions", "sourceFiles", "relatedEntities"] as const) {
      if (!Array.isArray(entry[k])) entry[k] = [];
    }

    // Round-36: normalize at the WRITE BOUNDARY — BEFORE `entityPath` derives the
    // filename slug from `id` and before `upsertEntity` keys the index by it, so
    // the index KEY, the stored `id`, the file name and the rendered frontmatter
    // cannot disagree. The renderer's own neutralize stays as a backstop.
    normalizeEntityPageForWrite(entry);

    // Round-38: the persisted `path` is ALWAYS DERIVED from the POST-normalization
    // values — a caller-supplied `path` is IGNORED, never trusted. Previously a
    // non-empty payload `path` bypassed `entityPath(...)` entirely, so it still
    // reflected the PRE-normalization `id`/`project`: the index then mapped a
    // normalized id (e.g. `wid get`) to a stale, control-character-bearing
    // filename, and a later `entity-index` rebuild — which derives the path from
    // the file it actually finds — disagreed with the index.
    //
    // This is qa-write's convention ("CLI is authoritative for identity: always
    // derive id/path ... ignoring any agent-provided id/path"); memory's
    // `applyMemoryItems` reaches the same place from the other side, writing to
    // its own `canonicalMemoryPath` and REJECTING a payload path that disagrees.
    // Deriving makes the disagreement unrepresentable rather than merely detected.
    // The path guards below still matter: `id` and `project` are caller-controlled
    // and feed the derived path (a `project` of `../..` still escapes).
    entry.path = entityPath(entry);

    // path-traversal guard: final resolved path must be within <repoPath>/memory/entities/
    const entRoot = resolve(join(cfg.repoPath, "memory", "entities"));
    // Ensure entRoot exists so realpathSync can resolve it
    mkdirSync(entRoot, { recursive: true });
    const memRoot = entRoot;
    const abs = resolve(join(cfg.repoPath, entry.path));
    if (abs !== memRoot && !abs.startsWith(memRoot + sep)) {
      throw new Error(`entity-write: refusing to write outside memory/entities/: ${entry.path}`);
    }

    // Symlink-safe check: after creating the parent directory, verify via realpath that
    // the resolved parent is still within memory/entities/ (guards against symlinked dirs).
    mkdirSync(dirname(abs), { recursive: true });
    const realParent = realpathSync(dirname(abs));
    const realRoot = realpathSync(entRoot);
    if (realParent !== realRoot && !realParent.startsWith(realRoot + sep)) {
      throw new Error(`entity-write: refusing to write outside memory/entities/ (symlink guard): ${entry.path}`);
    }

    // A page locked on disk (a hand edit the index may not have seen yet) or on
    // its index row keeps its content: skip it, report it, and go on with the batch.
    if (lockedOnDisk(abs) || idx.entries[entry.id]?.locked === true) {
      skippedLocked.push(entry.id);
      continue;
    }

    // Entity bodies are written verbatim — they reference other entities via
    // plain text, so there is no wikilink-resolution step here.
    const resolvedBody = body;

    writeFileSync(abs, renderEntityMarkdown(entry, resolvedBody));
    upsertEntity(idx, entry);
    written++;
    paths.push(entry.path);
  }

  saveEntityIndex(cfg.repoPath, idx);
  return { written, paths, skippedLocked };
}
