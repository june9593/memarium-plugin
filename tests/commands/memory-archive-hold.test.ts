import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { MemoryEntry } from "../../src/memory/types.js";

// The digest's last step is `memory-archive --apply`. A long-lived rule whose
// source session this device's index does not know, or a fact a pending
// proposal would change, must survive it. Isolated HOME + MEMARIUM_DIR; the
// spool index knows only this batch's session, as in the P5 digest runs.
const P = "github.com-example-p5p6";
const OLD = "7d3f0a92c1e84b55";                 // the preset rules' source: not in the index
const NOW_S = "5b82e6f1a9c3d407";               // the session the digest just read
let root: string, repo: string, log: string[], warn: string[], n = 0;

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "vbp-arch-"));
  vi.stubEnv("HOME", join(root, "home"));
  vi.stubEnv("MEMARIUM_DIR", join(root, "mem"));
  vi.resetModules();
  mkdirSync(join(root, "home"), { recursive: true });
  repo = join(root, "mem", "session-repo");
  mkdirSync(join(repo, ".memarium"), { recursive: true });
  writeFileSync(join(repo, ".memarium/index.json"), JSON.stringify({ version: 1, entries: {
    [`claude:${NOW_S}`]: { tool: "claude", sessionId: NOW_S, project: P, startedAt: "2026-12-01T10:00:00Z", endedAt: "2026-12-01T10:05:00Z" },
  } }));
  log = []; warn = [];
  vi.spyOn(console, "log").mockImplementation((...a: unknown[]) => { log.push(a.map(String).join(" ")); });
  vi.spyOn(console, "warn").mockImplementation((...a: unknown[]) => { warn.push(a.map(String).join(" ")); });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllEnvs(); rmSync(root, { recursive: true, force: true }); });

const entry = (o: Partial<MemoryEntry> & { id: string; type: MemoryEntry["type"]; summary: string }): MemoryEntry => ({
  scope: `project:${P}`, project: P, title: o.summary, path: "", status: "active", confidence: 0.9, importance: 3,
  createdAt: "2026-10-01T09:00:00Z", updatedAt: "2026-10-01T09:00:00Z", validFrom: null, validTo: null,
  sourceSessions: [OLD], sourceCommits: [], sourceFiles: [], supersedes: null, entities: [], trust: "trusted",
  originDevice: null, accessCount: 0, lastAccess: null, archivedAt: null, archivedReason: null, ...o,
});
const RULE = entry({ id: `semantic/${P}/staging-retention`, type: "semantic", summary: "staging 日志保留 3 天" });
const PROC = entry({ id: `procedural/${P}/release-smoke`, type: "procedural", summary: "发布前运行 smoke-v2 冒烟测试" });

const input = (items: unknown) => { const p = join(root, `in-${n++}.json`); writeFileSync(p, JSON.stringify(items)); return p; };
const live = (): Record<string, MemoryEntry> => JSON.parse(readFileSync(join(repo, ".memarium/index.memory.json"), "utf8")).entries;
const status = (id: string) => live()[id]!.status;
async function seedGated(e: MemoryEntry, body: string) {
  await (await import("../../src/commands/memory-propose.js")).memoryProposeCmd({ inputPath: input([{ entry: e, body }]) });
  await (await import("../../src/commands/memory-approve.js")).memoryApproveCmd({ id: e.id });
}
const write = async (...items: Array<{ entry: MemoryEntry; body: string }>) =>
  (await import("../../src/commands/memory-write.js")).memoryWriteCmd({ inputPath: input(items) });
const propose = async (e: MemoryEntry, body: string) =>
  (await import("../../src/commands/memory-propose.js")).memoryProposeCmd({ inputPath: input([{ entry: e, body }]) });
const archive = async (json = false) => (await import("../../src/commands/memory-archive.js")).memoryArchiveCmd({ apply: true, json });

describe("memory-archive after a digest that wrote nothing new (P5 dedup path)", () => {
  it("keeps long-lived rules whose source is not indexed, reports them, and still archives a stale episodic", async () => {
    await write({ entry: RULE, body: "staging 日志保留 3 天。" });
    await seedGated(PROC, "发布前运行 smoke-v2。");
    const thread = entry({ id: `episodic/${P}/old-thread`, type: "episodic", summary: "旧会话记录", updatedAt: "2026-11-20" });
    await write({ entry: thread, body: "旧会话。" });
    log = []; warn = [];
    await archive();
    expect(status(RULE.id)).toBe("active");
    expect(status(PROC.id)).toBe("active");
    expect(live()[thread.id]).toMatchObject({ status: "archived", archivedReason: "stale-provenance" }); // positive control
    expect(log).toEqual(["archived 1"]);
    expect(warn.join("\n")).toContain(`kept ${RULE.id} (stale-provenance; its source sessions are not in this device's index`);
    log = [];
    await archive(true); // re-run is idempotent and machine-readable
    expect(JSON.parse(log[0]!)).toEqual({ archived: 0, held: [
      { id: RULE.id, reason: "stale-provenance", because: "source-not-indexed" },
      { id: PROC.id, reason: "stale-provenance", because: "source-not-indexed" },
    ] });
  });

  it("other rules are unchanged: superseded, expired and unused low-value facts are archived", async () => {
    const expired = entry({ id: `semantic/${P}/old-window`, type: "semantic", summary: "旧窗口", validTo: "2026-11-01" });
    const low = entry({ id: `semantic/${P}/low`, type: "semantic", summary: "无关小事", importance: 1, sourceSessions: [] });
    await write({ entry: expired, body: "x" }, { entry: low, body: "y" });
    await archive();
    expect(live()[expired.id]).toMatchObject({ status: "archived", archivedReason: "expired" });
    expect(live()[low.id]).toMatchObject({ status: "archived", archivedReason: "unused-low-value" });
  });
});

describe("a pending proposal keeps what it would change until a human decides", () => {
  const EXPIRED = entry({ id: `semantic/${P}/window`, type: "semantic", summary: "窗口期 3 天", validTo: "2026-11-01", sourceSessions: [NOW_S] });
  const update = { ...EXPIRED, summary: "窗口期 14 天", validTo: null, sourceSessions: [] as string[] };

  it("held while pending; recall still hides the expired value; approval lands live", async () => {
    await write({ entry: EXPIRED, body: "3 天" });
    await propose(update, "14 天"); // a change without verified newer evidence: queued for review
    await archive();
    expect(status(EXPIRED.id)).toBe("active");
    expect(warn.join("\n")).toContain(`kept ${EXPIRED.id} (expired; a pending proposal would change it`);
    const { buildRecallPayload } = await import("../../src/commands/recall.js");
    expect(buildRecallPayload({ project: P, q: "窗口期" }).entries.map((h) => h.id)).not.toContain(EXPIRED.id);
    await (await import("../../src/commands/memory-approve.js")).memoryApproveCmd({ id: EXPIRED.id });
    expect(live()[EXPIRED.id]).toMatchObject({ status: "active", summary: "窗口期 14 天" });
    await archive();
    expect(status(EXPIRED.id)).toBe("active");
  });

  it("after a rejection the next tidy-up applies the rules again", async () => {
    await write({ entry: EXPIRED, body: "3 天" });
    await propose(update, "14 天");
    await archive();
    expect(status(EXPIRED.id)).toBe("active");
    await (await import("../../src/commands/memory-reject.js")).memoryRejectCmd({ id: EXPIRED.id });
    await archive();
    expect(live()[EXPIRED.id]).toMatchObject({ status: "archived", archivedReason: "expired" });
  });

  it("a gated correction (P5-C procedural) keeps the rule it would replace", async () => {
    const proc = entry({ id: `procedural/${P}/smoke`, type: "procedural", summary: "发布前跑 smoke-v2", sourceSessions: [NOW_S], importance: 1, updatedAt: "2026-08-01" });
    await seedGated(proc, "smoke-v2");
    await propose({ ...proc, summary: "发布前跑 smoke-v3", updatedAt: "2026-12-01" }, "smoke-v3");
    await archive();
    expect(status(proc.id)).toBe("active"); // unused and low-value, but a decision on it is pending
  });
});

describe("REVIEW R1: queue integrity, scoped kept list, reason priority", () => {
  const snapshot = () => readFileSync(join(repo, ".memarium/index.memory.json"), "utf8");

  it("an unreadable queue file stops the run: nothing archived, the queue left as it is, the file named", async () => {
    const expired = entry({ id: `semantic/${P}/window`, type: "semantic", summary: "窗口期 3 天", validTo: "2026-11-01", sourceSessions: [NOW_S] });
    const other = entry({ id: `semantic/${P}/other-window`, type: "semantic", summary: "另一个窗口", validTo: "2026-11-01", sourceSessions: [NOW_S] });
    await write({ entry: expired, body: "3 天" }, { entry: other, body: "x" });
    const r = await propose({ ...expired, summary: "窗口期 14 天", validTo: null, sourceSessions: [] }, "14 天");
    const file = r.paths[0]!, good = readFileSync(file);
    writeFileSync(file, good.subarray(0, 1));
    const before = snapshot();
    await expect(archive()).rejects.toThrow(new RegExp(`unreadable file\\(s\\) \\(${file.split("/").pop()!.replace(/[.]/g, "\\.")}\\)[\\s\\S]*nothing was archived`));
    expect(snapshot()).toBe(before);
    expect(readFileSync(file).equals(good.subarray(0, 1))).toBe(true);
    writeFileSync(file, good); // repaired: the protected row stays, the other expires
    await archive();
    expect(status(expired.id)).toBe("active");
    expect(live()[other.id]).toMatchObject({ status: "archived", archivedReason: "expired" });
  });

  it("the kept list follows the project of cwd; the plan stays store-wide", async () => {
    const proj = join(root, "proj");
    mkdirSync(proj, { recursive: true });
    writeFileSync(join(repo, ".memarium/index.json"), JSON.stringify({ version: 1, entries: {
      [`claude:${NOW_S}`]: { tool: "claude", sessionId: NOW_S, project: P, projectRaw: proj, startedAt: "2026-12-01T10:00:00Z", endedAt: "2026-12-01T10:05:00Z" },
    } }));
    const foreign = entry({ id: "semantic/github.com-example-other/rule", type: "semantic", summary: "别的项目的规则",
      scope: "project:github.com-example-other", project: "github.com-example-other" });
    const global = entry({ id: "semantic/_global/rule", type: "semantic", summary: "全局规则", scope: "global", project: null });
    await write({ entry: RULE, body: "3 天" }, { entry: foreign, body: "x" }, { entry: global, body: "y" });
    log = [];
    await (await import("../../src/commands/memory-archive.js")).memoryArchiveCmd({ apply: true, json: true, cwd: proj });
    expect(JSON.parse(log[0]!).held.map((h: { id: string }) => h.id).sort()).toEqual([global.id, RULE.id].sort());
    log = [];
    await (await import("../../src/commands/memory-archive.js")).memoryArchiveCmd({ apply: true, json: true });
    expect(JSON.parse(log[0]!).held.map((h: { id: string }) => h.id).sort()).toEqual([foreign.id, global.id, RULE.id].sort());
  });

  it("a duplicate kept for a pending proposal is reported as such, not as a missing source", async () => {
    const text = { title: "warehouse inventory audit", summary: "count warehouse inventory before the monthly audit" };
    const winner = entry({ id: `semantic/${P}/primary`, type: "semantic", ...text, importance: 5, sourceSessions: [NOW_S], updatedAt: "2026-11-30" });
    const loser = entry({ id: `semantic/${P}/secondary`, type: "semantic", ...text, importance: 3, updatedAt: "2026-11-30" });
    await write({ entry: winner, body: "a" }, { entry: loser, body: "a" });
    await propose({ ...loser, summary: "revised inventory schedule", sourceSessions: [] }, "b");
    log = [];
    await (await import("../../src/commands/memory-archive.js")).memoryArchiveCmd({ json: true });
    expect(JSON.parse(log[0]!).held).toContainEqual({ id: loser.id, reason: `near-duplicate-of:${winner.id}`, because: "pending-proposal" });
  });
});
