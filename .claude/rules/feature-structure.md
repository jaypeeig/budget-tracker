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
5. Wire the controller from `src/app` (route handler or page). Files in `src/app` stay thin: they call the controller and nothing else.
6. Run `pnpm verify` before pushing.

## Conventions

- Import across features through the alias: `@/<feature>/<feature>.service`. Never reach into another feature's repository.
- Skip a file only when the feature has nothing for it (no data access, no repository). Do not create empty files.
- Anything shared by two features moves to `src/shared/`, only once the second feature needs it.
- Commit in small steps: types, then service and its test, then repository, then controller and wiring.
