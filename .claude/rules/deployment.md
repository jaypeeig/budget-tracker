# Deployment (Vercel and Turso)

Pushes to `main` deploy to production on Vercel. `vercel-build` runs the database migrations, and the admin promotion, before `next build`, for production builds only. Preview builds never touch a database.

## Database

- Production uses **one fixed Turso database** through `DATABASE_URL` and `DATABASE_AUTH_TOKEN`. Set them together: a URL without its token makes every production build fail at the migration (the live site stays up, nothing new deploys).
- Never rely on the `TURSO_*` variables from the Vercel Turso integration for real data. It creates a new database for every deployment, so accounts vanish on the next deploy. They are only a fallback.
- `scripts/database-config.mjs` decides which database every script and the app use. A token is never borrowed from another database.
- Vercel keeps integration secrets write-only, so `vercel env pull` cannot give you the database credentials. Do not try to run migrations from a laptop against production: they run in the build.
- A migration is a new SQL file made with `pnpm db:generate`. A failing migration fails the build, which is the safety net.

## Environment variables

- Required in Production: `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `DATABASE_URL`, `DATABASE_AUTH_TOKEN`. Email and `ADMIN_EMAIL` are optional. Every setting is in `.env.example`.
- A change to a variable only takes effect at the next deploy (`vercel redeploy <url>`).
- **Secrets are typed by the user.** The assistant never enters a token or password, and never sees one. Non-secret values (a URL, an address) may be set by the assistant when asked.
- Do not remove or overwrite a variable without the user's approval. The Vercel CLI refuses `vercel env rm` until a human approves and needs `--confirm-name`.
- Do not add a variable that makes production builds depend on something not yet set.

## First admin

Register on the live site, set `ADMIN_EMAIL` to that email, and redeploy. The build promotes an existing account only, so nobody can claim the admin email by registering first. The build log says `... is now an approved admin`, or `No account for ... yet`.

## Looking at production

- Runtime logs: `vercel logs -e production` (Hobby keeps 30 minutes).
- A build log: `vercel inspect <deployment-url> --logs`.
- The failed deployment's address is in `vercel ls`. The aliased production URL is https://ign-budget-tracker.vercel.app.
- The `pr-assets` branch only holds screenshots. Its `vercel.json` turns deployments off for it. Leave it alone.
