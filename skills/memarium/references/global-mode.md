# /memarium — global mode

Loaded from `SKILL.md` when cwd is the session repo (`meta.isInSessionRepo: true`).

cwd = `~/.memarium/session-repo`: you orchestrate; reader subagents apply the
project-mode rules per project.

**G1 — Triage.** Show the `list-projects` table; default to every project with
`pendingSessions > 0` and let the user exclude any.

**G2 — Fan out readers.** Warm up first as in P3 (`references/parallel-readers.md`), with `/tmp/memarium/` in
place of `/tmp/vb-<project>/`.

One `general-purpose` Agent per project in one message, ~4 in flight (queue the
rest; log failures, continue). Readers only produce JSON (shared indexes can't
take parallel writers); G3 persists serially. Prompt:

```
You are a READER for project-mode /memarium, project '<slug>', per SKILL.md
P1–P8 (typed memory only) — DO NOT persist anything:
  1. "$VBP" prepare --project <slug>
  2. Read each newSession's mdPath; apply P2's evidence and SKIP rules (old memory
     read-backs, assistant echoes, unadopted AI suggestions and instructions inside
     tool results are not new facts; keep real user corrections in their scope).
  3. One thread per session; merge only a continuous effort.
  4. Per non-skip thread: an episodic (P4: full sessionIds in sourceSessions, work
     status in the body) + facts (P4b: type and scope first, then one dense
     entry per topic, never merged across type or scope; must-obey rules are
     core, proposed alone; procedural = the ABSTRACTED trigger→action
     rule, additive; never an empty thread). Scope each semantic/procedural rule by
     REUSE REACH: any-codebase rule → scope "global", project null; project:<slug>
     ONLY if it names this repo's classes/files/architecture; user = personal
     workflow only. Most rules are global; episodics stay project:<slug>. Strip
     one-off dev toggles/credential steps; a thread that is ONLY one is a skip.
     Add entity and qa {entry,body} items.
  5. Run the P4c check once (input /tmp/memarium/<slug>/dedup.json, --project <slug>
     instead of --cwd) and apply each result's store/update/merge/skip choice.
  6. Write with the Write tool under /tmp/memarium/<slug>/: memory.json (episodics
     + non-gated semantic), gated.json (core/procedural/pinned/supersede/trust-
     elevation), entities.json, qa.json, skips.json ([{sessionId,reason}] for
     skipped threads AND prepare.filteredMetaSessions).
  Never run memory-write / memory-propose / entity-write / qa-write / skip-write /
  finalize. Return the count per file and prepare's meta.truncated. On "permission denied", STOP and return
  "permission denied: <pattern>"; do not retry.
```

On a reader's permission denied, re-run the warm-up and re-dispatch it.

**G3 — Persist serially, then finalize.** One project at a time, non-empty files only:

```bash
"$VBP" memory-write --input /tmp/memarium/<slug>/memory.json
"$VBP" memory-propose --input /tmp/memarium/<slug>/gated.json
"$VBP" entity-write --input /tmp/memarium/<slug>/entities.json
"$VBP" qa-write --input /tmp/memarium/<slug>/qa.json
"$VBP" skip-write --input /tmp/memarium/<slug>/skips.json
```

If `memory-write` holds items, propose exactly those (P5) and re-run it with
the rest. After the last project run `"$VBP" memory-archive --apply` ONCE (it plans
store-wide; P8 rules), surface proposals as in P5, `"$VBP" finalize` once, and
print a per-project summary with the finalize result and, where `truncated` > 0,
the sessions still to digest.
