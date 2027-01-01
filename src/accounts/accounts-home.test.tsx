import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { buildAccount } from "../../tests/builders/build-accounts-repository";
import { AccountsView } from "./accounts-home";

vi.mock("@/auth/auth-client", () => ({ authClient: { signOut: vi.fn<() => Promise<unknown>>() } }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn<(path: string) => void>(), refresh: vi.fn<() => void>() }),
}));

describe("AccountsView", () => {
  describe("Given an approved user with no accounts", () => {
    describe("When the page is shown", () => {
      it("Then it greets them by name as the one heading", () => {
        render(<AccountsView name="Ada" accounts={[]} />);

        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Welcome, Ada");
      });

      it("Then the add-account form is already open", () => {
        render(<AccountsView name="Ada" accounts={[]} />);

        expect(screen.getByLabelText("Account name")).toBeInTheDocument();
      });

      it("Then there is no list of accounts", () => {
        render(<AccountsView name="Ada" accounts={[]} />);

        expect(screen.queryByRole("list")).not.toBeInTheDocument();
      });

      it("Then they can sign out", () => {
        render(<AccountsView name="Ada" accounts={[]} />);

        expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
      });
    });
  });

  describe("Given an approved user with two accounts", () => {
    const accounts = [
      buildAccount({ id: "a1", name: "BPI Savings", template: "bpi" }),
      buildAccount({ id: "a2", name: "Wallet", template: "on-hand" }),
    ];

    describe("When the page is shown", () => {
      it("Then the heading is Your accounts", () => {
        render(<AccountsView name="Ada" accounts={accounts} />);

        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Your accounts");
      });

      it("Then every account is listed", () => {
        render(<AccountsView name="Ada" accounts={accounts} />);

        expect(screen.getAllByRole("listitem")).toHaveLength(2);
      });

      it("Then the add form is closed behind an Add account button", () => {
        render(<AccountsView name="Ada" accounts={accounts} />);

        expect(screen.queryByLabelText("Account name")).not.toBeInTheDocument();
      });
    });

    describe("When they press Add account", () => {
      it("Then the form opens and takes keyboard focus", async () => {
        render(<AccountsView name="Ada" accounts={accounts} />);
        await userEvent.setup().click(screen.getByRole("button", { name: "Add account" }));

        expect(screen.getByLabelText("Account name")).toHaveFocus();
      });
    });
  });
});
