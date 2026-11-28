---
paths:
  - "src/**/*.ts"
  - "src/**/*.tsx"
---

# Creating a feature

Each feature is one folder, `src/<feature>/`, named in kebab-case. Everything the feature needs lives in it.

```
src/<feature>/
  <feature>.types.ts          # types and schemas, no logic
  <feature>.repository.ts     # data access only
  <feature>.service.ts        # business rules
  <feature>.controller.ts     # entry point: validates input, calls the service, shapes the response
  <feature>.service.test.ts   # unit tests for the service
```

Example: `src/budget/budget.service.ts`.

Skip a file the feature has no use for. `src/admin` has all five. `src/email` has a port, adapters, a config and a service but no controller. `src/auth` is mostly Better Auth plus forms and access rules. `src/errors`, `src/db`, `src/design`, `src/lib` and `src/components/ui` are shared infrastructure, not features.

## Responsibilities

- **types**: shared by every other file. Imports nothing from the feature.
- **repository**: reads and writes data. No business rules. The only layer that talks to the database or an external API.
- **service**: business rules and decisions. Receives the repository as a parameter, never imports the controller.
- **controller**: parses and validates input, calls the service, returns the result or maps errors to a response. No business rules.

Dependencies point one way: `controller → service → repository`, and all three may import `types`.

## Steps when adding a feature

1. Create `src/<feature>/` and `<feature>.types.ts` first.
2. Write the service test first (`<feature>.service.test.ts`, following `unit-tests.md`), with a fake repository.
3. Implement the service until the test passes.
4. Add the repository, then the controller.
5. Wire the controller from `src/app` (route handler or page). Files in `src/app` stay thin: a route handler reads the session and body and calls the controller; a page composes the guards from `src/auth/access-gates.tsx` and presentational components. Business rules never live there.
6. Run `pnpm verify` before pushing. It includes the WCAG 2.2 AA check.

## Features with UI (WCAG 2.2 AA)

Every feature that renders UI must meet WCAG 2.2 AA. The basics, in full in `accessibility.md`:

- Native elements first: `button` for actions, `a` for links, a `label` for every input, one `h1`, one `main`.
- Text contrast 4.5:1, targets at least 24 by 24px, a visible keyboard focus, `alt` on images, a name on icon-only controls.
- Style with the design tokens and type rules in `design-system.md`.
- Failures follow `errors.md`: named errors with codes, and messages that say what to do.
- Build with the shadcn components in `src/components/ui`. Link-styled buttons use `cn(buttonVariants(...))` on a real `<a>`.
- Query by role in tests (`getByRole`, `getByLabelText`). If a test can only find an element by test id, the markup is probably not accessible.
- Add a public page to `src/app` and `pnpm a11y` scans it automatically, at desktop and mobile sizes, light and dark. A page behind sign-in needs a persona added to `scripts/check-a11y.mjs`, or the scan only sees the redirect.

Enforced twice: oxlint runs every `jsx-a11y` rule as an error (`pnpm lint`), and `pnpm a11y` runs axe-core against the built app. Both run in the pre-push hook and the CI `check` job, so a violation blocks the PR. Automated checks find about a third of problems: test the keyboard path by hand before opening the PR.

## Conventions

- Import across features through the alias: `@/<feature>/<feature>.service`. Never reach into another feature's repository.
- Skip a file only when the feature has nothing for it (no data access, no repository). Do not create empty files.
- Anything shared by two features moves to `src/lib` (code) or `src/components` (UI), only once the second feature needs it.
- This Next.js has `cacheComponents` on. Anything that reads request data (`headers()`, `cookies()`, `searchParams`) must sit inside `<Suspense>`, and must read it **before** creating a database client, or `next build` tries to open the database.
- Commit in small steps: types, then service and its test, then repository, then controller and wiring.
