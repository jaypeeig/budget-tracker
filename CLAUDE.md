# Budget Tracker

Read `README.md` for how to run, test and deploy it, and for the project layout. `@AGENTS.md` says this is not the Next.js you know: read the guides in `node_modules/next/dist/docs/` before writing Next code.

@AGENTS.md

## Always

- Work on a branch and open a pull request to `main`; never commit to `main`. Small commits, one concern each. Merge only when the user says so.
- Update the docs in the same pull request as the code that makes them stale: run the `docs-hygiene` skill, and `pnpm docs:check` must pass.
- `pnpm verify` must pass before you push (lint, format, typecheck, tests, build, WCAG 2.2 AA scan).
- The conventions are in `.claude/rules/` and load by path: `workflow`, `feature-structure`, `unit-tests`, `errors`, `design-system`, `accessibility`, `email`, `deployment`. Agents `feature-builder`, `committer` and `pr-creator` are in `.claude/agents/`. The `docs-hygiene` skill is in `.claude/skills/`.

## Never

- Never enter, read or print a secret. The user types tokens and passwords.
- Never change Vercel settings, run a deploy, or touch production data without the user's approval.
- Never use the university's name, logo or fonts: the design is modelled on public guidance only (see `design-system.md`).
