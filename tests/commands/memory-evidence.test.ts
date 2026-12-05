import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { memariumMarker } from "../../src/spool/writer.js";

const ID = "semantic/code-demo/spool-format";
const RAW = "raw_sessions/claude/code-demo/2026-01-01/x__s1.md";

describe("memory-evidence (read-only anchor → raw session lines)", () => {
  let fakeHome: string, repo: string, stdout: string[];

  const put = (abs: string, text: string) => { mkdirSync(dirname(abs), { recursive: true }); writeFileSync(abs, text); };
  const lines = (n: number) => Array.from({ length: n }, (_, i) => `line ${i + 1}`).join("\n") + "\n";
  const row = (relativePath: string) => ({ tool: "claude", sessionId: "x", project: "code-demo", relativePath });
  function writeMemory(evidence?: string[]) {
    writeFileSync(join(repo, ".memarium/index.memory.json"), JSON.stringify({ version: 1, entries: { [ID]: {
      id: ID, type: "semantic", scope: "project:code-demo", project: "code-demo", title: "Spool format", summary: "s",
      path: "memory/semantic/code-demo/spool-format.md", status: "active", confidence: 0.9, importance: 3,
      createdAt: "2026-06-01", updatedAt: "2026-06-01", validFrom: null, validTo: null, sourceSessions: [],
      sourceCommits: [], sourceFiles: [], supersedes: null, entities: [], trust: "trusted", originDevice: null,
      accessCount: 0, lastAccess: null, ...(evidence ? { evidence } : {}) } } }));
  }
  async function report(evidence: string[]) {
    writeMemory(evidence);
    const { buildEvidenceReport } = await import("../../src/commands/memory-evidence.js");
    return buildEvidenceReport(ID).evidence;
  }

  beforeEach(() => {
    fakeHome = mkdtempSync(join(tmpdir(), "vbp-evidence-"));
    vi.stubEnv("HOME", fakeHome);
    vi.stubEnv("MEMARIUM_DIR", join(fakeHome, ".memarium"));
    vi.resetModules();
    repo = join(fakeHome, ".memarium/session-repo");
    mkdirSync(join(repo, ".memarium"), { recursive: true });
    writeFileSync(join(fakeHome, ".memarium/config.json"), JSON.stringify({
      repoPath: repo, repoUrl: "", deviceBranch: "test", runner: "claude-cli" }));
    put(join(repo, RAW), lines(100));
    put(join(repo, "memory/secret.md"), "SECRET-IN-REPO\n");
    put(join(fakeHome, "outside.md"), "SECRET-OUTSIDE\n");
    mkdirSync(join(repo, "raw_sessions/claude"), { recursive: true });
    symlinkSync(join(fakeHome, "outside.md"), join(repo, "raw_sessions/claude/link.md"));
    writeFileSync(join(repo, ".memarium/index.json"), JSON.stringify({ version: 1, entries: {
      "claude:s1": row(RAW),
      "claude:gone": row("raw_sessions/claude/code-demo/2026-01-01/gone.md"),
      "claude:esc": row("raw_sessions/../memory/secret.md"),
      "claude:abs": row(join(fakeHome, "outside.md")),
      "claude:link": row("raw_sessions/claude/link.md"),
      "claude:legacy": row("raw_sessions/claude/code-demo/2026-01-01/foo.raw.json"),
    } }));
    stdout = [];
    vi.spyOn(process.stdout, "write").mockImplementation((c) => {
      stdout.push(typeof c === "string" ? c : Buffer.from(c).toString()); return true;
    });
  });
  afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); rmSync(fakeHome, { recursive: true, force: true }); });

  it("CLI prints the numbered lines framed like recall, then reports [source missing] once the file is gone", async () => {
    writeMemory(["claude:s1#L42-L44"]);
    const { run } = await import("../../src/plugin-cli.js");
    await run(["node", "memarium-plugin", "memory-evidence", "--id", ID]);
    const out = stdout.join("").split("\n");
    expect(out[0]).toBe(memariumMarker("recall", "start"));
    expect(out).toContain(`[ok] claude:s1#L42-L44 → ${RAW}`);
    expect(out).toEqual(expect.arrayContaining(["42  line 42", "43  line 43", "44  line 44"]));
    expect(out.join("\n")).not.toContain("line 45");
    expect(out).toContain(memariumMarker("recall", "end"));

    rmSync(join(repo, RAW));
    stdout = [];
    await run(["node", "memarium-plugin", "memory-evidence", "--id", ID, "--json"]);
    const json = JSON.parse(stdout.join(""));
    expect(json.evidence).toEqual([{ anchor: "claude:s1#L42-L44", status: "source-missing", path: null,
      startLine: 42, endLine: 44, truncated: false, excerpt: null }]);
  });

  it("caps one anchor at 60 lines", async () => {
    const [e] = await report(["claude:s1#L1-L100"]);
    expect(e).toMatchObject({ status: "ok", startLine: 1, endLine: 60, truncated: true });
    expect(e!.excerpt!.split("\n")).toHaveLength(60);
  });

  it("degrades each bad anchor on its own and never reads outside raw_sessions/", async () => {
    const got = await report(["claude:gone#L1", "claude:esc#L1", "claude:abs#L1", "claude:link#L1", "claude:nope#L1",
      "claude:s1#L101-L120", "claude:s1#L99-L105", "not-an-anchor", "claude:s1#L5-L2", "claude:s1#L0", "claude:s1#L7"]);
    expect(got.map((e) => e.status)).toEqual(["source-missing", "source-missing", "source-missing", "source-missing",
      "source-missing", "lines-out-of-range", "lines-out-of-range", "invalid-anchor", "invalid-anchor", "invalid-anchor", "ok"]);
    expect(got[5]!.excerpt).toBeNull();
    expect(got[6]).toMatchObject({ endLine: 100, excerpt: " 99  line 99\n100  line 100" });
    expect(JSON.stringify(got)).not.toMatch(/SECRET/);
  });

  it("an unknown id throws; a memory without anchors reports none", async () => {
    writeMemory();
    const { buildEvidenceReport, memoryEvidenceCmd } = await import("../../src/commands/memory-evidence.js");
    expect(() => buildEvidenceReport("semantic/code-demo/missing")).toThrow(/no memory with id/);
    expect(() => buildEvidenceReport("__proto__")).toThrow(/no memory with id/);
    expect(buildEvidenceReport(ID).evidence).toEqual([]);
    memoryEvidenceCmd({ id: ID });
    expect(stdout.join("")).toContain("(no evidence anchors recorded for this memory)");
  });

  it("reads the .md render when a legacy index row still names the .raw.json sibling", async () => {
    put(join(repo, "raw_sessions/claude/code-demo/2026-01-01/foo.md"), lines(5));
    const [e] = await report(["claude:legacy#L2-L3"]);
    expect(e).toMatchObject({ status: "ok", path: "raw_sessions/claude/code-demo/2026-01-01/foo.md", excerpt: "2  line 2\n3  line 3" });
  });

  it("resolves a session only the aggregated overlay holds", async () => {
    const overlay = join(fakeHome, ".memarium/aggregated");
    const rel = "raw_sessions/claude/code-demo/2026-02-01/y__s9.md";
    put(join(overlay, rel), lines(5));
    put(join(overlay, ".memarium/index.aggregated.json"), JSON.stringify({ version: 1, entries: { "claude:s9": row(rel) } }));
    const [e] = await report(["claude:s9#L2-L3"]);
    expect(e).toMatchObject({ status: "ok", path: rel, excerpt: "2  line 2\n3  line 3" });
  });
});
