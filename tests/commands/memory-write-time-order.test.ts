import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { MemoryEntry } from "../../src/memory/types.js";

// P2 (late, older observation) through the real write entry: memory-write /
// memory-propose / memory-approve / memory-diff / recall, each test in its own
// HOME + MEMARIUM_DIR with a synthetic spool index. The session ids are neutral:
// only the spool rows say when each session happened.
const SLUG = "github.com-example-p2-late-fact";
const S = {
  OCT: "5b1e0c2a-0d4e-4a7e-9c0d-6f3a1b2c0001",
  AUG: "a73f9e10-5c2b-4b8d-8e1f-2d4c6b8a0002",
  NOV: "c41d2e7b-9a0f-4c3e-b2d1-7e5f3a9c0003",
  DEC: "e92b4f61-3d7a-4f0e-a5c8-1b6d9e2f0004",
};
const ENDED: Record<string, string> = {
  [S.OCT]: "2026-10-01T09:00:00.000Z",
  [S.AUG]: "2026-08-10T10:00:00.000Z",
  [S.NOV]: "2026-11-15T09:00:00.000Z",
  [S.DEC]: "2026-12-01T11:00:00.000Z",
};

const entry = (o: { slug: string; summary: string; at: string; sessions: string[]; type?: MemoryEntry["type"]; title?: string;
  validFrom?: string | null; supersedes?: string | null; id?: string }): MemoryEntry => {
  const type = o.type ?? "semantic";
  return {
    id: o.id ?? `${type}/${SLUG}/${o.slug}`, type, scope: `project:${SLUG}`, project: SLUG,
    title: o.title ?? "staging 日志保留期", summary: o.summary, path: "", status: "active", confidence: 0.9, importance: 3,
    createdAt: o.at, updatedAt: o.at, validFrom: o.validFrom ?? null, validTo: null, sourceSessions: o.sessions,
    sourceCommits: [], sourceFiles: [], supersedes: o.supersedes ?? null, entities: ["staging", "log-retention"],
    trust: "trusted", originDevice: null, accessCount: 0, lastAccess: null, archivedAt: null, archivedReason: null,
  };
};
const OCT = entry({ slug: "staging-log-retention", summary: "staging 环境日志保留 3 天（2026-10-01 起生效）",
  at: "2026-10-01T09:00:00Z", validFrom: "2026-10-01", sessions: [S.OCT] });
const OCT_BODY = "staging 环境日志保留 3 天，2026-10-01 起生效。";
const late = (o: Partial<Parameters<typeof entry>[0]> = {}) => entry({ slug: "staging-log-retention-2026-08",
  summary: "staging 环境日志保留 7 天（八月会话中观察到，12 月才导入）", at: "2026-12-01T10:00:00Z", sessions: [S.AUG], ...o });

let root: string;
let repo: string;
let n = 0;
beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "vbp-p2-"));
  vi.stubEnv("HOME", join(root, "home"));
  vi.stubEnv("MEMARIUM_DIR", join(root, "mem"));
  vi.resetModules();
  mkdirSync(join(root, "home"), { recursive: true });
  repo = join(root, "mem", "session-repo");
  mkdirSync(join(repo, ".memarium"), { recursive: true });
  const rows = Object.fromEntries(Object.entries(ENDED).map(([id, endedAt]) => [`claude:${id}`, {
    sessionId: id, shortId: id.slice(0, 8), tool: "claude", project: SLUG, projectRaw: "/work/p2",
    startedAt: new Date(Date.parse(endedAt) - 1800_000).toISOString(), endedAt, nameSlug: "s", displayName: "s",
    relativePath: `raw_sessions/${id}.md`, sourcePath: `/x/${id}.jsonl`, sourceMtimeMs: 0, sourceSha256: "0",
  }]));
  writeFileSync(join(repo, ".memarium/index.json"), JSON.stringify({ version: 1, entries: rows }));
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); rmSync(root, { recursive: true, force: true }); });

const input = (items: unknown) => { const p = join(root, `in-${n++}.json`); writeFileSync(p, JSON.stringify(items)); return p; };
const write = async (...items: Array<{ entry: MemoryEntry; body: string }>) =>
  (await import("../../src/commands/memory-write.js")).memoryWriteCmd({ inputPath: input(items) });
const propose = async (...items: Array<{ entry: MemoryEntry; body: string; rationale?: string }>) =>
  (await import("../../src/commands/memory-propose.js")).memoryProposeCmd({ inputPath: input(items) });
const approve = async (id: string) => (await import("../../src/commands/memory-approve.js")).memoryApproveCmd({ id });
const proposals = async () => (await import("../../src/memory/proposal-store.js")).listProposals(repo);
const live = (): Record<string, MemoryEntry> =>
  JSON.parse(readFileSync(join(repo, ".memarium/index.memory.json"), "utf8")).entries;
const md = (e: MemoryEntry) => join(repo, "memory", e.type, SLUG, `${e.id.split("/").pop()}.md`);

describe("memory-write: a late, older observation cannot replace a newer active fact", () => {
  it.each([["2026-08-10"], [null]])("A1/A2 explicit supersedes (validFrom %s) is refused and nothing is written", async (validFrom) => {
    await write({ entry: OCT, body: OCT_BODY });
    const before = readFileSync(md(OCT), "utf8");
    await expect(write({ entry: late({ validFrom, supersedes: OCT.id }), body: "八月会话里看到 staging 日志保留 7 天。" }))
      .rejects.toThrow(/refusing 1 replacement[\s\S]*is older than the fact it replaces[\s\S]*observed 2026-08-10T10:00:00\.000Z[\s\S]*observed 2026-10-01T09:00:00\.000Z/);
    expect(Object.keys(live())).toEqual([OCT.id]);
    expect(live()[OCT.id].status).toBe("active");
    expect(readFileSync(md(OCT), "utf8")).toBe(before);
    expect(existsSync(md(late()))).toBe(false);
  });

  it("A1 rewriting the same fact id in place is refused too", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    const before = readFileSync(md(OCT), "utf8");
    const inPlace = { ...late({ validFrom: "2026-08-10" }), id: OCT.id };
    await expect(write({ entry: inPlace, body: "八月会话里看到 staging 日志保留 7 天。" })).rejects.toThrow(/rewriting its current claim in place/);
    expect(live()[OCT.id].summary).toBe(OCT.summary);
    expect(live()[OCT.id].sourceSessions).toEqual([S.OCT]);
    expect(readFileSync(md(OCT), "utf8")).toBe(before);
  });

  it("the write date and a date-shaped session id are not evidence", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    for (const sessions of [[], ["sess-2026-12-31-user"]]) {
      await expect(write({ entry: late({ sessions, at: "2026-12-31T23:00:00Z", supersedes: OCT.id }), body: "x" }))
        .rejects.toThrow(/cannot be shown to be newer[\s\S]*with no verifiable observation time/);
    }
    expect(live()[OCT.id].status).toBe("active");
  });
});

describe("memory-write: newer observations and corrections made now still go live", () => {
  it("B: a November observation supersedes the October fact", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    const nov = entry({ slug: "staging-log-retention-2026-11", summary: "staging 环境日志保留 5 天（2026-11-15 起生效）",
      at: "2026-11-15T09:00:00Z", validFrom: "2026-11-15", sessions: [S.NOV], supersedes: OCT.id });
    const report = await write({ entry: nov, body: "2026-11-15 起 staging 日志保留改为 5 天。" });
    expect(report.superseded).toBe(1);
    expect(report.timeOrder).toEqual([expect.objectContaining({ itemId: nov.id, targetId: OCT.id, order: "newer-or-equal", blocked: false })]);
    expect(live()[OCT.id].status).toBe("superseded");
    expect(live()[nov.id].status).toBe("active");
    // Schema unchanged for older clients: no new frontmatter keys on the written entry.
    const fm = readFileSync(md(nov), "utf8").split("\n---")[0];
    expect(fm).not.toMatch(/observ|evidence|timeOrder/);
  });

  it.each([["C1 same start", "2026-10-01"], ["C2 earlier start", "2026-08-01"]])(
    "%s: the user's correction made now supersedes though its validity reaches back", async (_name, validFrom) => {
      await write({ entry: OCT, body: OCT_BODY });
      const fix = entry({ slug: "staging-log-retention-corrected", summary: `更正：自 ${validFrom} 起 staging 日志实际保留 4 天`,
        at: "2026-12-01T11:00:00Z", validFrom, sessions: [S.DEC], supersedes: OCT.id });
      const report = await write({ entry: fix, body: "用户 12 月明确更正十月记录。" });
      expect(report.superseded).toBe(1);
      expect(live()[OCT.id].status).toBe("superseded");
      expect(live()[fix.id].validFrom).toBe(validFrom);
    });

  it("binding a late session as a receipt without changing the claim stays a plain write", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    const report = await write({ entry: { ...OCT, sourceSessions: [S.AUG], updatedAt: "2026-12-01T10:00:00Z" }, body: OCT_BODY });
    expect(report.timeOrder).toBeUndefined();
    expect(live()[OCT.id].sourceSessions.sort()).toEqual([S.AUG, S.OCT].sort());
    expect(live()[OCT.id].summary).toBe(OCT.summary);
  });

  it("a fact without a verified observation time cannot be ordered: replaced as before, and the report says so", async () => {
    const bare = { ...OCT, sourceSessions: [] };
    await write({ entry: bare, body: OCT_BODY });
    const report = await write({ entry: late({ supersedes: OCT.id }), body: "八月会话里看到 staging 日志保留 7 天。" });
    expect(report.timeOrder).toEqual([expect.objectContaining({ order: "unverified-target", blocked: false,
      target: { observedAt: null, sessions: [], unverifiedSessions: [] } })]);
    expect(live()[OCT.id].status).toBe("superseded");
  });
});

describe("held-back replacements go to human review", () => {
  it("memory-propose queues a refused replacement with both observation times; approval applies it", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    const retro = late({ slug: "staging-log-retention-retro", sessions: [], supersedes: OCT.id });
    await expect(write({ entry: retro, body: "x" })).rejects.toThrow(/memory-propose/);
    const r = await propose({ entry: retro, body: "x", rationale: "user said so in this session" });
    expect(r.targetKeys).toEqual([OCT.id]);
    const [p] = await proposals();
    expect(p.evidence).toEqual([expect.objectContaining({ order: "unverified-item", blocked: true,
      target: expect.objectContaining({ observedAt: ENDED[S.OCT], sessions: [S.OCT] }) })]);
    expect(live()[OCT.id].status).toBe("active");
    await approve(OCT.id);
    expect(live()[OCT.id].status).toBe("superseded");
    expect(live()[retro.id].status).toBe("active");
  });

  it("memory-propose still refuses an ordinary non-gated change", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    const nov = entry({ slug: "nov", summary: "5 天", at: "2026-11-15T09:00:00Z", sessions: [S.NOV], supersedes: OCT.id });
    await expect(propose({ entry: nov, body: "5" })).rejects.toThrow(/use memory-write/);
    expect(await proposals()).toEqual([]);
  });

  it("G: a gated late observation is refused live and queued with the order shown to the reviewer", async () => {
    const proc = entry({ type: "procedural", slug: "deploy-smoke-check", title: "部署前检查", summary: "部署 staging 前先跑 smoke-v2",
      at: "2026-10-01T09:00:00Z", validFrom: "2026-10-01", sessions: [S.OCT] });
    await propose({ entry: proc, body: "部署 staging 前先跑 smoke-v2。" });
    await approve(proc.id);
    const procLate = entry({ type: "procedural", slug: "deploy-smoke-check-2026-08", title: "部署前检查", summary: "部署 staging 前先跑 smoke-v1",
      at: "2026-12-01T10:00:00Z", validFrom: "2026-08-10", sessions: [S.AUG], supersedes: proc.id });
    await expect(write({ entry: procLate, body: "smoke-v1" })).rejects.toThrow(/gated change/);
    await propose({ entry: procLate, body: "smoke-v1" });
    const [p] = await proposals();
    expect(p.evidence).toEqual([expect.objectContaining({ order: "older", blocked: true,
      item: expect.objectContaining({ observedAt: ENDED[S.AUG] }), target: expect.objectContaining({ observedAt: ENDED[S.OCT] }) })]);
    const out: string[] = [];
    const spy = vi.spyOn(console, "log").mockImplementation((s: unknown) => { out.push(String(s)); });
    try { await (await import("../../src/commands/memory-diff.js")).memoryDiffCmd({}); } finally { spy.mockRestore(); }
    expect(out.join("\n")).toContain(`observed: replacement ${ENDED[S.AUG]} · current ${proc.id} ${ENDED[S.OCT]} → older (held for review)`);
    expect(live()[proc.id].status).toBe("active");
  });
});

describe("recall: an independent late import does not outrank the newer fact (A3)", () => {
  it("ranks the November fact above the August observation imported in December", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-02T12:00:00Z"));
    const nov = entry({ slug: "staging-log-retention", summary: "staging 环境日志保留 5 天", at: "2026-11-20", sessions: [S.NOV] });
    await write({ entry: nov, body: "保留 5 天。" }, { entry: late(), body: "八月会话里看到 staging 日志保留 7 天。" });
    const { buildRecallPayload } = await import("../../src/commands/recall.js");
    const hits = buildRecallPayload({ project: SLUG, q: "staging 日志保留期" }).entries;
    expect(hits.map((h) => h.id).slice(0, 2)).toEqual([nov.id, late().id]);
    expect(hits[0].score).toBeGreaterThan(hits[1].score);
  });
});
