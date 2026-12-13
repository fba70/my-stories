@AGENTS.md

# my-stories

Next.js 16 full-stack app. GitHub: https://github.com/fba70/my-stories

## Read first

- `docs/infra/infra.md` — core requirements and coding rules
- `docs/infra/stack.md` — how the stack is set up, folder rules, coding rules
- `docs/docs/setup.md` — local setup, commands, env vars, routes

## Docs layout

- `docs/docs` — system documentation
- `docs/infra` — core software, infrastructure, coding principles
- `docs/specs` — feature specs
- `docs/todo` — future tasks not in specs

Keep this file short. Put details in `docs/` and link them here.

## Hard rules

- Never run `git add`, `git commit`, or `git push`. The user does these by hand.
- No DB access in API routes. DB only via server functions in `src/server/`.
- Keep secrets out of git. Use `.env.local`; commit only `.env.example`.
