# Budget Tracker

A small, accessible budget tracker for a family. People register, the admin approves them, and approved people sign in and add the accounts where they keep their money. Transactions and budgets come next.

Live: <https://ign-budget-tracker.vercel.app>

## What works today

- Landing page, a witty 404, and a design system with enforced contrast.
- Registration and sign-in with email and password, plus forgot-password.
- **Admin approval**: a new account waits on a "Waiting for approval" page until the admin approves it.
- **Admin dashboard** (`/admin`, separate sign-in at `/admin/login`): see everyone who registered, approve, disable, enable, and set a new password.
- **Money accounts** (`/app`): a new user's first screen is the add-account form; afterwards they see their accounts as cards. An account has a type (Debit, cash on hand, or Credit, money you owe), a name, an optional account number, a template (On hand, GCash, Maya, GoTyme, BPI, UnionBank, BDO or Maribank) and a starting balance in Philippine pesos (PHP, stored per account). The card takes the template's colour and shows the template (upper left), the name and number (upper right) and the balance (lower left; "Amount owed" for credit). A live card previews the form as you type. The starting balance is set on a calculator keypad that opens in a modal when you tap the amount field (or press Enter or Space on it): digits, decimal point, delete and clear, so no phone keyboard opens. Done, Escape or a click outside closes it with the amount set. A physical keyboard also works while it is open. Names are unique per user, ignoring case; the balance is zero or more and stored as whole centavos; On hand is debit only. They can edit and delete accounts.
- Optional email (verification and password reset) through any SMTP server or Brevo. Off by default.

## Quick start (run it locally)

You need Node 24 and pnpm 10. [mise](https://mise.jdx.dev) installs both from `mise.toml`.

```bash
git clone https://github.com/jaypeeig/budget-tracker.git
cd budget-tracker

mise install                  # Node 24 and pnpm 10. No mise? Install Node 24, then: corepack enable
pnpm install                  # also installs the git pre-push hook

cp .env.example .env.local    # local defaults work as they are
pnpm db:migrate               # creates the local SQLite database at .data/dev.db
pnpm dev                      # http://localhost:3000
```

No database server and no email account are needed locally.

### Create your admin account

1. Open <http://localhost:3000/register> and register with your email.
2. Promote it: `pnpm admin:promote you@example.com`
3. Sign in at <http://localhost:3000/admin/login>. The dashboard lists everyone who registered.

Register a second account to try the approval flow: it waits on `/pending` until you press **Approve** on the dashboard.

## Commands

| Command                             | What it does                                                                                     |
| ----------------------------------- | ------------------------------------------------------------------------------------------------ |
| `pnpm dev`                          | Start the dev server                                                                             |
| `pnpm build` / `pnpm start`         | Production build, then serve it                                                                  |
| `pnpm verify`                       | Everything CI runs: lint, format check, typecheck, tests, build, WCAG scan                       |
| `pnpm lint`                         | oxlint (every `jsx-a11y` rule) and the Given/When/Then structure check                           |
| `pnpm format` / `pnpm format:check` | oxfmt                                                                                            |
| `pnpm typecheck`                    | `next typegen` then `tsc`                                                                        |
| `pnpm test` / `pnpm test:watch`     | Vitest                                                                                           |
| `pnpm a11y`                         | WCAG 2.2 AA scan with axe-core (build first; needs `pnpm exec playwright install chromium` once) |
| `pnpm db:generate`                  | Create a migration after changing `src/db/schema.ts`                                             |
| `pnpm db:migrate`                   | Apply migrations to the configured database                                                      |
| `pnpm admin:promote <email>`        | Make a registered account an approved admin                                                      |
| `pnpm docs:check`                   | Check that the docs still match the code: commands, settings, paths, links, rules                |

`.env.local` is loaded by `pnpm dev` and by `db:migrate` and `admin:promote`.

## How accounts work

```mermaid
flowchart LR
  A[Register] --> B[Pending]
  B -- admin approves --> C[Approved]
  C -- admin disables --> D[Disabled]
  D -- admin enables --> C
  C --> E[Can use the app]
  B --> F[Waiting page]
  G[ADMIN_EMAIL or admin:promote] --> H[Admin]
```

An admin is an ordinary account with the `admin` role. Disabling someone blocks sign-in and ends their sessions. If someone forgets their password and email is off, the admin sets a new one from the dashboard.

### Money accounts API

Signed-in, approved users (and admins) only, and each person sees only their own accounts. Errors come back as `{ error: { code, message, hint } }`.

| Request                    | Does                                                                                                              |
| -------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `GET /api/accounts`        | Lists your accounts                                                                                               |
| `POST /api/accounts`       | Adds one: `{ name, type, template, accountNumber, startingBalance }`. Pesos are text; `accountNumber` is optional |
| `PUT /api/accounts/:id`    | Replaces all of an account's fields (same body as POST)                                                           |
| `DELETE /api/accounts/:id` | Deletes an account. Revisit when transactions exist                                                               |

## Project layout

| Path                        | Contents                                                           |
| --------------------------- | ------------------------------------------------------------------ |
| `src/app`                   | Routes: pages and API handlers. Kept thin                          |
| `src/auth`                  | Registration, sign-in, approval gate, forms, the Better Auth setup |
| `src/admin`                 | The dashboard: types, repository, service, controller, UI          |
| `src/accounts`              | Money accounts: types, repository, service, controller, UI         |
| `src/email`                 | The email port and its providers (Brevo, SMTP, console)            |
| `src/errors`                | Named errors with codes, and plain-language messages               |
| `src/db`                    | Database client and schema                                         |
| `src/home`, `src/not-found` | The landing page and the 404 page                                  |
| `src/design`                | Tests that guard the colour tokens                                 |
| `src/lib`                   | Small shared helpers                                               |
| `src/components/ui`         | shadcn/ui components                                               |
| `tests/builders`            | Test data builders (in-memory database, fake email, SMTP sink)     |
| `scripts`                   | Migrations, admin promotion, WCAG scan, screenshots                |
| `drizzle`                   | SQL migrations                                                     |
| `.claude`                   | Agents and rules for Claude Code (see below)                       |

Stack: Next.js 16 (App Router, `cacheComponents`), React 19, Tailwind 4, shadcn/ui, Better Auth, Drizzle with libSQL (SQLite locally, Turso in production), Vitest, Playwright and axe-core, oxlint and oxfmt, Vercel.

## Settings

Every setting is in [`.env.example`](.env.example), with comments. The ones that matter:

| Variable                                | Needed     | Meaning                                                                                            |
| --------------------------------------- | ---------- | -------------------------------------------------------------------------------------------------- |
| `BETTER_AUTH_SECRET`                    | Yes        | Signs sessions. Use `openssl rand -base64 32` in production                                        |
| `BETTER_AUTH_URL`                       | Yes        | The public address of the app                                                                      |
| `DATABASE_URL`, `DATABASE_AUTH_TOKEN`   | Production | One fixed Turso database. Unset locally: a SQLite file is used                                     |
| `EMAIL_PROVIDER`                        | No         | `off` (default), `smtp`, `brevo`, `console` (local only)                                           |
| `EMAIL_FROM`, `SMTP_*`, `BREVO_API_KEY` | With email | Provider settings. See [.claude/rules/email.md](.claude/rules/email.md), which has the Gmail steps |
| `ADMIN_EMAIL`                           | Production | The registered account to make admin at the next deploy                                            |

## Quality gates

- **Pre-push hook** runs `pnpm verify`. A push with a failing test, lint error, type error, failed build or accessibility violation is blocked.
- **CI** runs the same checks on every pull request and every push to `main`. `main` requires them to pass.
- **Security** (`.github/workflows/security.yml`) runs on every pull request. It generates a CycloneDX software bill of materials from the lockfile, scans it for known vulnerabilities, and writes a detailed report to the run summary: counts per severity, every finding with its CVSS score, exploit likelihood (EPSS), installed and fixed versions and advisory link, and a write-up of each critical or high one. The SBOM and the JSON report are attached to the run as artifacts. The job fails when a critical vulnerability is found; lower severities are only reported. It does not run on the pre-push hook.
- **Tests** are written Given / When / Then with one assertion each. See `.claude/rules/unit-tests.md`.
- **Docs** are checked too: `pnpm docs:check` fails when the README, `.env.example` or the rules say something the code no longer does.
- **Accessibility** targets WCAG 2.2 AA. `pnpm a11y` seeds a throwaway database, signs in as a pending user, an approved user and the admin, and scans every page in light and dark mode at desktop and phone sizes.

## Deploy (Vercel and Turso)

Pushes to `main` deploy to production on Vercel. The `vercel-build` script runs the database migrations first, then builds.

Set these for **Production** in Vercel (Settings, Environment Variables):

1. `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL`.
2. `DATABASE_URL` and `DATABASE_AUTH_TOKEN`, from your Turso database.
3. Optionally the email settings.

First admin: register on the live site, set `ADMIN_EMAIL` to that email, and redeploy. The build log says `... is now an approved admin`.

Things that have bitten before:

- **Do not use the Vercel Turso integration's `TURSO_*` variables for real data.** It creates a new database for every deployment, so accounts vanish on the next deploy. Use one fixed database through `DATABASE_URL`.
- **Set `DATABASE_URL` and `DATABASE_AUTH_TOKEN` together.** A URL without its token makes every production build fail at the migration. The live site stays up, but nothing new deploys.
- **A change to an environment variable needs a redeploy** to take effect.
- Vercel keeps integration secrets write-only, so `vercel env pull` cannot give you the database credentials.
- Hobby keeps runtime logs for 30 minutes: `vercel logs -e production`.

## Working on it

What was done and what comes next is in [docs/diary.md](docs/diary.md).

Every change goes through a branch and a pull request, merged with a rebase so the small commits stay. Commits are small and focused, in conventional style. A pull request description has three sections: Summary, Breaking changes, Screenshots.

### Claude Code agents and rules

`.claude/agents` has three agents: `feature-builder` (a change from branch to pull request), `committer` (small, checked commits) and `pr-creator` (screenshots and the pull request). `.claude/skills/docs-hygiene` is a skill that audits and updates the docs: run it after changing commands, settings, folders or rules. `.claude/rules` holds the conventions they follow:

| Rule                   | Covers                                   |
| ---------------------- | ---------------------------------------- |
| `workflow.md`          | Branches, checks, pull requests, merging |
| `feature-structure.md` | The folder layout of a feature           |
| `unit-tests.md`        | Given / When / Then                      |
| `errors.md`            | Named errors, codes, hints               |
| `design-system.md`     | Colours, type, sizes                     |
| `accessibility.md`     | WCAG 2.2 AA                              |
| `email.md`             | The email port, providers, Gmail setup   |
| `deployment.md`        | Vercel and Turso rules                   |

## Troubleshooting

| Symptom                                 | Fix                                                                                                                                                                                                         |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm a11y` cannot launch a browser     | `pnpm exec playwright install chromium`                                                                                                                                                                     |
| `typecheck` mentions `.next/dev/types`  | `rm -rf .next` and run it again                                                                                                                                                                             |
| A push is rejected by the hook          | Run `pnpm verify` to see which check failed                                                                                                                                                                 |
| "Too many attempts" when signing in     | Sign-in is limited to three tries per ten seconds. Wait a moment                                                                                                                                            |
| Registered locally but cannot sign in   | Email is on. Set `EMAIL_PROVIDER=off` in `.env.local` and restart, or open the link printed in the terminal                                                                                                 |
| Build log says `No account for ... yet` | The `ADMIN_EMAIL` account is not registered on that database yet. Register it, then redeploy                                                                                                                |
| Port 3000 is busy                       | Next quietly picks another port and prints it. Set `BETTER_AUTH_URL` in `.env.local` to that exact address and restart, or sign-in and registration are refused. Or choose one yourself: `pnpm dev -p 3200` |
