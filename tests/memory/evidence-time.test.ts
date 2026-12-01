import { describe, it, expect, afterEach } from "vitest";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  SessionTimes, checkTimeOrder, claimChanged, evidenceOf, factVersion, loadSessionTimes, newEvidence, rankingTime,
  type FactState,
} from "../../src/memory/evidence-time.js";
import { scoreMemories } from "../../src/memory/score.js";
import { renderPrimer } from "../../src/memory/primer.js";
import type { MemoryEntry } from "../../src/memory/types.js";

// Neutral session ids: nothing in them says when they happened.
const OCT = "5b1e0c2a-0d4e-4a7e-9c0d-6f3a1b2c0001";
const AUG = "a73f9e10-5c2b-4b8d-8e1f-2d4c6b8a0002";
const NOV = "c41d2e7b-9a0f-4c3e-b2d1-7e5f3a9c0003";
const DEC = "e92b4f61-3d7a-4f0e-a5c8-1b6d9e2f0004";
const AT: Record<string, string> = {
  [OCT]: "2026-10-01T09:00:00.000Z", [AUG]: "2026-08-10T10:00:00.000Z", [NOV]: "2026-11-20T09:00:00.000Z", [DEC]: "2026-12-01T11:00:00.000Z",
};
const NOW = Date.parse("2026-12-02T12:00:00Z");

function times(rows: Array<[string, string, (string | null)?, string?]> = Object.entries(AT).map(([id, at]) => [id, at, "p"])): SessionTimes {
  const t = new SessionTimes();
  for (const [id, at, project = "p", tool = "claude"] of rows) t.add({ key: `${tool}:${id}`, sessionId: id, project, at: Date.parse(at) });
  return t;
}

const entry = (id: string, o: Partial<MemoryEntry> = {}): MemoryEntry => ({
  id, type: "semantic", scope: "project:p", project: "p", title: "staging 日志保留期", summary: "保留 3 天",
  path: "", status: "active", confidence: 0.9, importance: 3, createdAt: "2026-10-01", updatedAt: "2026-10-01",
  validFrom: null, validTo: null, sourceSessions: [], sourceCommits: [], sourceFiles: [], supersedes: null,
  entities: [], trust: "trusted", originDevice: null, accessCount: 0, lastAccess: null, archivedAt: null, archivedReason: null, ...o,
});
const BODY = "staging 日志保留 3 天。";
const state = (live: MemoryEntry[], t: SessionTimes = times(), overlay: MemoryEntry[] = []): FactState => {
  const local = Object.fromEntries(live.map((e) => [e.id, e]));
  const view = { ...Object.fromEntries(overlay.map((e) => [e.id, e])), ...local };
  return { local, view, times: t, readBody: () => BODY };
};

let dir: string | null = null;
afterEach(() => { if (dir) rmSync(dir, { recursive: true, force: true }); dir = null; });
const row = (id: string, endedAt: unknown, project = "p", tool = "claude", startedAt: unknown = endedAt) =>
  ({ sessionId: id, tool, project, startedAt, endedAt });
function repoWith(spool: Record<string, unknown> | string, aggregated?: Record<string, unknown>): { repo: string; overlay: string } {
  dir = mkdtempSync(join(tmpdir(), "vbp-evt-"));
  const repo = join(dir, "repo"), overlay = join(dir, "overlay");
  mkdirSync(join(repo, ".memarium"), { recursive: true });
  writeFileSync(join(repo, ".memarium/index.json"), typeof spool === "string" ? spool : JSON.stringify({ version: 1, entries: spool }));
  if (aggregated) {
    mkdirSync(join(overlay, ".memarium"), { recursive: true });
    writeFileSync(join(overlay, ".memarium/index.aggregated.json"), JSON.stringify({ version: 1, entries: aggregated }));
  }
  return { repo, overlay };
}

describe("loadSessionTimes", () => {
  it("reads endedAt (else startedAt) of well-formed rows only", () => {
    const { repo } = repoWith({
      [`claude:${OCT}`]: row(OCT, "2026-10-01T09:30:00Z"),
      [`codex:${AUG}`]: row(AUG, "garbage", "p", "codex", "2026-08-10T10:00:00Z"),
      [`claude:${NOV}`]: row(NOV, "1970-01-01T00:00:00.000Z"),       // the extractors' no-timestamp stamp
      "claude:future-session-0000": row("future-session-0000", "2027-06-01T00:00:00Z"),
      "claude:mismatched-key": row("other-session-id-0001", "2026-09-01T00:00:00Z"),
      "gemini:x1234567": row("x1234567", "2026-09-01T00:00:00Z", "p", "gemini"),
    });
    const t = loadSessionTimes(repo, { nowMs: NOW, overlayRoot: null });
    expect(t.size).toBe(2);
    expect(t.resolve(OCT, "p")?.at).toBe(Date.parse("2026-10-01T09:30:00Z"));
    expect(t.resolve(AUG, "p")?.at).toBe(Date.parse("2026-08-10T10:00:00Z"));
  });

  it("an absent or corrupt index contributes nothing", () => {
    expect(loadSessionTimes(repoWith("{not json").repo, { overlayRoot: null }).size).toBe(0);
  });

  it("adds sibling devices' sessions from the aggregated index; the device's own row wins", () => {
    const { repo, overlay } = repoWith({ [`claude:${OCT}`]: row(OCT, AT[OCT]!) }, {
      [`claude:${OCT}`]: { ...row(OCT, "2026-09-01T00:00:00Z"), originDevice: "laptop" },
      [`codex:${NOV}`]: { ...row(NOV, AT[NOV]!, "p", "codex"), originDevice: "laptop" },
    });
    const t = loadSessionTimes(repo, { nowMs: NOW, overlayRoot: overlay });
    expect(t.resolve(OCT, "p")?.at).toBe(Date.parse(AT[OCT]!));
    expect(t.resolve(NOV, "p")?.at).toBe(Date.parse(AT[NOV]!));
  });
});

describe("resolving a cited session", () => {
  it("never reads a time out of a session-id string", () => {
    expect(times().resolve("sess-2026-12-31-user", "p")).toBeNull();
    expect(evidenceOf({ sourceSessions: ["2026-12-31T23:59:59Z"], project: "p", scope: "project:p" }, times()).observedAt).toBeNull();
  });

  it("uses the full identity and the entry's project; an identity it cannot pick is unknown", () => {
    const t = times([[AUG, AT[AUG]!, "p", "claude"], [AUG, AT[DEC]!, "other-project", "codex"]]);
    expect(t.resolve(AUG, "p")?.at).toBe(Date.parse(AT[AUG]!));   // the project's own session, not the other project's later one
    expect(t.resolve(AUG, null)).toBeNull();                       // a global entry cannot tell the two apart
    expect(times([[AUG, AT[AUG]!, "p", "claude"], [AUG, AT[DEC]!, "p", "codex"]]).resolve(AUG, "p")).toBeNull();
  });

  it("resolves a legacy short id only when exactly one session matches, and caches the lookup", () => {
    const t = times();
    expect(t.resolve(OCT.slice(0, 8), "p")?.key).toBe(`claude:${OCT}`);
    const twins = times([["abcdef12-0001", AT[OCT]!], ["abcdef12-0002", AT[NOV]!]]);
    expect(twins.resolve("abcdef12", "p")).toBeNull();
    const before = t.scans;
    for (let i = 0; i < 50; i++) { t.resolve("unknown-session-x", "p"); t.resolve(OCT.slice(0, 8), "p"); }
    expect(t.scans - before).toBe(1); // the short id was scanned once above; the unknown id once here
  });

  it("evidence is complete only when every cited session resolves", () => {
    const ev = evidenceOf({ sourceSessions: [AUG, OCT, "unknown-session-x"], project: "p", scope: "project:p" }, times());
    expect(ev).toEqual({ observedAt: Date.parse(AT[OCT]!), sessions: [AUG, OCT], unverifiedSessions: ["unknown-session-x"], complete: false });
    expect(evidenceOf({ sourceSessions: [AUG, OCT], project: "p", scope: "project:p" }, times()).complete).toBe(true);
  });

  it("new evidence leaves out the target's own receipts, by id or by identity", () => {
    const target = entry("t", { sourceSessions: [OCT.slice(0, 8)] });
    expect(newEvidence(entry("i", { sourceSessions: [OCT, AUG] }), target, times()).sessions).toEqual([AUG]);
  });
});

describe("checkTimeOrder", () => {
  const oct = entry("semantic/p/retention", { sourceSessions: [OCT], validFrom: "2026-10-01" });
  const late = (o: Partial<MemoryEntry>) => entry("semantic/p/retention-aug", {
    summary: "保留 7 天", sourceSessions: [AUG], createdAt: "2026-12-01T10:00:00Z", updatedAt: "2026-12-01T10:00:00Z", supersedes: oct.id, ...o,
  });
  const one = (item: MemoryEntry, s = state([oct]), body = "七天") => checkTimeOrder([{ entry: item, body }], s);

  it("blocks an older observation whatever its validFrom (A1/A2)", () => {
    for (const validFrom of ["2026-08-10", null, "2026-12-01"]) {
      expect(one(late({ validFrom }))[0]).toMatchObject({ kind: "supersede", order: "not-newer", blocked: true, targetId: oct.id });
    }
  });

  it("a shared receipt does not lift an old observation (① same id and supersedes)", () => {
    expect(one(late({ sourceSessions: [OCT, AUG] }))[0]).toMatchObject({ order: "not-newer", blocked: true, item: { sessions: [AUG] } });
    expect(one({ ...oct, summary: "保留 7 天", sourceSessions: [OCT, AUG] })[0]).toMatchObject({ kind: "rewrite", order: "not-newer", blocked: true });
    expect(one({ ...oct, summary: "保留 7 天", sourceSessions: [OCT] })[0]).toMatchObject({ order: "no-new-evidence", blocked: true });
    expect(one(late({ sourceSessions: [] }))[0]).toMatchObject({ order: "no-new-evidence", blocked: true });
  });

  it("allows newer evidence, also when its validity reaches back (B/C)", () => {
    for (const [sessions, validFrom] of [[[NOV], "2026-11-15"], [[DEC], "2026-08-01"], [[OCT, DEC], null]] as const) {
      expect(one(late({ sourceSessions: [...sessions], validFrom }))[0]).toMatchObject({ order: "newer", blocked: false });
    }
  });

  it("a fact whose evidence time is unknown keeps its value; creation and same-value dedup are untouched", () => {
    const bare = entry("semantic/p/bare", { sourceSessions: [] });
    const partly = entry("semantic/p/partly", { sourceSessions: [OCT, "unknown-session-x"] });
    for (const target of [bare, partly]) {
      const s = state([target]);
      expect(one(late({ supersedes: target.id, sourceSessions: [DEC] }), s)[0]).toMatchObject({ order: "unverified-target", blocked: true });
      expect(one({ ...target, summary: "保留 7 天", sourceSessions: [DEC] }, s)[0]).toMatchObject({ order: "unverified-target", blocked: true });
      expect(one({ ...target, sourceSessions: [DEC], entities: ["log"] }, s, BODY)).toEqual([]);          // same value, new receipt
      expect(one(entry("semantic/p/new-fact", { summary: "另一条事实" }), s)).toEqual([]);              // a new fact
    }
    // Same value under a new id: fine when it carries the receipts; a fact with
    // none has no evidence time to carry, so the swap waits for review.
    expect(one({ ...partly, id: "semantic/p/renamed", supersedes: partly.id }, state([partly]), BODY)).toEqual([]);
    expect(one({ ...bare, id: "semantic/p/renamed", supersedes: bare.id, sourceSessions: [AUG] }, state([bare]), BODY)[0])
      .toMatchObject({ sameValue: true, order: "unverified-target", blocked: true });
  });

  it("restating the value under a new id cannot move the evidence time backwards", () => {
    const swap = (sourceSessions: string[]) => one({ ...oct, id: "semantic/p/retention-copy", supersedes: oct.id, sourceSessions }, state([oct]), BODY);
    expect(swap([AUG])[0]).toMatchObject({ kind: "supersede", sameValue: true, order: "not-newer", blocked: true });
    expect(swap([OCT, AUG])).toEqual([]);                                 // carries the October receipt
    expect(swap([DEC])[0]).toMatchObject({ sameValue: true, order: "newer", blocked: false });
    // After a carried swap, a September observation still cannot change it.
    const copy = { ...oct, id: "semantic/p/retention-copy", sourceSessions: [OCT, AUG] };
    const sep = times([...Object.entries(AT).map(([id, at]) => [id, at, "p"] as [string, string, string]), ["0d9e8f7a-1111-4b2c-8d3e-000000000005", "2026-09-06T09:00:00.000Z", "p"]]);
    expect(checkTimeOrder([{ entry: { ...copy, summary: "保留 7 天", sourceSessions: ["0d9e8f7a-1111-4b2c-8d3e-000000000005"] }, body: "七天" }], state([copy], sep))[0])
      .toMatchObject({ kind: "rewrite", order: "not-newer", blocked: true });
  });

  it("checks against the state earlier items leave, so one batch and split calls agree (②)", () => {
    const meta = { ...oct, sourceSessions: [], entities: ["log"] }; // same value, no receipts: merged back in on write
    for (const replacement of [late({}), { ...oct, summary: "保留 7 天", sourceSessions: [AUG] }]) {
      const batch = checkTimeOrder([{ entry: meta, body: BODY }, { entry: replacement, body: "七天" }], state([oct]));
      expect(batch).toEqual([expect.objectContaining({ index: 1, order: "not-newer", blocked: true })]);
      const afterMeta = state([{ ...meta, sourceSessions: [OCT] }]);
      expect(checkTimeOrder([{ entry: replacement, body: "七天" }], afterMeta)[0]).toMatchObject({ order: "not-newer", blocked: true });
    }
    const nov = entry("semantic/p/retention-nov", { sourceSessions: [NOV], summary: "保留 5 天" });
    expect(checkTimeOrder([{ entry: nov, body: "5" }, { entry: late({ supersedes: nov.id }), body: "7" }], state([])))
      .toEqual([expect.objectContaining({ index: 1, targetId: nov.id, order: "not-newer" })]);
    // A target superseded earlier in the batch is no longer current.
    const dec = late({ id: "semantic/p/retention-dec", sourceSessions: [DEC] });
    expect(checkTimeOrder([{ entry: dec, body: "d" }, { entry: late({}), body: "7" }], state([oct])).map((v) => v.order)).toEqual(["newer"]);
  });

  it("checks against the fact readers see, also when it lives only in the overlay", () => {
    const s = state([], times(), [oct]);
    expect(one({ ...late({ supersedes: null }), id: oct.id }, s)[0]).toMatchObject({ kind: "rewrite", order: "not-newer", blocked: true });
  });

  it("ignores superseded or archived targets", () => {
    expect(one(late({}), state([{ ...oct, status: "superseded" }]))).toEqual([]);
    expect(one(late({}), state([{ ...oct, status: "archived" }]))).toEqual([]);
  });

  it("an unreadable stored body counts as a changed claim", () => {
    expect(claimChanged(oct, null, oct, "anything")).toBe(true);
    expect(claimChanged(oct, "保留 3 天\n", { ...oct, validFrom: "2026-10-01T00:00:00Z" }, "保留 3 天")).toBe(false);
  });
});

describe("factVersion", () => {
  it("changes with the claim, status or receipts, not with ranking hints", () => {
    const base = entry("semantic/p/x", { sourceSessions: [OCT] });
    const v = factVersion(base, BODY);
    expect(factVersion({ ...base, importance: 5, accessCount: 9 }, BODY)).toBe(v);
    expect(factVersion({ ...base, summary: "保留 4 天" }, BODY)).not.toBe(v);
    expect(factVersion({ ...base, sourceSessions: [OCT, DEC] }, BODY)).not.toBe(v);
    expect(factVersion({ ...base, status: "superseded" }, BODY)).not.toBe(v);
    expect(factVersion(base, "另一段正文")).not.toBe(v);
    expect(factVersion(undefined, null)).toBe("absent");
  });
});

describe("observation-capped recency (A3)", () => {
  const fact = entry("semantic/p/retention-nov", { sourceSessions: [NOV], updatedAt: "2026-11-20" });
  const lateAug = entry("semantic/p/retention-aug", { summary: "保留 7 天", sourceSessions: [AUG], updatedAt: "2026-12-01T10:00:00Z" });

  it("a late import keeps its observation time; incomplete evidence keeps the write time", () => {
    expect(rankingTime(lateAug, times())).toBe(Date.parse(AT[AUG]!));
    expect(rankingTime(fact, times())).toBe(Date.parse("2026-11-20"));
    expect(rankingTime({ ...lateAug, sourceSessions: [AUG, "unknown-session-x"] }, times())).toBe(Date.parse("2026-12-01T10:00:00Z"));
  });

  it("the late import no longer outranks the newer fact on recency", () => {
    const q = { project: "p", text: "staging 日志保留期", type: null, now: "2026-12-02" };
    expect(scoreMemories([fact, lateAug], q)[0]!.entry.id).toBe(lateAug.id); // without session times the write date makes August look recent
    const after = scoreMemories([fact, lateAug], { ...q, sessionTimes: times() });
    expect(after.map((s) => s.entry.id)).toEqual([fact.id, lateAug.id]);
    expect(after[0]!.score).toBeGreaterThan(after[1]!.score);
  });

  it("the primer's recency tiebreak uses the same capped time, computed once per entry", () => {
    const facts = [{ ...fact, title: "B 十一月事实" }, { ...lateAug, title: "A 八月旧观察" }];
    const order = (md: string) => ["A 八月旧观察", "B 十一月事实"].sort((x, y) => md.indexOf(x) - md.indexOf(y));
    expect(order(renderPrimer("p", facts, { now: "2026-12-02" }))).toEqual(["A 八月旧观察", "B 十一月事实"]);
    const t = times();
    expect(order(renderPrimer("p", facts, { now: "2026-12-02", sessionTimes: t }))).toEqual(["B 十一月事实", "A 八月旧观察"]);
    const many = Array.from({ length: 100 }, (_, i) => entry(`semantic/p/m${i}`, { title: `m${i}`, sourceSessions: [`short-${i % 7}x`] }));
    const before = t.scans;
    renderPrimer("p", many, { now: "2026-12-02", sessionTimes: t });
    expect(t.scans - before).toBeLessThanOrEqual(7); // one scan per distinct unknown id, not per comparison
  });
});
