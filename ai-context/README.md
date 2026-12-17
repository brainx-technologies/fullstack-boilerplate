# ai-context (template)

The starting project context for apps made from this template. aiflow's "Start from scratch" copies this folder with the template, and the setup agent adjusts it to the new app (name, the backend that is kept, database names, the hello API and landing page). aiflow then saves it as the project's first context version, so no separate project analysis is needed.

The layout is exactly what aiflow stores, so it can be read as is:

```
CLAUDE.md                         managed block that every stage agent reads first
docs/ai-context/STACK.md          stack facts, commands, rules for changes
docs/ai-context/ARCHITECTURE.md   components, data flow, contract, ripple map
docs/ai-context/FEATURES.md       one row per feature
docs/ai-context/DEPLOYMENT.md     env var names, build and deploy notes
docs/ai-context/LESSONS.md        empty on purpose: entries are added as the project learns
```

## Placeholders and markers (for the setup agent)

- `{{name}}` app name, `{{slug}}` its slug, `{{db_name}}` and `{{test_db_name}}` the local databases.
- `<!-- backend-mongo -->` ... `<!-- /backend-mongo -->` and the same for `backend-postgres`: a section that only applies to one backend. Keep the sections of the chosen backend (delete only the marker lines) and delete the other backend's sections completely.
- Paths already use the final layout: `frontend/` and `backend/` (the template's `backend-mongo/` or `backend-postgres/` becomes `backend/`).

When the setup is done there must be no `{{`, no `backend-mongo` or `backend-postgres` marker and no mention of the deleted backend left. aiflow checks this before it saves the context.

Keep the size limits: CLAUDE.md block at most 40 lines, STACK.md 120, ARCHITECTURE.md 150. Facts only (real paths and commands); never secrets.

This folder is not part of the generated project. aiflow removes it from the new project's folder after saving the context.
