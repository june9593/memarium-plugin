import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("memoryQueryCmd", () => {
  let fakeHome: string, repo: string, stdout: string[];
  beforeEach(() => {
    fakeHome = mkdtempSync(join(tmpdir(), "vbp-memq-"));
    vi.stubEnv("HOME", fakeHome);
    // MEMARIUM_DIR wins over HOME, so pin it too: an outer value would send
    // usage writes from these tests into the caller's store.
    vi.stubEnv("MEMARIUM_DIR", join(fakeHome, ".memarium"));
    vi.resetModules();
    repo = join(fakeHome, ".memarium/session-repo");
    mkdirSync(join(repo, ".memarium"), { recursive: true });
    mkdirSync(join(fakeHome, ".memarium"), { recursive: true });
    writeFileSync(join(fakeHome, ".memarium/config.json"), JSON.stringify({
      repoPath: repo, repoUrl: "", deviceBranch: "test", runner: "claude-cli",
    }));
    // session index so cwd resolves to project "code-demo"
    writeFileSync(join(repo, ".memarium/index.json"), JSON.stringify({
      version: 1, entries: { "claude:s1": {
        sessionId: "s1", shortId: "s1", tool: "claude", project: "code-demo",
        projectRaw: "/work/code-demo", startedAt: "2026-01-01T00:00:00Z",
        endedAt: "2026-01-01T00:00:00Z", nameSlug: "x", displayName: "x",
        relativePath: "raw_sessions/claude/code-demo/2026-01-01/x__s1.md",
        sourcePath: "/x.jsonl", sourceMtimeMs: 1, sourceSha256: "x" } },
    }));
    writeFileSync(join(repo, ".memarium/index.memory.json"), JSON.stringify({
      version: 1, entries: {
        "core/g": { id: "core/g", type: "core", scope: "global", project: null,
          title: "never npm publish", summary: "the maintainer OTP", path: "memory/core/_global/g.md",
          status: "active", confidence: 1, importance: 5, createdAt: "2026-06-01",
          updatedAt: "2026-06-01", validFrom: null, validTo: null, sourceSessions: [],
          sourceCommits: [], sourceFiles: [], supersedes: null, entities: [],
          originDevice: null, accessCount: 0, lastAccess: null },
        "semantic/code-demo/spool": { id: "semantic/code-demo/spool", type: "semantic",
          scope: "project:code-demo", project: "code-demo", title: "Spool single md",
          summary: "since 0.6.0", path: "memory/semantic/code-demo/spool.md",
          status: "active", confidence: 0.9, importance: 4, createdAt: "2026-06-01",
          updatedAt: "2026-06-01", validFrom: null, validTo: null, sourceSessions: [],
          sourceCommits: [], sourceFiles: [], supersedes: null, entities: ["spool"],
          trust: "trusted", originDevice: null, accessCount: 0, lastAccess: null },
        "episodic/code-demo/task": { id: "episodic/code-demo/task", type: "episodic",
          scope: "project:code-demo", project: "code-demo", title: "Current task",
          summary: "in-progress note", path: "memory/episodic/code-demo/task.md",
          status: "active", confidence: 0.7, importance: 2, createdAt: "2026-06-09",
          updatedAt: "2026-06-09", validFrom: null, validTo: null, sourceSessions: [],
          sourceCommits: [], sourceFiles: [], supersedes: null, entities: [],
          originDevice: null, accessCount: 0, lastAccess: null },
        "semantic/code-demo/old": { id: "semantic/code-demo/old", type: "semantic",
          scope: "project:code-demo", project: "code-demo", title: "Old fact",
          summary: "stale", path: "memory/semantic/code-demo/old.md",
          status: "superseded", confidence: 0.8, importance: 3, createdAt: "2026-05-01",
          updatedAt: "2026-05-01", validFrom: null, validTo: null, sourceSessions: [],
          sourceCommits: [], sourceFiles: [], supersedes: null, entities: [],
          originDevice: null, accessCount: 0, lastAccess: null },
      },
    }));
    stdout = [];
    vi.spyOn(process.stdout, "write").mockImplementation((c) => {
      stdout.push(typeof c === "string" ? c : Buffer.from(c).toString()); return true;
    });
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); rmSync(fakeHome, { recursive: true, force: true }); });

  it("emits framed layered context for the cwd project, without the SessionStart primer (no _primer file write)", async () => {
    const { memoryQueryCmd } = await import("../../src/commands/memory-query.js");
    const { collapseMemariumFrames } = await import("../../src/spool/writer.js");
    await memoryQueryCmd({ cwd: "/work/code-demo" });
    const payload = JSON.parse(stdout.join(""));
    expect(payload.project).toBe("code-demo");
    expect(payload.core.map((x: any) => x.entry.id)).toContain("core/g");
    expect(payload.semantic.map((x: any) => x.entry.id)).toContain("semantic/code-demo/spool");
    // The hook already injected the primer; the payload no longer repeats it.
    expect(payload.primer).toBeUndefined();
    expect(collapseMemariumFrames(stdout.join(""))).toBe("{\n[memarium recall omitted]\n}\n");
    // P0b: query no longer persists the primer to memory/_primer/ (memory-primer
    // renders live from the merged view; a written file would be a stale snapshot).
    expect(existsSync(join(repo, "memory/_primer/code-demo.md"))).toBe(false);
  });

  it("--q filters by text and includes whyRecalled", async () => {
    const { memoryQueryCmd } = await import("../../src/commands/memory-query.js");
    await memoryQueryCmd({ cwd: "/work/code-demo", q: "spool" });
    const payload = JSON.parse(stdout.join(""));
    const all = [...payload.core, ...payload.semantic, ...payload.procedures];
    const spool = all.find((x: any) => x.entry.id === "semantic/code-demo/spool");
    expect(spool.whyRecalled).toContain("keyword");
  });

  it("payload includes episodes array", async () => {
    const { memoryQueryCmd } = await import("../../src/commands/memory-query.js");
    await memoryQueryCmd({ cwd: "/work/code-demo" });
    const payload = JSON.parse(stdout.join(""));
    expect(Array.isArray(payload.episodes)).toBe(true);
    expect(payload.episodes.map((x: any) => x.entry.id)).toContain("episodic/code-demo/task");
    // working/artifact buckets were removed with those unused types (#20)
    expect(payload.working).toBeUndefined();
    expect(payload.artifacts).toBeUndefined();
  });

  it("conflicts includes superseded entries even though scoreMemories drops them", async () => {
    const { memoryQueryCmd } = await import("../../src/commands/memory-query.js");
    await memoryQueryCmd({ cwd: "/work/code-demo" });
    const payload = JSON.parse(stdout.join(""));
    const conflictIds = payload.conflicts.map((x: any) => x.entry.id);
    expect(conflictIds).toContain("semantic/code-demo/old");
    const supersededItem = payload.conflicts.find((x: any) => x.entry.id === "semantic/code-demo/old");
    expect(supersededItem.whyRecalled).toBe("superseded");
  });

  // ---- accessCount tracking (usage sidecar) ----

  it("records no usage on a content-hit query; only recall writes access.json", async () => {
    const { memoryQueryCmd } = await import("../../src/commands/memory-query.js");
    const { recallCmd } = await import("../../src/commands/recall.js");
    const { usageDir } = await import("../../src/memory/usage-store.js");
    const access = join(usageDir(repo), "access.json");
    await memoryQueryCmd({ cwd: "/work/code-demo", q: "spool" });
    const hit = JSON.parse(stdout.join("")).semantic.find((x: any) => x.entry.id === "semantic/code-demo/spool");
    expect(hit.whyRecalled).toContain("keyword");
    expect(existsSync(access)).toBe(false);
    await recallCmd({ cwd: "/work/code-demo", q: "spool" });
    expect(JSON.parse(readFileSync(access, "utf8"))["semantic/code-demo/spool"]?.count).toBe(1);
  });

  it("empty-q query overlays usage onto ranking but never bumps", async () => {
    const { memoryQueryCmd } = await import("../../src/commands/memory-query.js");
    const { bumpUsage, loadUsage } = await import("../../src/memory/usage-store.js");
    const spoolScore = async () => {
      stdout.length = 0;
      await memoryQueryCmd({ cwd: "/work/code-demo" }); // empty q
      return JSON.parse(stdout.join("")).semantic.find((x: any) => x.entry.id === "semantic/code-demo/spool").score;
    };
    const before = await spoolScore();
    bumpUsage(repo, ["semantic/code-demo/spool"], "2026-06-18"); // seed count=1
    expect((await spoolScore()) - before).toBeCloseTo(0.5, 5); // overlay applied even on empty q (+0.5 per use)
    expect(loadUsage(repo)["semantic/code-demo/spool"].count).toBe(1); // but NOT bumped (still 1)
  });

  it("a query never mutates the synced index.memory.json", async () => {
    const { memoryQueryCmd } = await import("../../src/commands/memory-query.js");
    const idxPath = join(repo, ".memarium/index.memory.json");
    const before = readFileSync(idxPath, "utf8");
    await memoryQueryCmd({ cwd: "/work/code-demo", q: "spool" }); // a content-hit query
    expect(readFileSync(idxPath, "utf8")).toBe(before); // byte-identical: usage lives in the local sidecar
  });

  it("splits semantic by trust: trusted → semantic, untrusted/unknown → untrustedSemantic (#23)", async () => {
    const { memoryQueryCmd } = await import("../../src/commands/memory-query.js");
    const e = (id: string, trust: string) => ({ id, type: "semantic", scope: "project:code-demo",
      project: "code-demo", title: id, summary: "s", path: `memory/${id}.md`, status: "active",
      confidence: 0.9, importance: 3, createdAt: "2026-06-01", updatedAt: "2026-06-01", validFrom: null,
      validTo: null, sourceSessions: [], sourceCommits: [], sourceFiles: [], supersedes: null,
      entities: [], trust, originDevice: null, accessCount: 0, lastAccess: null });
    writeFileSync(join(repo, ".memarium/index.memory.json"), JSON.stringify({ version: 1, entries: {
      "semantic/code-demo/t": e("semantic/code-demo/t", "trusted"),
      "semantic/code-demo/u": e("semantic/code-demo/u", "untrusted"),
      "semantic/code-demo/k": e("semantic/code-demo/k", "unknown"),
    } }));
    stdout.length = 0;
    await memoryQueryCmd({ cwd: "/work/code-demo" });
    const p = JSON.parse(stdout.join(""));
    expect(p.semantic.map((x: any) => x.entry.id)).toEqual(["semantic/code-demo/t"]);
    const un = p.untrustedSemantic.map((x: any) => x.entry.id);
    expect(un).toContain("semantic/code-demo/u");
    expect(un).toContain("semantic/code-demo/k");
    expect(p.untrustedSemantic.find((x: any) => x.entry.id === "semantic/code-demo/u").entry.trust).toBe("untrusted");
  });

  it("keeps conflicts to global/user and the resolved project, and to global/user when none resolves", async () => {
    const { memoryQueryCmd } = await import("../../src/commands/memory-query.js");
    const e = (id: string, scope: string, extra: object) => ({ id, type: "semantic", scope,
      project: scope.startsWith("project:") ? scope.slice(8) : null, title: id, summary: "s", path: `memory/${id}.md`,
      status: "active", confidence: 0.9, importance: 3, createdAt: "2026-06-01", updatedAt: "2026-06-01", validFrom: null,
      validTo: null, sourceSessions: [], sourceCommits: [], sourceFiles: [], supersedes: null, entities: [],
      trust: "trusted", originDevice: null, accessCount: 0, lastAccess: null, ...extra });
    writeFileSync(join(repo, ".memarium/index.memory.json"), JSON.stringify({ version: 1, entries: {
      "semantic/code-demo/old": e("semantic/code-demo/old", "project:code-demo", { status: "superseded" }),
      "semantic/other/old": e("semantic/other/old", "project:other", { status: "superseded" }),
      "semantic/other/new": e("semantic/other/new", "project:other", { supersedes: "semantic/other/old" }),
      "semantic/_global/expiring": e("semantic/_global/expiring", "global", { validTo: "2099-01-01" }),
    } }));
    const conflictIds = async (cwd: string) => {
      stdout.length = 0;
      await memoryQueryCmd({ cwd });
      return JSON.parse(stdout.join("")).conflicts.map((x: any) => x.entry.id).sort();
    };
    expect(await conflictIds("/work/code-demo")).toEqual(["semantic/_global/expiring", "semantic/code-demo/old"]);
    expect(await conflictIds("/work/unsynced")).toEqual(["semantic/_global/expiring"]);
  });

  it("brings an 11th, older conflict back with --q or --type", async () => {
    const { memoryQueryCmd } = await import("../../src/commands/memory-query.js");
    const e = (id: string, type: string, extra: object) => ({ id, type, scope: "project:code-demo", project: "code-demo",
      title: id, summary: "s", path: `memory/${id}.md`, status: "active", confidence: 0.9, importance: 3,
      createdAt: "2026-06-01", updatedAt: "2026-06-01", validFrom: null, validTo: null, sourceSessions: [], sourceCommits: [],
      sourceFiles: [], supersedes: null, entities: [], trust: "trusted", originDevice: null, accessCount: 0, lastAccess: null, ...extra });
    const recent = Array.from({ length: 10 }, (_, i) => e(`semantic/code-demo/old-${i}`, "semantic",
      { status: "superseded", updatedAt: `2026-06-${String(10 + i)}` }));
    const older = e("procedural/code-demo/rollback-window", "procedural",
      { title: "staging rollback window", validTo: "2099-01-01", updatedAt: "2026-05-01" });
    writeFileSync(join(repo, ".memarium/index.memory.json"), JSON.stringify({ version: 1,
      entries: Object.fromEntries([...recent, older].map((x) => [x.id, x])) }));
    const conflictIds = async (opts: object) => {
      stdout.length = 0;
      await memoryQueryCmd({ cwd: "/work/code-demo", ...opts });
      const p = JSON.parse(stdout.join(""));
      return { ids: p.conflicts.map((x: any) => x.entry.id), truncated: p.meta.truncated.conflicts };
    };
    const all = await conflictIds({});
    expect(all.ids).toHaveLength(10);
    expect(all.ids).not.toContain(older.id);
    expect(all.truncated).toBe(1);
    expect((await conflictIds({ q: "rollback window" })).ids[0]).toBe(older.id);
    expect((await conflictIds({ type: "procedural" })).ids).toEqual([older.id]);
  });

  it("caps each section at 10, counts the rest in meta.truncated, and keeps entries to their reading fields", async () => {
    const { memoryQueryCmd } = await import("../../src/commands/memory-query.js");
    const entries = Object.fromEntries(Array.from({ length: 12 }, (_, i) => {
      const id = `semantic/code-demo/fact-${i}`;
      return [id, { id, type: "semantic", scope: "project:code-demo", project: "code-demo", title: `fact ${i}`,
        summary: "s", path: `memory/${id}.md`, status: "active", confidence: 0.9, importance: 3, createdAt: "2026-06-01",
        updatedAt: "2026-06-01", validFrom: null, validTo: null, sourceSessions: ["s1"], sourceCommits: [], sourceFiles: [],
        supersedes: null, entities: ["x"], trust: "trusted", originDevice: null, accessCount: 0, lastAccess: null }];
    }));
    writeFileSync(join(repo, ".memarium/index.memory.json"), JSON.stringify({ version: 1, entries }));
    stdout.length = 0;
    await memoryQueryCmd({ cwd: "/work/code-demo" });
    const p = JSON.parse(stdout.join(""));
    expect(p.semantic).toHaveLength(10);
    expect(p.meta).toMatchObject({ total: 12, truncated: { semantic: 2 } });
    expect(Object.keys(p.semantic[0].entry).sort()).toEqual(
      ["id", "path", "scope", "status", "summary", "title", "trust", "type", "updatedAt"]);
    expect(p.semantic[0].entry).toMatchObject({ path: "memory/semantic/code-demo/fact-0.md", trust: "trusted" });
  });
});
