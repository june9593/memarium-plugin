import { describe, it, expect, afterEach } from "vitest";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  checkTimeOrder, claimChanged, evidenceOf, loadSessionTimes, rankingTime, sessionObservedAt,
} from "../../src/memory/evidence-time.js";
import { scoreMemories } from "../../src/memory/score.js";
import { renderPrimer } from "../../src/memory/primer.js";
import type { MemoryEntry } from "../../src/memory/types.js";

// Neutral session ids: nothing in them says when they happened.
const OCT = "5b1e0c2a-0d4e-4a7e-9c0d-6f3a1b2c0001";
const AUG = "a73f9e10-5c2b-4b8d-8e1f-2d4c6b8a0002";
const NOV = "c41d2e7b-9a0f-4c3e-b2d1-7e5f3a9c0003";
const NOW = Date.parse("2026-12-02T12:00:00Z");

const row = (id: string, endedAt: unknown, startedAt: unknown = endedAt, tool = "claude") => ({
  sessionId: id, shortId: id.slice(0, 8), tool, project: "p", projectRaw: "/work/p",
  startedAt, endedAt, nameSlug: "s", displayName: "s", relativePath: `raw_sessions/${id}.md`,
  sourcePath: `/x/${id}.jsonl`, sourceMtimeMs: 0, sourceSha256: "0",
});

let dir: string | null = null;
afterEach(() => { if (dir) rmSync(dir, { recursive: true, force: true }); dir = null; });
function spool(rows: Record<string, unknown> | string): string {
  dir = mkdtempSync(join(tmpdir(), "vbp-evt-"));
  mkdirSync(join(dir, ".memarium"), { recursive: true });
  writeFileSync(join(dir, ".memarium/index.json"), typeof rows === "string" ? rows : JSON.stringify({ version: 1, entries: rows }));
  return dir;
}

const entry = (id: string, o: Partial<MemoryEntry> = {}): MemoryEntry => ({
  id, type: "semantic", scope: "project:p", project: "p", title: "staging 日志保留期", summary: "保留 3 天",
  path: "", status: "active", confidence: 0.9, importance: 3, createdAt: "2026-10-01", updatedAt: "2026-10-01",
  validFrom: null, validTo: null, sourceSessions: [], sourceCommits: [], sourceFiles: [], supersedes: null,
  entities: [], trust: "trusted", originDevice: null, accessCount: 0, lastAccess: null, archivedAt: null, archivedReason: null, ...o,
});

describe("loadSessionTimes", () => {
  it("reads endedAt (else startedAt) of well-formed spool rows only", () => {
    const repo = spool({
      [`claude:${OCT}`]: row(OCT, "2026-10-01T09:30:00Z", "2026-10-01T09:00:00Z"),
      [`codex:${AUG}`]: row(AUG, "garbage", "2026-08-10T10:00:00Z", "codex"),
      [`claude:${NOV}`]: row(NOV, "1970-01-01T00:00:00.000Z"),            // extractor's no-timestamp stamp
      "claude:future-0000-0000": row("future-0000-0000", "2027-06-01T00:00:00Z"), // later than tomorrow
      "claude:mismatched-key": row("other-session-id-0001", "2026-09-01T00:00:00Z"),
      "gemini:x1234567": row("x1234567", "2026-09-01T00:00:00Z", undefined, "gemini"),
    });
    const t = loadSessionTimes(repo, NOW);
    expect([...t.keys()].sort()).toEqual([AUG, OCT].sort());
    expect(t.get(OCT)).toBe(Date.parse("2026-10-01T09:30:00Z"));
    expect(t.get(AUG)).toBe(Date.parse("2026-08-10T10:00:00Z"));
  });

  it("an absent or corrupt spool index makes every observation unknown", () => {
    dir = mkdtempSync(join(tmpdir(), "vbp-evt-"));
    expect(loadSessionTimes(dir, NOW).size).toBe(0);
    rmSync(dir, { recursive: true, force: true });
    expect(loadSessionTimes(spool("{not json"), NOW).size).toBe(0);
  });
});

describe("sessionObservedAt / evidenceOf", () => {
  const times = new Map([[OCT, 1], [AUG, 2]]);
  it("never reads a time out of a session-id string", () => {
    expect(sessionObservedAt("sess-2026-12-31-user", times)).toBeNull();
    expect(evidenceOf({ sourceSessions: ["2026-12-31T23:59:59Z"] }, times).observedAt).toBeNull();
  });
  it("resolves a legacy short id only when exactly one spool session matches", () => {
    expect(sessionObservedAt(OCT.slice(0, 8), times)).toBe(1);
    const twins = new Map([["abcdef12-0001", 1], ["abcdef12-0002", 2]]);
    expect(sessionObservedAt("abcdef12", twins)).toBeNull();
  });
  it("takes the latest verified session and lists the unverified ones", () => {
    const ev = evidenceOf({ sourceSessions: [AUG, OCT, "unknown-session-x"] }, new Map([[OCT, 10], [AUG, 5]]));
    expect(ev).toEqual({ observedAt: 10, sessions: [AUG, OCT], unverifiedSessions: ["unknown-session-x"] });
  });
});

describe("checkTimeOrder", () => {
  const times = new Map([
    [OCT, Date.parse("2026-10-01T09:00:00Z")], [AUG, Date.parse("2026-08-10T10:00:00Z")], [NOV, Date.parse("2026-11-15T09:00:00Z")],
  ]);
  const oct = entry("semantic/p/retention", { sourceSessions: [OCT], validFrom: "2026-10-01" });
  const live = { [oct.id]: oct };
  const body = () => "staging 日志保留 3 天。";
  const late = (o: Partial<MemoryEntry>) => entry("semantic/p/retention-aug", {
    summary: "保留 7 天", sourceSessions: [AUG], createdAt: "2026-12-01T10:00:00Z", updatedAt: "2026-12-01T10:00:00Z", supersedes: oct.id, ...o,
  });

  it("blocks an older observation whatever its validFrom (A1/A2)", () => {
    for (const validFrom of ["2026-08-10", null, "2026-12-01"]) {
      const [v] = checkTimeOrder([{ entry: late({ validFrom }), body: "七天" }], live, times, body);
      expect(v).toMatchObject({ kind: "supersede", order: "older", blocked: true, targetId: oct.id });
    }
  });

  it("allows a newer observation, also one whose validity reaches back (B/C)", () => {
    for (const validFrom of ["2026-11-15", "2026-08-01", null]) {
      const [v] = checkTimeOrder([{ entry: late({ sourceSessions: [NOV], validFrom }), body: "x" }], live, times, body);
      expect(v).toMatchObject({ order: "newer-or-equal", blocked: false });
    }
  });

  it("blocks a replacement without verified evidence; a target without one cannot be ordered", () => {
    const [noEvidence] = checkTimeOrder([{ entry: late({ sourceSessions: [] }), body: "x" }], live, times, body);
    expect(noEvidence).toMatchObject({ order: "unverified-item", blocked: true });
    const bare = entry("semantic/p/bare", { sourceSessions: [] });
    const [v] = checkTimeOrder([{ entry: late({ supersedes: bare.id }), body: "x" }], { [bare.id]: bare }, times, body);
    expect(v).toMatchObject({ order: "unverified-target", blocked: false });
  });

  it("checks a same-id rewrite only when it changes the claim", () => {
    const sameClaim = { ...oct, sourceSessions: [AUG], entities: ["log"] };
    expect(checkTimeOrder([{ entry: sameClaim, body: body() }], live, times, body)).toEqual([]);
    const rewritten = { ...oct, summary: "保留 7 天", sourceSessions: [AUG] };
    expect(checkTimeOrder([{ entry: rewritten, body: body() }], live, times, body)[0])
      .toMatchObject({ kind: "rewrite", order: "older", blocked: true });
    const bodyOnly = { ...oct, sourceSessions: [AUG] };
    expect(checkTimeOrder([{ entry: bodyOnly, body: "staging 日志保留 7 天。" }], live, times, body)[0])
      .toMatchObject({ kind: "rewrite", blocked: true });
  });

  it("ignores replacements of superseded or archived facts, and sees earlier items of the same batch", () => {
    const old = { ...oct, status: "superseded" as const };
    expect(checkTimeOrder([{ entry: late({}), body: "x" }], { [oct.id]: old }, times, body)).toEqual([]);
    const nov = entry("semantic/p/retention-nov", { sourceSessions: [NOV], summary: "保留 5 天" });
    const out = checkTimeOrder([{ entry: nov, body: "5" }, { entry: late({ supersedes: nov.id }), body: "7" }], {}, times, body);
    expect(out).toEqual([expect.objectContaining({ index: 1, targetId: nov.id, order: "older", blocked: true })]);
  });

  it("an unreadable stored body counts as a changed claim", () => {
    expect(claimChanged(oct, null, oct, "anything")).toBe(true);
    expect(claimChanged(oct, "保留 3 天\n", { ...oct, validFrom: "2026-10-01T00:00:00Z" }, "保留 3 天")).toBe(false);
  });
});

describe("observation-capped recency (A3)", () => {
  const times = new Map([[NOV, Date.parse("2026-11-20T09:00:00Z")], [AUG, Date.parse("2026-08-10T10:00:00Z")]]);
  const fact = entry("semantic/p/retention-nov", { sourceSessions: [NOV], updatedAt: "2026-11-20" });
  const lateAug = entry("semantic/p/retention-aug", { summary: "保留 7 天", sourceSessions: [AUG], updatedAt: "2026-12-01T10:00:00Z" });

  it("a late import keeps its observation time; unknown evidence keeps the write time", () => {
    expect(rankingTime(lateAug, times)).toBe(Date.parse("2026-08-10T10:00:00Z"));
    expect(rankingTime(fact, times)).toBe(Date.parse("2026-11-20"));
    expect(rankingTime(entry("semantic/p/x", { updatedAt: "2026-11-30" }), times)).toBe(Date.parse("2026-11-30"));
  });

  it("the late import no longer outranks the newer fact on recency", () => {
    const q = { project: "p", text: "staging 日志保留期", type: null, now: "2026-12-02" };
    const before = scoreMemories([fact, lateAug], q);
    expect(before[0].entry.id).toBe(lateAug.id); // without spool times the write date makes August look recent
    const after = scoreMemories([fact, lateAug], { ...q, sessionTimes: times });
    expect(after.map((s) => s.entry.id)).toEqual([fact.id, lateAug.id]);
    expect(after[0].score).toBeGreaterThan(after[1].score);
  });

  it("the primer's recency tiebreak uses the same capped time", () => {
    const facts = [{ ...fact, title: "B 十一月事实" }, { ...lateAug, title: "A 八月旧观察" }];
    const order = (md: string) => ["A 八月旧观察", "B 十一月事实"].sort((x, y) => md.indexOf(x) - md.indexOf(y));
    expect(order(renderPrimer("p", facts, { now: "2026-12-02" }))).toEqual(["A 八月旧观察", "B 十一月事实"]);
    expect(order(renderPrimer("p", facts, { now: "2026-12-02", sessionTimes: times }))).toEqual(["B 十一月事实", "A 八月旧观察"]);
  });
});
