---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
---

# Unit test rules

Given/When/Then through nested `describe` blocks, so the test path reads as one sentence. Test behavior, not implementation.

- **Given** is the state and preconditions.
- **When** is the action: the function under test being called, or the user doing something.
- **Then** is the behavior the caller observes: a return value, a thrown error, or a call across a boundary.

```ts
describe("parseEmail", () => {
  describe("Given a string with no @ character", () => {
    describe("When parseEmail is called", () => {
      it("Then it throws a ValidationError", () => {
        expect(() => parseEmail("not-an-email")).toThrow(ValidationError);
      });
    });
  });
});
```

## Rules

1. Unit tests sit beside the code as `<name>.test.ts` (`.test.tsx` when they render JSX).
2. Top-level `describe` names the unit. Nested describes start with `Given ` or `When `. `it` starts with `Then `.
3. Full nesting is for behavior with real setup. For a small pure function, one `describe("Given …")` per case is enough and `When` can be dropped. Do not write forty lines of scaffolding for ten lines of code.
4. Compound a multi-part Given into one sentence: "Given a cart with one in-stock item and one out-of-stock item".
5. Shared setup for a Given goes in `beforeEach` on the enclosing `describe`. Nest by Given, not by method name.
6. Order `describe` blocks by Given: failing cases first, the valid case last.
7. Use builders from `tests/builders/`, like `buildUser({ subscribed: false })`. Create the builder there if it is missing.
8. One assertion per `it`. `expect(result).toEqual({ id, email })` on one object is still one assertion.
9. No `if`, loops or try/catch in tests. No `.only` / `.skip`.
10. Tests of server code (auth, database, mailers) start with `// @vitest-environment node`. The default jsdom environment breaks token signing.
11. Query like a user (`getByRole`, `getByText`). Assert behavior, not internals or error message text. Mock only what you don't own (network, time). Name magic values.

## What enforces it

`pnpm lint` (so the pre-push hook and CI too): oxlint vitest rules cover rules 8 and 9. `scripts/check-gwt.mjs` covers rule 2 and Given nesting. Rules 1, 3-7, 10 and 11 are review conventions.
