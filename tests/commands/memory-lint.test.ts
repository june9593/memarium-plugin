import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { mkdtempSync, mkdirSync, rmSync, readdirSync, writeFileSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { memoryLintCmd } from "../../src/commands/memory-lint.js";

let home: string, repo: string, out: string[];
beforeEach(() => {
  home = mkdtempSync(join(tmpdir(), "mlint-"));
  repo = join(home, ".memarium", "session-repo");
  mkdirSync(join(repo, ".memarium"), { recursive: true });
  vi.stubEnv("HOME", home);
  out = [];
  vi.spyOn(process.stdout, "write").mockImplementation((s: string) => { out.push(String(s)); return true; });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); rmSync(home, { recursive: true, force: true }); });

/** Write a memory index with two project-scoped missing-provenance entries (project p and q). */
function writeTwoProjectMemory() {
  writeFileSync(join(repo, ".memarium", "index.memory.json"), JSON.stringify({ version: 1, entries: {
    "semantic/p/mp": { id: "semantic/p/mp", type: "semantic", scope: "project:p", project: "p",
      title: "t", summary: "s", path: "memory/x.md", status: "active", confidence: 1, importance: 1,
      createdAt: "2026-01-01", updatedAt: "2026-06-11", validFrom: null, validTo: null,
      sourceSessions: [], sourceCommits: [], sourceFiles: [], supersedes: null,
      entities: [], originDevice: null, accessCount: 0, lastAccess: null },
    "semantic/q/mp": { id: "semantic/q/mp", type: "semantic", scope: "project:q", project: "q",
      title: "t", summary: "s", path: "memory/y.md", status: "active", confidence: 1, importance: 1,
      createdAt: "2026-01-01", updatedAt: "2026-06-11", validFrom: null, validTo: null,
      sourceSessions: [], sourceCommits: [], sourceFiles: [], supersedes: null,
      entities: [], originDevice: null, accessCount: 0, lastAccess: null },
  } }));
}

describe("memoryLintCmd", () => {
  it("--json emits a valid LintReport; empty repo → 0 issues; writes NOTHING", async () => {
    const before = readdirSync(repo).sort();
    await memoryLintCmd({ json: true });
    const payload = JSON.parse(out.join(""));
    expect(payload.counts).toEqual({ issues: 0, suggestions: 0 });
    expect(Array.isArray(payload.issues)).toBe(true);
    expect(Array.isArray(payload.suggestions)).toBe(true);
    expect(readdirSync(repo).sort()).toEqual(before); // no new files
  });

  it("detects dangling-supersedes against a real index; human report by default; still no writes", async () => {
    writeFileSync(join(repo, ".memarium", "index.memory.json"), JSON.stringify({ version: 1, entries: {
      "semantic/p/a": { id: "semantic/p/a", type: "semantic", scope: "project:p", project: "p",
        title: "t", summary: "s", path: "memory/x.md", status: "active", confidence: 1, importance: 1,
        createdAt: "2026-01-01", updatedAt: "2026-06-11", validFrom: null, validTo: null,
        sourceSessions: ["s1"], sourceCommits: [], sourceFiles: [], supersedes: "semantic/p/ghost",
        entities: [], originDevice: null, accessCount: 0, lastAccess: null } } }));
    await memoryLintCmd({});
    const text = out.join("");
    expect(text).toContain("dangling-supersedes");
    // no _primer written
    let primerExists = false;
    try { primerExists = readdirSync(join(repo, "memory")).includes("_primer"); } catch { primerExists = false; }
    expect(primerExists).toBe(false);
  });

  it("old episodic is NOT flagged stale-candidate (episodic is the primary durable per-thread record)", async () => {
    // updatedAt well over a year before today — used to be a stale-candidate;
    // that age check was removed (episodic is the archival digest receipt now).
    writeFileSync(join(repo, ".memarium", "index.memory.json"), JSON.stringify({ version: 1, entries: {
      "episodic/p/old": { id: "episodic/p/old", type: "episodic", scope: "project:p", project: "p",
        title: "t", summary: "s", path: "memory/x.md", status: "active", confidence: 0.8, importance: 1,
        createdAt: "2025-01-01", updatedAt: "2025-01-01", validFrom: null, validTo: null,
        sourceSessions: ["s1"], sourceCommits: [], sourceFiles: [], supersedes: null,
        entities: [], originDevice: null, accessCount: 0, lastAccess: null } } }));
    await memoryLintCmd({ json: true });
    const payload = JSON.parse(out.join(""));
    const checks = payload.issues.map((f: { check: string }) => f.check);
    expect(checks).not.toContain("stale-candidate");
  });

  it("Fix4: corrupt .memarium/index.json does not crash — emits valid LintReport (project=null fallback)", async () => {
    // Write an invalid JSON to the spool index (not the memory index) to force a throw in resolveProjectFromCwd
    writeFileSync(join(repo, ".memarium", "index.json"), "{ not json");
    // Must pass cwd so resolveProjectFromCwd is actually invoked against the corrupt spool index.
    // Without cwd, memoryLintCmd skips resolveProjectFromCwd entirely — the try/catch would never be exercised.
    await expect(memoryLintCmd({ json: true, cwd: "/some/path/demo-proj" })).resolves.not.toThrow();
    const payload = JSON.parse(out.join(""));
    expect(Array.isArray(payload.issues)).toBe(true);
    expect(Array.isArray(payload.suggestions)).toBe(true);
    expect(typeof payload.counts.issues).toBe("number");
  });

  it("corrupt-index: invalid JSON in index.memory.json → corrupt-index finding with layer=memory, no throw", async () => {
    writeFileSync(join(repo, ".memarium", "index.memory.json"), "{ not json");
    await expect(memoryLintCmd({ json: true })).resolves.not.toThrow();
    const payload = JSON.parse(out.join(""));
    const corrupt = payload.issues.filter((f: { check: string }) => f.check === "corrupt-index");
    expect(corrupt.length).toBeGreaterThan(0);
    expect(corrupt[0].layer).toBe("memory");
    expect(corrupt[0].severity).toBe("error");
  });

  it("corrupt-index: wrong-version index.qa.json → corrupt-index finding with layer=qa", async () => {
    writeFileSync(join(repo, ".memarium", "index.qa.json"), JSON.stringify({ version: 2, entries: {} }));
    await expect(memoryLintCmd({ json: true })).resolves.not.toThrow();
    const payload = JSON.parse(out.join(""));
    const corrupt = payload.issues.filter((f: { check: string }) => f.check === "corrupt-index");
    expect(corrupt.length).toBeGreaterThan(0);
    expect(corrupt[0].layer).toBe("qa");
  });

  it("corrupt-index: valid v1 index file → no corrupt-index finding", async () => {
    writeFileSync(join(repo, ".memarium", "index.memory.json"), JSON.stringify({ version: 1, entries: {} }));
    await memoryLintCmd({ json: true });
    const payload = JSON.parse(out.join(""));
    const corrupt = payload.issues.filter((f: { check: string }) => f.check === "corrupt-index");
    expect(corrupt.length).toBe(0);
  });

  it("Fix2 (array entries): entries:[] is NOT a valid v1 index → corrupt-index flagged", async () => {
    writeFileSync(join(repo, ".memarium", "index.memory.json"), JSON.stringify({ version: 1, entries: [] }));
    await memoryLintCmd({ json: true });
    const payload = JSON.parse(out.join(""));
    const corrupt = payload.issues.filter((f: { check: string }) => f.check === "corrupt-index");
    expect(corrupt.length).toBeGreaterThan(0);
    expect(corrupt[0].layer).toBe("memory");
    expect(corrupt[0].severity).toBe("error");
  });

  it("B: no --cwd → whole-store lint: both project:p and project:q missing-provenance entries appear", async () => {
    writeTwoProjectMemory();
    // Call without cwd — must lint entire store (project=null)
    await memoryLintCmd({ json: true });
    const payload = JSON.parse(out.join(""));
    const ids = payload.issues.map((f: { id: string }) => f.id);
    expect(ids).toContain("semantic/p/mp");
    expect(ids).toContain("semantic/q/mp");
  });

  it("B: --cwd given but unresolvable → project=null fallback, still lints whole store", async () => {
    writeTwoProjectMemory();
    // cwd that has no matching spool entry → resolveProjectFromCwd returns null → whole-store
    await memoryLintCmd({ json: true, cwd: "/nonexistent/path/xyz" });
    const payload = JSON.parse(out.join(""));
    const ids = payload.issues.map((f: { id: string }) => f.id);
    // With project=null, both entries appear
    expect(ids).toContain("semantic/p/mp");
    expect(ids).toContain("semantic/q/mp");
  });

  it("B: --cwd resolving to project p → only p entry (+ global) appears; q excluded", async () => {
    writeTwoProjectMemory();
    // Plant a spool index entry so that cwd /work/proj-p resolves to project "p"
    writeFileSync(join(repo, ".memarium", "index.json"), JSON.stringify({ version: 1, entries: {
      "claude:s1": { sessionId: "s1", shortId: "s1", tool: "claude", project: "p",
        projectRaw: "/work/proj-p", startedAt: "2026-01-01T00:00:00Z",
        endedAt: "2026-01-01T00:00:00Z", nameSlug: "x", displayName: "x",
        relativePath: "raw_sessions/claude/p/2026-01-01/x__s1.md",
        sourcePath: "/x.jsonl", sourceMtimeMs: 1, sourceSha256: "x" },
    } }));
    await memoryLintCmd({ json: true, cwd: "/work/proj-p" });
    const payload = JSON.parse(out.join(""));
    const ids = payload.issues.map((f: { id: string }) => f.id);
    // p-scoped entry must appear
    expect(ids).toContain("semantic/p/mp");
    // q-scoped entry must NOT appear
    expect(ids).not.toContain("semantic/q/mp");
  });

  it("reports stale-provenance when a memory's sourceSessions are absent from the spool index", async () => {
    // spool index.json knows only sess-live; memory points only at sess-gone.
    writeFileSync(join(repo, ".memarium", "index.json"), JSON.stringify({
      version: 1, entries: { "claude:sess-live": { tool: "claude", sessionId: "sess-live",
        shortId: "sess-liv", project: "p", projectRaw: "/p", startedAt: "2026-01-01T00:00:00Z",
        endedAt: "2026-01-01T00:00:00Z", nameSlug: "x", displayName: "x",
        relativePath: "raw_sessions/claude/p/2026-01-01/x__sess-liv.md",
        sourcePath: "/x.jsonl", sourceMtimeMs: 1, sourceSha256: "x" } } }));
    writeFileSync(join(repo, ".memarium", "index.memory.json"), JSON.stringify({ version: 1, entries: {
      "semantic/p/orphan": { id: "semantic/p/orphan", type: "semantic", scope: "project:p", project: "p",
        title: "t", summary: "s", status: "active", confidence: 0.9, importance: 3,
        createdAt: "2026-01-01", updatedAt: "2026-01-01", validFrom: null, validTo: null,
        supersedes: null, entities: [], originDevice: null, accessCount: 0, lastAccess: null,
        sourceSessions: ["sess-gone"], sourceCommits: [], sourceFiles: [],
        path: "memory/semantic/p/orphan.md", trust: "trusted" } } }));
    await memoryLintCmd({ json: true });
    const payload = JSON.parse(out.join(""));
    expect(payload.issues.some((i: { check: string; id: string }) =>
      i.check === "stale-provenance" && i.id === "semantic/p/orphan")).toBe(true);
    const finding = payload.issues.find((i: { check: string; id: string }) =>
      i.check === "stale-provenance" && i.id === "semantic/p/orphan");
    expect(finding.refs).toEqual(["sess-gone"]);
  });

  it("does NOT report stale-provenance when the spool index is ABSENT (empty knownSessions must SKIP, not storm)", async () => {
    // No .memarium/index.json at all → loadIndex returns an empty index → zero known
    // sessionIds → knownSessions undefined → stale-provenance check skipped. Guards the
    // regression where an empty Set false-flagged every provenanced memory (#s1a).
    writeFileSync(join(repo, ".memarium", "index.memory.json"), JSON.stringify({ version: 1, entries: {
      "semantic/p/orphan": { id: "semantic/p/orphan", type: "semantic", scope: "project:p", project: "p",
        title: "t", summary: "s", status: "active", confidence: 0.9, importance: 3,
        createdAt: "2026-01-01", updatedAt: "2026-01-01", validFrom: null, validTo: null,
        supersedes: null, entities: [], originDevice: null, accessCount: 0, lastAccess: null,
        sourceSessions: ["sess-gone"], sourceCommits: [], sourceFiles: [],
        path: "memory/semantic/p/orphan.md", trust: "trusted" } } }));
    await memoryLintCmd({ json: true });
    const payload = JSON.parse(out.join(""));
    expect(payload.issues.some((i: { check: string }) => i.check === "stale-provenance")).toBe(false);
  });

  it("does NOT report stale-provenance when the spool index is CORRUPT (loadIndex throws → SKIP, not storm)", async () => {
    // Corrupt spool index → loadIndex throws → catch leaves knownSessions undefined →
    // stale-provenance check skipped (never storms a repo whose index can't be loaded).
    writeFileSync(join(repo, ".memarium", "index.json"), "{ not json");
    writeFileSync(join(repo, ".memarium", "index.memory.json"), JSON.stringify({ version: 1, entries: {
      "semantic/p/orphan": { id: "semantic/p/orphan", type: "semantic", scope: "project:p", project: "p",
        title: "t", summary: "s", status: "active", confidence: 0.9, importance: 3,
        createdAt: "2026-01-01", updatedAt: "2026-01-01", validFrom: null, validTo: null,
        supersedes: null, entities: [], originDevice: null, accessCount: 0, lastAccess: null,
        sourceSessions: ["sess-gone"], sourceCommits: [], sourceFiles: [],
        path: "memory/semantic/p/orphan.md", trust: "trusted" } } }));
    await memoryLintCmd({ json: true });
    const payload = JSON.parse(out.join(""));
    expect(payload.issues.some((i: { check: string }) => i.check === "stale-provenance")).toBe(false);
  });

  it("does NOT report stale-provenance when the spool index is MALFORMED (parseable but bogus entries → SKIP, not storm)", async () => {
    // A parseable v1 index whose entry key does NOT match keyFor(tool, sessionId) is
    // untrustworthy — loadIndex only validates the version, so this garbage slips past
    // it. The well-formedness gate must treat it like a corrupt load and skip the
    // check, rather than build a bogus known-set that false-flags every real memory.
    writeFileSync(join(repo, ".memarium", "index.json"), JSON.stringify({ version: 1, entries: {
      "bad-key": { tool: "claude", sessionId: "bogus" } } }));
    writeFileSync(join(repo, ".memarium", "index.memory.json"), JSON.stringify({ version: 1, entries: {
      "semantic/p/orphan": { id: "semantic/p/orphan", type: "semantic", scope: "project:p", project: "p",
        title: "t", summary: "s", status: "active", confidence: 0.9, importance: 3,
        createdAt: "2026-01-01", updatedAt: "2026-01-01", validFrom: null, validTo: null,
        supersedes: null, entities: [], originDevice: null, accessCount: 0, lastAccess: null,
        sourceSessions: ["sess-gone"], sourceCommits: [], sourceFiles: [],
        path: "memory/semantic/p/orphan.md", trust: "trusted" } } }));
    await memoryLintCmd({ json: true });
    const payload = JSON.parse(out.join(""));
    expect(payload.issues.some((i: { check: string }) => i.check === "stale-provenance")).toBe(false);
  });

  it("does NOT report stale-provenance when a spool entry has an UNSUPPORTED tool (well-formed key but tool ∉ {claude,copilot} → SKIP)", async () => {
    // Key matches `${tool}:${sessionId}`, so the key-shape check alone passes — but
    // `other` is not a Tool memarium writes, so the index is untrusted and the check
    // must skip rather than trust "s1" as a known session.
    writeFileSync(join(repo, ".memarium", "index.json"), JSON.stringify({ version: 1, entries: {
      "other:s1": { tool: "other", sessionId: "s1" } } }));
    writeFileSync(join(repo, ".memarium", "index.memory.json"), JSON.stringify({ version: 1, entries: {
      "semantic/p/orphan": { id: "semantic/p/orphan", type: "semantic", scope: "project:p", project: "p",
        title: "t", summary: "s", status: "active", confidence: 0.9, importance: 3,
        createdAt: "2026-01-01", updatedAt: "2026-01-01", validFrom: null, validTo: null,
        supersedes: null, entities: [], originDevice: null, accessCount: 0, lastAccess: null,
        sourceSessions: ["sess-gone"], sourceCommits: [], sourceFiles: [],
        path: "memory/semantic/p/orphan.md", trust: "trusted" } } }));
    await memoryLintCmd({ json: true });
    const payload = JSON.parse(out.join(""));
    expect(payload.issues.some((i: { check: string }) => i.check === "stale-provenance")).toBe(false);
  });

  function writeExpiredEntry() {
    writeFileSync(join(repo, ".memarium", "index.memory.json"), JSON.stringify({ version: 1, entries: {
      "semantic/p/exp": { id: "semantic/p/exp", type: "semantic", scope: "project:p", project: "p",
        title: "Expired fact", summary: "s", path: "memory/semantic/p/exp.md", status: "active",
        confidence: 1, importance: 1, createdAt: "2026-01-01", updatedAt: "2026-01-01",
        validFrom: null, validTo: "2000-01-01", sourceSessions: ["s1"], sourceCommits: [], sourceFiles: [],
        supersedes: null, entities: [], trust: "trusted", originDevice: null, accessCount: 0, lastAccess: null },
    } }));
    mkdirSync(join(repo, "memory/semantic/p"), { recursive: true });
    writeFileSync(join(repo, "memory/semantic/p/exp.md"), "---\nid: semantic/p/exp\n---\n\n# Expired fact\n\nThe real body.\n");
  }

  it("--fix queues a superseded proposal for an expired entry (body preserved) WITHOUT touching the repo (#14)", async () => {
    writeExpiredEntry();
    const indexBefore = readFileSync(join(repo, ".memarium/index.memory.json"), "utf8");
    await memoryLintCmd({ fix: true, json: true });
    const payload = JSON.parse(out.join(""));
    expect(payload.fixesProposed).toContain("semantic/p/exp");
    const { listProposals } = await import("../../src/memory/proposal-store.js");
    const p = listProposals(repo).find((x) => x.proposedEntryId === "semantic/p/exp")!;
    expect(p.proposal.entry.status).toBe("superseded"); // proposes the flip
    expect(p.proposal.body).toBe("The real body.");      // body preserved
    // repo index NOT mutated — the fix is a queued proposal, not a direct write
    expect(readFileSync(join(repo, ".memarium/index.memory.json"), "utf8")).toBe(indexBefore);
  });

  it("without --fix, an expired entry is reported but nothing is queued", async () => {
    writeExpiredEntry();
    await memoryLintCmd({ json: true });
    const payload = JSON.parse(out.join(""));
    expect(payload.issues.some((f: { check: string; id: string }) => f.check === "expired" && f.id === "semantic/p/exp")).toBe(true);
    expect(payload.fixesProposed).toBeUndefined();
    const { listProposals } = await import("../../src/memory/proposal-store.js");
    expect(listProposals(repo).length).toBe(0);
  });

  /** `n` expired entries with bodies: `n` expired issues. */
  function writeExpired(n: number) {
    const entries: Record<string, object> = {};
    mkdirSync(join(repo, "memory/semantic/p"), { recursive: true });
    for (let i = 0; i < n; i++) {
      const id = `semantic/p/exp-${String(i).padStart(2, "0")}`;
      entries[id] = { id, type: "semantic", scope: "project:p", project: "p", title: `Expired ${i}`, summary: "old",
        path: `memory/${id}.md`, status: "active", confidence: 1, importance: 1, createdAt: "2026-01-01", updatedAt: "2026-01-01",
        validFrom: null, validTo: "2000-01-01", sourceSessions: ["s1"], sourceCommits: [], sourceFiles: [], supersedes: null,
        entities: [], trust: "trusted", originDevice: null, accessCount: 0, lastAccess: null };
      writeFileSync(join(repo, `memory/${id}.md`), `---\nid: ${id}\n---\n\n# Expired ${i}\n\nBody ${i}.\n`);
    }
    writeFileSync(join(repo, ".memarium/index.memory.json"), JSON.stringify({ version: 1, entries }));
  }
  const lint = async (opts: Parameters<typeof memoryLintCmd>[0]) => {
    out.length = 0;
    await memoryLintCmd(opts);
    return opts.json ? JSON.parse(out.join("")) : out.join("");
  };

  it("lists the first 50 findings of each kind by default; --top 0 lists all; counts stay complete", async () => {
    writeExpired(55);
    const all = await lint({ json: true, top: 0 });
    const n = all.counts.issues, sug = all.counts.suggestions;
    expect(n).toBeGreaterThan(50);
    expect(all.issues).toHaveLength(n);
    expect(all.truncated).toEqual({ issues: 0, suggestions: 0 });
    const capped = await lint({ json: true });
    expect(capped.counts).toEqual(all.counts);
    expect(capped.issues).toEqual(all.issues.slice(0, 50));
    expect(capped.truncated).toEqual({ issues: n - 50, suggestions: Math.max(0, sug - 50) });
    const text = await lint({ top: 2 });
    expect(text).toContain(`# memory-lint — ${n} issue(s), ${sug} suggestion(s)`);
    expect(text.match(/^- \[/gm)).toHaveLength(2 + Math.min(2, sug));
    expect(text).toContain(`…${n - 2} more issue(s) and ${Math.max(0, sug - 2)} more suggestion(s) not listed (--top 0 lists all).`);
  });

  it("--fix queues every expired entry even when --top lists fewer", async () => {
    writeExpired(4);
    const r = await lint({ json: true, fix: true, top: 1 });
    expect(r.issues).toHaveLength(1);
    expect(r.fixesProposed).toHaveLength(4);
    const { listProposals } = await import("../../src/memory/proposal-store.js");
    expect(listProposals(repo)).toHaveLength(4);
  });
});

describe("memoryLintCmd drifted-files", () => {
  let proj: string;
  const mem = (slug: string, sourceFiles: string[]) => ({ id: `procedural/work-demo/${slug}`, type: "procedural",
    scope: "project:work-demo", project: "work-demo", title: slug, summary: "s", path: `memory/${slug}.md`, status: "active",
    confidence: 1, importance: 1, createdAt: "2026-01-01", updatedAt: "2026-06-11", validFrom: null, validTo: null,
    sourceSessions: ["s1"], sourceCommits: [], sourceFiles, supersedes: null, entities: [], originDevice: null, accessCount: 0, lastAccess: null });
  const drifted = async () => {
    out.length = 0;
    await memoryLintCmd({ cwd: proj, json: true, top: 0 });
    return JSON.parse(out.join("")).issues.filter((f: { check: string }) => f.check === "drifted-files");
  };
  beforeEach(() => {
    vi.stubEnv("MEMARIUM_DIR", join(home, ".memarium"));
    proj = join(home, "work", "demo"); // path slug "work-demo"
    mkdirSync(join(proj, ".git"), { recursive: true });
    mkdirSync(join(proj, "src"));
    writeFileSync(join(proj, "src", "kept.ts"), "");
    writeFileSync(join(repo, ".memarium", "index.json"), JSON.stringify({ version: 1, entries: { "claude:s1": {
      sessionId: "s1", shortId: "s1", tool: "claude", project: "work-demo", projectRaw: proj, startedAt: "2026-01-01T00:00:00Z",
      endedAt: "2026-01-01T00:00:00Z", nameSlug: "x", displayName: "x", relativePath: "raw_sessions/claude/work-demo/2026-01-01/x__s1.md",
      sourcePath: "/x.jsonl", sourceMtimeMs: 1, sourceSha256: "x" } } }));
    writeFileSync(join(repo, ".memarium", "index.memory.json"), JSON.stringify({ version: 1, entries: Object.fromEntries([
      mem("gone", ["src/old.ts", "lib/old.ts"]), mem("partial", ["src/kept.ts", "src/old.ts"]),
      mem("unchecked", ["/srv/app/old.ts", "../up.ts", "https://example.com/old.ts"]), mem("none", []),
    ].map((m) => [m.id, m])) }));
  });

  it("warns only for a memory whose every recorded file is gone, listing the paths", async () => {
    const found = await drifted();
    expect(found).toEqual([expect.objectContaining({ id: "procedural/work-demo/gone", severity: "warning", layer: "memory",
      refs: ["src/old.ts", "lib/old.ts"] })]);
  });

  it("never flags a pinned memory, even with every recorded file gone", async () => {
    const pinned = { ...mem("pinned", ["src/old.ts"]), status: "pinned" };
    writeFileSync(join(repo, ".memarium", "index.memory.json"), JSON.stringify({ version: 1, entries: { [pinned.id]: pinned } }));
    expect(await drifted()).toEqual([]);
  });

  it("reports nothing outside a git repo, or in a repo that is not this project's", async () => {
    rmSync(join(proj, ".git"), { recursive: true });
    expect(await drifted()).toEqual([]);
    mkdirSync(join(home, "work", ".git")); // an enclosing repo of another project
    expect(await drifted()).toEqual([]);
  });
});
