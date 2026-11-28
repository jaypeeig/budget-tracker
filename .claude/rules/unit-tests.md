---
paths:
  - "**/*.test.ts"
  - "**/*.test.tsx"
---

# Unit test rules

Test behavior, not implementation. Enforced by `pnpm lint` (oxlint vitest rules + `scripts/check-gwt.mjs`), the pre-push hook and CI.

## Shape: Given / When / Then

- **Given** = state and conditions. **When** = the one action (e.g. the user clicks). **Then** = the assertion.

```tsx
describe("Cart", () => {
  describe("Given an empty cart", () => {
    beforeEach(() => render(<Cart items={[]} />));

    describe("When the user clicks checkout", () => {
      beforeEach(() => userEvent.click(screen.getByRole("button", { name: /checkout/i })));

      it("Then it shows an empty cart error", () => {
        expect(screen.getByRole("alert")).toHaveTextContent(/empty/i);
      });
    });
  });
});
```

## Rules

1. Top-level `describe` names the unit. Then `describe("Given …")` > `describe("When …")` > `it("Then …")`.
2. One assertion per `it`. A second fact is a second `Then`.
3. Shared Given goes in `beforeEach`; the action goes in the `When` block.
4. No `if`, loops or try/catch in tests. No `.only` / `.skip`.
5. Query like a user (`getByRole`, `getByText`). Assert behavior, not internals or error message strings.
6. Mock only what you don't own (network, time). Name magic values.
7. List failure Givens before the happy path.
