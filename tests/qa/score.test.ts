import { describe, it, expect } from "vitest";
import { scoreQa } from "../../src/qa/score.js";
import type { QaEntry } from "../../src/qa/types.js";

function e(over: Partial<QaEntry>): QaEntry {
  return { id: over.id ?? "qa/p/x", scope: over.scope ?? "project:p", project: over.project ?? "p",
    question: over.question ?? "q", answerSummary: over.answerSummary ?? "a", kind: over.kind ?? "operational",
    tags: over.tags ?? [], sources: [], sourceMemoryIds: [], sourceSessions: [], relatedEntities: [],
    path: "memory/qa/p/x.md", createdAt: "2026-06-11", updatedAt: over.updatedAt ?? "2026-06-11" };
}

describe("scoreQa", () => {
  const now = "2026-06-11";

  it("matches on question + answerSummary + tags overlap", () => {
    const hit = e({ id: "qa/p/build", question: "How do I build the project", answerSummary: "run npm build", tags: ["build"] });
    const miss = e({ id: "qa/p/test", question: "How do I test", answerSummary: "run vitest", tags: ["test"] });
    const out = scoreQa([hit, miss], { project: "p", text: "build", kind: null, now });
    expect(out[0].entry.id).toBe("qa/p/build");
    expect(out[0].score).toBeGreaterThan(out[1].score);
  });

  it("excludes project-scoped entries from other projects when cwd project set", () => {
    const other = e({ id: "qa/q/x", scope: "project:q", project: "q" });
    const out = scoreQa([other], { project: "p", text: "", kind: null, now });
    expect(out).toHaveLength(0);
  });

  it("includes global/user scope regardless of project", () => {
    const g = e({ id: "qa/_global/g", scope: "global", project: null });
    const out = scoreQa([g], { project: "p", text: "", kind: null, now });
    expect(out).toHaveLength(1);
  });

  it("filters by kind when provided", () => {
    const a = e({ id: "qa/p/a", kind: "decision" });
    const b = e({ id: "qa/p/b", kind: "troubleshooting" });
    const out = scoreQa([a, b], { project: "p", text: "", kind: "decision", now });
    expect(out.map((x) => x.entry.id)).toEqual(["qa/p/a"]);
  });

  it("future updatedAt does NOT get max recency boost", () => {
    const future = e({ id: "qa/p/future", updatedAt: "2030-01-01" });
    const recent = e({ id: "qa/p/recent", updatedAt: now });
    const out = scoreQa([future, recent], { project: "p", text: "", kind: null, now });
    // recent should rank >= future; future must not outrank recent purely on recency
    const futureScore = out.find((x) => x.entry.id === "qa/p/future")!.score;
    const recentScore = out.find((x) => x.entry.id === "qa/p/recent")!.score;
    expect(futureScore).toBeLessThanOrEqual(recentScore);
  });

  it("recent entry ranks above old entry (same text/scope)", () => {
    const old = e({ id: "qa/p/old", updatedAt: "2026-01-01" });
    const recent = e({ id: "qa/p/recent", updatedAt: now });
    const out = scoreQa([old, recent], { project: "p", text: "", kind: null, now });
    expect(out[0].entry.id).toBe("qa/p/recent");
  });

  it("project-scoped entries from ANY project included when q.project === null", () => {
    const other = e({ id: "qa/q/x", scope: "project:q", project: "q" });
    const out = scoreQa([other], { project: null, text: "", kind: null, now });
    expect(out).toHaveLength(1);
  });

  it("sorts by score desc, tiebreaks by id asc", () => {
    const entries = [
      e({ id: "qa/p/b", scope: "global", project: null }),
      e({ id: "qa/p/a", scope: "global", project: null }),
    ];
    const out = scoreQa(entries, { project: "p", text: "", kind: null, now });
    expect(out[0].entry.id).toBe("qa/p/a");
  });

  it("a pure-Chinese query matches Chinese questions by adjacent-character pairs", () => {
    // The id tiebreak favours the distractor, so a zero text score can't pass.
    const local = e({ id: "qa/p/z-local", question: "怎么在本地把 Societas 跑起来（不依赖 Azure 登录）？", answerSummary: "用 docker compose 起前后端" });
    const release = e({ id: "qa/p/a-release", question: "发版流程是什么", answerSummary: "打 tag 后推送" });
    const out = scoreQa([release, local], { project: "p", text: "本地跑起来要登录吗", kind: null, now });
    expect(out.map((x) => x.entry.id)).toEqual(["qa/p/z-local", "qa/p/a-release"]);
    expect(out[0].whyMatched).toContain("text×4"); // 本地 跑起 起来 登录
    expect(out[1].whyMatched).not.toContain("text");
  });

  it("an answer with the query's exact error name outranks a fresher one matching as many plain words", () => {
    const code = e({ id: "qa/p/code", question: "TypeError when parsing", updatedAt: "2026-01-01" });
    const plain = e({ id: "qa/p/plain", question: "when parsing frontmatter" });
    const out = scoreQa([plain, code], { project: "p", text: "TypeError when parsing frontmatter", kind: null, now });
    expect(out.map((x) => x.entry.id)).toEqual(["qa/p/code", "qa/p/plain"]);
    expect(out[0].whyMatched).toBe("text×3 code×1 scope:project");
  });
});
