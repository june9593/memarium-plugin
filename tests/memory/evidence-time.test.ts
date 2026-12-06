import { describe, it, expect, afterEach } from "vitest";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import {
  SessionTimes, affectedRows, checkOverlaySupersedes, checkTimeOrder, claimChanged, combinedVersion, effectiveEntry, evidenceOf,
  factVersion, loadSessionTimes, newEvidence, rankingTime, rowVersions, type FactState,
} from "../../src/memory/evidence-time.js";
import { scoreMemories } from "../../src/memory/score.js";
import { renderPrimer } from "../../src/memory/primer.js";
import type { MemoryEntry } from "../../src/memory/types.js";
import { SESSION_ID_PREFIX_MIN } from "../../src/memory/known-sessions.js";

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
  for (const [id, at, project = "p", tool = "claude"] of rows) t.add({ key: `${tool}:${id}`, sessionId: id, shortId: null, project, at: Date.parse(at) });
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
    expect(t.size).toBe(4); // identities: a row without a valid time still counts, a malformed one does not
    expect(t.resolve(OCT, "p")?.at).toBe(Date.parse("2026-10-01T09:30:00Z"));
    expect(t.resolve(AUG, "p")?.at).toBe(Date.parse("2026-08-10T10:00:00Z"));
    expect(t.resolve(NOV, "p")).toMatchObject({ at: null });
    expect(t.resolve("future-session-0000", "p")).toMatchObject({ at: null });
    expect(t.resolve("other-session-id-0001", "p")).toBeNull();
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

describe("REVIEW-3922: session identity and scope", () => {
  it("a session the aggregated index carries past the device's stale copy takes the later time", () => {
    const { repo, overlay } = repoWith({ [`claude:${OCT}`]: row(OCT, AT[AUG]!) }, { [`claude:${OCT}`]: { ...row(OCT, AT[OCT]!), originDevice: "laptop" } });
    const t = loadSessionTimes(repo, { nowMs: NOW, overlayRoot: overlay });
    expect(t.resolve(OCT, "p")?.at).toBe(Date.parse(AT[OCT]!));
    // An overlay fact citing it is protected against a September change.
    const SEP = "0d9e8f7a-1111-4b2c-8d3e-000000000005";
    t.add({ key: `claude:${SEP}`, sessionId: SEP, shortId: null, project: "p", at: Date.parse("2026-09-06T09:00:00Z") });
    const fact = entry("semantic/p/retention", { sourceSessions: [OCT] });
    const s = { ...state([], t, [fact]) };
    expect(checkTimeOrder([{ entry: { ...fact, summary: "保留 7 天", sourceSessions: [SEP] }, body: "七天" }], s)[0])
      .toMatchObject({ order: "not-newer", blocked: true });
  });

  it("two tools sharing a bare id in one project are ambiguous even when one time is invalid", () => {
    const { repo } = repoWith({ [`claude:${AUG}`]: row(AUG, AT[DEC]!), [`codex:${AUG}`]: row(AUG, "1970-01-01T00:00:00Z", "p", "codex") });
    const t = loadSessionTimes(repo, { nowMs: NOW, overlayRoot: null });
    expect(t.resolve(AUG, "p")).toBeNull();
    expect(evidenceOf({ id: "semantic/p/x", sourceSessions: [AUG], project: "p", scope: "project:p" }, t).observedAt).toBeNull();
  });

  it("an entry without project or scope resolves sessions in the project its id names, as it is persisted", () => {
    const t = times([[AUG, AT[DEC]!, "other-project"]]);
    const bare = { id: "semantic/p/x", sourceSessions: [AUG] } as unknown as MemoryEntry;
    expect(evidenceOf({ ...bare, project: undefined as never, scope: undefined as never }, t).observedAt).toBeNull();
    expect(evidenceOf({ ...bare, id: "semantic/other-project/x", project: undefined as never, scope: undefined as never }, t).observedAt)
      .toBe(Date.parse(AT[DEC]!));
  });

  it("a legacy Codex short id resolves by the short id the index recorded, only when unique", () => {
    const uuid = "019a7f3e-5b2c-7d41-9e8f-1a2b3c4d5e6f";
    const t = new SessionTimes();
    t.add({ key: `codex:${uuid}`, sessionId: uuid, shortId: "3c4d5e6f", project: "p", at: Date.parse(AT[OCT]!) });
    expect(t.resolve("3c4d5e6f", "p")?.key).toBe(`codex:${uuid}`); // a tail: no prefix relation to the full id
    t.add({ key: "codex:019a7f3e-0000-7000-8000-00003c4d5e6f", sessionId: "019a7f3e-0000-7000-8000-00003c4d5e6f", shortId: "3c4d5e6f", project: "p", at: 1 });
    expect(new SessionTimes().resolve("3c4d5e6f", "p")).toBeNull();
    expect(t.resolve("3c4d5e6f", "p")).toBeNull();
  });
});

describe("REVIEW-3922: restatements, cross-device supersedes and review versions", () => {
  it("a same-value, same-scope dedup with no receipts on either side loses nothing and is allowed", () => {
    const bare = entry("semantic/p/bare", { sourceSessions: [] });
    const dedup = { ...bare, id: "semantic/p/bare-renamed", supersedes: bare.id };
    expect(checkTimeOrder([{ entry: dedup, body: BODY }], state([bare]))).toEqual([]);
    expect(checkTimeOrder([{ entry: { ...dedup, sourceSessions: [AUG] }, body: BODY }], state([bare]))[0]).toMatchObject({ blocked: true });
    expect(checkTimeOrder([{ entry: { ...dedup, scope: "global", project: null }, body: BODY }], state([bare]))[0])
      .toMatchObject({ order: "unverified-target", blocked: true }); // moving scope is a change, not a dedup
  });

  it("a local write of an overlay fact keeps the overlay copy's receipts in the effective state", () => {
    const remote = entry("semantic/p/retention", { sourceSessions: [OCT] });
    const s: FactState = { ...state([], times(), [remote]), overlay: { [remote.id]: remote } };
    const meta = { ...remote, sourceSessions: [AUG] };
    const seven = { ...remote, summary: "保留 7 天", sourceSessions: [NOV] }; // November is newer than the merged October receipt
    const out = checkTimeOrder([{ entry: meta, body: BODY }, { entry: seven, body: "七天" }], s);
    expect(out).toEqual([expect.objectContaining({ index: 1, order: "newer" })]);
    expect(out[0]!.target.sessions.sort()).toEqual([AUG, OCT].sort());
    const sep = checkTimeOrder([{ entry: meta, body: BODY }, { entry: { ...seven, sourceSessions: [AUG] }, body: "七天" }], s);
    expect(sep[0]).toMatchObject({ index: 1, order: "no-new-evidence", blocked: true });
    expect(effectiveEntry(meta, undefined, remote).sourceSessions.sort()).toEqual([AUG, OCT].sort());
  });

  it("flags a different-id supersede of a fact readers see from the overlay, not a same-id change", () => {
    const remote = entry("semantic/p/retention", { sourceSessions: [OCT] });
    const s: FactState = { ...state([], times(), [remote]), sources: { [remote.id]: "overlay" } };
    const other = entry("semantic/p/retention-dec", { summary: "保留 4 天", sourceSessions: [DEC], supersedes: remote.id });
    expect(checkOverlaySupersedes([{ entry: other, body: "4" }], s)).toEqual([{ index: 0, itemId: other.id, targetId: remote.id }]);
    expect(checkOverlaySupersedes([{ entry: { ...remote, summary: "保留 4 天", sourceSessions: [DEC] }, body: "4" }], s)).toEqual([]);
    expect(checkOverlaySupersedes([{ entry: { ...remote, sourceSessions: [OCT, DEC] }, body: BODY }, { entry: other, body: "4" }], s)).toEqual([]);
  });

  it("the review version covers the entry's own row and the row it supersedes", () => {
    const a = entry("semantic/p/a", { status: "superseded", sourceSessions: [OCT] });
    const b = entry("semantic/p/b", { summary: "保留 5 天", sourceSessions: [NOV], supersedes: a.id });
    const proposal = { ...b, summary: "保留 7 天", sourceSessions: [AUG] };
    expect(affectedRows(proposal)).toEqual([a.id, b.id]);
    const before = combinedVersion(rowVersions(state([a, b]), proposal));
    expect(combinedVersion(rowVersions(state([a, { ...b, summary: "保留 4 天" }]), proposal))).not.toBe(before);
    expect(combinedVersion(rowVersions(state([{ ...a, status: "active" }, b]), proposal))).not.toBe(before);
    expect(combinedVersion(rowVersions(state([a, b]), proposal))).toBe(before);
  });
});

describe("copies of one session: a fact's bound vs. a candidate's proof", () => {
  it("a candidate proves only what this device recorded of a session; a fact is bounded by the latest copy", () => {
    const { repo, overlay } = repoWith(
      { [`claude:${NOV}`]: row(NOV, AT[AUG]!) },                                         // this device saw the session until August
      { [`claude:${NOV}`]: { ...row(NOV, AT[DEC]!), originDevice: "laptop" }, [`claude:${OCT}`]: { ...row(OCT, AT[OCT]!), originDevice: "laptop" } },
    );
    const t = loadSessionTimes(repo, { nowMs: NOW, overlayRoot: overlay });
    const fact = entry("semantic/p/retention", { sourceSessions: [OCT] });
    const s = state([], t, [fact]);
    const change = { ...fact, summary: "保留 7 天", sourceSessions: [NOV] };
    expect(checkTimeOrder([{ entry: change, body: "七天" }], s)[0])
      .toMatchObject({ order: "not-newer", blocked: true, item: { observedAt: AT[AUG] } });  // not the December continuation
    // The same session as the fact's own receipt is bounded by its latest copy.
    expect(evidenceOf({ ...fact, sourceSessions: [NOV] }, t).observedAt).toBe(Date.parse(AT[DEC]!));
  });

  it("a later local observation still proves the change; an invalid local copy proves nothing", () => {
    const fact = entry("semantic/p/retention", { sourceSessions: [OCT] });
    const change = { ...fact, summary: "保留 7 天", sourceSessions: [NOV] };
    const ok = repoWith({ [`claude:${NOV}`]: row(NOV, AT[DEC]!) }, { [`claude:${OCT}`]: row(OCT, AT[OCT]!) });
    expect(checkTimeOrder([{ entry: change, body: "七天" }], state([], loadSessionTimes(ok.repo, { nowMs: NOW, overlayRoot: ok.overlay }), [fact]))[0])
      .toMatchObject({ order: "newer", blocked: false });
    const bad = repoWith({ [`claude:${NOV}`]: row(NOV, "garbage") }, { [`claude:${NOV}`]: row(NOV, AT[DEC]!), [`claude:${OCT}`]: row(OCT, AT[OCT]!) });
    expect(checkTimeOrder([{ entry: change, body: "七天" }], state([], loadSessionTimes(bad.repo, { nowMs: NOW, overlayRoot: bad.overlay }), [fact]))[0])
      .toMatchObject({ order: "no-new-evidence", blocked: true });
  });
});

describe("prefix lookup index", () => {
  type Row = { key: string };
  /** candidates() as it was before the index: a scan of every stored sessionId. */
  function scanCandidates(t: SessionTimes, id: string): string[] {
    const byId = (t as any).byId as Map<string, Row[]>, byShort = (t as any).byShort as Map<string, Row[]>;
    let rows = byId.get(id) ?? [];
    if (rows.length === 0) {
      const found = new Set<Row>(byShort.get(id) ?? []);
      if (id.length >= SESSION_ID_PREFIX_MIN) {
        for (const [sid, list] of byId) {
          if (sid.length >= SESSION_ID_PREFIX_MIN && (sid.startsWith(id) || id.startsWith(sid))) for (const r of list) found.add(r);
        }
      }
      rows = [...found];
    }
    return rows.map((r) => r.key);
  }
  const keys = (t: SessionTimes, id: string) => ((t as any).candidates(id) as Row[]).map((r) => r.key);
  const add = (t: SessionTimes, id: string, o: { tool?: string; shortId?: string | null; project?: string | null; origin?: "local" | "aggregated" } = {}) =>
    t.add({ key: `${o.tool ?? "claude"}:${id}`, sessionId: id, shortId: o.shortId ?? null, project: o.project === undefined ? "p" : o.project, at: NOW }, o.origin);

  it("resolves exact, short, both prefix directions and project-disambiguated ids", () => {
    const t = new SessionTimes();
    add(t, "abcdef12-0000-4000-8000-000000000001", { project: "p" });
    add(t, "abcdef12-0000-4000-8000-000000000002", { project: "q" });
    add(t, "019f0000-1111-7000-8000-0000aaaabbbb", { tool: "codex", shortId: "aaaabbbb" });
    add(t, "c0ffee42", { project: "p" }); // a legacy short sessionId
    expect(t.resolve("abcdef12-0000-4000-8000-000000000001", null)?.key).toBe("claude:abcdef12-0000-4000-8000-000000000001");
    expect(t.resolve("aaaabbbb", null)?.key).toBe("codex:019f0000-1111-7000-8000-0000aaaabbbb");   // recorded shortId
    expect(t.resolve("019f0000-1111", null)?.key).toBe("codex:019f0000-1111-7000-8000-0000aaaabbbb"); // cited id is a prefix
    expect(t.resolve("c0ffee42-9999-4000-8000-000000000003", null)?.key).toBe("claude:c0ffee42");    // stored id is a prefix
    expect(t.resolve("abcdef12", null)).toBeNull();                                                   // two sessions match
    expect(t.resolve("abcdef12", "q")?.key).toBe("claude:abcdef12-0000-4000-8000-000000000002");      // the project picks one
    expect(t.resolve("abcdef1", null)).toBeNull();                                                    // below the prefix minimum
    const before = t.scans;
    t.resolve("abcdef12", "p"); t.resolve("abcdef1", null);
    expect(t.scans).toBe(before); // memoized ids and ids below the minimum do not count again
  });

  it("returns what a scan of every session returns, in the same order, as rows keep arriving", () => {
    let seed = 20261206;
    const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    const pick = <T,>(a: readonly T[]) => a[Math.floor(rnd() * a.length)]!;
    const hex = (n: number) => Array.from({ length: n }, () => pick("0123456789abcdef".split(""))).join("");
    const stems = ["aaaa1111", "aaaa1112", "aaaa111", "bbbb2222", hex(8), hex(8)];
    const t = new SessionTimes();
    const ids: string[] = [];
    let queries = 0;
    for (let phase = 0; phase < 4; phase++) {
      for (let i = 0; i < 80; i++) {
        const stem = pick(stems);
        const id = pick([`${stem}-${hex(4)}-${hex(4)}`, stem, `${stem}${hex(2)}`, `${stem}-${hex(4)}`, hex(3)]);
        ids.push(id);
        add(t, id, { tool: pick(["claude", "claude", "codex", "copilot"]), shortId: pick([null, id.slice(0, 8), id.slice(-8), hex(8)]),
          project: pick(["p", "q", null]), origin: pick(["local", "aggregated"] as const) });
      }
      const probes = [...ids, ...ids.map((id) => id.slice(0, 8)), ...ids.map((id) => id.slice(0, 10)), ...ids.map((id) => `${id}-x`),
        ...ids.map((id) => id.slice(0, 7)), ...stems, hex(12), hex(8), "aaaa1111-"];
      for (const id of probes) {
        queries++;
        expect(keys(t, id)).toEqual(scanCandidates(t, id));
        for (const project of [null, "p", "q"]) {
          const rows = scanCandidates(t, id).filter((k) => project === null || (t as any).byKey.get(k).project === project);
          expect(t.resolve(id, project)?.key ?? null).toBe(rows.length === 1 ? rows[0] : null);
        }
      }
    }
    expect(queries).toBeGreaterThan(1500);
  });
});
