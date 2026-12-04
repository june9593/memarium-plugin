import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { renderMemoryMarkdown, normalizeMemoryEntryForWrite } from "../../src/memory/render.js";
import { parseMemoryMarkdown } from "../../src/memory/parse.js";
import type { MemoryEntry } from "../../src/memory/types.js";

function entry(over: Partial<MemoryEntry> = {}): MemoryEntry {
  return {
    id: "semantic/code-demo/spool-format", type: "semantic", scope: "project:code-demo", project: "code-demo",
    title: "Spool is one md per session", summary: "since 0.6.0", path: "memory/semantic/code-demo/spool-format.md",
    status: "active", confidence: 0.9, importance: 3, createdAt: "2026-06-09", updatedAt: "2026-06-09",
    validFrom: null, validTo: null, sourceSessions: ["abc12345"], sourceCommits: [], sourceFiles: [],
    supersedes: null, entities: ["spool"], trust: "trusted", originDevice: null, accessCount: 0, lastAccess: null,
    archivedAt: null, archivedReason: null,
    ...over,
  };
}

describe("memory evidence field", () => {
  it("round-trips evidence anchors without touching sourceSessions", () => {
    const md = renderMemoryMarkdown(entry({ sourceSessions: [], evidence: ["claude:abc123#L42-L58", "codex:x-1#L7"] }), "body");
    expect(md).toContain("evidence: [claude:abc123#L42-L58, codex:x-1#L7]");
    const back = parseMemoryMarkdown(md)!;
    expect(back.evidence).toEqual(["claude:abc123#L42-L58", "codex:x-1#L7"]);
    expect(back.sourceSessions).toEqual([]);
  });

  it("an entry without evidence renders no evidence line and parses back without the key", () => {
    for (const e of [entry(), entry({ evidence: [] })]) {
      const md = renderMemoryMarkdown(e, "body");
      expect(md).not.toMatch(/^evidence:/m);
      expect("evidence" in parseMemoryMarkdown(md)!).toBe(false);
    }
  });

  it("normalize drops an empty or non-array evidence and neutralizes control characters", () => {
    expect("evidence" in normalizeMemoryEntryForWrite(entry({ evidence: [] }))).toBe(false);
    expect("evidence" in normalizeMemoryEntryForWrite(entry({ evidence: "claude:x#L1" as unknown as string[] }))).toBe(false);
    // Index row == md: the element is neutralized on the entry itself, not only at render.
    expect(normalizeMemoryEntryForWrite(entry({ evidence: ["claude:x#L1\nstatus: archived"] })).evidence![0]).not.toContain("\n");
  });
});

describe("memory-write with evidence", () => {
  let fakeHome: string, repo: string;
  beforeEach(() => {
    fakeHome = mkdtempSync(join(tmpdir(), "vbp-evfield-"));
    vi.stubEnv("HOME", fakeHome);
    vi.stubEnv("MEMARIUM_DIR", join(fakeHome, ".memarium"));
    vi.resetModules();
    repo = join(fakeHome, ".memarium/session-repo");
    mkdirSync(join(repo, ".memarium"), { recursive: true });
    writeFileSync(join(fakeHome, ".memarium/config.json"), JSON.stringify({
      repoPath: repo, repoUrl: "", deviceBranch: "test", runner: "claude-cli" }));
  });
  afterEach(() => { vi.unstubAllEnvs(); rmSync(fakeHome, { recursive: true, force: true }); });

  it("persists anchors to md + index, keeps prior anchors on a same-id rewrite, and leaves sourceSessions as authored", async () => {
    const { memoryWriteCmd } = await import("../../src/commands/memory-write.js");
    const write = async (evidence: string[]) => {
      const input = join(fakeHome, "m.json");
      const { path: _p, ...e } = entry({ sourceSessions: [], evidence });
      writeFileSync(input, JSON.stringify([{ entry: e, body: "One markdown file per session." }]));
      await memoryWriteCmd({ inputPath: input });
    };
    await write(["claude:s1#L10-L12"]);
    await write(["claude:s2#L3"]);
    const row = JSON.parse(readFileSync(join(repo, ".memarium/index.memory.json"), "utf8")).entries["semantic/code-demo/spool-format"];
    expect(row.evidence).toEqual(["claude:s1#L10-L12", "claude:s2#L3"]);
    expect(row.sourceSessions).toEqual([]);
    const md = readFileSync(join(repo, "memory/semantic/code-demo/spool-format.md"), "utf8");
    expect(parseMemoryMarkdown(md)!.evidence).toEqual(row.evidence);
  });
});
