import { describe, it, expect } from "vitest";
import { scoreMemories, scoreArchived, usedIds, type MemoryQuery } from "../../src/memory/score.js";
import type { MemoryEntry } from "../../src/memory/types.js";
import { codeSignals, codeSignalMatcher } from "../../src/memory/tokenize.js";

function e(over: Partial<MemoryEntry>): MemoryEntry {
  return {
    id: over.id ?? "x", type: over.type ?? "semantic", scope: over.scope ?? "project:p",
    project: over.project ?? "p", title: over.title ?? "", summary: over.summary ?? "",
    path: "memory/x.md", status: over.status ?? "active",
    confidence: over.confidence ?? 0.5, importance: over.importance ?? 1,
    createdAt: "2026-01-01", updatedAt: over.updatedAt ?? "2026-01-01",
    validFrom: null, validTo: over.validTo ?? null,
    sourceSessions: [], sourceCommits: [], sourceFiles: over.sourceFiles ?? [],
    supersedes: null, entities: over.entities ?? [], originDevice: null,
    accessCount: over.accessCount ?? 0, lastAccess: null,
  };
}

const Q = (over: Partial<MemoryQuery> = {}): MemoryQuery => ({
  project: "p", text: "", type: null, now: "2026-06-09", ...over,
});

describe("scoreMemories", () => {
  it("excludes superseded and expired entries", () => {
    const entries = [
      e({ id: "ok", title: "auth crash" }),
      e({ id: "old", title: "auth crash", status: "superseded" }),
      e({ id: "expired", title: "auth crash", validTo: "2026-01-01" }),
    ];
    const r = scoreMemories(entries, Q({ text: "auth" }));
    expect(r.map((x) => x.entry.id)).toEqual(["ok"]);
  });

  // Round-24: expiry was a RAW LEXICAL compare here, so an ISO TIMESTAMP validTo
  // sorted AFTER the plain `YYYY-MM-DD` now and a SAME-DAY-expiring entry stayed
  // recallable — while planArchival/memory-lint already called it expired. All the
  // expiry sites now normalize through the shared `calendarDate()` helper.
  it("excludes a SAME-DAY ISO TIMESTAMP validTo (matches planArchival/lint), keeps a future one", () => {
    const entries = [
      e({ id: "same-day", title: "auth crash", validTo: "2026-06-09T00:00:00Z" }),
      e({ id: "same-day-late", title: "auth crash", validTo: "2026-06-09T23:59:59Z" }),
      e({ id: "future", title: "auth crash", validTo: "2026-06-10T00:00:00Z" }),
    ];
    const r = scoreMemories(entries, Q({ text: "auth", now: "2026-06-09" }));
    expect(r.map((x) => x.entry.id)).toEqual(["future"]);
  });

  it("an UNPARSEABLE validTo is NOT treated as expired (it cannot be proven past)", () => {
    const entries = [
      e({ id: "garbage", title: "auth crash", validTo: "not-a-date" }),
      e({ id: "empty", title: "auth crash", validTo: "" }),
    ];
    const r = scoreMemories(entries, Q({ text: "auth" })).map((x) => x.entry.id).sort();
    expect(r).toEqual(["empty", "garbage"]);
  });

  it("keyword match in title/summary/entities raises score", () => {
    const entries = [
      e({ id: "match", title: "auth token crash", entities: ["AuthTokenView"] }),
      e({ id: "nomatch", title: "unrelated thing" }),
    ];
    const r = scoreMemories(entries, Q({ text: "auth crash" }));
    expect(r[0].entry.id).toBe("match");
    expect(r[0].whyRecalled).toContain("keyword");
  });

  it("a pure-Chinese query matches Chinese title/summary by adjacent-character pairs", () => {
    // The id tiebreak favours the distractor, so a zero keyword score can't pass.
    const entries = [
      e({ id: "a-export", title: "导出报表时合并重复行" }),
      e({ id: "b-import", title: "导入银行流水时按来源去重", summary: "去重键必须带上来源" }),
    ];
    const r = scoreMemories(entries, Q({ text: "导入去重" }));
    expect(r.map((x) => x.entry.id)).toEqual(["b-import", "a-export"]);
    expect(r[0].whyRecalled).toContain("keyword×2"); // 导入 + 去重; the spanning pair 入去 matches nothing
    expect(r[1].whyRecalled).not.toContain("keyword");
  });

  it("English words and identifiers tokenize as before, including next to Chinese", () => {
    const entries = [
      e({ id: "a-zh", title: "每批最多写五百行" }),
      e({ id: "b-ident", title: "MAX_BATCH_SIZE限制每批写入", summary: "parseAmount 和 SQLite 的变量上限" }),
    ];
    const r = scoreMemories(entries, Q({ text: "max_batch_size sqlite parseAmount" }));
    expect(r[0].entry.id).toBe("b-ident");
    expect(r[0].whyRecalled).toContain("keyword×3");
    expect(r[1].whyRecalled).not.toContain("keyword");
  });

  it("reads identifiers, error names, paths and backtick quotes as code signals, and nothing in plain prose", () => {
    expect(codeSignals("Why does `decideRetroGate` throw ENOENT in src/qa/score.ts when access_count or COLD_TOP_K hits a TypeError via SourceAdapter and index.qa.json?"))
      .toEqual(["decideretrogate", "enoent", "src/qa/score.ts", "access_count", "cold_top_k", "typeerror", "sourceadapter", "index.qa.json"]);
    expect(codeSignals("How does the ranking handle a plain English question? e.g. EDGE, EMPTY or ERROR pages.")).toEqual([]);
    expect(codeSignals("导入去重怎么做")).toEqual([]);
  });

  it("takes a lower-case error code, and stops a file name at a further extension but not at a full stop", () => {
    expect(codeSignalMatcher("enoent 导入失败")("ENOENT when 导入失败")).toBe(1);
    const hits = codeSignalMatcher("config.json docker-compose.yml");
    expect([hits("copy config.json.example and docker-compose.yml.example"), hits("edit config.json.")]).toEqual([0, 1]);
  });

  it("an entry with the query's exact code signal outranks a fresher one matching as many plain words", () => {
    // [query, code entry, plain entry]: both entries hit the same number of query words.
    const cases: [string, string, string][] = [
      ["decideRetroGate quiet close", "decideRetroGate quiet", "quiet close"],
      ["access_count reset rule", "access_count reset", "reset rule"],
      ["ENOENT spool import", "ENOENT spool", "spool import"],
      ["src/qa/score.ts tokenizer", "src/qa/score.ts tokenizer", "tokenizer for qa score ts src"],
      ["`npm run build` before release", "`npm run build` before release", "release build before npm run"],
    ];
    for (const [text, code, plain] of cases) {
      const r = scoreMemories([
        e({ id: "code", title: code, updatedAt: "2026-01-01" }),
        e({ id: "plain", title: plain, updatedAt: "2026-06-09" }),
      ], Q({ text }));
      expect(r.map((x) => x.entry.id), text).toEqual(["code", "plain"]);
      expect(r[0].whyRecalled, text).toContain("code×1");
    }
  });

  it("plain English, Chinese and empty queries rank exactly as before (no code bonus)", () => {
    const entries = [e({ id: "a", title: "ranking order notes" }), e({ id: "b", title: "导入银行流水时去重" })];
    const why = (text: string) => scoreMemories(entries, Q({ text })).map((x) => `${x.entry.id} ${x.whyRecalled}`);
    expect(why("How does ranking order work?")).toEqual(["a keyword×2 scope:project", "b scope:project"]);
    expect(why("导入时怎么去重")).toEqual(["b keyword×2 scope:project", "a scope:project"]);
    expect(why("")).toEqual(["a scope:project", "b scope:project"]);
  });

  it("scales a drifted memory by 0.7 and tags it, while a query naming it still finds it", () => {
    const entries = [e({ id: "old", title: "snapshot restore legacy steps", importance: 3 }), e({ id: "new", title: "snapshot restore steps" })];
    const plain = scoreMemories(entries, Q({ text: "snapshot restore steps" }));
    expect(plain[0]!.entry.id).toBe("old");
    const drifted = scoreMemories(entries, Q({ text: "snapshot restore steps", driftedIds: new Set(["old"]) }));
    const scoreOf = (list: typeof plain, id: string) => list.find((s) => s.entry.id === id)!;
    expect(scoreOf(drifted, "old").score).toBeCloseTo(scoreOf(plain, "old").score * 0.7, 5);
    expect(scoreOf(drifted, "old").whyRecalled).toContain("drifted");
    expect(scoreOf(drifted, "new")).toEqual(scoreOf(plain, "new"));
    expect(drifted[0]!.entry.id).toBe("new");
    expect(scoreMemories(entries, Q({ text: "legacy", driftedIds: new Set(["old"]) }))[0]!.entry.id).toBe("old");
  });

  it("same-project entries outrank other-project on equal text", () => {
    const entries = [
      e({ id: "mine", project: "p", scope: "project:p", title: "auth flow" }),
      e({ id: "theirs", project: "q", scope: "project:q", title: "auth flow" }),
    ];
    const r = scoreMemories(entries, Q({ project: "p", text: "auth" }));
    expect(r[0].entry.id).toBe("mine");
    expect(r[0].whyRecalled).toContain("scope");
  });

  it("global/user scope always eligible regardless of project", () => {
    const entries = [e({ id: "rule", scope: "global", project: null, title: "never npm publish" })];
    const r = scoreMemories(entries, Q({ project: "anything", text: "publish" }));
    expect(r.map((x) => x.entry.id)).toEqual(["rule"]);
  });

  it("file-path overlap with query files boosts + explains", () => {
    const entries = [
      e({ id: "f", title: "x", sourceFiles: ["src/sources/base.ts"] }),
      e({ id: "g", title: "x" }),
    ];
    const r = scoreMemories(entries, Q({ text: "", files: ["src/sources/base.ts"] }));
    expect(r[0].entry.id).toBe("f");
    expect(r[0].whyRecalled).toContain("file");
  });

  it("type filter restricts results", () => {
    const entries = [
      e({ id: "c", type: "core", title: "rule", scope: "global", project: null }),
      e({ id: "s", type: "semantic", title: "rule" }),
    ];
    const r = scoreMemories(entries, Q({ text: "rule", type: "core" }));
    expect(r.map((x) => x.entry.id)).toEqual(["c"]);
  });

  it("scores finite when optional numerics (accessCount/importance) are missing", () => {
    const bad = e({ id: "match", title: "auth token crash", entities: ["AuthTokenView"] });
    delete (bad as unknown as Record<string, unknown>).accessCount;
    delete (bad as unknown as Record<string, unknown>).importance;
    const r = scoreMemories([bad], Q({ text: "auth crash" }));
    expect(Number.isFinite(r[0].score)).toBe(true);
    expect(r[0].whyRecalled).toContain("keyword");
  });

  it("a missing-accessCount keyword match still outranks a non-match (NaN would scramble the sort)", () => {
    // Pre-fix, Math.min(undefined,5)=NaN poisoned `score`; NaN comparisons in the
    // sort dropped entries to insertion order, so a clear match could sink.
    const match = e({ id: "match", title: "auth crash", entities: ["X"] });
    delete (match as unknown as Record<string, unknown>).accessCount;
    const nomatch = e({ id: "nomatch", title: "totally unrelated topic" });
    const r = scoreMemories([nomatch, match], Q({ text: "auth crash" }));
    expect(r[0].entry.id).toBe("match");
    for (const s of r) expect(Number.isFinite(s.score)).toBe(true);
  });

  it("a keyword content match outranks a high-importance non-match (importance can't dominate)", () => {
    // Pre-fix, importance was added raw: importance:9 (+9) beat a single keyword
    // hit (+5). Capped at 3, a content match always wins.
    const hot = e({ id: "hot", title: "completely unrelated", importance: 9 });
    const match = e({ id: "match", title: "bookmark stuff", importance: 0 });
    const r = scoreMemories([hot, match], Q({ text: "bookmark" }));
    expect(r[0].entry.id).toBe("match");
  });

  it("caps the importance contribution at 3 (importance 10 scores the same as importance 3)", () => {
    const lo = e({ id: "imp3", importance: 3 });
    const hi = e({ id: "imp10", importance: 10 });
    const r = scoreMemories([lo, hi], Q());
    const sLo = r.find((x) => x.entry.id === "imp3")!.score;
    const sHi = r.find((x) => x.entry.id === "imp10")!.score;
    expect(sHi).toBe(sLo);
  });

  it("excludes archived from primary recall, but scoreArchived returns them", () => {
    const entries = [
      e({ id: "semantic/p/live", title: "vim keybindings", status: "active" }),
      e({ id: "semantic/p/cold", title: "vim keybindings", status: "archived" }),
    ];
    const q = Q({ text: "vim" });
    const primary = scoreMemories(entries, q);
    expect(primary.map((x) => x.entry.id)).toEqual(["semantic/p/live"]);
    const cold = scoreArchived(entries, q);
    expect(cold.map((x) => x.entry.id)).toEqual(["semantic/p/cold"]);
  });
});

// Round-19: the memory index is read LENIENTLY on every READ surface, so a
// parseable-but-malformed row (`entities: {}`, `sourceFiles: "x"`) reaches the
// ranker. `scoreArchived` feeds EVERY archived row straight in, so an unguarded
// `.join()`/`.filter()` meant ONE corrupt archived row could throw and break
// /memarium-recall + memory-query entirely — worse than the write-path cases,
// because recall is the primary user-facing read. Ranking must degrade, never abort.
describe("ranking tolerates malformed collection fields (read path never throws)", () => {
  const corrupt = (over: Partial<MemoryEntry>, bad: Record<string, unknown>): MemoryEntry => {
    const row = e(over);
    Object.assign(row as unknown as Record<string, unknown>, bad);
    return row;
  };

  it("scoreArchived ranks a corrupt archived row without throwing (entities:{} / sourceFiles:'x' / sourceCommits:5)", () => {
    const rows = [
      corrupt({ id: "semantic/p/bad-entities", title: "vim keybindings", status: "archived" }, { entities: {} }),
      corrupt({ id: "semantic/p/bad-files", title: "vim keybindings", status: "archived" }, { sourceFiles: "src/a.ts" }),
      corrupt({ id: "semantic/p/bad-commits", title: "vim keybindings", status: "archived" }, { sourceCommits: 5 }),
      corrupt({ id: "semantic/p/bad-missing", title: "vim keybindings", status: "archived" }, { entities: undefined, sourceFiles: null }),
      e({ id: "semantic/p/good", title: "vim keybindings", status: "archived" }),
    ];
    const q = Q({ text: "vim", files: ["src/a.ts"], commits: ["deadbeef"] });
    let cold: ReturnType<typeof scoreArchived> = [];
    expect(() => { cold = scoreArchived(rows, q); }).not.toThrow();
    // The well-formed archived row is still surfaced, and every score is finite.
    expect(cold.map((x) => x.entry.id)).toContain("semantic/p/good");
    for (const s of cold) expect(Number.isFinite(s.score)).toBe(true);
  });

  it("a row with no `id` at all cannot break the sort tiebreak", () => {
    // Equal-scoring rows fall through to the `id.localeCompare` tiebreak, which
    // throws on a row whose `id` key the lenient reader let through as missing.
    const rows = [
      e({ id: "semantic/p/good", title: "vim keybindings", status: "archived" }),
      corrupt({ title: "vim keybindings", status: "archived" }, { id: undefined }),
      e({ id: "semantic/p/also", title: "vim keybindings", status: "archived" }),
      e({ id: "semantic/p/third", title: "vim keybindings", status: "archived" }),
    ];
    expect(() => scoreArchived(rows, Q({ text: "vim" }))).not.toThrow();
  });

  it("scoreMemories is defensive the same way, and well-formed ordering/scores are UNCHANGED", () => {
    const a = e({ id: "a", title: "auth crash", sourceFiles: ["src/auth.ts"] });
    const b = e({ id: "b", title: "auth thing", entities: ["AuthTokenView"] });
    const c = e({ id: "c", title: "totally unrelated" });
    const q = Q({ text: "auth crash", files: ["src/auth.ts"] });

    // Keyword weights depend on the whole list, so the baseline holds a
    // well-formed twin of the corrupt row: the corrupt fields must act as empty.
    const baseline = scoreMemories([a, b, c, e({ id: "zbad", title: "auth crash" })], q)
      .filter((x) => x.entry.id !== "zbad").map((x) => [x.entry.id, x.score, x.whyRecalled]);

    const bad = corrupt({ id: "zbad", title: "auth crash" }, { entities: {}, sourceCommits: "abc" });
    let mixed: ReturnType<typeof scoreMemories> = [];
    expect(() => { mixed = scoreMemories([a, b, c, bad], q); }).not.toThrow();

    // Same rows, same scores, same relative order — the guard is a pure widening.
    expect(mixed.filter((x) => x.entry.id !== "zbad").map((x) => [x.entry.id, x.score, x.whyRecalled]))
      .toEqual(baseline);
  });

  it("ranks an empty query and malformed title/summary without throwing or matching their junk", () => {
    const rows = [corrupt({ id: "bad" }, { title: null, summary: { text: "x" } }), e({ id: "ok", title: "auth" })];
    expect(() => scoreMemories(rows, Q({ text: "" }))).not.toThrow();
    const r = scoreMemories(rows, Q({ text: "null object auth" }));
    expect(r.find((x) => x.entry.id === "bad")!.whyRecalled).not.toContain("keyword");
  });
});

// Round-20: round-19's leniency stopped malformed rows from THROWING, but it
// still RANKED a row whose `id` the lenient index reader let through as
// missing/empty. Such a row can never be acted on — `memory-unarchive <id>`
// needs an id, and every recall surface cites one — so in the cold path it
// would consume one of the three COLD_TOP_K slots, hide a valid archived match,
// and render a restore hint naming `undefined`. Id-less rows are now dropped
// from the ranked candidates on BOTH paths (an id-less hit is equally useless
// in primary recall). Still no throw.
describe("ranking drops rows with no usable id (round-20)", () => {
  const corrupt = (over: Partial<MemoryEntry>, bad: Record<string, unknown>): MemoryEntry => {
    const row = e(over);
    Object.assign(row as unknown as Record<string, unknown>, bad);
    return row;
  };
  const arch = (id: string) => e({ id, title: "vim keybindings", status: "archived" });

  it("scoreArchived EXCLUDES an id-less archived row and never throws", () => {
    const rows = [
      corrupt({ title: "vim keybindings", status: "archived" }, { id: undefined }),
      corrupt({ title: "vim keybindings", status: "archived" }, { id: "" }),
      corrupt({ title: "vim keybindings", status: "archived" }, { id: 7 }),
      arch("semantic/p/good"),
    ];
    let cold: ReturnType<typeof scoreArchived> = [];
    expect(() => { cold = scoreArchived(rows, Q({ text: "vim" })); }).not.toThrow();
    expect(cold.map((x) => x.entry.id)).toEqual(["semantic/p/good"]);
  });

  it("an id-less archived row cannot consume a cold-storage slot (valid matches still surface)", async () => {
    const { runColdPass, COLD_TOP_K } = await import("../../src/memory/cold-pass.js");
    // The malformed row scores identically to the valid ones; with the sort's
    // String(id ?? "") tiebreak, "" sorts FIRST — so pre-fix it took slot 1 and
    // pushed the third valid match out of the top-K window.
    const entries = {
      "semantic/p/idless": corrupt({ title: "vim keybindings", status: "archived" }, { id: undefined }),
      "semantic/p/a": arch("semantic/p/a"), "semantic/p/b": arch("semantic/p/b"),
      "semantic/p/c": arch("semantic/p/c"),
    };
    const q = Q({ text: "vim" });
    const cold = runColdPass({ entries, scored: [], query: q, sources: {} });
    expect(cold.length).toBe(COLD_TOP_K);
    expect(cold.map((c) => c.id)).toEqual(["semantic/p/a", "semantic/p/b", "semantic/p/c"]);
    for (const c of cold) expect(typeof c.id === "string" && c.id.length > 0).toBe(true);
  });

  it("scoreMemories drops an id-less ACTIVE row too, leaving healthy ranking untouched", () => {
    const a = e({ id: "a", title: "auth crash", sourceFiles: ["src/auth.ts"] });
    const b = e({ id: "b", title: "auth thing", entities: ["AuthTokenView"] });
    const q = Q({ text: "auth crash", files: ["src/auth.ts"] });
    const baseline = scoreMemories([a, b], q).map((x) => [x.entry.id, x.score, x.whyRecalled]);
    const idless = corrupt({ title: "auth crash" }, { id: "" });
    let mixed: ReturnType<typeof scoreMemories> = [];
    expect(() => { mixed = scoreMemories([a, b, idless], q); }).not.toThrow();
    expect(mixed.map((x) => [x.entry.id, x.score, x.whyRecalled])).toEqual(baseline);
  });
});

describe("usedIds — which content hits are recorded as used", () => {
  const h = (id: string, title: string, whyRecalled = "keyword×1") => ({ id, whyRecalled, title, summary: "", entities: [] as string[] });

  it("drops function words only on word boundaries, including ones split across segments", () => {
    expect(usedIds([h("pay", "统一下单接口签名")], "统一下单", 5)).toEqual(["pay"]); // 一下 inside 统一下单 stays
    expect(usedIds([h("pay", "统一下单"), h("font", "怎么修改字体")], "如何统一下单", 5)).toEqual(["pay"]);
    expect(usedIds([h("db", "数据库恢复步骤"), h("font", "怎么才能修改字体")], "怎么才能恢复数据库", 5)).toEqual(["db"]);
    expect(usedIds([h("backup", "备份"), h("promo", "有没有优惠")], "有没有备份", 5)).toEqual(["backup"]); // 有|没有
  });

  it("needs two of the query's Chinese pairs, or its only one", () => {
    expect(usedIds([h("db", "数据库恢复步骤"), h("font", "恢复字体设置")], "怎么才能恢复数据库", 5)).toEqual(["db"]);
    expect(usedIds([h("dedup", "重复导入时去重")], "去重", 5)).toEqual(["dedup"]);
  });

  it("beside an English word a lone pair counts only for a memory the query names", () => {
    expect(usedIds([h("db", "SQLite 快照恢复步骤"), h("font", "恢复字体设置")], "SQLite 怎么恢复", 5)).toEqual(["db"]);
    expect(usedIds([h("ui", "按钮动画是怎么做的")], "SQLite 是怎么做的", 5)).toEqual([]);
    expect(usedIds([h("dedup", "去重"), h("font", "TODO：修改字体")], "TODO：去重", 5)).toEqual(["dedup", "font"]);
    expect(usedIds([{ ...h("rules", "流水归并规则"), entities: ["去重"] }], "TODO：去重", 5)).toEqual(["rules"]);
    expect(usedIds([h("grammar", "现在时")], "现在时", 5)).toEqual(["grammar"]); // 现在 is a function word
  });

  it("names a memory only by the whole query, a labelled topic or a quote", () => {
    const ui = (title: string, entities: string[] = []) => ({ ...h("ui", title), entities });
    expect(usedIds([h("gold", "PostgreSQL 连接池重连"), ui("测试")], "为什么 PostgreSQL 连接池偶尔超时，应该怎样测试重连逻辑？", 5)).toEqual(["gold"]);
    expect(usedIds([ui("测试")], "CPU 使用量需要先预测，试运行后怎么导出结果？", 5)).toEqual([]);
    expect(usedIds([ui("广告点击报表", ["数据"])], "SQLite 数据库的快照损坏后，怎样恢复订单记录？", 5)).toEqual([]);
    expect(usedIds([ui("日历组件", ["现在"])], "现在怎样排查支付失败？", 5)).toEqual([]);
    expect(usedIds([ui("测试")], "请查标题为「测试」的那条记忆", 5)).toEqual(["ui"]);
    expect(usedIds([ui("显示器色温校准", ["测试"])], "请查实体名为『测试』的那条记忆", 5)).toEqual(["ui"]);
  });

  it("compares whole, properly paired quotations with the name as written", () => {
    const marks = [["「", "」"], ["『", "』"], ["“", "”"], ["‘", "’"], ["《", "》"], ['"', '"'], ["'", "'"], ["`", "`"]];
    for (const [l, r] of marks) {
      expect(usedIds([h("ui", "测试")], `请查标题为${l}测试${r}的那条记忆`, 5)).toEqual(["ui"]);
      expect(usedIds([h("ui", "测试")], `请查标题为${l} 测试 ${r}的那条记忆`, 5)).toEqual(["ui"]);
      expect(usedIds([h("ui", "测试")], `请用${l}主库${r}测试${l}备库${r}的故障切换`, 5)).toEqual([]);
    }
    expect(usedIds([h("ui", "测试")], "请查标题为「测试仪」的那条记忆", 5)).toEqual([]);
    expect(usedIds([h("ui", "测试")], "请查标题为「测 试」的那条记忆", 5)).toEqual([]);
    expect(usedIds([h("faq", "回滚？")], "请查标题为「回滚？」的那条记忆", 5)).toEqual(["faq"]);
    expect(usedIds([h("faq", "回滚？")], "请查标题为「回滚」的那条记忆", 5)).toEqual([]);
  });

  it("only TODO and FIXME label a topic", () => {
    expect(usedIds([h("dedup", "去重")], "fixme: 去重", 5)).toEqual(["dedup"]);
    expect(usedIds([h("font", "恢复")], "SQLite：恢复", 5)).toEqual([]);
    expect(usedIds([h("dedup", "去重")], "ticket-123: 去重", 5)).toEqual([]);
  });

  it("an ASCII word, file or commit hit counts, within the first `limit` hits", () => {
    expect(usedIds([h("font", "怎么调整字体", "keyword×1 file×1")], "SQLite 怎么恢复", 5)).toEqual(["font"]);
    expect(usedIds([h("todo", "TODO：修改字体"), h("ledger", "修复重复入账")], "TODO：修复重复入账", 5)).toEqual(["todo", "ledger"]);
    expect(usedIds([h("a", "widget a"), h("b", "widget b")], "widget", 1)).toEqual(["a"]);
  });
});

describe("keyword weighting (IDF over the ranked list, mild length norm)", () => {
  it("lets a rare word outweigh a common one at the same hit count", () => {
    const common = Array.from({ length: 6 }, (_, i) => e({ id: `common-${i}`, title: `memory note ${i}` }));
    const r = scoreMemories([...common, e({ id: "rare", title: "sqlite note" })], Q({ text: "sqlite memory" }));
    expect(r[0]!.entry.id).toBe("rare");
    expect(r[0]!.whyRecalled).toContain("keyword×1");
    expect(r[1]!.whyRecalled).toContain("keyword×1");
  });
  it("keeps five points per hit, on the hit base, when every matched word is equally rare (one entry)", () => {
    const [only] = scoreMemories([e({ id: "only", title: "auth crash" })], Q({ text: "auth crash" }));
    expect(only!.score).toBeCloseTo(3.1 + 2 * 5 + 4 + 1); // base, two hits, same project, importance 1
  });
  it("ranks an empty list and entries without text to finite scores", () => {
    expect(scoreMemories([], Q({ text: "auth" }))).toEqual([]);
    const r = scoreMemories([e({ id: "a" }), e({ id: "b", title: "auth" })], Q({ text: "auth crash" }));
    expect(r.map((x) => x.entry.id)).toEqual(["b", "a"]);
    expect(r.every((x) => Number.isFinite(x.score))).toBe(true);
  });
  it("keeps any keyword hit above the importance cap, however common its words", () => {
    const common = Array.from({ length: 6 }, (_, i) => e({ id: `common-${i}`, title: `memory note ${i}`, importance: 0 }));
    const vip = e({ id: "vip", title: "unrelated", importance: 10 });
    const ids = scoreMemories([...common, e({ id: "rare", title: "sqlite" }), vip], Q({ text: "sqlite memory" })).map((x) => x.entry.id);
    expect(ids.indexOf("common-0")).toBeLessThan(ids.indexOf("vip"));
  });
  it("prefers the entry dense in matches over a long one with the same hits", () => {
    const long = e({ id: "a-long", title: "sqlite recovery", summary: "plus a long tail of other release notes and setup steps" });
    const r = scoreMemories([long, e({ id: "b-short", title: "sqlite recovery" })], Q({ text: "sqlite recovery" }));
    expect(r.map((x) => x.entry.id)).toEqual(["b-short", "a-long"]);
  });
});
