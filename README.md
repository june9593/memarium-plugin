# memarium — a local, auditable **Memory OS** for AI coding agents

[English](#english) · [中文](#中文)

**📖 Project page:** https://june9593.github.io/memarium-plugin/ · **npm CLI (optional sync):** https://github.com/june9593/memarium

> memarium turns your AI coding sessions into a **durable, typed, queryable memory** that every future session starts from — not just a log of what happened, but a layered *Memory OS*: typed memory, an entity wiki, distilled Q&A, health linting, a human-review gate for long-term memory, and a CI scorer regression eval harness.
>
> **Markdown-first. Local. Git-syncable. Fully auditable.** No cloud, no vector database, and **no LLM in the storage/retrieval layer** — all writing happens in-session via skills; the CLI is pure I/O.

---

## Architecture at a glance

**Digest → memory → recall** (how a session becomes context the next session starts with):

```mermaid
flowchart LR
  subgraph Sources
    A[Claude Code sessions]
    B[VS Code Copilot Chat]
    C[Codex Desktop + CLI]
  end
  A & B & C -->|extract| SP[raw_sessions/*.md<br/>spool]
  SP -->|/memarium digest<br/>in-session agent| D{Distill}
  D --> M[typed memory<br/>4 types incl. episodic]
  D --> E[entity wiki]
  D --> Q[distilled Q&A]
  M & E & Q --> IDX[(.memarium/index.*.json)]
  IDX -->|SessionStart hook| P[project primer<br/>auto-loaded]
  IDX -->|/memarium-recall · /memarium-context| R[ranked recall<br/>IDF-weighted lexical match<br/>code symbols · CJK pairs]
  P -.->|framed, collapsed on re-import| SP
  R -.-> SP
```

**The memory-PR gate** (v4 self-evolution — protected long-term memory cannot change without review):

```mermaid
flowchart TD
  X[digest / consolidation wants to change memory] --> G{gated change?<br/>core / pinned, or edits or supersedes<br/>a core / procedural / pinned one}
  G -->|no| W[memory-write → live]
  G -->|yes| PP[memory-propose<br/>→ local review queue]
  PP --> DI[memory-diff<br/>human reviews the diff]
  DI -->|approve| AP[memory-approve<br/>→ apply live + refresh primer]
  DI -->|reject| RJ[memory-reject → discard]
```

---

## English

### What it is

A Claude Code plugin that gives an AI coding agent **long-term memory it can trust**. It imports sessions from Claude Code, VS Code Copilot Chat, Codex Desktop, and interactive Codex CLI. Run `/memarium` to digest them into a per-project typed memory store; a SessionStart hook then auto-loads a compact *primer* so every new session begins already knowing the project's rules, setup, facts, and gotchas — instead of re-deriving them every time.

Self-contained: no extra CLI required, no cloud service, your data stays local and human-readable.

**Alongside Claude Code's auto memory.** Claude Code's built-in auto memory (on by default) keeps notes Claude writes for itself in `~/.claude/projects/<project>/memory/`, on one machine. memarium does not replace it, and the two run side by side. memarium adds cross-device sync through your own Git repo (with the optional CLI), one store for Claude Code, Copilot Chat, and Codex history, and two checks that are on by default: changes to protected memory (`core`, `pinned`, edits to an existing `procedural`, and trust elevation) wait for your approval while a new `procedural` is written directly, and a direct update to an ordinary current fact must cite verified session evidence newer than what the fact already cites; without it, the change can be queued for review instead.

### Install

Requires Node.js 20 or later on `PATH`: the hooks and skills run the bundled CLI with `node`.

```text
/plugin marketplace add june9593/memarium-plugin
/plugin install memarium
```

Open any Claude Code session and run `/memarium` to digest your local Claude Code, Copilot Chat, and Codex sessions; a new session afterward auto-loads the project primer.

### The Memory OS (built in layers)

| Layer | What it adds |
|---|---|
| **v1 — typed memory** | Four memory types (`core` / `semantic` / `episodic` / `procedural`), a per-project **primer**, a JSON index, and a relevance scorer. |
| **v2 — primer + entities** | A **SessionStart hook** that auto-injects the primer; an **entity wiki** (one living page per file / symbol / API / concept / person). |
| **qa — distilled Q&A** | A `qa/` answer layer: durable question→answer pairs (compound questions, troubleshooting conclusions, decision rationale, operational routes). |
| **v3 — lint + consolidation** | `memory-lint`, a read-only health check (expired / dangling-supersede / duplicate-like / missing-provenance / stale), plus a conservative consolidation step at digest time. |
| **v4 — self-evolution gate** | A **"memory-PR"** flow: changes to long-term `core` / pinned memory, or edits to an existing `procedural`, can't be written directly (a new `procedural` can) — the agent must `memory-propose`; a human reviews with `memory-diff` and applies with `memory-approve` (or `memory-reject`). One bad summary can't silently poison long-term behavior. A change to what a current fact says (via `supersedes`, or a rewrite of its id) goes live only when it cites a session the fact does not cite, observed after all of the fact's evidence: observation times come from the session indexes, never from `validFrom`, write dates or session ids. An older or unverified change — including any change to a fact whose evidence time is unknown — is refused by `memory-write` and can be queued with `memory-propose`; each target holds one pending proposal, and approval asks to confirm a target that changed after queuing. |
| **v5 — retrieval eval** | A deterministic, LLM-free **scorer regression suite** (LongMemEval-style fixtures) that locks the scorer's behavior against a hand-authored corpus in CI — a guardrail against scorer regressions, *not* a held-out recall benchmark — with zero runtime footprint. Retrieval is also measured outside CI; see [Retrieval & runtime numbers](#retrieval--runtime-numbers). |

### 0.24 highlights

- **Source anchors (0.24.0).** A memory can carry optional `evidence` anchors, `<tool>:<sessionId>#L<start>-L<end>` (or `#L<line>`), pointing at the lines of the synced session it was written from. They are separate from `sourceSessions`, which stays the digest receipt. The read-only `memory-evidence --id <memoryId> [--json]` prints each anchor's numbered lines, and recall hits with anchors carry that command. Anchors are line numbers, so a session synced again can shift them a few lines.
- **No guessing from titles (0.24.1).** When the primer lists project facts and procedures by title only, it ends with one line telling the agent to recall an entry by its title before relying on it. The line counts against the primer's size ceiling.
- **Denser digests, hard rules routed to core (0.24.1).** The digest settles each memory's type and scope first, then keeps one dense entry per topic; `update` and `merge` never cross type or scope. A rule every change must obey (a security or redaction format, an API/CLI contract, an architecture red line, a release or test gate) is proposed as project `core` for human review instead of being stored as a `semantic` fact; once approved, the primer shows it in full.

### 0.23.1 highlights

- **Retrieval.** Query words are weighted by IDF over the entries being ranked, with a mild length norm (BM25-style, without term frequency). Exact code symbols in the query (`camelCase`, `snake_case`, paths and file names, error names and codes, `backtick` quotes) add a small bonus, and Chinese is matched by adjacent-character pairs in memory, Q&A and entity recall alike.
- **Reviewing the proposal queue.** `memory-diff --summary` groups pending proposals by action, type and scope and flags those whose target changed or that have waited over 30 days. `memory-approve` / `memory-reject` take several explicit `--id`s; each runs every single-proposal check, and with several ids each `--confirm-target` is bound as `<targetKey>=<version>`. There is no approve-all.
- **Checking before a write.** `memory-query --dedup-check --q "<draft>"` lists the 5 most similar current entries with a store / update / merge / skip choice, and the digest records an AI suggestion as a decision only when the user adopted it.
- **Keeping memory from feeding on itself.** Primer and recall output carry paired `<!-- memarium:<kind>:start|end -->` lines, and session rendering collapses each complete frame to `[memarium <kind> omitted]`. An entity page with `locked: true` in its frontmatter is never overwritten, and `memory-lint` reports `stale-entity` for entity pages that cite archived, superseded or missing memories.
- **A quieter Stop retro.** It asks after the session's first file-changing turn, then only after turns with at least 10 model calls (`MEMARIUM_RETRO_MIN_CALLS`).

### Why it's designed this way — prior art & lineage

memarium is deliberately grounded in published research and a clear set of trade-offs, not invented from scratch:

| Design choice | Based on / informed by | Why |
|---|---|---|
| **Typed memory** (core / semantic / episodic / procedural) | **CoALA** — *Cognitive Architectures for Language Agents* (Sumers, Yao, Narasimhan, Griffiths, 2023) | A principled memory taxonomy from cognitive science, rather than one undifferentiated blob. |
| **Relevance scorer** = recency + importance + relevance | **Generative Agents** (Park et al., 2023) — the memory-stream retrieval function; **BM25** (Robertson & Zaragoza, 2009) for IDF weighting and length normalisation | A simple, explainable, well-validated ranking signal. |
| **Scorer regression eval** | **LongMemEval** (Wu et al., 2024) — long-term memory benchmark for chat assistants | Inspiration for the ability axes (info-extraction, multi-session, temporal, knowledge-update, abstention), which are exercised against a fixture corpus to catch scorer regressions — not a benchmark of real-corpus recall (measured separately below). |
| **Markdown-first, local, git-synced, no vector DB** | A deliberate counter-position to vector/graph memory stacks like **mem0**, **Letta / MemGPT**, **Zep / Graphiti**, **A-MEM** | Auditability and ownership: memory is human-readable, diff-able, and version-controlled. The cost — lexical retrieval, IDF-weighted but without embeddings — is a known trade-off (see [Limitations](#limitations--roadmap)). |
| **Memory-PR governance gate** | Enabled by default — most memory frameworks let the agent self-edit long-term memory freely | Governance: long-term, behavior-shaping memory changes get human review before they persist. |
| **Entity wiki + distilled Q&A** | Personal-knowledge-base / Zettelkasten practice (linked atomic notes) | A reverse-index synthesis layer on top of episodic memories. |

> **Honest positioning:** the taxonomy, scorer, and governance gate follow the established designs cited above. The CI harness is a regression guard; retrieval quality is measured separately on a trimmed public LongMemEval slice and on the author's private corpus (numbers and limits below). The one intentional gap is **lexical-only retrieval** (no embeddings/graph): a paraphrase that shares no words with a memory still misses. See the roadmap below for how we plan to close it without giving up auditability.

### Retrieval & runtime numbers

Retrieval stage only: Recall@5 and MRR of the ranked list, with no LLM in the loop and no end-to-end answer accuracy. The private sets are the author's own data, reported for reference; they are not public benchmarks.

| Set (size) | Source | memarium 0.23.1 R@5 · MRR | Plain BM25 R@5 · MRR |
|---|---|---|---|
| LongMemEval slice: 20 scored questions | Public: LongMemEval-cleaned (MIT) | 0.95 · 0.96 (0.88 · 0.92 before IDF) | 0.95 · 0.93 |
| Frozen workspace snapshot: 56 memories, 8 Q&A, 7 entities; 45 scored queries | Author's private data | 0.98 · 0.90 | 0.91 · 0.89 |
| Synthetic Chinese / mixed set: 60 memories, 43 queries | Author's private fixture | 0.95 · 0.92 | 0.98 · 0.93 |

The sets are small, so a few points either way is noise: read the table as parity with plain BM25, not a lead.

- **LongMemEval slice.** This slice evaluates retrieval only. It samples 30 questions (10 knowledge-update, 10 temporal-reasoning, 10 abstention) from `longmemeval_s_cleaned.json`; the 10 abstention questions are excluded as in the official protocol, leaving 20 scored. Sessions keep only user turns and evidence turns (about 13% of the text), and gold counts only answer sessions with evidence, so these numbers compare retrievers on this slice and are not comparable with published LongMemEval results. IDF moved temporal-reasoning R@5 from 0.80 to 0.90 and knowledge-update from 0.95 to 1.00.
- **Runtime** (30 days of the author's own Claude Code logs, Nov–Dec 2026; private). The SessionStart hook (primer) runs in p50 0.17 s, and the first request of a retro continuation reads p50 99.7% of its input tokens from the prompt cache. Replayed on 98 sessions and 723 human turns, `MEMARIUM_RETRO_MIN_CALLS=10` removes 40% of Stop retro prompts and 42% of the empty ones, and keeps 31 of the 41 prompts that ended in a `memory-write` or `memory-propose` success receipt (an empty prompt is one without such a receipt).
- **Tests.** A deterministic vitest suite runs offline against temporary stores and local Git remotes: 102 test files, 1,367 tests passing, 2 skipped.

### Commands & skills

**Skills (slash commands — the everyday surface):**
Canonical names use `/memarium:<skill-name>`, for example `/memarium:memarium-recall`.
The short aliases below work when no other command uses the same name.
- **`/memarium`** — digest synced sessions into per-project typed memory (episodic + semantic/procedural/core) + entity wiki + distilled Q&A (with a conservative consolidation pass).
- **`/memarium-context`** — load this project's memory at the start of work: *Core rules / Procedures & gotchas / Project facts / Episodes / Conflicts / Entities / Past Q&A / Pending memory proposals.*
- **`/memarium-recall`** — 2-stage ranked recall over typed memory (score the index → Read the top entries).
- **`/memarium-retro`** — assess the current task for reusable insights; deduplicate and capture only useful memory, respecting the proposal gate.
- **SessionStart hook** — auto-injects the project primer so a new session starts informed. It stays under Claude Code's 10,000-character hook limit: core rules in full, facts and procedures by title.
- **UserPromptSubmit hook** — when a prompt matches this project's memory with high confidence (an exact code identifier, or two or more matched words that outweigh scope, recency and importance), adds up to 3 one-line entries before the agent answers; otherwise it adds nothing. It skips slash commands and short acknowledgements, calls no model, writes nothing, and stays under 700 characters. Set `MEMARIUM_PROMPT_RECALL=0` to turn it off.

The primer and these prompt hints are injected automatically; full ranked recall is an agent-invoked skill.
The Stop hook can request one retro assessment after completed file-edit tools
or supported Bash write evidence (Git commits, cat redirects, in-place sed,
inline/heredoc Python writes). It is not a general shell side-effect detector:
unknown scripts may need an explicit retro. Read-only commands stay quiet,
user refusal is respected, and no new insight means no memory write, only a
one-sentence close. After a session's first retro request, the hook asks again
only after a turn with at least 10 model calls (`MEMARIUM_RETRO_MIN_CALLS`; `0`
asks after every such turn). Set `MEMARIUM_RETRO_HOOK=0` in the agent's environment
(for Claude Code, under `env` in `~/.claude/settings.json`) to turn the Stop
assessment off; the SessionStart primer keeps working.

**Underlying `bin/memarium-plugin.js` subcommands** (the skills call these; pure I/O, no LLM):
`memory-write` · `memory-query` · `memory-index` · `memory-primer` · `entity-write` · `entity-query` · `entity-index` · `qa-write` · `qa-query` · `qa-index` · `memory-lint` · `memory-propose` · `memory-diff` · `memory-approve` · `memory-reject` · `memory-evidence` · `recall` · `skip-write` · `list-projects` · `status` · `prepare`.

### Session titles

When a provider stores its own session title, memarium uses it for the rendered
name and filename (`Copilot customTitle`, `Codex thread_name`); otherwise it
falls back to the first real user message. Clearing a Copilot title restores
that fallback. On upgrade, the next scan reimports unchanged local Copilot
`chatSessions` once and replaces the indexed rendered filename; source files and
session IDs stay unchanged. No rename script is required. Update both the CLI
and plugin if you use both. Sessions without a local source keep their old names
until rescanned on the source device.
On case-insensitive filesystems, case-only title changes retain the on-disk
filename spelling while updating the displayed title; this keeps the index
path usable in a case-sensitive Git tree.

### Cross-device sync (optional)

To carry sessions **and** memory across machines, install the optional **memarium** npm CLI:

```sh
npm i -g memarium
memarium init
```

It syncs `~/.memarium/session-repo/` (sessions **and** the `memory/` layer) to a private GitHub repo, aggregating across devices on the `main` branch. The CLI also resumes a session on another machine:

```sh
memarium list-sessions --since 1d   # find the sessionId
memarium resume <sessionId>         # starts fresh Claude Code with the rendered session as context
```

> **Note:** the memory layer (`memory/` + its indexes) syncs only with CLI **≥ 0.8.6**. The plugin and CLI share the same spool path; use the plugin alone for local memory, or add the CLI for cross-device sync. npm CLI: https://github.com/june9593/memarium

### Files written

- `~/.memarium/session-repo/raw_sessions/<tool>/<project>/<date>/*.md` — rendered session (single `.md`: YAML frontmatter w/ `manifest_version: 1` + `tools_used` / `commits` / `files_touched`, a Table-of-Contents block, then the body).
- `~/.memarium/session-repo/memory/{core,semantic,episodic,procedural}/<project|_global>/*.md` — the four typed-memory collections.
- `~/.memarium/session-repo/memory/entities/<project|_global>/*.md` and `memory/qa/<project|_global>/*.md` — derived entity wiki and Q&A.
- `~/.memarium/session-repo/.memarium/index.json` and `index.{memory,entity,qa}.json` in that directory — the synced indexes. `index.skips.json` is a **local-only** digest-skip ledger (never committed/synced). The digest no longer reads or writes `index.book.json` (a legacy file may remain on disk, but it is not an active index).
- `~/.memarium/local-proposals/<repoHash>/*.json` — **local-only** memory-PR queue (never synced).
- `~/.memarium/usage/<repoHash>/access.json` — device-local recall usage counters (never synced).

The standalone plugin's `finalize` command can initialize the spool Git repo,
commit only allowlisted session/memory files, and push when a remote is configured.
The npm CLI is optional transport and setup tooling, not a prerequisite for that
Git lifecycle. Normal memory commands read the configured spool location;
configuration changes belong to the user's setup/configuration workflow.

### Limitations & roadmap

- **Lexical-only retrieval (the known gap).** Recall ranks by keyword overlap + scope + recency + importance, so a *semantically* related but *lexically* different query can under-recall. The scorer is **presence-based term overlap weighted by IDF** over the entries being ranked, with a mild length norm (BM25-style, without term frequency), so a rare word or name outweighs a common one; an exact identifier, path or error name from the query adds a small bonus. Chinese has no spaces, so Han text is matched by adjacent-character pairs (bigrams); a paraphrase that shares no character pair with the memory still misses. Planned: an **optional local embedding index** used only for recall ranking (markdown stays the source of truth — never "vector-only"), validated against the v5 eval harness before adoption.
- **Codex scope.** Desktop and interactive CLI JSONL are imported; `codex exec` batch runs and internal subagent/guardian child threads are excluded by default.
- **End-to-end answer-quality eval** (no-context vs recalled-context) — a documented follow-up to the v5 retrieval eval.

### Repo layout

- `skills/` — the four canonical in-session workflows: digest, context, recall, and retro; no duplicate command wrappers.
- `hooks/` — automatic SessionStart primer, high-confidence UserPromptSubmit hints + advisory Stop assessment.
- `bin/memarium-plugin.js` — bundled CLI invoked by the skills (single esbuild output; not on PATH).
- `src/` — TypeScript source · `tests/` — vitest suite (`npm install && npx vitest run`).
- `docs/` — GitHub Pages source (product landing page).

### Contributing

PRs welcome. Open an issue first for changes beyond typos. Before submitting, run `npm run build && npm test` with temporary or synthetic test data. **License: MIT.**

---

## 中文

### 这是什么

一个 Claude Code 插件,给 AI 编程 agent 一套**可信赖的长期记忆**。它会导入 Claude Code、VS Code Copilot Chat、Codex Desktop 和交互式 Codex CLI 会话。跑 `/memarium` 把这些会话整理成按项目分组的、有类型的长期记忆;之后 SessionStart hook 会自动加载一份精简的 *primer*,让每个新会话一开始就知道这个项目的规则、配置、事实和坑 —— 而不是每次都重新摸索。

独立运行:不需要额外 CLI、不需要云服务,数据全部留在本地、人类可读。

**与 Claude Code 内置 auto memory 的关系。** Claude Code 内置的 auto memory(默认开启)把 Claude 自己记的笔记存在 `~/.claude/projects/<project>/memory/`,只在本机。memarium 不取代它,两者可以同时开着。memarium 另外提供:借助你自己的 Git 仓库跨设备同步(需可选的 CLI);把 Claude Code、Copilot Chat、Codex 的历史放进同一个库;以及两道默认开启的检查 —— 受保护记忆(`core`、`pinned`、对已有 `procedural` 的修改以及信任提升)的改动要等你批准,新建的 `procedural` 直接写入;直接更新一条普通现行事实时,必须引用经核实、且比该事实已有证据更新的会话证据,缺少这类证据的改动可以改为排队等人审。

### 安装

需要 `PATH` 上有 Node.js 20 或更高版本:hook 和 skill 用 `node` 运行打包好的 CLI。

```text
/plugin marketplace add june9593/memarium-plugin
/plugin install memarium
```

开任何 Claude Code 会话跑 `/memarium` 整理本机的 Claude Code、Copilot Chat 与 Codex 会话;之后新会话会自动加载项目 primer。

### Memory OS(分层构建)

| 层 | 加了什么 |
|---|---|
| **v1 — typed memory** | 四种记忆类型(`core` / `semantic` / `episodic` / `procedural`)、按项目的 **primer**、JSON 索引、相关性打分器。 |
| **v2 — primer + 实体** | **SessionStart hook** 自动注入 primer;**entity wiki**(每个文件 / 符号 / API / 概念 / 人一份活页)。 |
| **qa — 精炼问答** | `qa/` 答案层:可复用的问→答对(复合问题、排障结论、决策理由、操作路径)。 |
| **v3 — lint + 整合** | `memory-lint` 只读健康检查(过期 / 悬挂 supersede / 疑似重复 / 缺出处 / 陈旧),以及 digest 时的保守整合。 |
| **v4 — 自进化门禁** | **"memory-PR"** 流程:长期 `core` / pinned 记忆、以及对已有 `procedural` 的修改不能直接写(新建 `procedural` 可以)—— agent 必须 `memory-propose`;人用 `memory-diff` 审、用 `memory-approve` 落库(或 `memory-reject`)。一条坏 summary 无法静默污染长期行为。改变一条现行事实的内容(用 `supersedes`,或改写同一 id)时,只有引用了原事实没有的会话、且该会话晚于原事实的全部证据,才能直接生效:观察时间取自会话索引,不用 `validFrom`、写入日期或会话 ID。更早或无法核实的改动(包括原事实证据时间未知的情况)会被 `memory-write` 拒绝,可用 `memory-propose` 排队待审;每个目标只保留一份待审提案,目标在排队后有变化时,批准需要确认当前版本。 |
| **v5 — 召回评估** | 确定性、不调 LLM 的 **scorer 回归套件**(LongMemEval 风格的 fixture),在 CI 里把 scorer 行为锁在一组手写语料上 —— 是防 scorer 回归的护栏,**不是** held-out 召回基准,零运行时开销。检索效果另在 CI 之外实测,见[检索与运行实测](#检索与运行实测)。 |

### 0.24 功能亮点

- **原始证据回链(0.24.0)。** 记忆可以带可选的 `evidence` 锚点 `<tool>:<sessionId>#L<start>-L<end>`(或 `#L<line>`),指向写出它的那段已同步会话的行。锚点和 `sourceSessions` 分开,后者仍是 digest 的消化回执。只读子命令 `memory-evidence --id <memoryId> [--json]` 打印每个锚点对应的带行号原文,带锚点的 recall 命中也会附上这条命令。锚点是行号,会话再次同步后可能偏移几行。
- **不靠标题猜规则(0.24.1)。** primer 只列项目事实和流程的标题时,末尾加一行提示:任务涉及某条标题,先按标题 recall 读正文再动手。这一行计入 primer 的字符上限。
- **digest 更紧凑,硬规则走 core(0.24.1)。** digest 先定每条记忆的类型和 scope,再按主题合成一条高密度条目;`update` / `merge` 不跨类型、不跨 scope。改代码时必须遵守的项目规则(安全/脱敏格式、API/CLI 契约、架构红线、发布/测试硬规则)以项目 `core` 提交人工审批,不再写成 `semantic` 事实;审批通过后 primer 全文展示。

### 0.23.1 功能亮点

- **检索。** 查询词按参与排序的条目计算 IDF 加权,再加温和的长度归一(类似 BM25,但不计词频)。查询里的精确代码符号(`camelCase`、`snake_case`、路径和文件名、错误名和错误码、反引号引用)额外加一点分;memory、Q&A、entity 三处召回都按相邻两字匹配中文。
- **审阅提案队列。** `memory-diff --summary` 按动作、类型和 scope 汇总待审提案,并标出目标已变更或排队超过 30 天的提案。`memory-approve` / `memory-reject` 可以显式传入多个 `--id`,每条都走完整的单条校验;传多个 id 时,每个 `--confirm-target` 都要写成 `<targetKey>=<version>`,绑定到对应提案。没有"全部批准"。
- **写入前查重。** `memory-query --dedup-check --q "<草稿>"` 列出最相似的 5 条现有条目,并给出 store / update / merge / skip 四选一;digest 只把用户采纳过的 AI 建议记作决策。
- **防止记忆自我强化。** primer 和 recall 的输出带成对的 `<!-- memarium:<kind>:start|end -->` 标记行,渲染会话时每个完整的帧都折叠成 `[memarium <kind> omitted]`。frontmatter 里写了 `locked: true` 的实体页不会被覆写;`memory-lint` 会对引用了已归档、已被取代或不存在记忆的实体页报 `stale-entity` 告警。
- **更克制的 Stop retro。** 会话里第一次改文件后提示一次,之后只有模型调用不少于 10 次的回合才再提示(`MEMARIUM_RETRO_MIN_CALLS`)。

### 为什么这么设计 —— 参考的论文与 repo

memarium 刻意建立在公开研究和清晰的取舍之上,而不是凭空发明:

| 设计选择 | 参考 / 受启发于 | 为什么 |
|---|---|---|
| **typed memory**(core / semantic / episodic / procedural) | **CoALA** — *Cognitive Architectures for Language Agents*(2023) | 来自认知科学的记忆分类法,而不是一坨无差别的 blob。 |
| **打分器** = recency + importance + relevance | **Generative Agents**(Park 等, 2023)的 memory-stream 召回函数;IDF 加权与长度归一借鉴 **BM25**(Robertson & Zaragoza, 2009) | 简单、可解释、被验证过的排序信号。 |
| **Scorer 回归评估** | **LongMemEval**(Wu 等, 2024)长期记忆基准 | 借鉴其能力维度(信息抽取/多会话/时序/知识更新/弃答),在 fixture 语料上跑来防 scorer 回归 —— 不是真实语料召回的基准(真实数据上的召回另见下方实测)。 |
| **markdown 优先、本地、git 同步、不用向量库** | 对 **mem0**、**Letta / MemGPT**、**Zep / Graphiti**、**A-MEM** 这类向量/图记忆栈的刻意反向选择 | 可审计、可拥有:记忆人类可读、可 diff、可版本控制。代价是词法召回(有 IDF 加权,但没有 embedding)—— 一个已知取舍(见[局限](#局限与路线图))。 |
| **memory-PR 治理门禁** | 默认开启 —— 多数记忆框架让 agent 自由自改长期记忆 | 治理:会长期影响行为的记忆改动落库前先经人审。 |
| **entity wiki + 精炼 Q&A** | 个人知识库 / Zettelkasten 实践(链接式原子笔记) | 在 episodic 记忆之上的反向索引综合层。 |

> **如实定位:** 分类法、打分器、治理门禁沿用上表所列的成熟做法。CI 里的评估 harness 是回归护栏;检索效果另外在精简过的公开 LongMemEval 切片和作者的私有语料上实测(数字和局限见下)。唯一刻意的缺口是**纯词法召回**(没有 embedding / 图):和记忆没有共同词的换说法查询仍会漏掉。路线图里写了如何在不放弃可审计的前提下补上它。

### 检索与运行实测

只测检索阶段:排序结果的 Recall@5 和 MRR,过程中不调 LLM,也不是端到端问答正确率。私有集是作者自己的数据,仅供参考,不是公开基准。

| 测试集(规模) | 来源 | memarium 0.23.1 R@5 · MRR | 纯 BM25 R@5 · MRR |
|---|---|---|---|
| LongMemEval 切片:20 道计分题 | 公开:LongMemEval-cleaned(MIT) | 0.95 · 0.96(加 IDF 前 0.88 · 0.92) | 0.95 · 0.93 |
| 冻结的真实工作区快照:56 条记忆、8 条问答、7 个实体;45 条计分查询 | 作者私有数据 | 0.98 · 0.90 | 0.91 · 0.89 |
| 合成中文 / 中英混合集:60 条记忆、43 条查询 | 作者私有 fixture | 0.95 · 0.92 | 0.98 · 0.93 |

这些集合都很小,几个点的差异在噪声范围内:这张表说明与纯 BM25 大体持平,不说明领先。

- **LongMemEval 切片。** 本切片仅评估检索。它从 `longmemeval_s_cleaned.json` 抽 30 题(知识更新、时序推理、弃答各 10 题),按官方做法排除 10 道弃答题,余 20 道计分。每个会话只保留用户轮和证据轮(约 13% 的文本),gold 只算含证据的答案会话,所以这些数字只用于在这个切片上比较检索方案,不能和公开发表的 LongMemEval 成绩直接比。加 IDF 后,时序推理题 R@5 从 0.80 升到 0.90,知识更新题从 0.95 升到 1.00。
- **运行开销**(作者自己 30 天的 Claude Code 日志,2026 年 11–12 月;私有)。SessionStart hook(primer)耗时 p50 0.17 秒;retro 续跑的首个请求有 p50 99.7% 的输入 token 读自 prompt cache。按 98 个会话、723 个人类回合回放:`MEMARIUM_RETRO_MIN_CALLS=10` 让 Stop retro 的提示减少 40%、空转减少 42%,并保留 41 个有 `memory-write` 或 `memory-propose` 成功回执的提示中的 31 个(空转指没有这类回执的提示)。
- **测试。** 确定性的 vitest 套件在临时存储和本地 Git 远端上离线运行:102 个测试文件,1,367 项通过,2 项跳过。

### 命令与 skills

**Skills(斜杠命令 —— 日常入口):**
完整入口为 `/memarium:<skill-name>`,例如 `/memarium:memarium-recall`。
下列短别名仅在没有同名命令冲突时可用。
- **`/memarium`** —— 把会话整理成按项目的 typed memory(episodic + semantic/procedural/core)+ entity wiki + 精炼 Q&A(带保守整合)。
- **`/memarium-context`** —— 工作开始时加载本项目记忆:核心规则 / 操作与坑 / 项目事实 / 片段 / 冲突 / 实体 / 历史 Q&A / 待审记忆提案。
- **`/memarium-recall`** —— 两阶段召回 typed memory(给 index 打分 → Read 命中的条目)。
- **`/memarium-retro`** —— 检查当前任务是否产生可复用经验,去重后按审批规则记录;没有新知识就不写。
- **SessionStart hook** —— 自动注入项目 primer,新会话一开始就有底。输出控制在 Claude Code 的 hook 上限(10,000 字符)以内:core 规则带完整正文,事实和流程只列标题。
- **UserPromptSubmit hook** —— 提示高置信命中本项目记忆时(精确的代码标识符,或至少 2 个命中词、且分量超过 scope、时近和重要度的加分),在 agent 作答前附上至多 3 条单行条目;否则什么都不加。斜杠命令和简短确认语直接跳过;不调模型、不写盘,输出不超过 700 字符。设置 `MEMARIUM_PROMPT_RECALL=0` 可关闭。

自动注入的是 primer 和上述提示;完整的排序召回仍需 agent 调用 skill。Stop hook 在已完成的
文件编辑或支持的 Bash 修改迹象后,可要求一次 retro 检查(Git 提交、cat 重定向、
sed 原地修改、Python inline/heredoc 写入)。它不是通用 shell 副作用分析器,
未知脚本可能需要显式回顾。只读操作不打扰,尊重用户拒绝,不强迫每轮生成记忆;
没有新经验时只用一句话收尾。同一会话提示过一次后,只有模型调用不少于 10 次的回合
才会再提示(`MEMARIUM_RETRO_MIN_CALLS` 可调,设为 `0` 则每个这类回合都提示)。
在 agent 的环境里设置 `MEMARIUM_RETRO_HOOK=0`
(Claude Code 写在 `~/.claude/settings.json` 的 `env` 里)可关闭这个 Stop 检查,
SessionStart primer 不受影响。

**底层 `bin/memarium-plugin.js` 子命令**(skills 调用;纯 I/O,不调 LLM):
`memory-write` · `memory-query` · `memory-index` · `memory-primer` · `entity-write` · `entity-query` · `entity-index` · `qa-write` · `qa-query` · `qa-index` · `memory-lint` · `memory-propose` · `memory-diff` · `memory-approve` · `memory-reject` · `memory-evidence` · `recall` · `skip-write` · `list-projects` · `status` · `prepare`。

### 会话标题

如果来源保存了自己的会话标题,memarium 会优先用它生成渲染名称和文件名
(`Copilot customTitle`、`Codex thread_name`);否则回退到第一条真实用户消息。
清空 Copilot 标题后也会恢复首句回退。升级后的下一次扫描会一次性重新导入
本地 Copilot `chatSessions`(即使源文件未修改),按同一 session ID 更新索引并
替换旧渲染文件名;不修改源文件,不需要手动改名脚本。同时使用 CLI 和 plugin
时请一起更新。没有本地源文件的会话暂时保留旧名字,需在持有源文件的设备重扫。
在不区分大小写的文件系统上,仅改变标题大小写时会更新显示标题,但保留磁盘上
实际的文件名拼写,确保 index 路径在区分大小写的 Git tree 中也能读取。

### 跨设备同步(可选)

要把会话**和记忆**带到多台机器,装可选的 **memarium** npm CLI:

```sh
npm i -g memarium
memarium init
```

它把 `~/.memarium/session-repo/`(会话**以及** `memory/` 层)同步到私有 GitHub repo,并在 `main` 分支跨设备聚合。CLI 也能在另一台机器 resume 会话:

```sh
memarium list-sessions --since 1d
memarium resume <sessionId>
```

> **注意:** 记忆层(`memory/` 及其索引)只在 CLI **≥ 0.8.6** 时同步。插件与 CLI 共享同一 spool 路径;可只用插件处理本地记忆,需要跨设备同步时再加 CLI。npm CLI:https://github.com/june9593/memarium

### 写到哪里

- `~/.memarium/session-repo/raw_sessions/<tool>/<project>/<date>/*.md` —— 渲染过的会话(单 `.md`:YAML frontmatter + 目录块 + 正文)。
- `~/.memarium/session-repo/memory/{core,semantic,episodic,procedural}/<project|_global>/*.md` —— 四种 typed memory。
- `~/.memarium/session-repo/memory/entities/<project|_global>/*.md` 和 `memory/qa/<project|_global>/*.md` —— 派生的实体 wiki 与问答。
- `~/.memarium/session-repo/.memarium/index.json` 及同目录的 `index.{memory,entity,qa}.json` —— 同步的索引。`index.skips.json` 是**仅本地**的 digest-skip 账本(从不 commit/同步)。digest 不再读写 `index.book.json`(旧安装可能在磁盘留下文件,但它不再是有效索引)。
- `~/.memarium/local-proposals/<repoHash>/*.json` —— **仅本地**的 memory-PR 队列(从不同步)。
- `~/.memarium/usage/<repoHash>/access.json` —— 设备本地的召回使用计数(从不同步)。

独立插件的 `finalize` 可以初始化 spool 的 Git 仓库,只提交允许列表内的会话/记忆文件,
并在配置远端时推送。npm CLI 提供可选的同步和配置工具,不是这套 Git 生命周期的前提。
正常记忆命令读取已配置的存储位置;配置变更由用户的初始化/配置流程管理。

### 局限与路线图

- **纯词法召回(已知缺口)。** 召回靠关键词重叠 + scope + recency + importance 排序,所以语义相关但词面不同的查询可能漏召回。打分是**按 IDF 加权的出现式 term-overlap**:IDF 在参与排序的条目上计算,再加温和的长度归一(类似 BM25,但不计词频),稀有词和专有名词因此压过泛词;查询里的精确标识符、路径或错误名还会额外加一点分。中文没有空格,所以汉字按相邻两字一组(bigram)匹配;和记忆没有任何相同两字组合的换说法查询仍会漏掉。计划:加一个**可选的本地 embedding 索引**,只用于召回排序(markdown 仍是唯一真相源,绝不"纯向量"),上线前用 v5 eval harness 实测验证。
- **Codex 范围。** 支持 Desktop 与交互式 CLI JSONL;默认排除 `codex exec` 批处理和内部 subagent/guardian 子线程。
- **端到端答案质量评估**(无上下文 vs 召回上下文)—— v5 召回评估之后的后续项。

### 仓库布局

- `skills/` —— digest、context、recall、retro 四个完整工作流;不再注册同名转发壳。
- `hooks/` —— 自动 SessionStart primer、高置信 UserPromptSubmit 提示 + 建议性的 Stop 回顾检查。
- `bin/memarium-plugin.js` —— skill 调用的打包 CLI(单 esbuild 输出;不进 PATH)。
- `src/` —— TypeScript 源 · `tests/` —— vitest(`npm install && npx vitest run`)。
- `docs/` —— GitHub Pages 源(产品落地页)。

### 贡献

欢迎 PR。除拼写修正外，请先开 issue 讨论。提交前运行 `npm run build && npm test`，测试使用临时或合成数据。**许可证:MIT。**
