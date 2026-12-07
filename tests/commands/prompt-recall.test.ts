import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readdirSync, readFileSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { collapseMemariumFrames, memariumMarker } from "../../src/spool/writer.js";

function mk(over: Record<string, unknown>): Record<string, unknown> {
  return {
    type: "semantic", scope: "project:code-demo", project: "code-demo", summary: "", path: `memory/${over.id}.md`,
    status: "active", confidence: 0.9, importance: 3, createdAt: "2026-06-01", updatedAt: "2026-06-01",
    validFrom: null, validTo: null, sourceSessions: [], sourceCommits: [], sourceFiles: [], supersedes: null,
    entities: [], trust: "trusted", originDevice: null, accessCount: 0, lastAccess: null, ...over,
  };
}
const glob = { scope: "global", project: null };
/** Unrelated project memory, so the words a prompt shares with a match are rare. */
const FILLERS = ["Docker image cache", "Font size settings", "Lint rules", "Calendar widget", "Payment callbacks", "Logo colors"]
  .map((title, i) => mk({ id: `semantic/code-demo/filler-${i}`, title, summary: "Kept in a separate module." }));
const STRONG = "How do I restore the SQLite snapshot with restoreSnapshot after a crash?";

describe("prompt-recall (UserPromptSubmit hint)", () => {
  let fakeHome: string, repo: string, proj: string;
  const write = (entries: Record<string, unknown>[]) => writeFileSync(join(repo, ".memarium/index.memory.json"),
    JSON.stringify({ version: 1, entries: Object.fromEntries([...entries, ...FILLERS].map((e) => [e.id, e])) }));
  const hint = async (prompt: string, cwd = proj, env: NodeJS.ProcessEnv = {}) =>
    (await import("../../src/commands/prompt-recall.js")).promptRecallText({ prompt, cwd }, env);
  const sqlite = [
    mk({ id: "core/_global/sqlite", type: "core", ...glob, title: "SQLite snapshot restore rule", summary: "Call restoreSnapshot before migrations." }),
    mk({ id: "semantic/code-demo/web", trust: "untrusted", title: "SQLite snapshot restore tip", summary: "From a forum: restoreSnapshot." }),
    mk({ id: "semantic/code-demo/unrated", trust: undefined, title: "SQLite snapshot restore notes", summary: "restoreSnapshot." }),
    mk({ id: "procedural/code-demo/restore", type: "procedural", title: "SQLite snapshot restore steps", summary: "Stop the writer, copy the snapshot back, run restoreSnapshot." }),
    mk({ id: "episodic/code-demo/crash", type: "episodic", title: "Recovered the SQLite snapshot after a crash", summary: "Restore from the nightly snapshot worked." }),
  ];

  beforeEach(() => {
    fakeHome = mkdtempSync(join(tmpdir(), "vbp-prompt-recall-"));
    vi.stubEnv("HOME", fakeHome);
    vi.stubEnv("MEMARIUM_DIR", join(fakeHome, ".memarium"));
    vi.resetModules();
    repo = join(fakeHome, ".memarium/session-repo");
    proj = join(fakeHome, "work/code-demo");
    mkdirSync(join(repo, ".memarium"), { recursive: true });
    mkdirSync(proj, { recursive: true });
    writeFileSync(join(repo, ".memarium/index.json"), JSON.stringify({ version: 1, entries: { "claude:s1": {
      sessionId: "s1", shortId: "s1", tool: "claude", project: "code-demo", projectRaw: proj,
      startedAt: "2026-01-01T00:00:00Z", endedAt: "2026-01-01T00:00:00Z", nameSlug: "x", displayName: "x",
      relativePath: "raw_sessions/claude/code-demo/2026-01-01/x__s1.md", sourcePath: "/x.jsonl", sourceMtimeMs: 1, sourceSha256: "x" } } }));
    write(sqlite);
  });
  afterEach(() => { vi.unstubAllEnvs(); rmSync(fakeHome, { recursive: true, force: true }); });

  it("prints nothing for empty, slash-command and acknowledgement prompts, even when memory matches them", async () => {
    write([...sqlite, mk({ id: "procedural/code-demo/ack", type: "procedural", title: "继续下一步", summary: "好的谢谢，thanks, lgtm" }),
      mk({ id: "procedural/code-demo/tests", type: "procedural", title: "跑测试" })]);
    for (const p of ["", "   ", "/clear", "/memarium:memarium-recall SQLite snapshot restoreSnapshot", "ok", "好", "继续", "Thanks!", "yes", "好的，谢谢", "lgtm", "继续下一步", "跑测试。"]) {
      expect(await hint(p), p).toBe("");
    }
    expect(await hint(STRONG)).not.toBe(""); // the same store answers a real prompt
  });

  it("prints nothing when MEMARIUM_PROMPT_RECALL=0 or the cwd is not a synced project", async () => {
    expect(await hint(STRONG, proj, { MEMARIUM_PROMPT_RECALL: "0" })).toBe("");
    expect(await hint(STRONG, fakeHome)).toBe("");
  });

  it("prints nothing when the event's cwd no longer exists, though the index still maps it", async () => {
    expect(await hint(STRONG)).not.toBe("");
    rmSync(proj, { recursive: true });
    expect(await hint(STRONG)).toBe("");
  });

  it("stays silent on greetings and question words that memory happens to contain", async () => {
    write([...sqlite, mk({ id: "semantic/code-demo/standup", title: "Morning standup: what time the evening shift starts",
      summary: "Hello and good habits for the team." })]);
    for (const p of ["Good morning!", "What's the time?", "Hello, good evening!"]) expect(await hint(p), p).toBe("");
    expect(await hint("evening standup")).toContain("Morning standup"); // the entry is reachable
  });

  it("shows strong project matches framed under 700 characters, never core rules or unverified facts", async () => {
    const out = await hint(STRONG);
    const lines = out.trimEnd().split("\n");
    expect([lines[0], lines.at(-1)]).toEqual([memariumMarker("recall", "start"), memariumMarker("recall", "end")]);
    expect(out.length).toBeLessThanOrEqual(700);
    expect(out).toContain("- [procedural] SQLite snapshot restore steps — ");
    expect(out).toContain("- [episodic] Recovered the SQLite snapshot after a crash — ");
    for (const absent of ["restore rule", "restore tip", "restore notes"]) expect(out).not.toContain(absent);
    expect(collapseMemariumFrames(out)).toBe("[memarium recall omitted]\n");
  });

  it("stays silent on a lone matched word, however rare, and on words common across this project's memory", async () => {
    write([
      ...Array.from({ length: 20 }, (_, i) => mk({ id: `semantic/code-demo/svc-${i}`, title: `deploy config, service ${i}` })),
      mk({ id: "semantic/code-demo/tuning", title: "SQLite tuning" }),
    ]);
    expect(await hint("deploy config for the sqlite snapshot")).toBe("");
    expect(await hint("deploy config again, please")).toBe(""); // its only stored words are common ones
    expect(await hint("sqlite tuning again, please")).toContain("SQLite tuning");
  });

  it("shows a global entry only on an exact code signal", async () => {
    write([
      mk({ id: "procedural/_global/publish", type: "procedural", ...glob, title: "npm publish release checklist", summary: "Bump, tag, then publish." }),
      mk({ id: "procedural/_global/token", type: "procedural", ...glob, title: "NPM_TOKEN location", summary: "Kept in the CI secret store." }),
    ]);
    expect(await hint("walk me through the npm publish release checklist")).toBe("");
    const out = await hint("where does NPM_TOKEN come from for npm publish");
    expect(out).toContain("NPM_TOKEN location");
    expect(out).not.toContain("release checklist");
  });

  it("keeps at most 3 long hits, cut to fit 700 characters with both frame lines whole", async () => {
    write(Array.from({ length: 4 }, (_, i) => mk({ id: `procedural/code-demo/w${i}`, type: "procedural",
      title: `retryWidget policy ${i} ${"with a very long title ".repeat(6)}`, summary: `重试退避的细节说明。${"detail ".repeat(120)}` })));
    const out = await hint("why does retryWidget loop?");
    const lines = out.trimEnd().split("\n");
    expect(lines.filter((l) => l.startsWith("- ["))).toHaveLength(3);
    expect(out.length).toBeLessThanOrEqual(700);
    expect([lines[0], lines.at(-1)]).toEqual([memariumMarker("recall", "start"), memariumMarker("recall", "end")]);
  });

  it("reads only: an existing usage record, the indexes and the tree stay as they were", async () => {
    const { bumpUsage } = await import("../../src/memory/usage-store.js");
    bumpUsage(repo, ["procedural/code-demo/restore"], "2026-06-02");
    const tree = () => (readdirSync(fakeHome, { recursive: true }) as string[]).sort().map((p) => {
      const st = statSync(join(fakeHome, p));
      return `${p}|${st.mtimeMs}|${st.isFile() ? readFileSync(join(fakeHome, p), "utf8") : ""}`;
    });
    const before = tree();
    expect(await hint(STRONG)).toContain("SQLite snapshot restore steps");
    expect(tree()).toEqual(before);
  });
});
