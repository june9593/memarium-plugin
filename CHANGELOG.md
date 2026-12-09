# Changelog

## 0.31.0 — 2026-12-09

### Antigravity sessions and fallback pseudo-projects

- Accept `antigravity` index entries, which memarium 0.18.0 writes when it
  syncs Antigravity conversations. Before this, one such entry made the
  provenance checks in `memory-lint` and `memory-archive` skip the whole index,
  and session times ignored those sessions.
- Treat `claude-desktop` and `outside-of-project`, the labels memarium 0.18.0
  gives sessions without a project folder, as pseudo-projects: they are not
  listed or digested as projects.
- Update the CLI together with this release: memarium 0.18.0 and plugin
  0.31.0 share the `Tool` type and the project filter.

## 0.30.0 — 2026-12-08

### Recall hint before each prompt

- New `UserPromptSubmit` hook (`prompt-recall`, 5 s timeout): when a prompt
  matches this project's memory with high confidence, it adds up to 3 one-line
  entries (`[type] title — summary`) before the agent answers, framed with the
  recall markers so a digest collapses them; otherwise it prints nothing. No
  model call, no disk write, exit 0 on every path. `MEMARIUM_PROMPT_RECALL=0`
  turns it off.
- High confidence means an exact code signal (identifier, path, error name), or,
  for this project's entries only, two or more matched prompt words that are not
  stopwords and each appear in at most 1/8 of the ranked entries. Core rules
  (already in the primer) and untrusted or unrated facts never show; global and
  user entries need a code signal. The output stays within 700 characters.
- It stays silent for empty prompts, slash commands, acknowledgements and
  greetings, a cwd that is not an existing directory or not a synced project, and
  any error. On a synthetic 1,005-entry store it takes 41–68 ms (p50), at most
  72 ms with a 20 KB prompt.

### Usage counts come only from recall

- `memory-query` (and so `/memarium-context`) no longer writes `access.json`;
  it still ranks with the read-only usage overlay. Only `recall` records an
  access, so an entry that only `memory-query` surfaced no longer counts as used
  for archival.

### New procedurals skip review

- A brand-new, unpinned `procedural` that supersedes nothing can be written with
  `memory-write`. Core, pinned, trust raises, and any edit or supersede of an
  existing core/procedural/pinned entry still need `memory-propose`, which still
  accepts a new procedural for optional review; pending proposals keep working.
- `memory-write` judges each item against the index as earlier items of the same
  batch leave it, so a later item cannot edit or supersede a procedural the batch
  just created.
- The shared apply step refuses a batch in which an id would write the `.md`
  file that belongs to a different id, live or earlier in the batch, so a new id
  cannot replace another entry's body.
- `/memarium`, `memarium-retro` and the README describe the rule;
  `memarium-retro/SKILL.md` is trimmed to 3,105 bytes with every review rule
  kept.

### Drift check for memories whose files are gone

- `memory-lint --cwd` reports `drifted-files` (warning) for an active memory of
  the project whose repo-relative `sourceFiles` are all gone from the local repo,
  and changes nothing. Pinned entries, absolute, URL and `..` paths, and
  memories without source files are never flagged. The check runs only when the
  cwd is in a git repo whose origin or root path names the project, and reads
  `.git/config` instead of starting git.
- `recall` and `prompt-recall` pass those ids to the scorer as `driftedIds`: the
  score is multiplied by 0.7 and `whyRecalled` gains `drifted`, so a current
  memory outranks it while a query that names it still finds it. Without
  `driftedIds` the scorer ranks exactly as before, and it still does no I/O.

## 0.25.1 — 2026-12-07

### Hooks run the bundled CLI directly

- `hooks/hooks.json` calls `node "${CLAUDE_PLUGIN_ROOT}/bin/memarium-plugin.js"`
  for SessionStart (`session-start`) and Stop (`retro-gate`), each with a 10 s
  timeout. The bash wrappers `hooks/session-start.sh` and `hooks/session-end.sh`
  are removed, so the hooks need only Node.js 20 or later.
- SessionStart still prints the framed project primer on `startup`, `resume`,
  `clear` and `compact`. A project with no memory now gets one framed line saying
  that `/memarium` can build it, instead of no output.
- Stop keeps its contract: at most one `{"decision":"block"}` line, silent when
  `stop_hook_active` is set or `MEMARIUM_RETRO_HOOK=0`, exit 0 on every path.
  The off switch now returns before reading stdin. The Stop matcher, which Stop
  events ignore, is removed.

### Skills

- The `memarium-recall` and `memarium-retro` descriptions say what each skill
  does and when to use it, in the third person. Recall's drops from 1,294 to 331
  characters; its reason to run recall before `git log` moves into the body.
- `/memarium` lists its Never rules first and moves global mode, the P3 reader
  fan-out and the optional P6–P7 entity and Q&A steps to `references/`. The main
  body is 4,811 cl100k tokens, under the 5,000 kept after compaction.

### Packaging, tests and docs

- `commander` and `simple-git` move to `devDependencies`: esbuild already inlines
  them into `bin/memarium-plugin.js`, so installs need no production
  dependencies. The locked packages and versions are unchanged.
- The leak scanner's macOS home-path branch has direct tests again, built from a
  fictional user name, and its comments describe that branch correctly.
- CI (`.github/workflows/ci.yml`) runs `npm ci`, the build, a check that the
  committed bundle matches it, and the test suite on Node 20.
- README, in both languages: Node.js 20 prerequisite, Install moved up, how
  memarium runs beside Claude Code's auto memory, the two default-on memory
  gates, and no claim of leading other tools or plain BM25. `plugin.json` gains
  `author`, `homepage` and `repository`; `.gitignore` covers `.claude/` and
  `.superpowers/`.

## 0.25.0 — 2026-12-06

Measured on synthetic isolated stores (L = 2,000 memories plus a cross-device
overlay and 10,000 indexed sessions; S = 200 memories):

| | 0.24.2 | 0.25.0 |
|---|---|---|
| `memory-primer` / SessionStart hook, L | 167 / 182 ms | 117 / 131 ms |
| `recall --q`, L | 212 ms | 140 ms |
| dedup check of 20 facts, S / L | 20 calls, 1.1 / 1.8 s | 2 calls, 0.13 / 0.41 s |
| `prepare` output, L (200 new sessions) | 263 KB | 70 KB |
| `memory-lint --json` output, L | 125 KB | 65 KB |

### Faster session lookups on the read paths

- Matching a cited session id by prefix (a short id, or a stored id that is a
  prefix of the cited one) uses a sorted index of session ids, built on the
  first lookup after a new session is added, instead of scanning every session.
  Lookups return the same sessions in the same order as before.
- `memory-primer`, `recall` and `memory-query` parse the spool index once for
  both project resolution and session times.

### Batch duplicate checks

- `memory-query --dedup-check --input <file>` checks a list of items, a JSON
  array of `{ id?, q, type? }` or `{ items: [...] }`, in one run over one load
  of the memory view. Each item gets the same candidates as its own
  `--dedup-check --q` (with `scope`), with summaries cut to 200 characters; an
  item with an `id` is named by it. Output stays under 24,000 bytes so a Bash
  tool never cuts its closing frame: items that do not fit are listed in
  `unchecked` for another call. The single `--dedup-check --q` is unchanged.
- The digest skill checks a round's facts in one call (at most 20 items) and
  writes only once every item has a result; the context skill runs its four
  read-only queries in one Bash call.

### Bounded `prepare` and `memory-lint` output

- `prepare` returns the oldest 50 new sessions by default (`--limit <n>`;
  `--limit 0` or `--all` for every one), oldest first because a later session
  can change an earlier one's fact. `meta.totalNewSessions` and `meta.truncated`
  give the backlog; the next window follows once these are digested or
  skip-ledgered. With a project filter, `existingEpisodes` lists that project's
  episodic ids only. Global-mode readers report `meta.truncated`, and the
  summary names the sessions still to digest.
- `memory-lint` lists the first 50 issues and suggestions by default (`--top
  <n>`; `--top 0` for all), in both JSON and text. `counts` stays complete,
  `truncated` says what was left out, and `--fix` still queues every expired
  entry.

## 0.24.2 — 2026-12-06

### Retro dedup reads the five closest entries, not the whole store

- The in-session retro skill checks for an existing entry with
  `memory-query --dedup-check`, which returns at most five candidates with a
  store / update / merge / skip choice and records no usage. It used to run
  `memory-query --q`, which printed every eligible entry of the project (129 KB
  at 200 memories, 2.5 MB at 2,000), so the Bash output limit cut it off before
  the semantic and episodic sections.

### memory-query: bounded, scoped and framed

- Each section (`core`, `procedures`, `semantic`, `untrustedSemantic`,
  `episodes`, `conflicts`) lists at most 10 entries, and `meta.truncated` counts
  what each section left out. The `primer` field is removed, since the
  SessionStart hook already injects the primer. Entries keep `id`, `type`,
  `scope`, `title`, `summary`, `path`, `status`, `trust` and `updatedAt`, plus
  `supersedes` / `validTo` when set; scores are rounded to one decimal.
- `conflicts` is scoped like the other sections: global and user entries plus
  the resolved project's own. It used to list superseded and time-bounded
  entries of every project in the store. With no resolved project it lists
  global and user entries only.
- `memory-query` (including `--dedup-check`), `entity-query` and `qa-query` frame
  their JSON like `recall`, so a transcript that captured them renders as
  `[memarium recall omitted]` instead of feeding old memory back to the digest.

### recall: compact output

- `recall` prints compact JSON, one top-level member per line, with the frame
  markers on lines of their own; scores are rounded to one decimal. Ranking, ids
  and every other field are unchanged.

### Spool scan: unchanged sources are not parsed again

- A file that is the source of exactly one indexed session, with the same mtime
  and content hash and its rendered `.md` on disk, is passed over without
  parsing it, and `index.json` is not rewritten when nothing was imported or
  removed. A zero-change rescan of 136 MB of transcripts drops from about 540 ms
  to 140 ms. In project mode, another project's unchanged session is counted as
  filtered without being parsed.
- A session whose rendered `.md` is missing is rendered again, as the npm CLI's
  `hasUnchanged` already does.

### Stop hook and dependencies

- `MEMARIUM_RETRO_HOOK=0` now ends the Stop hook before Node starts: about 5 ms
  per turn instead of about 50 ms.
- The plugin reads `config.json` through its own minimal type and keeps its own
  copy of the `~/.vibebook` → `~/.memarium` migration; the unused
  `_shared/config.ts` and `_shared/device.ts` copies are removed. zod and chalk
  are no longer dependencies, and the bundle shrinks from 780 KB to 626 KB.

## 0.24.1 — 2026-12-06

### Digest: one dense entry per topic, hard rules routed to core

- The digest settles each memory's `type` and `scope` first, then folds a
  topic's constraints and conclusions into one structured entry of that type
  and scope instead of several fragments of one conversation. The episodic and
  facts it writes should not run longer than the key dialogue they distill.
- `update` and `merge` only join entries of the same type and scope. A new
  `core` or `procedural` rule is never merged into a `semantic` entry or skipped
  because one mentions it; it goes to `memory-propose` on its own. The
  in-session retro skill skips only a match of the same value, type and scope.
- A rule every change must obey (a security or redaction format, an API/CLI
  contract, an architecture red line, a release or test gate) is proposed as
  project-scoped `core` instead of being stored as `semantic`, which holds
  reference facts. Core rules still need human approval; once approved, the
  primer shows them in full.

### Primer: recall a titled entry instead of guessing

- When facts and procedures are listed by title only (the SessionStart
  primer), the primer ends with one line asking the agent to recall an entry by
  its title before relying on it. The line counts against the primer's
  character ceiling; primers that show summaries are unchanged.

### Documentation

- README (English and Chinese) describes 0.24.0's source anchors and
  `memory-evidence`, lists it among the subcommands, and summarizes 0.24.1.

## 0.24.0 — 2026-12-05

### Source anchors: check a memory against the session it came from

- A memory can carry optional `evidence` anchors,
  `<tool>:<sessionId>#L<start>-L<end>` (or `#L<line>`), pointing at the lines
  of the synced `raw_sessions/*.md` it was written from. The digest skill fills
  them for important facts and decisions. Entries without anchors render and
  index exactly as before; `sourceSessions` stays the digest receipt, and a
  rewrite of the same id keeps earlier anchors.
- New read-only `memory-evidence --id <id> [--json]` prints each anchor's
  numbered lines (at most 60). Sessions resolve through the spool index, this
  device's and then the aggregated overlay's (a legacy row naming a
  `.raw.json(.enc)` file resolves to its `.md` render); only `.md` files inside
  `raw_sessions/` are read. A missing file, an out-of-range line or a malformed
  anchor is reported per anchor, and the output is framed like recall's so a
  captured excerpt is not digested again.
- Recall hits with anchors carry `evidence` and a vetted `evidenceCommand`.
- Anchors are line numbers: when a continued session is synced again, its
  header grows and the lines below move, so an anchor can point a few lines off
  without being flagged. An excerpt confirms a claim only if it supports it.

## 0.23.2 — 2026-12-04

### Documentation: 0.23.1 highlights and measured numbers

- README and the project page describe 0.23.1's retrieval (IDF with a mild
  length norm, an exact code-symbol boost, Chinese character pairs in memory,
  Q&A and entity recall), proposal review at scale, the pre-write similarity
  check, anti-reflow frames, locked entity pages and the quieter Stop retro.
- A new "Retrieval & runtime numbers" section reports retrieval-only Recall@5
  and MRR on a trimmed public LongMemEval slice and on the author's private
  sets, each with its size, definition and limits, plus runtime figures from
  the author's own logs.
- The project page now matches the README on local proposals, usage counters
  and what `finalize` does with Git.

Documentation and release metadata only.

## 0.23.1 — 2026-12-04

### Rare words and names outweigh common ones in recall

- Memory recall weights each query word by its inverse document frequency over
  the entries being ranked, with a mild length norm (BM25-style, without term
  frequency), so a rare word, name or Chinese character pair outweighs a common
  one. Any keyword hit also carries a base above the importance cap, so
  importance alone never outranks a content match. On an offline LongMemEval
  slice (20 scored questions) Recall@5 rises from 0.88 to 0.95 and MRR from
  0.92 to 0.96; a real-retrieval set goes from 0.96 to 0.98 and a CJK fixture
  is unchanged.
- The cold-storage pass filters archived entries by project, type and
  restorability before ranking them, so another project's archive cannot shift
  this project's weights.
- A malformed title or summary ranks as empty text instead of matching words
  such as "null".

## 0.23.0 — 2026-12-04

### Fewer, shorter Stop retros

- After a session's first retro request, the Stop hook asks again only after a
  turn with at least 10 model calls (`MEMARIUM_RETRO_MIN_CALLS`; `0` asks after
  every file-changing turn). Replayed on 30 days of real transcripts, this drops
  40% of requests and 42% of the empty ones and keeps 76% of confirmed writes.
- The request asks for a one-sentence close instead of no message, which made
  Claude Code ask again after an empty reply. The retro skill is 2.9 KB (was
  8.6 KB) and names edits to protected entries as gated.

### Review the proposal queue at scale; check before writing

- `memory-diff` shows a grouped overview and names proposals whose target
  changed, that have no version, whose evidence is held, or that waited over
  30 days; `--summary` prints only that.
- `memory-approve` / `memory-reject` take several `--id`s. Each runs the full
  single-id checks; with several ids every `--confirm-target` is bound as
  `<targetKey>=<version>`, and a bare version is refused.
- `memory-query --dedup-check` lists the 5 most similar current entries with a
  store / update / merge / skip choice (skip is for facts only). The digest
  skill is 23 KB (was 35.7 KB) and treats an AI suggestion nobody adopted as
  no decision.

### Memarium's own output stays out of the digest; locked entity pages

- The SessionStart primer and `recall` output are framed by paired
  `<!-- memarium:<kind>:start|end -->` lines, and the spool renderer collapses a
  complete frame to `[memarium <kind> omitted]`, so a digest cannot re-learn
  memory from its own recall. The npm CLI's renderer needs the same change.
- `entity-write` never overwrites a page marked `locked: true` and lists it
  under `skippedLocked`. `memory-lint` warns about entity pages whose
  `sourceMemoryIds` point at archived, superseded or missing memories.

## 0.22.13 — 2026-12-03

### Chinese Q&A and entity queries match; exact code symbols get a small boost

- Q&A (`qa-query`) and entity (`entity-query`) ranking split only ASCII words,
  so a pure-Chinese query scored zero against every entry and the order fell
  back to scope, recency and id. Both now use memory recall's tokenizer: ASCII
  words plus pairs of adjacent Han characters.
- When a query names an exact identifier (`camelCase`, `snake_case`,
  `SCREAMING_SNAKE`), an error name or code (`TypeError`, `ENOENT`, any case), a
  path or file name (`src/qa/score.ts`, `index.qa.json`) or a `backtick`
  quotation, an entry that already matches the query and contains that exact
  symbol gets +3 per symbol, shown as `code×N`. `config.json` does not count
  inside `config.json.example`. The bonus never creates a match on its own, so
  plain English, Chinese and empty queries rank as before.

## 0.22.12 — 2026-12-02

### Tidy-up no longer archives current rules for a missing source or a pending decision

- The digest's last step, `memory-archive --apply`, archived every memory none of
  whose source sessions this device's index knows (`stale-provenance`). A
  rule the user had just confirmed, or one with a correction queued for review,
  disappeared from recall that way whenever its old source was not indexed —
  sessions get pruned, come from another device, or were recorded under a
  legacy id. An absent source is not evidence that a rule is wrong.
- `stale-provenance` now archives only episodic memories (they point at
  sessions). A semantic or procedural rule in that state stays active and is
  listed as `kept` for review (`memory-lint` reports it too). It still meets
  every other rule: an unused, low-importance rule is archived as before, and
  usage counts are not treated as confirmation either way.
- A memory that a pending local proposal would change — its own id, or the fact
  it supersedes — is not archived by any rule until the proposal is approved
  or rejected, so an approved update does not land on an archived row. Expired
  facts kept this way stay out of recall (validity still filters them), and
  a near-duplicate whose winner is kept only for such a review is not archived
  in its favour. After a rejection the next tidy-up applies the rules again.
- If a file in the pending-proposal queue cannot be read (torn or malformed
  JSON), the queue cannot be shown to be complete, so `memory-archive --apply`
  archives nothing, names the file and exits with an error; the queue is left
  as it is. A dry run warns the same way.
- `memory-archive` prints the kept entries (stderr on `--apply`; `held` in the
  JSON plan and result). The plan stays store-wide, but the kept list is scoped
  to the project of `--cwd` (default: the current directory) plus global and
  user rules, so a single-project digest does not report other projects'
  rules. When a row is kept both for a pending proposal and for a missing
  source, the pending proposal is the reason shown. The digest skill tells the
  agent to mention the kept entries.

## 0.22.11 — 2026-12-02

### A late, older or unverified observation no longer replaces a newer fact

- `memory-write` used to apply any `supersedes`, and any rewrite of an existing
  id, without comparing times. An August observation digested in December
  could retire an October fact, with or without `validFrom`.
- A change to what a current fact says (an item that names it in
  `supersedes`, or rewrites its title, summary, body, validity or status under
  the same id) now goes live only when it cites a session the fact does not
  already cite, observed after every session the fact cites. Receipts the two
  share support the current value, not the change, so keeping October's
  receipt and adding an August one does not let "3 days" become "7 days".
- Restating the same value under a new id retires the old entry too, so it
  must carry the old entry's receipts or cite newer evidence (or, when neither
  record cites any session, stay in the same scope: nothing can be lost);
  otherwise it would move the fact's evidence time backwards and is held like
  a change. New facts, same-id updates that keep the value (adding receipts,
  entities or other metadata) and changes backed by newer evidence are not
  affected.
- A local write of an id that the cross-device overlay also has keeps the
  overlay copy's receipts and is dated no earlier than it, so the copy readers
  see never loses evidence. A `supersedes` from a different id cannot retire a
  fact readers see from another device (both values would stay current), so
  `memory-write`, `memory-propose` and `memory-approve` refuse it and name the
  same-id path. Gated facts from another device stay gated.
- Observation time is computed by the plugin from the session indexes: the
  device's spool index and, when present, the cross-device index on main.
  When both carry a session, a current fact's evidence reaches as far as the
  later copy, while a change counts only this device's own copy (another
  device's continuation of that session cannot prove what was seen here). A
  cited session counts only when
  exactly one session identity (tool + id) of the entry's project matches it —
  a row without a valid time still counts as an identity — and the project is
  the one the entry is persisted with (derived from its id when omitted).
  Legacy short ids resolve by prefix or by the short id the index recorded
  (Codex short ids are tails), only when unique.
  `validFrom`/`validTo` (validity), `createdAt`/`updatedAt` (write time) and
  the text of a session id are never used.
- When the fact's own evidence time is unknown (no receipts, or a receipt
  without a verified time), no change to its value can be shown to be newer,
  so the fact keeps its value and the change waits for review.
- A refused batch writes nothing, and the error lists the held items by
  index. Each batch is checked against the state its earlier items leave
  (receipts merged, superseded targets retired) and against the fact readers
  see in the merged local + cross-device view, so one batch and the same
  items over several calls reach the same decision.
- `memory-propose` accepts the changes `memory-write` holds, records both
  observation times and the target's version, and keeps one pending proposal
  per target: a different change for a target that already has one is
  refused (also when two processes race for the slot; the slot is published
  by an exclusive link and never overwritten), and re-proposing the identical
  change is a no-op that keeps the first record. The recorded version covers
  every row approval can change — the proposed entry's id and the fact it
  supersedes — as readers see them. `memory-diff` compares against the merged
  view, recomputes the times and names any row that changed while the
  proposal waited; `memory-approve` then requires `--confirm-target <version>`
  for the version the reviewer saw. A proposal queued without a version is
  shown as not verified and needs the same confirmation.
- Recall and `memory-query` recency, and the primer's recency tiebreak, use the
  write time capped at the fully verified observation time, so a late import
  of an old observation no longer ranks as recent. Session lookups are cached.
- The digest and retro skills describe the split: write the rest, propose only
  the held items, never alter `sourceSessions` to get past the check.
- No memory field or status was added, so older clients read the store as
  before. Proposals gain optional `evidence` and `targetVersion` fields, and
  the `memory-write` report an optional `timeOrder` field.

## 0.22.10 — 2026-11-23

### Stop recording weak Chinese matches as used

- Recall and `memory-query` record their top five content hits as used. The
  count adds up to 2.5 to later rankings and keeps a memory out of the
  never-used archival rule. Since 0.22.9 matches Chinese by character pairs, a
  memory that shared only a question pattern with the query was recorded too:
  on `SQLite 怎么恢复`, unrelated "怎么…" memories were counted and the archive
  preview's never-used candidates went from 2 to 0.
- Each content hit is judged on its own evidence. A keyword hit on one of the
  query's English words or identifiers still counts, as in 0.22.8, and so
  does a memory the query names: its title or a Chinese entity name is the
  whole query (`现在时`), the whole topic after `TODO：` or `FIXME：`
  (`TODO：去重`), or the whole of a quotation in the query (`「测试」`, also
  with spaces inside the marks). Quotations are paired as written, so in
  `"主库"测试"备库"` only 主库 and 备库 are quoted, and they are compared with
  the name including its own punctuation (`「回滚？」` names 回滚？). A name
  that merely occurs inside a longer query (数据 in 数据库) does not count, and
  other prefixes such as `SQLite：` are not labels. Otherwise Chinese is compared on
  character pairs after function words are dropped. Usage counting splits the
  query into words (`Intl.Segmenter`) and drops question words, modals,
  pronouns and connectives that start and end on word boundaries, also when
  they are split across segments (有没有 as 有|没有), so "统一下单" stays whole
  although it contains 一下. A hit then needs two of the remaining pairs, or,
  for a query with no English words, the only one: "恢复字体设置" is not
  recorded for `SQLite 怎么恢复`. What is recorded does not depend on other
  results or on how many are shown. The word list is used only for this
  count, and ranking is unchanged. File and commit hits still count; the
  scorer accepts them from callers that pass files or commits, while the
  `recall` and `memory-query` CLIs take only `--q`. Without a segmenter (or
  without `Intl`) nothing is dropped.
- On the synthetic 43-query probe, entries recorded besides each query's gold
  answer went from 57 to 6 for pure-Chinese queries and from 36 to 12 for
  mixed ones (0.22.8: 16). English queries record exactly what 0.22.8 did.
  The gold entry is still recorded in 16 of the 17 pure-Chinese queries where
  it is a top-five hit; the one it misses shares a single pair with the query.
- The usage tests for both commands now pin `MEMARIUM_DIR` to their temporary
  home, so a caller's `MEMARIUM_DIR` no longer receives their writes.
- Add regressions for both commands on thirty-two review cases, checking the
  recorded entries and the never-used archive candidates, a test that the
  recorded entries do not change with the number of results shown, and unit
  tests for the rule. Each of twelve deliberate loosenings (one pair is
  enough, substring removal of function words, no naming rule, naming by
  substring, quotations found by substring, any prefix as a label, no trimming
  inside quotations, punctuation dropped from quoted names, no word list,
  single-segment removal, a shared English-match flag, English-only for mixed
  queries) fails these tests.

No ranking, memory format, writer, or digest behavior changed.

## 0.22.9 — 2026-11-23

### Match Chinese queries in recall

- Recall's keyword score split text on every character outside `[a-z0-9_]`,
  so Chinese words never became tokens. A pure-Chinese query scored keyword 0
  against every memory, and the ranking fell back to scope, importance and the
  id tiebreak. Mixed Chinese-English queries matched only through their English
  words.
- The tokenizer now also emits each pair of adjacent Han characters, on both
  the query and the memory side, so "导入去重" matches a memory about "导入…去重"
  without a dictionary. ASCII tokens are unchanged, so English and identifier
  queries rank exactly as before. A lone Han character still makes no token.
- On a synthetic 60-entry store with 43 queries frozen before the change,
  pure-Chinese recall@5 went from 1/18 (a tie-order hit) to 17/18. Mixed
  queries stayed at 12/13. Their MRR in the CLI's actual order went from
  0.8956 to 0.8942; the expected MRR with equal scores in random order went
  from 0.8521 to 0.9193. All 12 English and identifier queries kept an
  identical full ranking. The remaining Chinese miss is a paraphrase that
  shares no character pair with its memory.
- The archived-memory fallback opens only when fewer than three live memories
  match the query. Character pairs let a common pair such as 怎么 make
  unrelated live memories match, so three of them could hide an archive that
  matched the query's identifier: `SQLite 怎么恢复` stopped returning an
  archived "SQLite 快照恢复步骤". When a query contains an English word or
  identifier, a live memory now counts toward that limit only if it matched one
  of those words, a file or a commit, as before this release. Pure-Chinese
  queries count every match. With each query's gold entry archived in turn,
  mixed queries recover it 10/13 times as in 0.22.8 (6/13 without this rule),
  pure-Chinese queries 4/18 (0/18 in 0.22.8), and English queries 9/12 in every
  version.
- `memory-query` shares this scorer and fallback and gets the same changes.
  Q&A, entity lookup and duplicate detection keep their own tokenizers and are
  unchanged.
- Add scorer and fallback regressions and rebuild the committed plugin CLI.

No memory format, writer, or digest behavior changed.

## 0.22.8 — 2026-11-22

### Keep the SessionStart primer under Claude Code's hook limit

- Claude Code saves hook output over 10,000 characters to a file and shows the
  model only a short preview. With no total size limit, a long primer could
  lose everything after its first section unless the agent read the saved file.
- The hook now renders a compact primer with a hard 8,000-character ceiling.
  Core rules load their full Markdown body from the tree each entry came from
  (local repo or aggregated overlay, resolved by index key and refused when the
  key and the entry disagree), through its canonical path with the `memory/`
  containment, symlink and identity checks. Only the writer's structural title
  line is removed, so the author's own headings and indentation are kept, and
  the body is a separate Markdown block under the rule. Project facts and
  procedures are listed by title, and recall returns their summaries and the
  paths to their bodies.
- Under the ceiling, entries are admitted in priority order — core rules, then
  procedures, then facts — and an entry that does not fit is skipped without
  blocking later entries that do. A core rule falls back from its body to a
  non-blank summary, then to its title with a pointer to recall; no rule is cut
  mid-text. Each section still reports how many entries were left out.
- `/memarium-context`, recall overviews, and evaluation keep the full-summary
  primer.
- Add renderer, command, and hook-wrapper regressions, align the README, and
  rebuild the committed plugin CLI.

No memory format, writer, or digest behavior changed.

## 0.22.7 — 2026-11-03

### Quiet Stop assessment and an off switch

- When the retro finds nothing durably reusable, or it is already captured, the
  Stop reason now asks the agent to end the turn without another message instead
  of "say so briefly". A saved or proposed memory is reported in one short
  sentence in the user's language.
- `MEMARIUM_RETRO_HOOK=0` turns the Stop assessment off without disabling the
  SessionStart primer or other hooks. Any other value, or no value, keeps it on.
- Add gate and packaged-hook regressions for both. The gate reads the switch
  only from the environment the CLI passes in, and the suite no longer inherits
  a developer's own `MEMARIUM_RETRO_HOOK`.
- Align README and bilingual docs, and rebuild the committed plugin CLI.

No memory format, writer, or digest behavior changed.

## 0.22.6 — 2026-09-07

### Documentation closeout

- Correct the claim that the standalone plugin never touches Git: finalize can
  initialize, commit allowlisted files, and push when configured.
- Document local usage counters, clarify legacy index remnants, and link the
  new contributor/agent guide covering package boundaries and human review gates.
- Preserve the repository's policy that a local AGENTS.md mirror is generated
  and untracked; no user settings or runtime behavior changed.

Documentation and release metadata only; the committed bundle is rebuilt to
carry the aligned package version.

## 0.22.5 — 2026-09-07

### Restore proactive skill routing and Bash retro evidence

- Remove four duplicate command wrappers. The complete digest/context/recall/retro
  skills now own their namespaced entrypoints without self-forwarding collisions.
- Use the rendered plugin root first and preserve semver-based cache fallback.
  Change awk `$0` to `$(0)` so skill argument interpolation cannot erase the
  binary path. Clarify per-Bash-call variable lifetime and fix the context QA call.
- Match current-turn tool calls to results by ID. The advisory Stop gate now
  recognizes bounded Bash evidence for Git commits, cat redirects, in-place sed,
  and inline/heredoc Python writes, while excluding read-only examples and
  unsupported control flow. A later failing test/push does not erase earlier
  affirmative work evidence; background launch alone is not completion.
- Distinguish successful retro prompting, positive write/proposal receipts, and
  user refusal. Never require junk memory, automatically retry a refusal, or
  treat loading a skill as proof of persistence. Keep the loop guard, bounded
  transcript tail, and read-only/fail-open hook behavior.
- Add command, result-correlation, rendered-skill discovery, and actual bundled
  hook regressions; align bilingual docs and rebuild the committed plugin CLI.

This fixes plugin source behavior. Existing sessions must update/reload the
plugin before using the new entrypoints; it does not backfill missed retros,
change personal settings, or add any out-of-session LLM calls.

## 0.22.4 — 2026-09-06

### Preserve symlink entry spelling and deterministic regression order

- Mirror directory-entry identity lookup for symlink names. A requested
  `raw_sessions` alias of a stored `RAW_SESSIONS` link now records the actual
  link entry, never the target or another link to that target.
- Assign A/B/A projects to fixed workspace names and explicitly replay sorted
  real adapter discoveries in the duplicate regression. Assert the controlled
  adapter is used and all three imports occur on each pass; do not change
  production enumeration order.
- Validate symlink-name aliases and case-sensitive targets on both filesystem
  case policies, rerun the ordered regression against the original cleanup,
  and rebuild the committed plugin bundle.

## 0.22.3 — 2026-09-06

### Preserve symlinks while recovering filename spelling

- Mirror component-wise writer path recovery: keep each symlink component's
  logical name instead of substituting its target, including case-only targets.
  Ordinary files and directories beneath symlinks retain their actual spelling.
- Exercise root/project symlinks and case-only renames on both case-insensitive
  and case-sensitive temporary filesystems. Correct conditional test skips to
  use the actual Vitest context and rebuild the committed plugin bundle.
- The paired npm patch also repairs Git case aliases before staging missing
  renders whose sources cannot currently be parsed.

## 0.22.2 — 2026-09-06

### Preserve case-insensitive render aliases

- Compare canonical final-index references before deleting superseded renders,
  protecting case-only aliases as well as A → B → A discovery cycles.
- Mirror the writer fix that records the actual on-disk filename spelling
  after case-only title changes, while retaining logical symlink paths.
- Make the duplicate-workspace regression deterministic: identical mtimes,
  distinct source fingerprints, and all three copies imported on each scan.
  The strengthened test fails against the original cleanup implementation.
- Mirror bounded, literal, NUL-delimited staging in the shared Git helper and
  add staging/case-alias regressions. Rebuild the committed plugin bundle.

## 0.22.1 — 2026-09-05

### Preserve final renders across duplicate workspace discoveries

Deduplicate queued old-path removals and check all final index references before
deleting a render, including references from the same session. This prevents an
A → B → A discovery order from deleting the file still indexed at A. The
regression exercises repeated autonomous scans with three workspace copies of
one session; the production bundle is rebuilt.

The corresponding npm patch separately repairs staging/retry of migrated
filenames. No source session data or index schema changes are required.

## 0.22.0 — 2026-09-05

### Prefer Copilot's persisted session title

Mirror the canonical Copilot `customTitle` parser and versioned chat-session
fingerprint. Autonomous scans now prefer initial/later provider titles and
migrate unchanged local JSON/JSONL from first-prompt filenames once, preserving
IDs and source files. A cleared title restores the first-user/short-ID fallback.
Codex's existing title support is unchanged.

Add the shared Copilot fixtures/adapter suite and autonomous migration/rename
regressions for both chat formats, update the bilingual README, and rebuild the
committed plugin bundle. Update the CLI and plugin together if using both.

## 0.21.7 — 2026-09-04

### Mirror hidden-context filtering and index-path repair

Mirror metadata-aware Codex user-context filtering, legacy wrapper fallbacks,
MCP failure-result preservation, and loaded-index backslash normalization. Add
shared migration coverage and rebuild the bundle.

## 0.21.6 — 2026-09-04

### Mirror Codex image-generation trace support

Mirror the canonical image-generation `tool_use`/`tool_result` projection,
fixture, tests, and rebuilt production bundle.

## 0.21.5 — 2026-09-04

### Mirror portable path and shell-result safeguards

Mirror slash-normalized persisted session paths, local-shell result preservation,
whitespace-exact command signatures, and post-index-save stale-render cleanup.
Add failure-order and plugin writer regressions, then rebuild the bundle.

## 0.21.4 — 2026-09-03

### Mirror one-to-one canonical tool correlation

Mirror the npm fixes for one-response/one-event consumption, MCP namespace
normalization, recursively stable input signatures, and argv-boundary-safe
correlation. The Windows-safe adapter test and rebuilt bundle are included.

## 0.21.3 — 2026-09-03

### Mirror Codex collision/correlation hardening

Mirror the npm changes that use full Codex UUIDs for collision-proof rendered
paths, correlate response/event tools by normalized identity and input rather
than proximity alone, and preserve direct local-shell argv boundaries. Add
plugin-side storage and digest regressions and rebuild the committed bundle.

## 0.21.2 — 2026-09-03

### Mirror the Codex review hardening

Mirror the npm parser and digest fixes for local-shell command arrays, raw
custom apply-patch input, rename destinations, multi-paragraph AGENTS wrappers,
and mixed response/event tool lanes. Keep `ResponseItem::AgentMessage` excluded
as inter-agent traffic, add focused shared digest coverage, fix the English page
pronoun agreement, and rebuild the committed plugin bundle.

## 0.21.1 — 2026-09-03

### Mirror the Windows non-git project-path fix

The shared `projectSlugFromPath()` mirror now splits both path separators and
drops standalone drive-letter segments, matching the npm fix for #37. This
keeps autonomous plugin scans from deriving a raw Windows drive path as a
project folder. The bundled plugin and shared identity regression test are
updated in lockstep.

## 0.21.0 — 2026-09-03

### Add Codex Desktop and interactive Codex CLI as a third session source

- The autonomous plugin now scans active and archived `~/.codex` rollout
  JSONL, so `/memarium` can digest Codex sessions without the optional npm CLI.
  `codex exec` and explicit subagent/guardian child threads remain excluded.
- The shared adapter reconciles display events with response items, removes
  injected app/environment context, preserves plaintext reasoning, and maps
  legacy/current/custom tool calls and structured results into the existing
  single-Markdown spool format.
- Codex uses full thread UUIDs for identity and UUIDv7-safe tail short IDs for
  display; append-only title changes trigger a guarded re-render cleanup.
- `prepare` and provenance validation now accept `tool: codex`; source typing,
  manifest/TOC extraction, sanitized fixtures, and the committed plugin bundle
  remain aligned with the npm implementation.

## 0.20.3 — 2026-08-06

### Fix: the slash commands told agents to invoke skills by the wrong name

All four `commands/*.md` files instructed the agent to call the `Skill` tool with
the BARE skill name (`skill: "memarium-retro"`), but plugin skills register as
`<plugin>:<skill>` — so every agent that followed the instruction failed with
`Unknown skill: memarium-retro`. The Stop hook's retro nudge had the same problem:
it said "invoke the /memarium-retro skill", mixing slash-command syntax with the
Skill tool and leaving the agent to guess the id.

- All four command files now name the prefixed id (`memarium:memarium`,
  `memarium:memarium-context`, `memarium:memarium-recall`,
  `memarium:memarium-retro`), with a note that the prefix is required.
- `RETRO_REASON` (the Stop-hook nudge, `src/commands/retro-gate.ts`) now names the
  Skill tool and the exact prefixed id instead of a slash-command-looking string.
- Regression test locks that the nudge names the prefixed id and never the bare
  name — verified non-vacuous (swapping in the bare name turns it red).

The `/memarium-retro` **slash command** itself always worked; only the invocation
instruction inside it was wrong, which is why the failure showed up as agents
reporting the skill "not found" mid-session.

## 0.20.2 — 2026-08-05

### Fix: a memory could be persisted with **no scope** (`scope: undefined`)

Global memories with `scope: null` still recalled, but `memory-archive`'s
row-shape gate (`missingRewriteField`) counted them as malformed and skipped
lifecycle maintenance. `semantic/_global/example-project-layout` and
`semantic/_global/example-service-access` are illustrative IDs.

**Cause — the same class as #54.** `renderMemoryMarkdown` emitted the required
identifier via `identLine("scope", String(entry.scope))`. `String(undefined)` is
the literal text `"undefined"`, which contains no control character, so
`identLine`'s injection guard waved it through and the `.md` got a real
`scope: undefined` line, mirrored into the index. #54 fixed exactly this for the
NULLABLE scalars (`== null` → the YAML `null` literal) and added the
`nullable()` / `req()` helpers to prevent it — but the identifier fields routed
through `identLine` bypassed **both** helpers.

**Fix — two layers.**

1. **Write boundary (primary).** `normalizeMemoryEntryForWrite`
   (`src/memory/render.ts`) — the single place round-36 established as
   normalizing before BOTH the index and the `.md` receive the object — now
   **backfills a missing scope** from the entry's own identity, via the new
   `deriveMemoryScope` in `src/memory/gate.ts` (scope and project are two views
   of the same fact): a real `project` → `project:<slug>`; `project`
   null/`_global` → `global`, falling back to the id's middle segment
   (`<type>/<project|_global>/<slug>`) when `project` itself is absent.
   It only ever fills a **missing** scope — `user` is a legitimate value that
   `project: null` cannot distinguish from `global`, so an existing scope is
   never rewritten. "Missing" also covers the literal `"undefined"` / `"null"` /
   blank strings, which is what a legacy `.md` parses back as, so a rewrite of an
   already-affected file repairs it instead of tripping layer 2 mid-batch.

2. **Serialization backstop.** `identLine` takes `required: true` for the
   genuinely-required identifiers (`id`, `type`, `scope`, `status`) and now
   **throws** on an unset value (`"undefined"` / `"null"` / blank) the same way it
   throws on a control character — so a future caller that bypasses the
   normalizer fails loudly instead of silently persisting a broken record.
   `project` is unaffected: it renders via `identLine(nullable(...))` and its
   literal `null` stays legitimate.

This closes the #54 class for the required identifier fields. No data migration
ships here: an already-affected record is repaired the next time it is written
through the shared normalizer (a `memory-write` / `memory-approve` update of the
same id, or a `writeMemoryEntryFile` rewrite).

12 new tests (929 total, up from 917).

## 0.20.1 — 2026-08-04

### Fix: `stale-provenance` false positives across short/full session id forms

`memory-archive` (which digest runs **automatically** with `--apply`) could
incorrectly archive long-lived project memories.

**Cause.** The `stale-provenance` rule asks "are ALL of this memory's
`sourceSessions` absent from the spool index?" and answered it with **exact set
membership** — but the two sides never agreed on an id **form**. Memories written
by older versions store 8-char **short** ids (e.g. `a1b2c3d4`); the spool index
(`.memarium/index.json`) stores **full** sessionIds
(e.g. `a1b2c3d4-1234-4000-8000-123456789abc`). A short id can never `.has()`-match a
full one, so every legacy memory read as "evidence gone" while its raw session
was still sitting right there in the spool.

**Blast radius.** Archival is reversible (the `.md` + index row survive,
`memory-unarchive` restores, and the R2 cold valve can resurface a hit), but the
affected memories would have dropped out of `/memarium-context` and
`/memarium-recall` silently, including some of the oldest, most-established facts in a store.

**Fix.** Provenance matching is now **id-form tolerant** and lives in ONE shared
matcher, `isKnownSession` / `isStaleProvenance` in `src/memory/known-sessions.ts`.
A `sourceSession` counts as present on an exact match, when it is a **prefix** of
a known full sessionId (the short-id case), or when a known value is a prefix of
it (the inverse). Both prefix directions require **≥8 chars on both sides**, so a
short/empty/garbage value can never launder itself into "still present". The
`knownSessions === undefined` skip is unchanged — an absent/corrupt/malformed
index still **skips** the check entirely rather than archiving on evidence it
cannot read.

Both consumers now call that one matcher: `planArchival`'s Rule 4 (which
**archives**) in `src/memory/archive.ts` and the `stale-provenance` lint finding
(which warns) in `src/memory/lint.ts` — they had already drifted apart once, and
a warn/archive disagreement on this predicate is what makes it dangerous.

**Why it survived 40 rounds of review**: every fixture used the **same** id form
on both sides, which makes a form mismatch structurally invisible. The new tests
deliberately **mix** forms across the two sides (short memory vs full spool, and
the inverse), for both the planner and the lint check, plus negative controls
(no-prefix-match and below-the-floor values must **still** be flagged). +33 tests
(917 total).

## 0.20.0 — 2026-07-24

### Memory dynamics: forgetting/archival (two-tier hot/cold memory)

Memories now have a lifecycle. A new `status: "archived"` (+ `archivedAt` /
`archivedReason` frontmatter) demotes stale/unused memories out of recall
**without deleting them** — archival = cold storage, fully reversible.

- **Auto-archive in digest consolidation** — `memory-archive --apply` (run from
  the digest's Consolidate step) flips entries to `archived` by an aggressive
  policy: superseded/expired/near-duplicate-loser, stale episodics (>90d),
  stale-provenance (source sessions gone), and unused-low-value (accessCount 0 +
  age >60d + importance ≤2, semantic/procedural only). `core` and `pinned` are
  NEVER archived.
- **Reversible + self-correcting** — archived `.md` stay git-tracked;
  `memory-unarchive <id>` restores. A read-only **R2 cold-storage valve** shared
  by **both** `memory-query` (`/memarium-context`) **and** `recall`
  (`/memarium-recall`) resurfaces strongly-matching archived entries
  (project-scoped) with a restore hint when active recall is weak, so a
  wrongly-archived memory comes back on demand. The hint is **origin-aware and
  fail-closed**: the local `memory-unarchive <id>` command is offered only for a
  hit whose origin resolves to the local index; an overlay hit names its origin
  device, and an origin that can't be established (`source: "unknown"`) gets a
  generic "restore it on the device that archived it" — a wrong local command is
  worse than a vaguer correct one.
- Recall + primer + the memory-query conflicts section + entity-query all
  exclude archived (single `isArchived` predicate). The R2 valve is the ONLY
  read path that surfaces archived — and it never writes.
- Archival is a deliberate, automatic, non-gated write (the one place the digest
  bypasses the v4 human-review gate) — safe because of the core/pinned guard,
  reversibility, and R2.
- `archivedAt` / `archivedReason` are **machine-maintained**: only
  `memory-archive` sets them and only `memory-unarchive` clears them. Authored
  writes (`memory-write` / `memory-propose` → `memory-approve`) can therefore
  neither **set** nor **clear** the archival lifecycle: they can't introduce
  `archivedAt`/`archivedReason` on a non-archived entry (both are forced to
  `null`, so an `active` entry never carries archival metadata), and they can't
  reactivate an archived one — an authored update to an archived id updates its
  content while keeping `status: archived` + both lifecycle fields verbatim
  (restoring is `memory-unarchive`'s job). Superseding an already-archived
  target likewise leaves it **archived** rather than producing a `superseded`
  row that still carries archival metadata — but the machine does record the
  transition on it, rewriting its `archivedReason` to `superseded-cleanup` (and
  restamping `archivedAt`). That keeps the two consumers of that field honest:
  the R2 cold valve stops advertising the entry as restorable, and a later
  `memory-unarchive` returns it to `superseded` instead of `active` (which would
  resurrect an obsolete fact next to its live replacement). Both archival
  commands also refuse to rewrite an index row too incomplete to re-render
  faithfully (missing `id`/`type`/`scope`/`title`/`project`/`status`/`updatedAt`).

Schema-compatible: old entries parse the new fields as `null`; the npm CI
aggregator (`merge-books.mjs`) carries `archived` through unchanged.

## 0.19.8 — 2026-07-24

### Digest prompt: scope abstracted rules by reuse reach (fixes over-narrow scoping)

The digest abstracted reusable procedural/semantic rules well but scoped them too
narrowly — defaulting to the session's `project:<slug>`. A write-quality eval found
~71–83% of abstracted procedural rules were scoped `project` (or mislabeled `user`)
when they were general engineering/debugging/API lessons that any codebase could
reuse. Because scope is retrieval reach (`global` surfaces across all projects,
`project:<slug>` only within that repo), a general rule learned on one project never
surfaced on another — cross-project reuse was largely lost.

SKILL.md now instructs the reader to scope each semantic/procedural rule by REUSE
REACH: a general rule any codebase could apply → `global` (`project:null`);
`project:<slug>` only when it names THIS repo's specific classes/files/architecture;
`user` for personal workflow preferences only. Episodics stay `project:<slug>`.

Validated on the eval harness (semantic judge over banked digests): mis-scope rate
71% → 23% (same-judge comparison), abstraction quality did not regress (unchanged on
the fully-abstracted control sessions), and genuinely repo-specific rules correctly
stayed `project`.

## 0.19.7 — 2026-07-22

### Digest prompt: don't memorize one-off dev noise (defect #2b, partial)

SKILL.md now tells the digest to SKIP one-off noise that isn't durable knowledge —
a dev-environment workaround (a local flag/toggle flipped just to get unblocked,
e.g. disabling a throttle for local testing) and credential-handling steps (where
to put a token/secret/refresh-token). The mechanical leak filter (0.19.5) can't
catch these — they carry no literal secret pattern — so the fix is prompt-side.
Mirrored into both project-mode (P4b) and global-mode (G2 reader). A deterministic
eval (target session that reliably wrote a `THROTTLE`/credential item) shows the
rate drop from 5/5 → 3/5 runs — a real but PARTIAL reduction (prose one-offs
resist prompt-only suppression), with no over-suppression of legit content.
Prompt-only (SKILL.md); no code.

## 0.19.6 — 2026-07-20

### Digest prompt: abstract fix → reusable rule (defect #1)

SKILL.md Step P4b now pushes the digest to write the ABSTRACTED procedural rule as
its own entry (a standing `trigger → action` decoupled from the origin bug), not
only the session-specific fix-description — with a concrete ❌/✅ few-shot. A
write-quality eval (S1-B, K=5 arms, variance-aware paired comparison) validated
this: type/scope accuracy rose significantly (the digest produces more correctly-
typed reusable rules) with no real precision cost (the apparent precision dip was a
gold-incompleteness artifact — the extra items were legit rules the blind gold
lacked). Also added an "additive, never substitutive" guard: abstracted rules are
EXTRA entries — always write the episodic + must-have facts first, and a non-skip
thread must never finish with zero memories. Prompt-only change (SKILL.md); no code.

## 0.19.5 — 2026-07-19

### Deterministic leak filter on the memory-write path

The write-quality eval (S1-B) found the digest occasionally memorizing
machine-specific junk — absolute home paths (`/home/…`), secret-shaped tokens —
that a prompt tweak alone did not reliably stop. This adds a code-level backstop.

- New `src/memory/leak-scan.ts`: `scanLeaks(text)` / `hasBlockingLeak(text)` /
  `assertNoBlockingLeak(items, cmd)`. High-severity kinds (absolute home path,
  secret-shaped token — `sk-`/`ghp_`/`xox`/`AKIA`/JWT/PEM) are **blocking**;
  bare 40-hex commit SHAs, emails, and GUIDs are **warn-only** (they have
  legitimate uses).
- `memory-write` and `memory-propose` now run `assertNoBlockingLeak` first and
  **refuse the whole batch** (fail-closed, like the v4 gate) if any item's
  title/summary/body carries a blocking leak — nothing is persisted.
- `memory-lint` gains a `leaky-content` warning that surfaces any leak kind
  (including the warn-only SHAs/emails/GUIDs, and any blocking leak that predates
  this filter) sitting in a memory's title/summary.
- Repo-relative paths and API identifiers (`apps/x/y.py`, `parseDocument`)
  are deliberately **not** flagged. Prose one-offs that carry no literal
  secret (a dev toggle, a "paste the token here" step) are out of scope here —
  those remain a prompt/human-review concern.

## 0.19.4 — 2026-07-16

### `MEMARIUM_DIR` env override (eval-harness sandbox support)

New `memariumHome()` (`src/memarium-home.ts`), overridable via `MEMARIUM_DIR`: set
it and the plugin reads/writes **all** of its state — config, session-repo,
aggregated overlay, `local-proposals/` queue, usage sidecar, plugin state — under
`<MEMARIUM_DIR>/…` instead of `~/.memarium/…`. Unset → behaviour unchanged.
Centralized the six previously-scattered `~/.memarium` computations
(`plugin-config`, `proposal-store`, `usage-store`, `plugin-state`,
`source-resolver`, `ensure-dir`) through the single helper so a sandbox run
leaks nothing to the real home. Legacy `~/.vibebook` migration is skipped when
`MEMARIUM_DIR` is set. Empty `MEMARIUM_DIR=""` is treated as unset.

This lets the S1-B write-quality eval run digest fully sandboxed.

## 0.19.3 — 2026-07-16

### S1-A: deterministic memory eval regression gates

RAG/agent-memory 调研指出 memarium 只测 recall@k/MRR。S1-A 补确定性回归门：

- **`memory-lint` stale-provenance**：一条非 core/非 pinned 记忆的 `sourceSessions`
  全部不在 spool `index.json` 里时标 warning（源证据已没 —— poisoning-persistence 防御）。
  `memory-lint` 命令现在加载 spool index 并把已知 session 集合传给 lint；索引缺失/损坏/为空/**畸形**
  （可解析但条目 key 与 `keyFor(tool,sessionId)` 不符,或 `tool` 不在 `{claude,copilot}` 内）时都跳过该检查（绝不因索引读不出或被投毒而给
  每条有出处的记忆误报）。
- **注入路由门（测试）**：锁住"任何 core/procedural item 送进 `memory-write` 必被拒、
  走 memory-propose" —— 注入的行为规则绝不 auto-write。断言同时校验拒绝信息点名 `memory-propose`
  **且** 目标文件从未落地（gate 在写入前 fail-closed）。
- **scope 门硬化（测试）**：global 记忆合法出现、他项目 project-scoped 条目被排除（非空泛排除）。
- 串项目泄漏 / superseded 排除已由现有 eval fixtures 覆盖。

纯确定性、无 LLM、进 CI。（B 写入质量 / C 三臂消融是 S1 的后续期。）

## 0.19.1 — 2026-07-14

### Fix: `memory-write` serialized unset optional fields as the literal `"undefined"` (#54)

The md renderers stringified unset optional `MemoryEntry` fields as the literal
string `undefined` (`supersedes: undefined`, `validTo: undefined`,
`status: undefined`, …). `memory-lint` then read those back as real values and
flagged **every** fresh entry — `dangling-supersedes` (error) + `malformed-date`
(warning) — and `memory-index` propagated the literals into the rebuilt index,
so the problem compounded on a reindex instead of clearing.

- **Renderers (memory/entity/qa `render.ts`):** the `scalar()` helper used
  `=== null`, letting `undefined` fall through to `String(undefined)`. Now every
  field routes through `nullable()` (`== null` → `null`) or `req()` (fallback),
  so a renderer can never emit `"undefined"`. Fixes `supersedes` / `validFrom` /
  `validTo` / `originDevice` / `project` / `status` / `createdAt` / `updatedAt`
  (+ NaN-safe `confidence` / `importance`).
- **Parsers (memory/entity/qa `parse.ts`):** treat a legacy literal
  `"undefined"` / `""` as absent (→ `null` / defaults), so a reindex reads clean
  values back instead of the literal.
- **`apply.ts`:** normalize `status` → `active` and `supersedes` / `validFrom` /
  `validTo` / `originDevice` `undefined` → `null` alongside the existing
  createdAt/updatedAt/trust normalization.
- **`memory-index` / `entity-index` / `qa-index`:** self-heal legacy md in place
  — a reindex rewrites only files that carry the literal (frontmatter-only, body
  byte-identical; dates backfilled from file mtime), so you no longer have to
  `sed` them by hand. Report gains a `healed` count. Since the heal now writes
  md, all three commands run the symlink-component guard before traversal
  (previously only `qa-index` did). Numeric literals heal to their defaults
  (`confidence` → `0.5`, `importance` → `0`).

A brand-new digest now lints clean, and `<index>` + `memory-lint` reach
`issues: 0` on upgraded 0.13.x data without manual intervention. +18 tests (481 total).

## 0.19.0 — 2026-07-13

### Delete the dead book code (Phase C2 of the book→memory collapse)

Phase B (0.18.0) stopped *producing* a `book/`; this removes the now-unreachable
book machinery. The deleted modules formed a self-contained island — nothing live
imported them:

- **Removed commands:** `publish` (wrote chronicle/topic md into the book) and
  `catalog-regen` (rebuilt `book/index.md`). Both were already orphaned once the
  `/memarium` skill went memory-only.
- **Removed modules:** `src/commands/publish.ts`, `src/commands/catalog-regen.ts`,
  `src/digest/book-catalog.ts`, `src/digest/book-index-v2.ts`,
  `src/digest/reconcile-orphans.ts`, `src/digest/wikilinks.ts` (+ their tests).
- **`repo-data-dir.ts`:** dropped `BOOK_INDEX_REL` / `bookIndexAbs` (the
  `.memarium/index.book.json` path helpers) — the index is gone.
- **`ensure-dir.ts`:** no longer `mkdir`s `book/`; `EnsureResult.bookDir` removed.
- **`finalize` description + `orchestrator`/`entity-write` comments** de-book'd.

No schema or behavior change to the memory/entity/qa layers. −12 tests (the two
deleted book test files); **463 total**, tsc + build green. Bundle 632→599 KiB.

The matching npm-side cleanup (drop the `merge-books.mjs` book pass + `MEMARIUM_LOCALE`/
`bookLocale`) ships separately in memarium (npm).

## 0.18.0 — 2026-07-09

### Digest is memory-only; consumed-tracking moves to `sourceSessions` (Phase B of book→memory collapse)

`/memarium` no longer produces a `book/` (chronicles + topics + publish + catalog).
It digests each work thread into a **rich episodic memory** (the arc / dead-ends /
decisions, in the body; files→`sourceFiles`, commits→`sourceCommits`,
symbols→`entities`, sessions→`sourceSessions`) plus distilled semantic/procedural/
core facts, the entity wiki, and Q&A. One AI-native knowledge layer, read by
recall/primer.

- **Consumed-session tracking** (what stops re-digesting) moved off the book index:
  `consumed = ∪ episodic.sourceSessions (local index.memory.json) ∪ skip ledger`
  (`src/digest/consumed.ts`). Episodic-only — semantic/procedural are *derived*, so a
  session referenced only by a fact stays **pending**. `prepare.ts` / `list-projects.ts`
  rewritten accordingly (`existingEpisodes`, `sessionsAlreadyDigested`, episode/memory
  counts). `status.ts` reports episodes instead of book counts.
- **New skip ledger** replacing book-era `skip:true` chronicles: `.memarium/index.skips.json`
  via `src/spool/skip-store.ts` + a `skip-write` command. Local-only, kept **out** of recall
  so meta/ping sessions don't pollute it but also aren't re-proposed.
- **`finalize`** whitelist drops `book` / `index.book.json`. `index.skips.json` stays **out**
  of the whitelist — it's device-local and intentionally never committed or synced.
- **Episodic is the primary durable per-thread record**, so `memory-lint` no longer age-flags
  it as `stale-candidate` (the now-dead `--stale-days` option is removed).
- **SKILL rewrite** (`skills/memarium/SKILL.md` → memory-only P1–P10) + new
  `references/episodic-format.md` (with the work-status-in-body vs `entry.status`-lifecycle
  warning); deleted `chronicle-format.md` / `topic-format.md`; updated `/memarium`,
  `/memarium-retro`, `/memarium-context` docs.

+16 tests (skip-store, prepare/list-projects consumed-tracking, skip-write incl. malformed-item rejection, apply provenance-union); 475 total.
Non-destructive: the digest still leaves old `book/` on disk (removed in Phase C2);
a one-time wipe + re-digest (separate, user-run) rebuilds history under the new model.

## 0.17.0 — 2026-07-09

### Removed the local reading website (Phase C1 of the book→memory collapse)

memarium is AI-native — the knowledge base is read by agents (recall/primer),
not browsed by humans — so the optional Astro "book site" is gone. Deleted
`src/commands/site.ts`, the entire `site-template/` Astro project, the
`site serve|build` CLI command, and the `site-template/` entry in `package.json`
`files`. The separate `docs/` product landing page (GitHub Pages) is untouched.

Independent of the recall/digest changes; no runtime behavior beyond dropping
the `site` command. `book/` itself is still produced by the digest for now
(removed in Phase C2).

## 0.16.0 — 2026-07-09

### Recall is now 2-stage over typed memory (Phase A of the book→memory collapse)

`/memarium-recall` no longer walks `book/` (topics → chronicles → Read). It now
**scores the typed-memory index** and returns a single relevance-ranked list —
episodes (past work arcs), semantic facts, procedural gotchas, core rules — each
with `whyRecalled` and an absolute `path`; the agent then `Read`s the top 1–5.

- `src/commands/recall.ts`: rewritten to reuse the existing recall engine
  (`resolveMemoryView` + `scoreMemories` + usage overlay), exactly like
  `memory-query` / `/memarium-context`. New `--q <keywords>` drives scoring;
  `--topic` is gone. No-query recall returns a scope-eligible overview + primer.
- Cross-device correct: a new `resolveEntryAbsPath(view,id)` resolves each hit's
  path against its own tree (local repo vs. the read-only overlay worktree), so
  a sibling-device (`source:"overlay"`) hit is `Read`-able.
- Best-effort usage bump on content-hit queries (local sidecar only; never the
  synced index), same as `memory-query`.
- Rewrote `skills/memarium-recall/SKILL.md` + `commands/memarium-recall.md` to
  the 2-stage flow (kept the multilingual trigger block). +6 tests.

This is Phase A; the digest still produces `book/` for now (recall simply stops
reading it). Phases B/C make the digest memory-only and remove `book/`.

## 0.15.1 — 2026-07-09

### Fix: authored memory entries serialized `createdAt: undefined` / `updatedAt: undefined`

`memory-write` / `memory-propose` payloads routinely omit `createdAt` / `updatedAt`,
and the markdown renderer wrote the literal string `"undefined"` for them —
breaking every temporal consumer (sort, lint staleness, supersession). `apply.ts`
now defaults both at write time to a real `YYYY-MM-DD` date (the entry's
`validFrom` if it set one, else today), only when missing/invalid so an
author-set timestamp is preserved — mirroring the existing `accessCount` / array
defaults that keep the live index and a rebuild consistent. +3 tests.

## 0.15.0 — 2026-07-09

### Fix: proactive retro (Stop hook) never actually fired — now smart-gated

The 0.14.0 "proactive retro" Stop hook only `echo`ed a nudge and `exit 0`ed.
But a Claude Code **Stop** hook's plain stdout is **not** fed back to the model
(unlike SessionStart) — so the agent never saw it, and `/memarium-retro` never
ran on its own, even after a turn that should have triggered a retro.

Rewired to actually drive the agent, and gated so it only fires after real work:

- **New `retro-gate` CLI subcommand** (`src/commands/retro-gate.ts`): reads the
  Stop event JSON on stdin and, **only** when the just-finished turn used a
  file-mutation tool (`Edit`/`Write`/`NotebookEdit`/`MultiEdit`) and hasn't
  already retro'd, prints `{"decision":"block","reason":"…run /memarium-retro…"}`
  — which Claude Code feeds back so the agent captures the insight before
  stopping. Honours `stop_hook_active` (forces at most one continuation, never
  loops). Read-only, never throws. Pure `decideRetroGate` core + 9 tests.
- **`hooks/session-end.sh`** is now a thin pipe: `cat | "$VBP" retro-gate`.
  Silent on chat/Q&A turns (no more nagging), silent when the plugin isn't
  found or on any error.

Net effect: retro fires proactively after you change files, and stays quiet on
pure Q&A turns.

### Fix: binary discovery picked by mtime, could resolve a stale version

Every skill/hook/command fallback discovered the plugin binary with
`ls -td …/cache/*/memarium/*/…` — newest by **mtime**. With several cached
version dirs coexisting (`0.13.1` / `0.14.0` / `0.14.1`), mtime order could
(and did, observed live) resolve an **older** binary than the installed one.
All eight sites now use `ls -d … | sort -V | tail -1` (highest **semver**),
with `$CLAUDE_PLUGIN_ROOT` still preferred first.

## 0.14.1 — 2026-07-07

### Fix: recall/digest binary discovery used a stale plugin-cache glob

`/memarium-recall` (and `/memarium`) discovered the plugin binary with
`ls -td ~/.claude/plugins/cache/memarium/memarium/*/bin/memarium-plugin.js`,
but the marketplace segment of the cache path is `memarium-plugin`, not
`memarium` — so the first `ls` matched nothing (`no matches found`, empty
`$VBP`) and the skill only worked if the agent improvised a fallback. Fixed
to the marketplace-agnostic `cache/*/memarium/*` glob (matching the
`memarium-context` / `memarium` / `memarium-retro` skills), and gave
`memarium-recall`'s SKILL.md its own **Step 0 — locate the plugin binary**
(`$CLAUDE_PLUGIN_ROOT` first, `cache/*/memarium/*` fallback) so it no longer
inherits the path from the command shell. Docs only; bundle unchanged.

## 0.14.0 — 2026-07-03

### Native proactive in-session memory capture + recall (drop the memex dependency)

memarium now does natively what it previously nudged users toward memex for —
proactively capturing what you learned, in-session, and prompting recall before
work — using its own typed-memory layer + review gate.

- **New `/memarium-retro` skill** (+ `commands/memarium-retro.md`): the
  lightweight, in-session counterpart to the batch `/memarium` digest. At task
  end it distills the ONE reusable insight from the current session, runs a
  fact-hygiene check (WHO / WHAT-WHEN / RELATIONSHIP), dedups via `memory-query`,
  and writes it — `memory-write` for `semantic`/`episodic`, `memory-propose`
  (the v4 review gate) for `core`/`procedural`/pinned/supersede. Coexists with
  the batch digest by dedup.
- **Stop hook (`session-end.sh`)** now nudges `/memarium-retro` at turn end
  ("if you did non-trivial work, capture the insight NOW") instead of only
  suggesting the batch digest.
- **SessionStart hook (`session-start.sh`)** adds a recall nudge after the
  primer — invoke `/memarium-recall` before re-reading code / `git log`.
- **Dropped the memex integration**: `recall.ts` no longer folds memex cards
  (`kind: "memex-card"`, `memex read index`), `orchestrator.ts` drops the
  `memexInstalled` probe, `publish.ts`'s `--cards` deprecation now points at
  typed memory / `/memarium-retro`, and the skill docs no longer reference
  memex cards. `~/.memex/` and the `memex` CLI are no longer consulted.

440 tests; tsc clean.

## 0.13.1 — 2026-07-02

**Fix: config-dir migration broke the aggregated worktree (mirror of npm memarium fix).** `migrateLegacyConfigDir` (added in 0.13.0) bulk-renames `~/.vibebook/` → `~/.memarium/`, but the read-only `aggregated/` git worktree stores its link to `session-repo` as an **absolute** path, so the move staled it. On a dual-install machine where the plugin's SessionStart hook runs the migration before `memarium sync`, cross-device recall silently degraded (the overlay's `.git` file still exists but dangles, and `refreshAggregatedWorktree` only rebuilds when it's *absent*). Fix: after the move, `git worktree repair` the aggregated worktree (keeps `_shared/config.ts` in sync with npm canonical). +4 tests.

## 0.13.0 — 2026-07-02

**Project renamed: vibebook → memarium** ("mem" + "-arium" = a place where memory lives). This is a rename-only release — no behavior change. Paired with npm `memarium` 0.13.0.

- **Skills renamed:** `/vibebook` → `/memarium`, `/vibebook-context` → `/memarium-context`, `/vibebook-recall` → `/memarium-recall` (the `skills/` dirs moved to match).
- **Plugin/marketplace names** → `memarium` / `memarium-plugin`; bundled CLI → `bin/memarium-plugin.js`.
- **Config/data dirs** move `~/.vibebook/` → `~/.memarium/` and in-repo `.vibebook/` → `.memarium/`, auto-migrated on first read (best-effort, idempotent). Legacy chain is `.memvc` → `.vibebook` → `.memarium`; borrowed-tenant plugin users (no npm CLI) migrate via `readPluginConfig`.
- `@sync-from` mirror headers now point at `github.com/june9593/memarium`.

## 0.12.0 — 2026-07-01

**Cross-device memory recall (P0b).** `vibebook sync` already aggregates every device's typed memory into `origin/main` (merge-books) and mounts a read-only worktree at `~/.vibebook/aggregated/`, but recall/primer only ever read the local device repo — so the aggregated cross-device memory was produced and never consumed (the "Q2 gap"). Now recall sees sibling-device memory:

- **`src/memory/source-resolver.ts`** (new): `resolveMemoryView` merges the local + overlay memory indexes — union by id; latest `updatedAt` wins; equal timestamp prefers local (own-device authority, a read-view override, not CI parity). It's a *repo-indexed / non-proposal* view: status is NOT pre-filtered (superseded kept for the conflicts block); pending proposals live outside the repo so they're excluded for free; each entry is tagged with its source tree. Gracefully degrades to local-only when the overlay is absent/corrupt.
- **`memory-query`** reads the merged view; **`memory-primer`** renders the SessionStart primer **live** from the merged view (no longer prefers the on-disk `_primer/<project>.md`, which is a per-device artifact merge-books doesn't aggregate). `memory-query` no longer persists `_primer` (it would be a stale, local-only snapshot).
- **`status`** gains a `crossDevice` section: overlay present/path + local / merged / sibling-only memory counts.

Writes stay local-only; the "unreviewed memory doesn't propagate" invariant is unchanged. +16 tests.

## 0.11.0 — 2026-06-30

**Project identity from the git remote (P0a) — lockstep with npm vibebook 0.11.0.** The project a session/memory belongs to was keyed on the cwd's last two path segments (`~/code/demo` → `code-demo`), so the same repo at a different path per device split into different projects and never aggregated. Identity is now the normalized git `origin` remote (`github.com-june9593-vibebook`), path-independent, with the path slug as fallback for non-git projects.

- new `src/_shared/project-identity.ts` (mirror of npm canonical).
- `_shared/project-resolve.ts` read chokepoint prefers the remote slug, path fallback.
- `_shared/sources/{claude-code,vscode-copilot}.ts`, `_shared/content-project-inference.ts` (known roots), and `digest/orchestrator.ts` assign the remote slug.

Migration of existing path-slug data not shipped (local wipe + re-digest). tsc clean; 424 tests.

## 0.10.2 — 2026-06-30

**Fix: a new project's first-digest chronicles could silently vanish from the catalog (#38).** A fan-out reader subagent that violated the "return JSON only" contract could write chronicle md straight under `book/<project>/chronicle/`, bypassing `publish` — so the md never entered `index.book.json`. Because the catalog is deliberately index-driven (not FS-globbing), the **entire project disappeared** from `book/index.md` and never got a `book/<project>/index.md` (observed: `acme-web`, 28 chronicles on disk, 0 in the index, header still said "4 projects").

Two-part fix:
- **Self-heal (`src/digest/reconcile-orphans.ts`):** `publish` (catalog pass) and `catalog-regen` now scan `book/<project>/chronicle/*.md` for well-formed chronicles absent from the index, parse their frontmatter, and re-register them before rendering — so a whole project can't be silently dropped. Malformed / duplicate-threadId orphans are reported and skipped, never fatal. The index stays the source of truth; reconcile only re-registers what's already on disk. (Verified against a real repo: recovered all 28 `acme-web` orphans, 0 skipped.)
- **Prevent (SKILL.md):** the fan-out reader contract is now an explicit hard guardrail — a reader's only output is its `/tmp/vb-<project>/agent<N>.json`; it must not write chronicle/topic md, memory, skills, configs, or anything else. This also closes #38's second symptom (a reader that went off-task and authored an unrelated `~/.claude/skills/.../SKILL.md`).

+6 regression tests. 398 tests; tsc clean.

## 0.10.1 — 2026-06-29

**Fix: `memory-write/-propose/-approve` crashed with `undefined.length` on a thin entry (#37).** `render.ts`'s `arr()` did `xs.length` and threw `Cannot read properties of undefined (reading 'length')` when an authored entry omitted any of `sourceSessions`/`sourceCommits`/`sourceFiles`/`entities` (and `summary` rendered as `undefined`). Those fields are de-facto required but presented as optional, so a reasonable input died opaquely — and the trap bit twice: `propose` queued a thin entry fine, then `approve` re-rendered and crashed. Fix is two-layer: `arr()` now defaults `xs ?? []` and summary `?? ""` (so render never throws, incl. approve re-render), and `applyMemoryItems` normalizes the arrays/summary alongside the existing accessCount/trust defaults so the persisted md + index stay consistent. +5 regression tests (render with each array undefined; apply normalizes a thin entry). 392 tests.

## 0.10.0 — 2026-06-24

**Removed: at-rest encryption (lockstep with npm `vibebook` 0.10.0).** The
npm CLI dropped its opt-in git-crypt body-encryption layer (default-off
since 0.8.2), so the plugin's `@sync-from` mirrors of those files are
cleaned to match:

- **Deleted** `src/_shared/passphrase-store.ts` (the npm canonical was
  removed).
- **`src/_shared/config.ts`** — dropped the `encrypt` / `salt` schema
  fields and the `freshSaltBase64` / `writeRepoSaltFile` / `getPassphrase`
  helpers + their `node:crypto` / passphrase / salt imports.
- **`src/_shared/repo-data-dir.ts`** — dropped `REPO_SALT_REL` /
  `repoSaltAbs`.
- **`src/spool/plugin-config.ts`** — `defaultPluginConfig()` no longer
  emits `encrypt` / `salt`.
- **SKILL.md** — removed the `MEMVC1` / "run `vibebook crypt init`" digest
  warning (the working tree is always plaintext; there is no filter to
  miss).
- Tidied stale "decrypt-on-demand" / "encryption happens via git filter"
  comments in `prepare.ts` / `scan-and-import.ts`.

No runtime behavior change: `readPluginConfig()` already `JSON.parse`s the
shared config and casts, so configs written by either the old or new npm
CLI parse fine — the plugin never read `encrypt` / `salt`. tsc clean,
390/390 tests passing.

## 0.9.10 — 2026-06-24

**`memory-lint --fix` — auto-staleness via the review gate (#14).**

`memory-lint` detected `expired` entries (active memories past their `validTo`) but
was read-only — a stale fact lingered until a human noticed and hand-edited it. New
`--fix` flag queues a `status→superseded` **proposal** for each expired entry,
routed through `memory-diff`/`memory-approve` — it **never writes the repo directly**
(the staleness fix is always reviewed), and writes only to the device-local proposal
queue. The fix preserves the entry's body and flips only the status. (Without `--fix`,
`memory-lint` stays purely read-only as before.) Digest Step P7.8 documents the shortcut.

## 0.9.9 — 2026-06-24

**`status` command — digest coverage / backlog visibility (#22).**

The product turns sessions into durable memory, but gave no signal about how much
of your history has actually been digested vs. is still pending. New read-only
`status` command aggregates the funnel across all real projects: synced sessions →
digested (referenced by a chronicle) → pending, a coverage %, the book layer
(chronicles / topics / cards) and the typed Memory OS layer (typed memory /
entities / qa) counts, plus a per-project pending backlog. Pure aggregation over
the existing indexes (reuses `list-projects`); no new state.

## 0.9.8 — 2026-06-23

**Provenance trust gating for semantic memory (#23).**

`semantic` memory was written live (ungated) yet auto-injected into the
SessionStart primer — a prompt-injection / memory-poisoning vector when a digest
ingests external content (web pages, external repos, files the agent read). A new
`trust` field (`trusted` | `untrusted` | `unknown`) governs auto-injection,
**without** routing every semantic write through the human review queue:

- The SessionStart primer auto-injects ONLY `trusted` semantic. `untrusted` /
  `unknown` semantic is withheld from the primer; it still writes and is searchable
  via explicit `/vibebook-context`, surfaced flagged (`untrustedSemantic`, "⚠️ unverified").
- `core` / `procedural` are unaffected — the v4 review gate already protects them.
- New writes that don't set `trust` default to `unknown` (never auto-promoted to trusted).
- **Promoting** an existing entry up to `trusted` is gated → must go through
  `memory-propose` / `memory-approve` (a plain `memory-write` is rejected). Downgrades are free.
- The scorer is untouched — `trust` affects primer injection + `/vibebook-context`
  display only, not recall ranking (eval recall@5 unchanged at 0.96).

**Compatibility:** legacy md without a `trust:` line is migrated mechanically on the
next `memory-index`: own-project provenance (a sourceSession / sourceCommit) +
project/global/user scope → `trusted`; otherwise `unknown`. Existing digested project
facts keep appearing in the primer; unprovenanced entries default out.

## 0.9.7 — 2026-06-23

**Memory types: drop the two unused types (`working`, `artifact`).**

The Memory OS has four typed-memory types — `core` / `semantic` / `episodic` /
`procedural` — matching what digests actually produce. `working` and `artifact`
were declared but had **no writer** (no plugin path ever emitted them), so they
are removed from `MemoryType`, the gate's valid-type set, the `memory-query`
payload (the always-empty `working` / `artifacts` buckets are gone), and
`memory-lint`'s stale-candidate check (now `episodic` only). `qa` and `entity`
remain separate derived layers, not memory types.

**Compatibility:** no plugin writer ever produced `working`/`artifact` entries,
so real stores are unaffected. A hand-authored legacy `working`/`artifact` md is
treated as unsupported/ignored — it still parses into the index but is never
surfaced in queries or the primer, and `memory-write` rejects the type. Resolves #20.

## 0.5.0 — 2026-06-10

**Memory OS v2 — automatic project memory + a personal knowledge base.**
v1 made typed memory exist behind a manual `/vibebook-context`. v2 closes the
killer use case: project memory now loads **automatically** at session start,
and sessions grow an **entity wiki**.

### SessionStart auto-injection (the killer use case, automatic)

- **New `SessionStart` hook** (`hooks/session-start.sh`) injects the cwd
  project's primer (Core + Semantic + Procedural) at the start of every
  session — so a new session begins already knowing the project without
  running anything.
- **New read-only `memory-primer --cwd` command** backs the hook. Strictly
  read-only (prefers the digest-written `_primer/<project>.md`, falls back to
  rendering from the index in-memory), never writes, always exits 0, silent
  when there's no project memory. (The existing `memory-query` writes the
  primer file, so it is deliberately NOT used by the hook.)
- Primer sections are capped (top-N by importance) for a hard token budget.

### Entity wiki — personal knowledge base

- **New `memory/entities/<project|_global>/<slug>.md`** living pages — one per
  file / symbol / API / concept / person — that aggregate what's known about an
  entity across sessions, with a committed `.vibebook/index.entity.json`.
- This is a **derived layer, not a 7th memory type**: an entity page is a
  synthesis / reverse index (no lifecycle/supersede), distinct from the typed
  memory facts.
- **New `entity-write` / `entity-query` / `entity-index` commands.**
  `entity-query --entity <name>` does a reverse lookup (which memories
  reference the entity) — the raw material the digest agent uses to author a
  page. Path-safety guarded; own light scorer (not the memory BM25).
- **Digest step P7.6** synthesizes/updates entity pages after typed-memory
  distillation; `/vibebook-context` gains an **Entities** browse section.

> Cross-device aggregation of entity pages ships as a small `merge-books`
> entity pass in the vibebook npm CLI.

## 0.3.0 — 2026-06-10

**Typed memory layer — a new session starts already knowing the project.**
vibebook now distills durable, typed memory from your sessions and loads it
at the start of work, so an agent opening a fresh session in a project begins
familiar with it (architecture, setup, gotchas, rules) instead of re-learning
the codebase every task.

### New

- **Six memory types** written as markdown under `memory/<type>/<scope>/<slug>.md`:
  `core` (never-forget rules), `semantic` (project facts/architecture),
  `procedural` (how-to + gotchas), `episodic` (lightweight chronicle pointers),
  `working`, `artifact`. Markdown is the source of truth; a committed
  `.vibebook/index.memory.json` mirrors it for retrieval.
- **Three CLI subcommands**: `memory-write` (render md + update index +
  supersede), `memory-query` (resolve cwd→project, score, emit layered context
  + refresh the per-project primer), `memory-index` (rebuild the index from
  markdown — recovery path).
- **`/vibebook-context` skill** — run at the start of work to load the
  project's typed memory (Core / Procedures / Project facts / Episodes /
  Conflicts) plus a compact per-project primer.
- **Per-project primer** (`memory/_primer/<project>.md`) — the carrier of
  "don't forget the project", refreshed on every query.
- **JS retrieval scorer** — BM25-lite term overlap over title/summary/entities
  plus scope, file/commit overlap, recency, importance, and prior-use signals,
  with a `whyRecalled` explanation per hit. No SQLite, no native deps.
- **Digest distill step (P7.5)** — after publishing chronicles/topics,
  `/vibebook` distills durable typed memory for the project.

### Changed

- **Decoupled from memex.** vibebook no longer hands off to memex; atomic
  insights are captured as `procedural`/`semantic` typed memory in P7.5.
- **Robust plugin-binary discovery** — skills now locate the bundled binary
  across any marketplace dir (`cache/*/vibebook/*`), so installs from the
  `vibebook-plugin` marketplace resolve correctly.

> Cross-device aggregation of `memory/` (union by id, latest wins) ships in
> the vibebook npm CLI 0.8.6 (`merge-books` + `sync` staging).

## 0.2.0 — 2026-05-23

**Full sync of the spool extractor with vibebook (npm) 0.7.1.** Before
this, plugin's standalone scan was stuck on 0.6.x extractor logic — so
users with only the plugin installed (no npm `vibebook`) hit five
classes of bugs that npm vibebook had already fixed. This release
brings the plugin to parity.

### Fixes inherited from npm vibebook

- **Copilot `chatSessions/<id>.jsonl` chronological reconstruction**
  (npm 0.6.2). VS Code stores Copilot as a rolling-window state log;
  pre-0.2.0 the plugin captured only the latest visible turn (~5–8% of
  multi-turn agent sessions). Now walks events chronologically and
  appends snapshot elements to a growing `turns[]` array.
- **Copilot agent-mode response extraction** (npm 0.6.2). Agent
  sessions rarely emit `markdownContent`; they emit `thinking` +
  `toolInvocationSerialized`. Both are now extracted as ContentBlocks.
- **Claude `isMeta=true` entries filtered** (npm 0.6.3). System-injected
  slash-command skill bodies no longer leak into displayName derivation
  (the `Step-0-—-Detect-the-mode-DO-THIS-FIRST…` artifact is gone).
- **Per-session manifest + Table of Contents in md frontmatter** (npm
  0.7.0). Every rendered md now has `manifest_version: 1` +
  `tools_used` histogram + `commits` + `files_touched` +
  `candidate_decisions` + a `# Table of Contents` block with
  `→L<line>` jump offsets. Skill consumers can navigate huge sessions
  without loading the whole body.
- **Copilot `chatSessions/` vs `transcripts/` dedupe** (npm 0.7.1).
  When the same sessionId exists in both source formats within one
  workspace, only `chatSessions/` is yielded. Stops the duplicate-.md
  problem (~83 orphan files on the maintainer's machine before fix).
- **Empty-shell session skip** (npm 0.7.1). VS Code creates a chat
  session file for every tab opened (even ones immediately closed);
  these have no `requests` and fell through to `1970-01-01/untitled__*.md`
  files. Now skipped at scan time.

### Breaking

- **Dropped `.raw.json` sibling files.** Each session now writes a
  single `.md`. The .md carries all session data (rich content
  blocks, manifest, TOC). `index.json` `relativePath` points at the
  .md directly. `prepare.ts`'s existing `.raw.json` → `.md` regex swap
  becomes a no-op (preserved for back-compat with old indices).

### Files synced from `june9593/vibebook@v0.7.1`

- `src/_shared/types.ts` — added `ContentBlock`, `SessionManifest`,
  `TocEntry`, `contentBlocks` field, `originSessionId` field
- `src/_shared/sources/claude-code.ts` — verbatim
- `src/_shared/sources/vscode-copilot.ts` — verbatim
- `src/_shared/digest/manifest.ts` — new
- `src/_shared/digest/toc.ts` — new
- `src/spool/writer.ts` — 2-pass renderer with manifest + TOC, drops
  `.raw.json` output
- `src/spool/scan-and-import.ts` — empty-shell skip, `.md`-only output

22/22 vitest passing (was 22 in 0.1.11 too — same test count, all
adapted to the longer fixture content the 10-char sanitizer requires).

## 0.1.11 — 2026-05-13

Pre-opensource documentation cleanup. No behavior changes.

### Changed

- **README.md**: rewritten to lead with the user-facing problem
  ("don't re-derive what past-you figured out") instead of jumping
  to "digests sessions into chronicles". Added a `## Repo layout`
  section describing what each top-level dir is for, including
  `site-template/` (Astro template for `site serve / build`) and
  `tests/` (vitest suite for contributors).
- **CHANGELOG**: removed implementation notes and grouped early releases
  (0.1.1–0.1.9) into one summary.
- **`.npmignore`**: added a comment explaining why it's `*` (this
  package is marketplace-only, never published to npm).
- **Removed `bin/.gitkeep`**: leftover scaffolding from when bin/
  was empty; obsolete since `bin/vibebook-plugin.js` is committed.

## 0.1.10 — 2026-05-13

`vibebook-recall` skill description rewritten to defeat the
"I'll just `git log --grep`" reflex AI falls into for retrospective
questions like "之前是怎么解的". For example, using only Git search for a
past timeout finds commit messages but can miss why a fix was chosen.

### Changed (`skills/vibebook-recall/SKILL.md` description)

- "Use this EVEN when you can grep" → "**Use this BEFORE
  `git log --grep`**" (specific reflex to override).
- Added Chinese trigger phrases: "之前是怎么解的", "上次怎么处理的",
  "以前遇到过吗" — equivalent English phrases were already there
  but cross-language matching is unreliable.
- Added explicit anti-pattern callout: jumping to git log for
  "how was X solved" finds commit messages but drops the conversation
  context where the user explained what didn't work.
- Sequenced: "Run stage 1 FIRST; if no topic matches, *then* fall
  back to git" — earlier description left ordering ambiguous so AI
  read "git is faster" subtext.

No code change; description-only patch on the recall skill.

## 0.1.1–0.1.9 — 2026-05-13

Early releases improved how the plugin runs on its own. Highlights,
in landing order:

- **0.1.1**: tolerant `readPluginConfig()` so plugin commands don't
  require `~/.vibebook/config.json` to exist.
- **0.1.2**: bundled `bin/vibebook-plugin.js` committed to git
  (marketplace install is `git clone` only — no `npm install`); rewrote
  `scan-and-import` to render `.md` + `.raw.json` and update
  `index.json` so downstream `prepare` actually finds sessions; added
  the autonomy gate test.
- **0.1.3**: marketplace renamed `vibebook` → `vibebook-plugin` to
  coexist cleanly with the npm `vibebook` repo's own marketplace
  descriptor. Plugin name stays `vibebook` so user-facing slash
  commands are unchanged.
- **0.1.4**: scan now walks both Claude Code AND VS Code Copilot Chat
  history (the 0.1.2 refactor accidentally dropped Copilot).
- **0.1.5**: autonomy gate test extended to plant a Copilot fixture
  too, so 0.1.4-class regressions can't slip past tests.
- **0.1.6**: SKILL.md text rewritten to drop npm-CLI-era assumptions
  ("User has already run vibebook sync...") that were pushing the AI
  to abort with "vibebook CLI not installed" before the plugin's own
  `orchestrate` could even run.
- **0.1.7**: `publish` and `catalog-regen` now emit JSON success
  summaries to stdout. AI was previously deducing success only by
  rerunning publish and seeing "already exists" errors — fragile, and
  wrong if the first run partially failed.
- **0.1.8**: skill uses `VBP=$(ls -td ~/.claude/plugins/cache/...)`
  to discover the plugin path — `${CLAUDE_PLUGIN_ROOT}` isn't set in
  in-session Bash, just hooks. `orchestrate` JSON now includes
  `memexInstalled` so the skill doesn't have to spawn its own
  `command -v memex` (which AI generalized into also checking
  `vibebook` on PATH and then bailing).
- **0.1.9**: SKILL.md fan-out rewrite. Triggers on total source size
  (KB), not session count. Mandates putting all `Agent(...)` calls in
  ONE message for actual parallelism. Requires 3-minute progress
  reports so the user can tell waiting from stuck. Probe must test
  Write tool, not just Bash; chronicle agents must use Write, not
  Bash heredoc (heredoc breaks on JSON with backticks/Unicode).

## 0.1.0 — 2026-05-12

Initial release. Spun out from `vibebook` npm package
([june9593/vibebook](https://github.com/june9593/vibebook)) so the
plugin is independently installable from the Claude Code marketplace.

### What's in this release

- `/vibebook` skill — project & global mode digest with memex hand-off
- `/vibebook-recall` skill — three-stage progressive recall
- Self-contained: scans `~/.claude/projects/` directly, no external CLI required
- One-time first-run nudge mentions the optional `vibebook` npm CLI for cross-device sync
- Stop hook reminder to run `/vibebook` after each session

### Compatibility

- `~/.vibebook/session-repo/` schema is the same one used by the
  optional `vibebook` npm CLI — both can coexist on one machine and
  write to the same spool with sessionId-keyed entries.
- The plugin itself does not require the npm CLI to be installed.

### Notes for users with the `vibebook` npm CLI installed

Existing data keeps working. The plugin and the npm CLI cooperate
on the spool path: the plugin owns digest + recall; the npm CLI owns
cross-device sync (push/pull/resume). Install one, both, or neither
based on what you need.
