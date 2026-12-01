import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, existsSync, readFileSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

describe("memoryApproveCmd", () => {
  let home: string, repo: string;
  beforeEach(() => {
    home = mkdtempSync(join(tmpdir(), "vbp-appr-"));
    vi.stubEnv("HOME", home);
    vi.resetModules();
    repo = join(home, ".memarium/session-repo");
    mkdirSync(join(repo, ".memarium"), { recursive: true });
    mkdirSync(join(home, ".memarium"), { recursive: true });
    writeFileSync(join(home, ".memarium/config.json"), JSON.stringify({
      repoPath: repo, repoUrl: "", deviceBranch: "test", runner: "claude-cli",
    }));
  });
  afterEach(() => { vi.unstubAllEnvs(); rmSync(home, { recursive: true, force: true }); });

  async function seed(entryOver: Record<string, unknown> = {}, primerProject?: string) {
    const { writeProposal, flatTargetKey } = await import("../../src/memory/proposal-store.js");
    const { targetKey } = await import("../../src/memory/gate.js");
    if (primerProject) {
      mkdirSync(join(repo, "memory/_primer"), { recursive: true });
      writeFileSync(join(repo, `memory/_primer/${primerProject}.md`), "# stale primer\n");
    }
    const entry = {
      id: "core/y", type: "core", scope: "global", project: null, title: "T", summary: "S",
      path: "", status: "active", confidence: 1, importance: 5,
      createdAt: "2026-06-12", updatedAt: "2026-06-12", validFrom: null, validTo: null,
      sourceSessions: [], sourceCommits: [], sourceFiles: [], supersedes: null, entities: [],
      originDevice: null, accessCount: 0, lastAccess: null, ...entryOver,
    } as never;
    const tk = targetKey(entry);
    // Queued as memory-propose queues it: with the version of the rows it changes.
    const { loadFactState, rowVersions, combinedVersion } = await import("../../src/memory/evidence-time.js");
    const targetRows = rowVersions(loadFactState(repo), entry);
    writeProposal(repo, {
      proposalId: flatTargetKey(tk), targetKey: tk, proposedEntryId: (entry as { id: string }).id,
      action: "create", rationale: "r", sourceSession: "s", createdAt: "2026-06-12T00:00:00.000Z",
      targetVersion: combinedVersion(targetRows), targetRows,
      proposal: { entry, body: "approved body" },
    });
  }

  it("applies the proposal to live memory and deletes the proposal file", async () => {
    await seed();
    const { memoryApproveCmd } = await import("../../src/commands/memory-approve.js");
    const r = await memoryApproveCmd({ id: "core/y" });
    expect(r.applied).toBe(1);
    expect(existsSync(join(repo, "memory/core/_global/y.md"))).toBe(true);
    const idx = JSON.parse(readFileSync(join(repo, ".memarium/index.memory.json"), "utf8"));
    expect(idx.entries["core/y"].title).toBe("T");
    const { listProposals } = await import("../../src/memory/proposal-store.js");
    expect(listProposals(repo).length).toBe(0);
  });

  it("global/user-scope approve deletes ALL cached primers", async () => {
    await seed({}, "code-demo");
    mkdirSync(join(repo, "memory/_primer"), { recursive: true });
    writeFileSync(join(repo, "memory/_primer/other.md"), "# other\n");
    const { memoryApproveCmd } = await import("../../src/commands/memory-approve.js");
    const r = await memoryApproveCmd({ id: "core/y" });
    expect(existsSync(join(repo, "memory/_primer/code-demo.md"))).toBe(false);
    expect(existsSync(join(repo, "memory/_primer/other.md"))).toBe(false);
    expect(r.primersRefreshed.length).toBeGreaterThanOrEqual(2);
  });

  it("project-scope approve deletes only that project's primer", async () => {
    await seed({ scope: "project:code-demo", project: "code-demo", id: "procedural/code-demo/x", type: "procedural" });
    mkdirSync(join(repo, "memory/_primer"), { recursive: true });
    writeFileSync(join(repo, "memory/_primer/code-demo.md"), "# p\n");
    writeFileSync(join(repo, "memory/_primer/keep.md"), "# keep\n");
    const { memoryApproveCmd } = await import("../../src/commands/memory-approve.js");
    await memoryApproveCmd({ id: "procedural/code-demo/x" });
    expect(existsSync(join(repo, "memory/_primer/code-demo.md"))).toBe(false);
    expect(existsSync(join(repo, "memory/_primer/keep.md"))).toBe(true);
  });

  it("throws on an unknown proposal id", async () => {
    const { memoryApproveCmd } = await import("../../src/commands/memory-approve.js");
    await expect(memoryApproveCmd({ id: "core/nope" })).rejects.toThrow(/no pending proposal/i);
  });

  it("derives the affected primer from scope (project-scoped entry with null project deletes only its primer)", async () => {
    // inconsistent-but-valid input: scope says project, project field is null
    await seed({ scope: "project:code-demo", project: null, id: "core/y", type: "core" }, "code-demo");
    mkdirSync(join(repo, "memory/_primer"), { recursive: true });
    writeFileSync(join(repo, "memory/_primer/code-demo.md"), "p\n");
    writeFileSync(join(repo, "memory/_primer/keep.md"), "keep\n");
    const { memoryApproveCmd } = await import("../../src/commands/memory-approve.js");
    await memoryApproveCmd({ id: "core/y" });
    expect(existsSync(join(repo, "memory/_primer/code-demo.md"))).toBe(false);
    expect(existsSync(join(repo, "memory/_primer/keep.md"))).toBe(true);
  });

  it("symlink-_primer: refreshPrimers throws symlink guard; proposal already dequeued (dequeue-before-refresh)", async () => {
    // set up: _primer is a symlink → refreshPrimers should throw
    const outside = join(home, "outside-primer");
    mkdirSync(outside, { recursive: true });
    mkdirSync(join(repo, "memory"), { recursive: true });
    try { symlinkSync(outside, join(repo, "memory/_primer")); }
    catch { return; } // skip if symlinks unsupported on this fs
    await seed();
    const { memoryApproveCmd } = await import("../../src/commands/memory-approve.js");
    // the apply succeeds; dequeue fires; then refreshPrimers throws
    await expect(memoryApproveCmd({ id: "core/y" })).rejects.toThrow(/symlink guard/);
    // proposal must be gone (dequeued before the throw)
    const { listProposals } = await import("../../src/memory/proposal-store.js");
    expect(listProposals(repo).length).toBe(0);
  });
});

