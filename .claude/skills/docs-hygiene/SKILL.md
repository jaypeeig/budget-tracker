---
name: docs-hygiene
description: Audit and update the repo's documentation so README.md, CLAUDE.md, .env.example and the .claude rules, agents and skills match the code. Use when asked to update, refresh or review the docs or README, after a change to commands, settings, routes, folders, rules or agents, and before a release.
---

# Docs hygiene

Goal: nothing in the docs is false, and a newcomer can run the app from the README alone. Docs change in the same pull request as the code that made them stale.

## 1. Find the drift

1. Run `pnpm docs:check`. It verifies what a script can: every `pnpm <script>` named in the docs exists and every script is in the README table, every setting the code reads is in `.env.example` (and none is dead), every repo path and relative link resolves, every rule, agent and skill is listed in `README.md` and `CLAUDE.md`, every folder in `src/` is in the README layout. Fix each problem it prints. Fix the docs, unless the code is what is wrong.
2. Then read what a script cannot judge. Compare the code to the docs using the table below.

| When this changed                            | Check and update                                                                                                          |
| -------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| `package.json` scripts                       | README commands table, any rule or agent that names the command                                                           |
| A setting the code reads                     | `.env.example` (with a comment), README Settings table, `deployment.md` if it matters in production, `email.md` for email |
| A folder in `src/`                           | README layout table, `feature-structure.md` variants                                                                      |
| A page or API route                          | README "What works today"; a persona in `scripts/check-a11y.mjs` if it is behind sign-in                                  |
| A rule, agent or skill                       | README tables, `CLAUDE.md` list                                                                                           |
| The stack or a major dependency              | README stack line                                                                                                         |
| How deploys, migrations or the database work | README Deploy, `deployment.md`                                                                                            |
| A bug or trap someone hit                    | README Troubleshooting and the rule it belongs to                                                                         |

## 2. Write it well

- One source of truth. Conventions live in `.claude/rules`, how-to lives in the README. Link, do not copy.
- Short sentences, plain words, copy-pasteable commands. No marketing.
- Do not write numbers that rot: test counts, version lists, dates. Versions live in `package.json` and `mise.toml`.
- Keep `CLAUDE.md` to pointers and the always and never lists.
- Never put secrets, tokens or real user data in docs. Use placeholders such as `you@example.com`.

## 3. Prove it

- Run every command you changed.
- If setup changed, follow the README quick start in a fresh clone in the scratchpad: `git clone`, `pnpm install`, `cp .env.example .env.local`, `pnpm db:migrate`, then `pnpm dev -p <a free port>` with `BETTER_AUTH_URL` set to match. Register, run `pnpm admin:promote`, and sign in at `/admin/login`. That is how a port conflict and an install warning were found.
- `pnpm docs:check` and `pnpm format:check` pass.

## 4. Ship it

Branch `docs/<topic>`, small `docs:` commits, pull request as in `workflow.md`. The Summary says what had drifted and what was corrected. If the docs and the code disagree and you cannot tell which is right, ask the user.
