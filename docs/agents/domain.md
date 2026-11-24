# Domain Docs

How the engineering skills read this repo's domain documentation when they explore the codebase.

## Before exploring, read these

- `CONTEXT.md` at the repo root, or
- `CONTEXT-MAP.md` at the repo root, if it exists. It points to one `CONTEXT.md` per context. Read each one that relates to the topic.
- `docs/adr/`. Read the ADRs that touch the area you are about to change. In multi-context repos, also check `src/<context>/docs/adr/` for decisions scoped to one context.

If any of these files do not exist, proceed without comment. Do not mention their absence and do not suggest creating them. The `/grill-with-docs` skill creates them when a term or decision is resolved.

## File structure

This repo has a single context:

```
/
├── CONTEXT.md
├── docs/adr/
│   ├── 0001-event-sourced-orders.md
│   └── 0002-postgres-for-write-model.md
└── src/
```

## Use the glossary's vocabulary

When your output names a domain concept, use the term as `CONTEXT.md` defines it. This applies to issue titles, refactor proposals, hypotheses and test names. Do not use synonyms that the glossary lists as terms to avoid.

If the glossary does not define the concept you need, you are either inventing language the project does not use, or the glossary has a gap. In the first case, reconsider the term. In the second case, note the gap for `/grill-with-docs`.

## Flag ADR conflicts

If your output contradicts an existing ADR, say so. Do not override the ADR silently:

> _Contradicts ADR-0007 (event-sourced orders). Reopen it because…_
