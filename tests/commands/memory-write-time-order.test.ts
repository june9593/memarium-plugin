import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import type { MemoryEntry } from "../../src/memory/types.js";
import { renderMemoryMarkdown } from "../../src/memory/render.js";
import { canonicalMemoryPath } from "../../src/memory/gate.js";

// Observation-time order through the real entry points: memory-write /
// memory-propose / memory-approve / memory-diff / recall, each test in its own
// HOME + MEMARIUM_DIR with a synthetic session index (and, where named, a
// synthetic cross-device overlay). Session ids are neutral: only the index
// rows say when each session happened.
const SLUG = "github.com-example-p2-late-fact";
const S = {
  AUG: "a73f9e10-5c2b-4b8d-8e1f-2d4c6b8a0002",
  SEP: "0d9e8f7a-1111-4b2c-8d3e-000000000005",
  OCT: "5b1e0c2a-0d4e-4a7e-9c0d-6f3a1b2c0001",
  NOV: "c41d2e7b-9a0f-4c3e-b2d1-7e5f3a9c0003",
  DEC: "e92b4f61-3d7a-4f0e-a5c8-1b6d9e2f0004",
};
const ENDED: Record<string, string> = {
  [S.AUG]: "2026-08-10T10:00:00.000Z", [S.SEP]: "2026-09-06T09:00:00.000Z", [S.OCT]: "2026-10-01T09:00:00.000Z",
  [S.NOV]: "2026-11-15T09:00:00.000Z", [S.DEC]: "2026-12-01T11:00:00.000Z",
};

const entry = (o: { slug: string; summary: string; at?: string; sessions: string[]; type?: MemoryEntry["type"]; title?: string;
  validFrom?: string | null; supersedes?: string | null; id?: string; trust?: MemoryEntry["trust"] }): MemoryEntry => {
  const type = o.type ?? "semantic";
  return {
    id: o.id ?? `${type}/${SLUG}/${o.slug}`, type, scope: `project:${SLUG}`, project: SLUG,
    title: o.title ?? "staging 日志保留期", summary: o.summary, path: "", status: "active", confidence: 0.9, importance: 3,
    createdAt: o.at ?? "2026-12-01T10:00:00Z", updatedAt: o.at ?? "2026-12-01T10:00:00Z", validFrom: o.validFrom ?? null, validTo: null,
    sourceSessions: o.sessions, sourceCommits: [], sourceFiles: [], supersedes: o.supersedes ?? null, entities: ["staging", "log-retention"],
    trust: o.trust ?? "trusted", originDevice: null, accessCount: 0, lastAccess: null, archivedAt: null, archivedReason: null,
  };
};
const OCT = entry({ slug: "staging-log-retention", summary: "staging 环境日志保留 3 天", at: "2026-10-01T09:00:00Z", validFrom: "2026-10-01", sessions: [S.OCT] });
const OCT_BODY = "staging 环境日志保留 3 天，2026-10-01 起生效。";
const late = (o: Partial<Parameters<typeof entry>[0]> = {}) =>
  entry({ slug: "staging-log-retention-2026-08", summary: "staging 环境日志保留 7 天", sessions: [S.AUG], ...o });
const inPlace = (summary: string, sessions: string[]) => ({ ...OCT, summary, sourceSessions: sessions, updatedAt: "2026-12-01T10:00:00Z" });

let root: string;
let repo: string;
let n = 0;
const indexRow = (id: string, endedAt: string, project = SLUG, tool = "claude") => ({ sessionId: id, shortId: id.slice(0, 8), tool, project,
  projectRaw: "/work/p2", startedAt: endedAt, endedAt, nameSlug: "s", displayName: "s", relativePath: `raw_sessions/${id}.md`,
  sourcePath: `/x/${id}.jsonl`, sourceMtimeMs: 0, sourceSha256: "0" });
const spool = (extra: Record<string, unknown> = {}) => writeFileSync(join(repo, ".memarium/index.json"), JSON.stringify({ version: 1,
  entries: { ...Object.fromEntries(Object.entries(ENDED).map(([id, at]) => [`claude:${id}`, indexRow(id, at)])), ...extra } }));

beforeEach(() => {
  root = mkdtempSync(join(tmpdir(), "vbp-p2-"));
  vi.stubEnv("HOME", join(root, "home"));
  vi.stubEnv("MEMARIUM_DIR", join(root, "mem"));
  vi.resetModules();
  mkdirSync(join(root, "home"), { recursive: true });
  repo = join(root, "mem", "session-repo");
  mkdirSync(join(repo, ".memarium"), { recursive: true });
  spool();
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllEnvs(); rmSync(root, { recursive: true, force: true }); });

type Item = { entry: MemoryEntry; body: string; rationale?: string };
const input = (items: unknown) => { const p = join(root, `in-${n++}.json`); writeFileSync(p, JSON.stringify(items)); return p; };
const write = async (...items: Item[]) => (await import("../../src/commands/memory-write.js")).memoryWriteCmd({ inputPath: input(items) });
const propose = async (...items: Item[]) => (await import("../../src/commands/memory-propose.js")).memoryProposeCmd({ inputPath: input(items) });
const approve = async (id: string, confirmTarget?: string) =>
  (await import("../../src/commands/memory-approve.js")).memoryApproveCmd({ id, confirmTarget });
const reject = async (id: string) => (await import("../../src/commands/memory-reject.js")).memoryRejectCmd({ id });
const proposals = async () => (await import("../../src/memory/proposal-store.js")).listProposals(repo);
const diffJson = async (): Promise<Array<Record<string, unknown>>> => {
  const out: string[] = [];
  const spy = vi.spyOn(console, "log").mockImplementation((s: unknown) => { out.push(String(s)); });
  try { await (await import("../../src/commands/memory-diff.js")).memoryDiffCmd({ json: true }); } finally { spy.mockRestore(); }
  return JSON.parse(out.join("\n"));
};
const live = (): Record<string, MemoryEntry> => JSON.parse(readFileSync(join(repo, ".memarium/index.memory.json"), "utf8")).entries;
const md = (e: MemoryEntry) => join(repo, canonicalMemoryPath(e));
const active = () => Object.fromEntries(Object.values(live()).filter((e) => e.status === "active").map((e) => [e.id, e.summary]));

describe("memory-write: a late or unverified observation cannot change a current fact (①)", () => {
  it.each([["2026-08-10"], [null]])("A1/A2: an August supersede (validFrom %s) is refused and nothing is written", async (validFrom) => {
    await write({ entry: OCT, body: OCT_BODY });
    const before = readFileSync(md(OCT), "utf8");
    await expect(write({ entry: late({ validFrom, supersedes: OCT.id }), body: "七天" })).rejects.toThrow(
      /refused the whole batch, nothing was written[\s\S]*\[item 0\][\s\S]*not newer than the current fact[\s\S]*observed 2026-08-10T10:00:00\.000Z[\s\S]*observed 2026-10-01T09:00:00\.000Z/);
    expect(active()).toEqual({ [OCT.id]: OCT.summary });
    expect(readFileSync(md(OCT), "utf8")).toBe(before);
    expect(existsSync(md(late()))).toBe(false);
  });

  it("the shared October receipt does not lift the August observation, in place or via supersedes", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    await expect(write({ entry: inPlace("staging 环境日志保留 7 天", [S.OCT, S.AUG]), body: "七天" })).rejects.toThrow(/changing its current value in place/);
    await expect(write({ entry: inPlace("staging 环境日志保留 7 天", [S.AUG]), body: "七天" })).rejects.toThrow(/not newer/);
    await expect(write({ entry: late({ sessions: [S.OCT, S.AUG], supersedes: OCT.id }), body: "七天" })).rejects.toThrow(/not newer/);
    expect(active()).toEqual({ [OCT.id]: OCT.summary });
    expect(live()[OCT.id]!.sourceSessions).toEqual([S.OCT]);
  });

  it("write dates, date-shaped ids and no receipts are not evidence", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    for (const sessions of [[], ["sess-2026-12-31-user"], [S.OCT]]) {
      await expect(write({ entry: late({ sessions, at: "2026-12-31T23:00:00Z", supersedes: OCT.id }), body: "x" }))
        .rejects.toThrow(/no verified evidence beyond the current fact's own receipts/);
    }
    expect(active()).toEqual({ [OCT.id]: OCT.summary });
  });

  it("a session id another tool or project also uses does not borrow its later time", async () => {
    spool({ [`codex:${S.AUG}`]: indexRow(S.AUG, ENDED[S.DEC]!, "other-project", "codex") });
    await write({ entry: OCT, body: OCT_BODY });
    await expect(write({ entry: late({ supersedes: OCT.id }), body: "七天" })).rejects.toThrow(/observed 2026-08-10/);
  });

  it("restating the value under a new id cannot age the fact (and a carried restatement stays protected)", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    const copy = (sessions: string[]) => entry({ slug: "staging-log-retention-copy", summary: OCT.summary, validFrom: OCT.validFrom, sessions, supersedes: OCT.id });
    await expect(write({ entry: copy([S.AUG]), body: OCT_BODY })).rejects.toThrow(/with the same value[\s\S]*evidence time would move backwards/);
    expect(active()).toEqual({ [OCT.id]: OCT.summary });
    await write({ entry: copy([S.OCT, S.AUG]), body: OCT_BODY }); // carries October's receipt: a dedup
    const moved = copy([]).id;
    expect(active()).toEqual({ [moved]: OCT.summary });
    await expect(write({ entry: { ...live()[moved]!, summary: "staging 环境日志保留 7 天", sourceSessions: [S.SEP] }, body: "七天" }))
      .rejects.toThrow(/not newer/);
    expect(active()).toEqual({ [moved]: OCT.summary });
  });
});

describe("memory-write: newer observations and corrections made now still go live", () => {
  it("B: a November observation supersedes the October fact", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    const nov = entry({ slug: "staging-log-retention-2026-11", summary: "staging 环境日志保留 5 天", validFrom: "2026-11-15", sessions: [S.NOV], supersedes: OCT.id });
    const report = await write({ entry: nov, body: "5 天。" });
    expect(report.superseded).toBe(1);
    expect(report.timeOrder).toEqual([expect.objectContaining({ itemId: nov.id, targetId: OCT.id, order: "newer", blocked: false })]);
    expect(active()).toEqual({ [nov.id]: nov.summary });
    expect(readFileSync(md(nov), "utf8").split("\n---")[0]).not.toMatch(/observ|evidence|timeOrder|targetVersion/); // no new memory fields
  });

  it.each([["C1", "2026-10-01"], ["C2", "2026-08-01"]])("%s: the user's correction made now applies though its validity reaches back", async (_n, validFrom) => {
    await write({ entry: OCT, body: OCT_BODY });
    const fix = entry({ slug: "staging-log-retention-corrected", summary: `更正：自 ${validFrom} 起保留 4 天`, validFrom, sessions: [S.DEC], supersedes: OCT.id });
    await write({ entry: fix, body: "用户 12 月明确更正。" });
    expect(active()).toEqual({ [fix.id]: fix.summary });
  });

  it("binding a later or earlier receipt to the same value stays a plain write", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    const report = await write({ entry: { ...OCT, sourceSessions: [S.AUG], updatedAt: "2026-12-01T10:00:00Z" }, body: OCT_BODY });
    expect(report.timeOrder).toBeUndefined();
    expect(live()[OCT.id]!.sourceSessions.sort()).toEqual([S.AUG, S.OCT].sort());
    expect(live()[OCT.id]!.summary).toBe(OCT.summary);
  });
});

describe("a fact whose evidence time is unknown keeps its value until reviewed", () => {
  const RETRO = { ...OCT, sourceSessions: [] as string[] };

  it("both an old observation and a December correction are held; creation and dedup are not", async () => {
    await write({ entry: RETRO, body: OCT_BODY });
    await expect(write({ entry: late({ supersedes: OCT.id }), body: "七天" })).rejects.toThrow(/order cannot be shown/);
    const fix = entry({ slug: "staging-log-retention-corrected", summary: "更正：保留 4 天", sessions: [S.DEC], supersedes: OCT.id });
    await expect(write({ entry: fix, body: "四天" })).rejects.toThrow(/order cannot be shown/);
    await expect(write({ entry: { ...RETRO, summary: "staging 环境日志保留 4 天", sourceSessions: [S.DEC] }, body: "四天" })).rejects.toThrow(/order cannot be shown/);
    expect(active()).toEqual({ [OCT.id]: OCT.summary });
    // The correction goes to review, and the reviewer can apply it.
    const r = await propose({ entry: fix, body: "四天", rationale: "user corrected it in December" });
    expect(r.targetKeys).toEqual([OCT.id]);
    const [p] = await proposals();
    expect(p!.evidence).toEqual([expect.objectContaining({ order: "unverified-target", blocked: true })]);
    await approve(OCT.id);
    expect(live()[OCT.id]!.status).toBe("superseded");
    expect(live()[fix.id]!.status).toBe("active");
    // Not replacements, so not held: a new fact, and the same value of another
    // receipt-less fact with a receipt bound to it.
    await write({ entry: entry({ slug: "staging-log-format", summary: "staging 日志为 JSON 格式", sessions: [S.DEC] }), body: "JSON" });
    const other = { ...RETRO, id: `semantic/${SLUG}/prod-log-retention`, summary: "prod 日志保留 30 天" };
    await write({ entry: other, body: "30 天" });
    await write({ entry: { ...other, sourceSessions: [S.DEC] }, body: "30 天" });
    expect(live()[other.id]!.sourceSessions).toEqual([S.DEC]);
  });
});

describe("one batch and the same items split over calls reach the same decision (②)", () => {
  const meta = () => ({ ...OCT, sourceSessions: [] as string[], entities: ["staging", "log-retention", "ops"], updatedAt: "2026-12-01T10:00:00Z" });

  it.each([["supersede", () => late({ supersedes: OCT.id })], ["in place", () => inPlace("staging 环境日志保留 7 天", [S.AUG])]])(
    "metadata update + %s replacement: refused as one batch, with nothing written", async (_k, replacement) => {
      await write({ entry: OCT, body: OCT_BODY });
      await expect(write({ entry: meta(), body: OCT_BODY }, { entry: replacement(), body: "七天" })).rejects.toThrow(/item index 1, 0-based/);
      expect(live()[OCT.id]!.entities).toEqual(OCT.entities); // the metadata item was not applied either
      await write({ entry: meta(), body: OCT_BODY });       // split: the metadata update alone is fine
      expect(live()[OCT.id]!.sourceSessions).toEqual([S.OCT]); // receipts merged back in
      await expect(write({ entry: replacement(), body: "七天" })).rejects.toThrow(/not newer/);
      expect(active()).toEqual({ [OCT.id]: OCT.summary });
    });

  it("the refusal names only the held item, which can then be proposed on its own", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    const plain = { entry: entry({ slug: "staging-log-format", summary: "staging 日志为 JSON 格式", sessions: [S.DEC] }), body: "JSON" };
    const held = { entry: late({ supersedes: OCT.id }), body: "七天" };
    await expect(write(plain, held)).rejects.toThrow(/item index 1, 0-based\):\n  - \[item 1\]/);
    await expect(propose(plain, held)).rejects.toThrow(/staging-log-format" is not a gated change/);
    await write(plain);
    await propose(held);
    expect((await proposals()).map((p) => p.proposedEntryId)).toEqual([held.entry.id]);
    expect(active()).toEqual({ [OCT.id]: OCT.summary, [plain.entry.id]: plain.entry.summary });
  });
});

describe("one pending proposal per target, approved against the version that was reviewed (③)", () => {
  const corrected = () => entry({ slug: "staging-log-retention-corrected", summary: "staging 环境日志保留 4 天", sessions: [], supersedes: OCT.id });
  const aug = () => late({ supersedes: OCT.id });

  it("two different proposals for one target in a batch are refused; nothing is queued", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    await expect(propose({ entry: corrected(), body: "4" }, { entry: aug(), body: "7" })).rejects.toThrow(/items 0 and 1 make different changes/);
    expect(await proposals()).toEqual([]);
  });

  it("across calls the pending proposal is kept; the same change is not re-queued; any other difference is refused", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    await propose({ entry: corrected(), body: "4" });
    const file = readdirSync(join(root, "mem", "local-proposals")).map((h) => join(root, "mem", "local-proposals", h, `${OCT.id.split("/").join("__")}.json`))[0]!;
    const first = readFileSync(file, "utf8");
    await expect(propose({ entry: aug(), body: "7" })).rejects.toThrow(/a different proposal for ".*staging-log-retention" is already pending/);
    await expect(propose({ entry: { ...corrected(), trust: "untrusted" }, body: "4" })).rejects.toThrow(/already pending/);
    await expect(propose({ entry: { ...corrected(), scope: "global", project: null }, body: "4" })).rejects.toThrow(/already pending/);
    const again = await propose({ entry: { ...corrected(), createdAt: "2026-12-02", updatedAt: "2026-12-02" }, body: "4" });
    expect(again).toMatchObject({ proposed: 0, alreadyPending: [OCT.id] });
    expect(readFileSync(file, "utf8")).toBe(first);
    expect((await diffJson()).map((v) => v.proposedEntryId)).toEqual([corrected().id]);
  });

  it("a target that changed while its proposal waited needs the current version confirmed; re-queuing does not refresh it", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    const old = { entry: inPlace("staging 环境日志保留 7 天", [S.AUG]), body: "七天" };
    await propose(old);
    await write({ entry: inPlace("staging 环境日志保留 4 天", [S.DEC]), body: "四天" }); // a newer correction lands
    expect(await propose(old)).toMatchObject({ proposed: 0, alreadyPending: [OCT.id] });
    const [v] = await diffJson();
    expect(v).toMatchObject({ targetChanged: true, currentTarget: { summary: "staging 环境日志保留 4 天" } });
    expect(v!.evidenceNow).toEqual([expect.objectContaining({ order: "not-newer", target: expect.objectContaining({ observedAt: ENDED[S.DEC] }) })]);
    await expect(approve(OCT.id)).rejects.toThrow(/updated after it was queued[\s\S]*--confirm-target/);
    await expect(approve(OCT.id, "000000000000")).rejects.toThrow(/updated after it was queued/);
    expect(active()).toEqual({ [OCT.id]: "staging 环境日志保留 4 天" });
    await approve(OCT.id, v!.currentTargetVersion as string); // the reviewer confirms the version they saw
    expect(active()).toEqual({ [OCT.id]: "staging 环境日志保留 7 天" });
  });

  it("rejecting and re-proposing against the current version approves normally", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    await propose({ entry: corrected(), body: "4" });
    await write({ entry: { ...OCT, sourceSessions: [S.NOV], entities: ["ops"] }, body: OCT_BODY }); // same value, new receipt: target version changes
    await expect(approve(OCT.id)).rejects.toThrow(/updated after it was queued/);
    await reject(OCT.id);
    await propose({ entry: corrected(), body: "4" });
    await approve(OCT.id);
    expect(active()).toEqual({ [corrected().id]: corrected().summary });
  });

  it("G: a gated late observation is refused live and queued with the order shown to the reviewer", async () => {
    const proc = entry({ type: "procedural", slug: "deploy-smoke-check", title: "部署前检查", summary: "部署 staging 前先跑 smoke-v2", sessions: [S.OCT] });
    await propose({ entry: proc, body: "smoke-v2" });
    await approve(proc.id);
    const procLate = entry({ type: "procedural", slug: "deploy-smoke-check-2026-08", title: "部署前检查", summary: "部署 staging 前先跑 smoke-v1",
      validFrom: "2026-08-10", sessions: [S.AUG], supersedes: proc.id });
    await expect(write({ entry: procLate, body: "smoke-v1" })).rejects.toThrow(/gated change/);
    await propose({ entry: procLate, body: "smoke-v1" });
    const out: string[] = [];
    const spy = vi.spyOn(console, "log").mockImplementation((s: unknown) => { out.push(String(s)); });
    try { await (await import("../../src/commands/memory-diff.js")).memoryDiffCmd({}); } finally { spy.mockRestore(); }
    expect(out.join("\n")).toContain(`observed: new evidence ${ENDED[S.AUG]} · current ${proc.id} ${ENDED[S.OCT]} → not-newer (held for review)`);
    expect(live()[proc.id]!.status).toBe("active");
  });
});

describe("the merged view: a fact from a sibling device", () => {
  const overlayRoot = () => join(root, "mem", "aggregated");
  function overlay(entries: Array<[MemoryEntry, string]>, sessions: Record<string, string>) {
    const o = overlayRoot();
    mkdirSync(join(o, ".memarium"), { recursive: true });
    const rows: Record<string, MemoryEntry> = {};
    for (const [e, body] of entries) {
      const path = canonicalMemoryPath(e);
      rows[e.id] = { ...e, path };
      mkdirSync(dirname(join(o, path)), { recursive: true });
      writeFileSync(join(o, path), renderMemoryMarkdown({ ...e, path }, body));
    }
    writeFileSync(join(o, ".memarium/index.memory.json"), JSON.stringify({ version: 1, entries: rows }));
    writeFileSync(join(o, ".memarium/index.aggregated.json"), JSON.stringify({ version: 1, entries: Object.fromEntries(
      Object.entries(sessions).map(([id, at]) => [`codex:${id}`, { ...indexRow(id, at, SLUG, "codex"), originDevice: "laptop" }])) }));
  }
  const LAPTOP = "f1e2d3c4-5b6a-4789-8a9b-000000000006";

  it("a local late write cannot replace the fact readers see from the overlay; newer evidence can", async () => {
    overlay([[{ ...OCT, sourceSessions: [LAPTOP] }, OCT_BODY]], { [LAPTOP]: ENDED[S.OCT]! });
    await expect(write({ entry: inPlace("staging 环境日志保留 7 天", [S.AUG]), body: "七天" })).rejects.toThrow(/not newer/);
    await write({ entry: inPlace("staging 环境日志保留 4 天", [S.DEC]), body: "四天" });
    expect(live()[OCT.id]!.summary).toBe("staging 环境日志保留 4 天");
  });

  it("recall ranks with the overlay's session times too (A3)", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-02T12:00:00Z"));
    const fact = entry({ slug: "staging-log-retention", summary: "staging 环境日志保留 5 天", at: "2026-11-20", sessions: [LAPTOP] });
    overlay([[fact, "保留 5 天。"]], { [LAPTOP]: "2026-11-20T09:00:00.000Z" });
    await write({ entry: late(), body: "八月会话里看到 staging 日志保留 7 天。" });
    const { buildRecallPayload } = await import("../../src/commands/recall.js");
    const hits = buildRecallPayload({ project: SLUG, q: "staging 日志保留期" }).entries;
    expect(hits.map((h) => h.id).slice(0, 2)).toEqual([fact.id, late().id]);
    expect(hits[0]!.score).toBeGreaterThan(hits[1]!.score);
  });
});

describe("REVIEW-3922: cross-device facts, multi-row review, dedup and session identity", () => {
  const ov = () => join(root, "mem", "aggregated");
  /** A sibling device's view: memory rows (with bodies) and session rows on main. */
  function overlayWith(entries: Array<[MemoryEntry, string]>, sessions: Record<string, unknown>) {
    const o = ov();
    mkdirSync(join(o, ".memarium"), { recursive: true });
    const rows: Record<string, MemoryEntry> = {};
    for (const [e, body] of entries) {
      const path = canonicalMemoryPath(e);
      rows[e.id] = { ...e, path };
      mkdirSync(dirname(join(o, path)), { recursive: true });
      writeFileSync(join(o, path), renderMemoryMarkdown({ ...e, path }, body));
    }
    writeFileSync(join(o, ".memarium/index.memory.json"), JSON.stringify({ version: 1, entries: rows }));
    writeFileSync(join(o, ".memarium/index.aggregated.json"), JSON.stringify({ version: 1, entries: sessions }));
  }
  const LAPTOP = "f1e2d3c4-5b6a-4789-8a9b-000000000006";
  const laptopRow = (id: string, at: string, tool = "codex") => ({ [`${tool}:${id}`]: { ...indexRow(id, at, SLUG, tool), originDevice: "laptop" } });
  const recallSummaries = async () => {
    const { buildRecallPayload } = await import("../../src/commands/recall.js");
    return buildRecallPayload({ project: SLUG, q: "staging 日志保留期" }).entries.map((h) => [h.id, h.summary]);
  };

  it.each([["one batch", true], ["two calls", false]])(
    "1: restating an overlay fact locally keeps its October receipt, so September cannot change it (%s)", async (_n, together) => {
      overlayWith([[{ ...OCT, sourceSessions: [LAPTOP] }, OCT_BODY]], laptopRow(LAPTOP, ENDED[S.OCT]!));
      const meta = { entry: { ...OCT, sourceSessions: [S.AUG] }, body: OCT_BODY };
      const seven = { entry: inPlace("staging 环境日志保留 7 天", [S.SEP]), body: "七天" };
      if (together) {
        await expect(write(meta, seven)).rejects.toThrow(/item index 1[\s\S]*not newer/);
      } else {
        await write(meta);
        expect(live()[OCT.id]!.sourceSessions.sort()).toEqual([LAPTOP, S.AUG].sort()); // the local copy kept the overlay's receipt
        await expect(write(seven)).rejects.toThrow(/not newer/);
      }
      expect(await recallSummaries()).toEqual([[OCT.id, OCT.summary]]);
    });

  it("2: approval re-checks every row the proposal changes, not just its queue slot", async () => {
    const A = OCT;
    const B = entry({ slug: "staging-log-retention-b", summary: "staging 环境日志保留 5 天", sessions: [S.NOV], supersedes: A.id });
    await write({ entry: A, body: OCT_BODY });
    await write({ entry: B, body: "五天" });
    const old = { entry: { ...B, summary: "staging 环境日志保留 7 天", sourceSessions: [S.AUG] }, body: "七天" }; // still says supersedes: A
    const queued = await propose(old);
    expect(queued.targetKeys).toEqual([A.id]); // queued in A's slot …
    await write({ entry: { ...B, summary: "staging 环境日志保留 4 天", sourceSessions: [S.DEC] }, body: "四天" }); // … but B changes
    const [v] = await diffJson();
    expect(v).toMatchObject({ targetChanged: true, changedRows: [expect.objectContaining({ id: B.id, summary: "staging 环境日志保留 4 天" })] });
    await expect(approve(A.id)).rejects.toThrow(/updated after it was queued/);
    expect(active()).toEqual({ [B.id]: "staging 环境日志保留 4 天" });
    await approve(A.id, v!.currentTargetVersion as string);
    expect(active()).toEqual({ [B.id]: "staging 环境日志保留 7 天" });
  });

  it("2: a proposal queued without a version is not reported as verified, and needs confirmation", async () => {
    await write({ entry: OCT, body: OCT_BODY });
    const { writeProposal } = await import("../../src/memory/proposal-store.js");
    const legacy = inPlace("staging 环境日志保留 7 天", [S.AUG]);
    writeProposal(repo, { proposalId: OCT.id.split("/").join("__"), targetKey: OCT.id, proposedEntryId: OCT.id, action: "update",
      rationale: null, sourceSession: null, createdAt: "2026-11-01T00:00:00Z", proposal: { entry: legacy, body: "七天" } });
    const [v] = await diffJson();
    expect(v).toMatchObject({ targetVersion: null, targetChanged: null });
    await expect(approve(OCT.id)).rejects.toThrow(/queued without a version/);
    await approve(OCT.id, v!.currentTargetVersion as string);
    expect(active()).toEqual({ [OCT.id]: "staging 环境日志保留 7 天" });
  });

  it("3: a different id cannot supersede a fact from another device; the same-id correction leaves one current value", async () => {
    overlayWith([[{ ...OCT, sourceSessions: [LAPTOP] }, OCT_BODY]], laptopRow(LAPTOP, ENDED[S.OCT]!));
    const other = { entry: entry({ slug: "staging-log-retention-dec", summary: "staging 环境日志保留 4 天", sessions: [S.DEC], supersedes: OCT.id }), body: "四天" };
    await expect(write(other)).rejects.toThrow(/from another device[\s\S]*under the same id/);
    await expect(propose(other)).rejects.toThrow(/from another device/);
    const { writeProposal } = await import("../../src/memory/proposal-store.js");
    writeProposal(repo, { proposalId: OCT.id.split("/").join("__"), targetKey: OCT.id, proposedEntryId: other.entry.id, action: "replace",
      rationale: null, sourceSession: null, createdAt: "2026-12-01T00:00:00Z", proposal: other });
    await expect(approve(OCT.id, "anything")).rejects.toThrow(/from another device/);
    await (await import("../../src/commands/memory-reject.js")).memoryRejectCmd({ id: OCT.id });
    const report = await write({ entry: { ...inPlace("staging 环境日志保留 4 天", [S.DEC]), updatedAt: "2026-11-01" }, body: "四天" });
    expect(report.written).toBe(1);
    expect(await recallSummaries()).toEqual([[OCT.id, "staging 环境日志保留 4 天"]]); // dated up to the overlay copy, so it is the one shown
    expect(existsSync(join(ov(), canonicalMemoryPath(OCT)))).toBe(true);
    expect(readFileSync(join(ov(), canonicalMemoryPath(OCT)), "utf8")).toContain(OCT.summary); // the overlay itself is untouched
  });

  it("4: a same-value dedup where neither record cites a session is allowed", async () => {
    const bare = { ...OCT, sourceSessions: [] as string[] };
    await write({ entry: bare, body: OCT_BODY });
    const dedup = { ...bare, id: `semantic/${SLUG}/staging-log-retention-dedup`, supersedes: OCT.id };
    const report = await write({ entry: dedup, body: OCT_BODY });
    expect(report.superseded).toBe(1);
    expect(active()).toEqual({ [dedup.id]: OCT.summary });
  });

  it("source identity: a stale local copy of a session does not understate an overlay fact's time", async () => {
    // The device's spool stopped the shared session in August; main carries it to October.
    spool({ [`claude:${LAPTOP}`]: indexRow(LAPTOP, ENDED[S.AUG]!) });
    overlayWith([[{ ...OCT, sourceSessions: [LAPTOP] }, OCT_BODY]], { [`claude:${LAPTOP}`]: { ...indexRow(LAPTOP, ENDED[S.OCT]!), originDevice: "laptop" } });
    await expect(write({ entry: inPlace("staging 环境日志保留 7 天", [S.SEP]), body: "七天" })).rejects.toThrow(/not newer/);
  });

  it("source identity: a change cannot borrow another device's later continuation of the session it cites", async () => {
    spool({ [`claude:${S.SEP}`]: indexRow(S.SEP, ENDED[S.AUG]!) });          // this device saw the session until August
    overlayWith([[{ ...OCT, sourceSessions: [LAPTOP] }, OCT_BODY]], {
      ...laptopRow(LAPTOP, ENDED[S.OCT]!), [`claude:${S.SEP}`]: { ...indexRow(S.SEP, ENDED[S.NOV]!), originDevice: "laptop" } });
    await expect(write({ entry: inPlace("staging 环境日志保留 7 天", [S.SEP]), body: "七天" })).rejects.toThrow(/not newer[\s\S]*observed 2026-08-10/);
    expect(await recallSummaries()).toEqual([[OCT.id, OCT.summary]]);
    await write({ entry: inPlace("staging 环境日志保留 4 天", [S.DEC]), body: "四天" }); // a local observation after October still works
    expect(await recallSummaries()).toEqual([[OCT.id, "staging 环境日志保留 4 天"]]);
  });

  it("source identity: a bare id two tools share in this project counts as ambiguous even with one invalid time", async () => {
    spool({ [`codex:${S.DEC}`]: { ...indexRow(S.DEC, ENDED[S.DEC]!, SLUG, "codex"), endedAt: "garbage", startedAt: "garbage" } });
    await write({ entry: OCT, body: OCT_BODY });
    await expect(write({ entry: inPlace("staging 环境日志保留 4 天", [S.DEC]), body: "四天" })).rejects.toThrow(/no verified evidence beyond/);
  });

  it("source identity: an entry that omits project and scope does not borrow another project's session time", async () => {
    spool({ [`claude:${LAPTOP}`]: indexRow(LAPTOP, ENDED[S.DEC]!, "github.com-example-other") });
    await write({ entry: OCT, body: OCT_BODY });
    const bare = { ...inPlace("staging 环境日志保留 4 天", [LAPTOP]) } as Partial<MemoryEntry>;
    delete bare.project; delete bare.scope;
    await expect(write({ entry: bare as MemoryEntry, body: "四天" })).rejects.toThrow(/no verified evidence beyond/);
  });

  it("source identity: a legacy Codex short id resolves by the index's recorded short id", async () => {
    const uuid = "019a7f3e-5b2c-7d41-9e8f-1a2b3c4d5e6f";
    spool({ [`codex:${uuid}`]: { ...indexRow(uuid, ENDED[S.OCT]!, SLUG, "codex"), shortId: "3c4d5e6f" } });
    await write({ entry: { ...OCT, sourceSessions: ["3c4d5e6f"] }, body: OCT_BODY });
    await expect(write({ entry: inPlace("staging 环境日志保留 7 天", [S.SEP]), body: "七天" })).rejects.toThrow(/not newer/);
    await write({ entry: inPlace("staging 环境日志保留 4 天", [S.DEC]), body: "四天" }); // newer than October: allowed
    expect(active()).toEqual({ [OCT.id]: "staging 环境日志保留 4 天" });
  });

  it("the proposal diff compares against the merged view: an overlay same-id rewrite is an update", async () => {
    overlayWith([[{ ...OCT, sourceSessions: [LAPTOP] }, OCT_BODY]], laptopRow(LAPTOP, ENDED[S.OCT]!));
    await propose({ entry: inPlace("staging 环境日志保留 7 天", [S.AUG]), body: "七天" });
    const [v] = await diffJson();
    expect(v).toMatchObject({ action: "update", display: expect.objectContaining({ changedFields: expect.arrayContaining(["summary"]) }) });
  });
});
