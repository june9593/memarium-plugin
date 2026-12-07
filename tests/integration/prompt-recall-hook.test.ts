import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import { memariumMarker } from "../../src/spool/writer.js";

const repo = fileURLToPath(new URL("../../", import.meta.url));
const hook = JSON.parse(readFileSync(join(repo, "hooks/hooks.json"), "utf8")).hooks.UserPromptSubmit[0].hooks[0];

describe("packaged UserPromptSubmit hook", () => {
  let home: string, project: string;
  beforeEach(() => {
    home = mkdtempSync(join(tmpdir(), "memarium-prompt-hook-"));
    project = join(home, "work");
    const store = join(home, ".memarium/session-repo/.memarium");
    mkdirSync(store, { recursive: true });
    mkdirSync(project);
    writeFileSync(join(store, "index.json"), JSON.stringify({ version: 1, entries: { "claude:t": {
      sessionId: "t", shortId: "t", tool: "claude", project: "demo", projectRaw: project,
      startedAt: "2026-06-01T00:00:00Z", endedAt: "2026-06-01T00:00:00Z", nameSlug: "x", displayName: "x",
      relativePath: "raw_sessions/claude/demo/2026-06-01/x__t.md", sourcePath: "/t", sourceMtimeMs: 1, sourceSha256: "x" } } }));
    const titles = ["SQLite snapshot restore steps", "Docker image cache", "Font size settings", "Lint rules", "Calendar widget"];
    writeFileSync(join(store, "index.memory.json"), JSON.stringify({ version: 1, entries: Object.fromEntries(titles.map((title, i) => {
      const id = `procedural/demo/p${i}`;
      return [id, { id, type: "procedural", scope: "project:demo", project: "demo", title, summary: "Kept short.",
        path: `memory/${id}.md`, status: "active", confidence: 1, importance: 3, createdAt: "2026-06-01", updatedAt: "2026-06-01",
        validFrom: null, validTo: null, sourceSessions: [], sourceCommits: [], sourceFiles: [], supersedes: null, entities: [],
        trust: "trusted", originDevice: null, accessCount: 0, lastAccess: null }];
    })) }));
  });
  afterEach(() => { rmSync(home, { recursive: true, force: true }); });
  function run(input: string, env: NodeJS.ProcessEnv = {}): string {
    const before = (readdirSync(home, { recursive: true }) as string[]).sort();
    const r = spawnSync("sh", ["-c", hook.command], {
      cwd: project, encoding: "utf8", timeout: 10000, input,
      // Drop a developer's own off switch; tests opt in through `env`.
      env: { ...process.env, MEMARIUM_PROMPT_RECALL: undefined, HOME: home, MEMARIUM_DIR: join(home, ".memarium"), CLAUDE_PLUGIN_ROOT: repo, ...env },
    });
    expect(r.error).toBeUndefined();
    expect(r.status).toBe(0);
    expect(r.stderr).toBe("");
    expect((readdirSync(home, { recursive: true }) as string[]).sort()).toEqual(before);
    return r.stdout;
  }

  it("prints a framed hint for a strong match and nothing for a slash command, bad JSON or the off switch", () => {
    expect(hook.timeout).toBe(5);
    const strong = JSON.stringify({ hook_event_name: "UserPromptSubmit", prompt: "How do I restore the SQLite snapshot?", cwd: project });
    const out = run(strong);
    expect(out.startsWith(`${memariumMarker("recall", "start")}\n`)).toBe(true);
    expect(out.endsWith(`${memariumMarker("recall", "end")}\n`)).toBe(true);
    expect(out).toContain("- [procedural] SQLite snapshot restore steps — Kept short.");
    expect(run(JSON.stringify({ prompt: "/clear", cwd: project }))).toBe("");
    expect(run("{not json")).toBe("");
    expect(run(strong, { MEMARIUM_PROMPT_RECALL: "0" })).toBe("");
  });
});
