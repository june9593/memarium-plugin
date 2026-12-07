import { existsSync, readFileSync, statSync } from "node:fs";
import { dirname, isAbsolute, join, resolve } from "node:path";
import { projectSlugFromRemote } from "../_shared/project-identity.js";
import { projectSlugFromPath } from "../_shared/slug.js";
import type { MemoryEntry } from "./types.js";

/** The nearest directory at or above `cwd` that holds `.git`, or null. */
export function gitRoot(cwd: string): string | null {
  for (let dir = resolve(cwd); ; dir = dirname(dir)) {
    if (existsSync(join(dir, ".git"))) return dir;
    if (dirname(dir) === dir) return null;
  }
}

/** `remote.origin.url` read from the repo's own config file (a worktree's or
 *  submodule's `.git` file is followed), without starting a git process. */
function originUrl(root: string): string | null {
  try {
    let gitDir = join(root, ".git");
    if (statSync(gitDir).isFile()) gitDir = resolve(root, readFileSync(gitDir, "utf8").replace(/^gitdir:/, "").trim());
    const common = join(gitDir, "commondir");
    const configDir = existsSync(common) ? resolve(gitDir, readFileSync(common, "utf8").trim()) : gitDir;
    return /\[remote "origin"\][^[]*?\burl\s*=\s*(\S+)/.exec(readFileSync(join(configDir, "config"), "utf8"))?.[1] ?? null;
  } catch { return null; }
}

/** A repo-relative path to check; absolute, home, drive or URL paths and any
 *  path with `..` are skipped. */
function repoRelative(p: unknown): string | null {
  if (typeof p !== "string") return null;
  const s = p.trim();
  if (!s || isAbsolute(s) || /^(?:~|[a-z][a-z0-9+.-]*:)/i.test(s) || s.split(/[\\/]/).includes("..")) return null;
  return s;
}

/** Active memories of `project` whose recorded source files are all gone from
 *  the local repo: id → the missing paths. A pinned entry is never flagged.
 *  Empty unless `cwd` is in a git repo that is this project's own (its origin
 *  or its root path names the project), so another repo's tree never judges
 *  these paths. Reads only. */
export function driftedFiles(entries: Iterable<MemoryEntry>, project: string, cwd: string): Map<string, string[]> {
  const drifted = new Map<string, string[]>();
  const root = gitRoot(cwd);
  if (!root || (projectSlugFromPath(root) !== project && projectSlugFromRemote(originUrl(root)) !== project)) return drifted;
  for (const e of entries) {
    if (!e || typeof e !== "object" || typeof e.id !== "string" || e.scope !== `project:${project}`) continue;
    if (e.status !== "active") continue;
    const files = (Array.isArray(e.sourceFiles) ? e.sourceFiles : []).map(repoRelative).filter((f): f is string => f !== null);
    if (files.length > 0 && files.every((f) => !existsSync(join(root, f)))) drifted.set(e.id, files);
  }
  return drifted;
}
