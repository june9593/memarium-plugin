# /memarium — P6 entity wiki and P7 Q&A

Loaded from `SKILL.md` when a digest has an entity or a Q&A page worth writing.

## P6 — Entity wiki

One living page per entity (file/symbol/API/concept/person) the session is
genuinely about; be conservative. `"$VBP" entity-query --cwd "$(pwd)" --entity
"<name>"` returns `matchedEntities` (pages to update in place),
`referencingMemories` and ranked `entities`. Write `/tmp/memarium-entities.json`
items: `entry.id = entity/<project|_global>/<kebab-slug>`, `kind`, `title`,
`aliases`, `sourceMemoryIds`, `sourceSessions`, `sourceFiles`,
`relatedEntities`; body = one-line definition + **What it is** / **Key facts** /
**Gotchas** / **Related**. Persist with
`"$VBP" entity-write --input /tmp/memarium-entities.json`; skip if nothing qualifies.

## P7 — Distill Q&A

Prefer nothing. Write a page ONLY when the **user asked** it, it was **resolved
in-session**, the answer has **reuse value** and **clear sources** (compound
questions, troubleshooting conclusions, decision rationale, operational routes;
plain facts belong in typed memory). Items carry `scope`/`project`/`question`/
`answerSummary`/`kind`/`tags`/`sources`/`sourceMemoryIds`/`sourceSessions`:
`"$VBP" qa-write --input <file>`. A re-asked question upserts its page.
