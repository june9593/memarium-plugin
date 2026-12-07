// Tolerant config reader for plugin commands.
//
// Plugin's "borrowed-tenant" rule (spec §4): plugin must work on a plain
// directory at ~/.memarium/session-repo/, even when ~/.memarium/config.json
// does not exist (i.e. user has not run npm `memarium init`). This reader
// returns a minimal default in that case, pointing repoPath at the spool root.
//
// Plugin never writes config.json — that's npm memarium's job (memarium init).
//
// Note: we recompute the config path on every call (via memariumHome()) instead
// of caching it at module-load time, so vi.stubEnv("HOME", ...) in tests works.

import { existsSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { homedir } from "node:os";
import { join } from "node:path";
import { memariumHome } from "../memarium-home.js";

/** The fields of config.json (written by the npm CLI) that plugin commands read. */
export interface PluginConfig { repoPath: string; repoUrl: string; deviceBranch: string }

function configPath(): string {
  return join(memariumHome(), "config.json");
}

/** Default config used when ~/.memarium/config.json doesn't exist. */
function defaultPluginConfig(): PluginConfig {
  return { repoPath: join(memariumHome(), "session-repo"), repoUrl: "", deviceBranch: "" };
}

/** One-shot move of the pre-rename `~/.vibebook/` to `~/.memarium/`, as the npm
 *  CLI's migrateLegacyConfigDir does: rewrites the `~/.vibebook` paths stored in
 *  config.json and repairs the aggregated worktree's links to session-repo.
 *  Idempotent and best-effort; a no-op once `~/.memarium/` exists. */
export function migrateLegacyConfigDir(): void {
  const legacy = join(homedir(), ".vibebook"), dir = join(homedir(), ".memarium");
  if (existsSync(dir) || !existsSync(legacy)) return;
  try {
    renameSync(legacy, dir);
    const p = join(dir, "config.json");
    let repoPath = join(dir, "session-repo");
    if (existsSync(p)) {
      const raw = readFileSync(p, "utf8");
      const fixed = raw.split(legacy).join(dir).split("~/.vibebook").join("~/.memarium");
      if (fixed !== raw) writeFileSync(p, fixed);
      try { const r = (JSON.parse(fixed) as { repoPath?: string }).repoPath; if (r) repoPath = r.replace(/^~(?=$|\/)/, homedir()); } catch { /* keep default */ }
    }
    const agg = join(dir, "aggregated");
    if (existsSync(agg)) spawnSync("git", ["-C", repoPath, "worktree", "repair", agg], { stdio: "ignore", timeout: 10_000 });
  } catch { /* best-effort */ }
}

export function readPluginConfig(opts: { migrate?: boolean } = {}): PluginConfig {
  // Borrowed-tenant users may still have data under the pre-rename ~/.vibebook/.
  // Migrate it to ~/.memarium/ before we look for config.json (best-effort).
  // Sandbox runs (MEMARIUM_DIR set) must never trigger the real ~/.vibebook →
  // ~/.memarium migration — skip it there. `migrate: false` is for callers that
  // must never write, such as the per-prompt recall hook.
  if (opts.migrate !== false && !process.env.MEMARIUM_DIR) migrateLegacyConfigDir();
  if (!existsSync(configPath())) return defaultPluginConfig();
  try {
    const raw = readFileSync(configPath(), "utf8");
    return JSON.parse(raw) as PluginConfig;
  } catch {
    // Corrupt or unreadable config — fall back to default rather than crashing.
    return defaultPluginConfig();
  }
}
