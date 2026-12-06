import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { MemoryEntry } from "../../src/memory/types.js";
import { collapseMemariumFrames } from "../../src/spool/writer.js";

// Proposal review at queue scale (grouped memory-diff, several --id per review
// command) and the pre-write similarity check, through the CLI entry point. Each
// test runs in its own HOME + MEMARIUM_DIR with synthetic entries.
let root: string;
let repo: string;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "vbp-review-"));
  vi.stubEnv("HOME", join(root, "home"));
  vi.stubEnv("MEMARIUM_DIR", join(root, "mem"));
  vi.resetModules();
  mkdirSync(join(root, "home"), { recursive: true });
  repo = join(root, "mem", "session-repo");
  mkdirSync(join(repo, ".memarium"), { recursive: true });
});
afterEach(() => { process.exitCode = undefined; vi.restoreAllMocks(); vi.unstubAllEnvs(); rmSync(root, { recursive: true, force: true }); });

const entry = (id: string, summary: string, o: Partial<MemoryEntry> = {}): MemoryEntry => {
  const [type, project] = id.split("/");
  const global = project === "_global" || id.split("/").length === 2;
  return {
    id, type: type as MemoryEntry["type"], scope: global ? "global" : `project:${project}`, project: global ? null : project!,
    title: id.split("/").pop()!, summary, path: "", status: "active", confidence: 0.9, importance: 2,
    createdAt: "2026-11-01", updatedAt: "2026-11-01", validFrom: null, validTo: null,
    sourceSessions: [], sourceCommits: [], sourceFiles: [], supersedes: null, entities: [], trust: "trusted",
    originDevice: null, accessCount: 0, lastAccess: null, archivedAt: null, archivedReason: null, ...o,
  };
};

/** Queue a create proposal as memory-propose does; `versioned: false` is one
 *  queued before 0.22.11, without the version of the rows it changes. */
async function queue(e: MemoryEntry, o: { versioned?: boolean; daysAgo?: number } = {}) {
  const { writeProposal, flatTargetKey } = await import("../../src/memory/proposal-store.js");
  const { targetKey } = await import("../../src/memory/gate.js");
  const { loadFactState, rowVersions, combinedVersion } = await import("../../src/memory/evidence-time.js");
  const tk = targetKey(e);
  const targetRows = rowVersions(loadFactState(repo), e);
  writeProposal(repo, {
    proposalId: flatTargetKey(tk), targetKey: tk, proposedEntryId: e.id, action: "create", rationale: "r", sourceSession: null,
    createdAt: new Date(Date.now() - (o.daysAgo ?? 0) * 86_400_000).toISOString(),
    ...(o.versioned === false ? {} : { targetVersion: combinedVersion(targetRows), targetRows }),
    proposal: { entry: e, body: `body of ${e.id}` },
  });
}

async function seedLive(...entries: MemoryEntry[]) {
  const { saveMemoryIndex } = await import("../../src/memory/index-store.js");
  saveMemoryIndex(repo, { version: 1, entries: Object.fromEntries(entries.map((e) => [e.id, { ...e, path: `memory/${e.id}.md` }])) });
}

/** Run the plugin CLI; returns everything it printed to stdout. */
async function cli(...args: string[]): Promise<string> {
  const out: string[] = [];
  const log = vi.spyOn(console, "log").mockImplementation((m?: unknown) => { out.push(String(m)); });
  const write = vi.spyOn(process.stdout, "write").mockImplementation((chunk: unknown) => { out.push(String(chunk)); return true; });
  try { await (await import("../../src/plugin-cli.js")).run(["node", "memarium-plugin", ...args]); } finally { log.mockRestore(); write.mockRestore(); }
  return out.join("\n");
}

const live = (): Record<string, MemoryEntry> => {
  const file = join(repo, ".memarium/index.memory.json");
  return existsSync(file) ? JSON.parse(readFileSync(file, "utf8")).entries : {};
};
const pending = async () => (await import("../../src/memory/proposal-store.js")).listProposals(repo).map((p) => p.targetKey);
const currentVersion = async (key: string): Promise<string> =>
  (JSON.parse(await cli("memory-diff", "--json")) as Array<{ targetKey: string; currentTargetVersion: string }>)
    .find((v) => v.targetKey === key)!.currentTargetVersion;

const A = entry("procedural/p/a", "run the smoke suite before deploy");
const B = entry("procedural/p/b", "pin the sqlite version in CI");
const C = entry("procedural/p/c", "rotate the staging logs weekly");

describe("memory-diff: the queue's shape", () => {
  async function seedQueue() {
    await queue(A);
    await queue(B, { versioned: false, daysAgo: 40 });
    await queue(entry("core/rule-c", "never force-push main"));
    await seedLive(entry("core/rule-c", "never push to main")); // the target changed after queuing
  }

  it("groups the list by action/type/scope and names the proposals that need a closer look", async () => {
    await seedQueue();
    const out = await cli("memory-diff");
    expect(out).toContain("  action: create 3\n  type:   procedural 2 · core 1\n  scope:  project:p 2 · global 1");
    expect(out).toContain("target changed since queued, needs --confirm-target (1): core/rule-c");
    expect(out).toContain("queued without a version, needs --confirm-target (1): procedural/p/b");
    expect(out).toMatch(/waiting over 30 days \(1\): procedural\/p\/b$/m);
    expect(out).toContain("[3] [procedural] procedural/p/b (create)");

    const summary = await cli("memory-diff", "--summary");
    expect(summary).toContain("  action: create 3");
    expect(summary).not.toMatch(/^\[\d+\]/m);
    expect(summary).not.toContain("body of");
  });

  it("--summary --json returns the same groups as data", async () => {
    await seedQueue();
    expect(JSON.parse(await cli("memory-diff", "--summary", "--json"))).toEqual({
      total: 3, byAction: { create: 3 }, byType: { core: 1, procedural: 2 }, byScope: { global: 1, "project:p": 2 },
      targetChanged: ["core/rule-c"], unversioned: ["procedural/p/b"], evidenceHeld: ["core/rule-c"], waitingOverStaleDays: ["procedural/p/b"],
    });
  });
});

describe("memory-approve / memory-reject with several --id", () => {
  it("checks each id on its own: one refused proposal is reported and stays queued while the rest apply", async () => {
    await queue(A);
    await queue(B, { versioned: false });
    const r = JSON.parse(await cli("memory-approve", "--id", A.id, "--id", B.id));
    expect(r).toMatchObject({ done: 1, failed: 1, results: [{ id: A.id, ok: true, applied: 1 }, { id: B.id, ok: false }] });
    expect(r.results[1].error).toMatch(/nothing was applied[\s\S]*queued without a version[\s\S]*--confirm-target [0-9a-f]{12}/);
    expect(process.exitCode).toBe(1);
    expect(Object.keys(live())).toEqual([A.id]);
    expect(await pending()).toEqual([B.id]);
  });

  it("a confirmed version approves only the proposal whose target is at that version", async () => {
    await queue(B, { versioned: false });
    await queue(C, { versioned: false });
    const r = JSON.parse(await cli("memory-approve", "--id", B.id, "--id", C.id, "--confirm-target", `${C.id}=${await currentVersion(C.id)}`));
    expect(r.results.map((x: { id: string; ok: boolean }) => [x.id, x.ok])).toEqual([[B.id, false], [C.id, true]]);
    expect(Object.keys(live())).toEqual([C.id]);

    // One id keeps the single-id report.
    expect(JSON.parse(await cli("memory-approve", "--id", B.id, "--confirm-target", await currentVersion(B.id)))).toMatchObject({ applied: 1 });
    expect(Object.keys(live()).sort()).toEqual([B.id, C.id]);
  });

  it("a version bound to one id does not confirm another proposal whose rows are at the same version", async () => {
    const X = entry("procedural/p/x", "use the x flow", { supersedes: "procedural/p/y" }); // target procedural/p/y
    const Y = entry("procedural/p/y", "use the y flow", { supersedes: "procedural/p/x" }); // target procedural/p/x
    await queue(X, { versioned: false });
    await queue(Y, { versioned: false });
    const v = await currentVersion("procedural/p/x");
    expect(await currentVersion("procedural/p/y")).toBe(v); // same rows, same version
    const r = JSON.parse(await cli("memory-approve", "--id", "procedural/p/y", "--id", "procedural/p/x", "--confirm-target", `procedural/p/x=${v}`));
    expect(r.results.map((x: { id: string; ok: boolean }) => [x.id, x.ok])).toEqual([["procedural/p/y", false], ["procedural/p/x", true]]);
    expect(await pending()).toEqual(["procedural/p/y"]);
  });

  it("with several --id, a bare --confirm-target version is refused before anything is applied", async () => {
    await queue(A);
    await queue(B, { versioned: false });
    await expect(cli("memory-approve", "--id", A.id, "--id", B.id, "--confirm-target", await currentVersion(B.id)))
      .rejects.toThrow(/nothing was applied[\s\S]*--confirm-target <targetKey>=<version>/);
    expect(live()).toEqual({});
    expect(await pending()).toEqual([A.id, B.id]);
  });

  it("reject discards each named proposal, reports an unknown id, and applies nothing", async () => {
    await queue(A);
    const r = JSON.parse(await cli("memory-reject", "--id", A.id, "--id", "procedural/p/missing"));
    expect(r).toMatchObject({ done: 1, failed: 1, results: [{ id: A.id, ok: true, rejected: 1 }, { id: "procedural/p/missing", ok: false }] });
    expect(r.results[1].error).toMatch(/no pending proposal for "procedural\/p\/missing"/);
    expect(await pending()).toEqual([]);
    expect(live()).toEqual({});
  });
});

describe("memory-query --dedup-check", () => {
  const Q = "sqlite wal checkpoint stalls writers";
  async function seedFacts() {
    await seedLive(
      entry("semantic/p/s1", "sqlite wal checkpoint stalls writers"),
      entry("semantic/p/s2", "sqlite wal checkpoint"),
      entry("semantic/p/s3", "wal checkpoint"),
      entry("semantic/p/s4", "sqlite"),
      entry("semantic/p/s5", "sqlite"),
      entry("semantic/_global/g1", "sqlite wal tuning"),
      entry("semantic/p/css", "frontend grid layout"),
      entry("semantic/p/old", "sqlite wal checkpoint stalls writers", { status: "superseded" }),
      entry("episodic/p/wal-thread", "sqlite wal checkpoint stalls writers"),
      entry("semantic/other/s1", "sqlite wal checkpoint stalls writers"),
    );
  }

  it("lists the 5 current entries most like the item, most shared words first, and records no usage", async () => {
    await seedFacts();
    const out = await cli("memory-query", "--project", "p", "--dedup-check", "--q", Q);
    expect(collapseMemariumFrames(out)).toBe("{\n[memarium recall omitted]\n}\n");
    const r = JSON.parse(out);
    expect(r.candidates.map((c: { id: string }) => c.id))
      .toEqual(["semantic/p/s1", "semantic/p/s2", "semantic/p/s3", "semantic/_global/g1", "semantic/p/s4"]);
    expect(r.candidates[0]).toMatchObject({ type: "semantic", scope: "project:p", title: "s1", summary: Q, status: "active", path: join(repo, "memory/semantic/p/s1.md") });
    expect(r.candidates.map((c: { scope: string }) => c.scope)).toEqual(["project:p", "project:p", "project:p", "global", "project:p"]);
    expect(r.decide).toMatch(/store:[\s\S]*update:[\s\S]*merge:[\s\S]*skip:/);
    expect(r.note).toBeUndefined();
    expect(existsSync(join(root, "mem", "usage"))).toBe(false);
  });

  it("--input checks every item in one run, each exactly as its own --dedup-check", async () => {
    await seedFacts();
    const items: Array<{ id?: string; q: string; type?: string }> = [
      { id: "a", q: Q }, { id: "b", q: Q, type: "episodic" }, { id: "c", q: "frontend grid layout" }, { q: "  " }];
    const file = join(root, "dedup.json");
    writeFileSync(file, JSON.stringify(items));
    const out = await cli("memory-query", "--project", "p", "--dedup-check", "--input", file);
    expect(collapseMemariumFrames(out)).toBe("{\n[memarium recall omitted]\n}\n");
    const batch = JSON.parse(out);
    expect(batch.results.map((r: { id?: string }) => r.id)).toEqual(["a", "b", "c", undefined]);
    for (const [i, it] of items.entries()) {
      const single = JSON.parse(await cli("memory-query", "--project", "p", "--dedup-check", "--q", it.q, ...(it.type ? ["--type", it.type] : [])));
      expect(batch.results[i].candidates).toEqual(single.candidates);
    }
    expect(batch.results[0].candidates[0]).toMatchObject({ id: "semantic/p/s1", scope: "project:p" });
    expect(batch.results[1]).toMatchObject({ type: "episodic", candidates: [{ id: "episodic/p/wal-thread" }] });
    expect(batch.results[3]).toMatchObject({ query: "", candidates: [], note: expect.stringMatching(/pass q/) });
    expect(existsSync(join(root, "mem", "usage"))).toBe(false);
  });

  it("--input cuts long candidate summaries and stays under its size budget, naming the items left unchecked", async () => {
    const words = "sqlite wal checkpoint stalls writers";
    await seedLive(...Array.from({ length: 12 }, (_, i) => entry(`semantic/p/long-${i}`, `${words} ${"x".repeat(400)} ${i}`)));
    const items = Array.from({ length: 40 }, (_, i) => ({ id: `fact-${i}`, q: words }));
    const file = join(root, "dedup.json");
    writeFileSync(file, JSON.stringify(items));
    const out = await cli("memory-query", "--project", "p", "--dedup-check", "--input", file);
    expect(Buffer.byteLength(out)).toBeLessThan(24_000);
    expect(collapseMemariumFrames(out)).toBe("{\n[memarium recall omitted]\n}\n");
    const batch = JSON.parse(out);
    const k = batch.results.length;
    expect(k).toBeGreaterThan(0);
    expect(k).toBeLessThan(40);
    expect(batch.results.map((r: { id: string }) => r.id)).toEqual(items.slice(0, k).map((it) => it.id));
    expect(batch.unchecked).toEqual(items.slice(k).map((it) => it.id));
    expect(batch.results[0].query).toBeUndefined(); // named by its id
    const single = JSON.parse(await cli("memory-query", "--project", "p", "--dedup-check", "--q", words));
    expect(batch.results[0].candidates.map((c: { id: string }) => c.id)).toEqual(single.candidates.map((c: { id: string }) => c.id));
    expect(batch.results[0].candidates[0].summary).toBe(`${Array.from(single.candidates[0].summary).slice(0, 200).join("")}…`);
    expect(single.candidates[0].summary.length).toBeGreaterThan(400); // the single check keeps it whole
  });

  it("--input takes an empty list or { items }, compares global/user only for an unsynced cwd, and rejects bad input", async () => {
    await seedFacts();
    const file = join(root, "dedup.json");
    writeFileSync(file, "[]");
    expect(JSON.parse(await cli("memory-query", "--project", "p", "--dedup-check", "--input", file)).results).toEqual([]);
    writeFileSync(file, JSON.stringify({ items: [{ q: Q }] }));
    const unscoped = JSON.parse(await cli("memory-query", "--cwd", join(root, "elsewhere"), "--dedup-check", "--input", file));
    expect(unscoped.results[0].candidates.map((c: { id: string }) => c.id)).toEqual(["semantic/_global/g1"]);
    expect(unscoped.note).toMatch(/--project <slug>/);
    writeFileSync(file, JSON.stringify([{ id: "x" }]));
    await expect(cli("memory-query", "--project", "p", "--dedup-check", "--input", file)).rejects.toThrow(/item 0 needs a string q/);
    await expect(cli("memory-query", "--project", "p", "--dedup-check", "--input", file, "--q", Q)).rejects.toThrow(/--q or --input/);
  });

  it("compares episodic threads only when asked, and never another project's entries", async () => {
    await seedFacts();
    const episodic = JSON.parse(await cli("memory-query", "--project", "p", "--type", "episodic", "--dedup-check", "--q", Q));
    expect(episodic.candidates.map((c: { id: string }) => c.id)).toEqual(["episodic/p/wal-thread"]);

    const unscoped = JSON.parse(await cli("memory-query", "--cwd", join(root, "elsewhere"), "--dedup-check", "--q", Q));
    expect(unscoped.candidates.map((c: { id: string }) => c.id)).toEqual(["semantic/_global/g1"]);
    expect(unscoped.note).toMatch(/--project <slug>/);

    const unrelated = JSON.parse(await cli("memory-query", "--project", "p", "--dedup-check", "--q", "kubernetes helm"));
    expect(unrelated.candidates).toEqual([]);
  });
});
