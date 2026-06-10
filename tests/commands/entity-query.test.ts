import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("entityQueryCmd", () => {
  let fakeHome: string, repo: string, stdout: string[];

  beforeEach(() => {
    fakeHome = mkdtempSync(join(tmpdir(), "vbp-entq-"));
    vi.stubEnv("HOME", fakeHome);
    vi.resetModules();
    repo = join(fakeHome, ".vibebook/session-repo");
    mkdirSync(join(repo, ".vibebook"), { recursive: true });
    mkdirSync(join(fakeHome, ".vibebook"), { recursive: true });
    writeFileSync(join(fakeHome, ".vibebook/config.json"), JSON.stringify({
      repoPath: repo, repoUrl: "", deviceBranch: "test", runner: "claude-cli",
    }));

    // session index so cwd resolves to project "code-memvc"
    writeFileSync(join(repo, ".vibebook/index.json"), JSON.stringify({
      version: 1, entries: {
        "claude:s1": {
          sessionId: "s1", shortId: "s1", tool: "claude", project: "code-memvc",
          projectRaw: "/work/code-memvc", startedAt: "2026-01-01T00:00:00Z",
          endedAt: "2026-01-01T00:00:00Z", nameSlug: "x", displayName: "x",
          relativePath: "raw_sessions/claude/code-memvc/2026-01-01/x__s1.md",
          sourcePath: "/x.jsonl", sourceMtimeMs: 1, sourceSha256: "x",
        },
      },
    }));

    // seed entity index with two entities
    mkdirSync(join(repo, "memory/entities/code-memvc"), { recursive: true });
    mkdirSync(join(repo, "memory/entities/_global"), { recursive: true });
    // write the spool-writer entity md file so matchedEntities can read its body
    writeFileSync(
      join(repo, "memory/entities/code-memvc/spool-writer.md"),
      "---\nid: entity/code-memvc/spool-writer\nkind: symbol\n---\n\n# SpoolWriter\n\nWrites spool files.\n",
    );
    writeFileSync(join(repo, ".vibebook/index.entity.json"), JSON.stringify({
      version: 1, entries: {
        "entity/code-memvc/spool-writer": {
          id: "entity/code-memvc/spool-writer",
          kind: "symbol",
          scope: "project:code-memvc",
          project: "code-memvc",
          title: "SpoolWriter",
          aliases: ["writer"],
          sourceMemoryIds: [],
          sourceSessions: ["s1"],
          sourceFiles: ["src/writer.ts"],
          relatedEntities: [],
          path: "memory/entities/code-memvc/spool-writer.md",
          createdAt: "2026-06-09",
          updatedAt: "2026-06-09",
        },
        "entity/_global/typescript": {
          id: "entity/_global/typescript",
          kind: "concept",
          scope: "global",
          project: null,
          title: "TypeScript",
          aliases: [],
          sourceMemoryIds: [],
          sourceSessions: [],
          sourceFiles: [],
          relatedEntities: [],
          path: "memory/entities/_global/typescript.md",
          createdAt: "2026-06-01",
          updatedAt: "2026-06-01",
        },
      },
    }));

    // seed memory index for reverse lookup
    writeFileSync(join(repo, ".vibebook/index.memory.json"), JSON.stringify({
      version: 1, entries: {
        "semantic/code-memvc/spool": {
          id: "semantic/code-memvc/spool",
          type: "semantic",
          scope: "project:code-memvc",
          project: "code-memvc",
          title: "Spool single md",
          summary: "since 0.6.0",
          path: "memory/semantic/code-memvc/spool.md",
          status: "active",
          confidence: 0.9,
          importance: 4,
          createdAt: "2026-06-01",
          updatedAt: "2026-06-01",
          validFrom: null,
          validTo: null,
          sourceSessions: ["s1"],
          sourceCommits: [],
          sourceFiles: ["src/writer.ts"],
          supersedes: null,
          entities: ["SpoolWriter", "spool"],
          originDevice: null,
          accessCount: 0,
          lastAccess: null,
        },
        "core/g/workflow": {
          id: "core/g/workflow",
          type: "core",
          scope: "global",
          project: null,
          title: "SpoolWriter workflow note",
          summary: "writer note",
          path: "memory/core/_global/workflow.md",
          status: "active",
          confidence: 1,
          importance: 5,
          createdAt: "2026-06-01",
          updatedAt: "2026-06-01",
          validFrom: null,
          validTo: null,
          sourceSessions: [],
          sourceCommits: [],
          sourceFiles: [],
          supersedes: null,
          entities: [],
          originDevice: null,
          accessCount: 0,
          lastAccess: null,
        },
      },
    }));

    stdout = [];
    vi.spyOn(process.stdout, "write").mockImplementation((c) => {
      stdout.push(typeof c === "string" ? c : Buffer.from(c).toString());
      return true;
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    rmSync(fakeHome, { recursive: true, force: true });
  });

  it("emits project + scored entities for cwd project", async () => {
    const { entityQueryCmd } = await import("../../src/commands/entity-query.js");
    await entityQueryCmd({ cwd: "/work/code-memvc" });
    const payload = JSON.parse(stdout.join(""));
    expect(payload.project).toBe("code-memvc");
    expect(Array.isArray(payload.entities)).toBe(true);
    const ids = payload.entities.map((x: any) => x.entry.id);
    expect(ids).toContain("entity/code-memvc/spool-writer");
    // global entity also included
    expect(ids).toContain("entity/_global/typescript");
  });

  it("filters by kind when --kind is provided", async () => {
    const { entityQueryCmd } = await import("../../src/commands/entity-query.js");
    await entityQueryCmd({ cwd: "/work/code-memvc", kind: "symbol" });
    const payload = JSON.parse(stdout.join(""));
    const ids = payload.entities.map((x: any) => x.entry.id);
    expect(ids).toContain("entity/code-memvc/spool-writer");
    expect(ids).not.toContain("entity/_global/typescript");
  });

  it("scores higher for text match against title/aliases", async () => {
    const { entityQueryCmd } = await import("../../src/commands/entity-query.js");
    await entityQueryCmd({ cwd: "/work/code-memvc", q: "writer" });
    const payload = JSON.parse(stdout.join(""));
    // spool-writer should be ranked first due to title/alias match
    expect(payload.entities[0].entry.id).toBe("entity/code-memvc/spool-writer");
  });

  it("--entity adds referencingMemories (entities[] match, case-insensitive)", async () => {
    const { entityQueryCmd } = await import("../../src/commands/entity-query.js");
    await entityQueryCmd({ cwd: "/work/code-memvc", entity: "spoolwriter" });
    const payload = JSON.parse(stdout.join(""));
    expect(Array.isArray(payload.referencingMemories)).toBe(true);
    const ids = payload.referencingMemories.map((x: any) => x.id);
    // "semantic/code-memvc/spool" has entities: ["SpoolWriter", "spool"]
    expect(ids).toContain("semantic/code-memvc/spool");
  });

  it("--entity also matches memories whose title contains the entity name", async () => {
    const { entityQueryCmd } = await import("../../src/commands/entity-query.js");
    await entityQueryCmd({ cwd: "/work/code-memvc", entity: "spoolwriter" });
    const payload = JSON.parse(stdout.join(""));
    const ids = payload.referencingMemories.map((x: any) => x.id);
    // "core/g/workflow" has title "SpoolWriter workflow note" which contains "spoolwriter" (case-insensitive)
    expect(ids).toContain("core/g/workflow");
  });

  it("without --entity, referencingMemories is absent", async () => {
    const { entityQueryCmd } = await import("../../src/commands/entity-query.js");
    await entityQueryCmd({ cwd: "/work/code-memvc" });
    const payload = JSON.parse(stdout.join(""));
    expect(payload.referencingMemories).toBeUndefined();
  });

  it("without --entity, matchedEntities is absent", async () => {
    const { entityQueryCmd } = await import("../../src/commands/entity-query.js");
    await entityQueryCmd({ cwd: "/work/code-memvc" });
    const payload = JSON.parse(stdout.join(""));
    expect(payload.matchedEntities).toBeUndefined();
  });

  it("--entity returns matchedEntities with entry + body when md exists (title match)", async () => {
    const { entityQueryCmd } = await import("../../src/commands/entity-query.js");
    await entityQueryCmd({ cwd: "/work/code-memvc", entity: "SpoolWriter" });
    const payload = JSON.parse(stdout.join(""));
    expect(Array.isArray(payload.matchedEntities)).toBe(true);
    const match = payload.matchedEntities.find((x: any) => x.entry.id === "entity/code-memvc/spool-writer");
    expect(match).toBeDefined();
    expect(match.entry.title).toBe("SpoolWriter");
    expect(typeof match.body).toBe("string");
    expect(match.body).toContain("SpoolWriter");
    expect(match.body).toContain("Writes spool files.");
  });

  it("--entity returns matchedEntities via alias match (case-insensitive)", async () => {
    const { entityQueryCmd } = await import("../../src/commands/entity-query.js");
    // "writer" is an alias of spool-writer
    await entityQueryCmd({ cwd: "/work/code-memvc", entity: "writer" });
    const payload = JSON.parse(stdout.join(""));
    const ids = payload.matchedEntities.map((x: any) => x.entry.id);
    expect(ids).toContain("entity/code-memvc/spool-writer");
  });

  it("--entity returns empty matchedEntities when no entity page matches", async () => {
    const { entityQueryCmd } = await import("../../src/commands/entity-query.js");
    await entityQueryCmd({ cwd: "/work/code-memvc", entity: "nonexistent-thing" });
    const payload = JSON.parse(stdout.join(""));
    expect(Array.isArray(payload.matchedEntities)).toBe(true);
    expect(payload.matchedEntities).toHaveLength(0);
  });

  it("--entity still returns referencingMemories alongside matchedEntities", async () => {
    const { entityQueryCmd } = await import("../../src/commands/entity-query.js");
    await entityQueryCmd({ cwd: "/work/code-memvc", entity: "SpoolWriter" });
    const payload = JSON.parse(stdout.join(""));
    expect(Array.isArray(payload.referencingMemories)).toBe(true);
    expect(Array.isArray(payload.matchedEntities)).toBe(true);
  });

  it("referencingMemories items have expected fields", async () => {
    const { entityQueryCmd } = await import("../../src/commands/entity-query.js");
    await entityQueryCmd({ cwd: "/work/code-memvc", entity: "SpoolWriter" });
    const payload = JSON.parse(stdout.join(""));
    const mem = payload.referencingMemories.find((x: any) => x.id === "semantic/code-memvc/spool");
    expect(mem).toBeDefined();
    expect(mem.title).toBe("Spool single md");
    expect(mem.type).toBe("semantic");
    expect(Array.isArray(mem.sourceSessions)).toBe(true);
  });

  it("--entity with missing/undefined entities field does not throw and only matches on title", async () => {
    // Overwrite memory index with an entry that has NO entities field (corrupted/older index)
    writeFileSync(join(repo, ".vibebook/index.memory.json"), JSON.stringify({
      version: 1, entries: {
        "semantic/code-memvc/no-entities": {
          id: "semantic/code-memvc/no-entities",
          type: "semantic",
          scope: "project:code-memvc",
          project: "code-memvc",
          title: "entry without entities field",
          summary: "older entry",
          path: "memory/semantic/code-memvc/no-entities.md",
          status: "active",
          confidence: 0.9,
          importance: 3,
          createdAt: "2026-01-01",
          updatedAt: "2026-01-01",
          validFrom: null,
          validTo: null,
          sourceSessions: [],
          sourceCommits: [],
          sourceFiles: [],
          supersedes: null,
          // entities field intentionally absent (simulates corrupted/older index)
          originDevice: null,
          accessCount: 0,
          lastAccess: null,
        },
        "semantic/code-memvc/title-match": {
          id: "semantic/code-memvc/title-match",
          type: "semantic",
          scope: "project:code-memvc",
          project: "code-memvc",
          title: "spoolwriter design note",
          summary: "matches via title only",
          path: "memory/semantic/code-memvc/title-match.md",
          status: "active",
          confidence: 0.9,
          importance: 3,
          createdAt: "2026-01-01",
          updatedAt: "2026-01-01",
          validFrom: null,
          validTo: null,
          sourceSessions: [],
          sourceCommits: [],
          sourceFiles: [],
          supersedes: null,
          // entities also absent
          originDevice: null,
          accessCount: 0,
          lastAccess: null,
        },
      },
    }));
    vi.resetModules();
    const { entityQueryCmd } = await import("../../src/commands/entity-query.js");
    // must not throw even though entities field is missing
    await expect(entityQueryCmd({ cwd: "/work/code-memvc", entity: "spoolwriter" })).resolves.not.toThrow();
    const payload = JSON.parse(stdout.join(""));
    const ids = payload.referencingMemories.map((x: any) => x.id);
    // no-entities entry has no title match → not in results
    expect(ids).not.toContain("semantic/code-memvc/no-entities");
    // title-match entry matches via title → in results
    expect(ids).toContain("semantic/code-memvc/title-match");
  });
});
