import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildAccount } from "../../tests/builders/build-accounts-repository";
import { AccountItem } from "./account-item";

const refresh = vi.hoisted(() => vi.fn<() => void>());
const fetchMock = vi.hoisted(() => vi.fn<(url: string, init?: RequestInit) => Promise<Response>>());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

const ACCOUNT = buildAccount({
  id: "a1",
  name: "GCash",
  type: "debit",
  template: "gcash",
  accountNumber: "0917 123 4567",
  startingBalanceMinor: 25_050,
});

describe("AccountItem", () => {
  beforeEach(() => {
    refresh.mockReset();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
    render(<AccountItem account={ACCOUNT} />);
  });

  describe("Given a GCash debit account with 250.50 pesos", () => {
    describe("When it is shown", () => {
      it("Then it names the account", () => {
        expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("GCash");
      });

      it("Then it says the type in words", () => {
        expect(screen.getByText("Debit account (Cash on hand)")).toBeInTheDocument();
      });

      it("Then the card shows the balance", () => {
        expect(screen.getByText("₱250.50")).toBeInTheDocument();
      });

      it("Then the card shows the account number", () => {
        expect(screen.getByText("0917 123 4567")).toBeInTheDocument();
      });
    });
  });

  describe("Given the person opens the edit form", () => {
    beforeEach(async () => {
      await userEvent.setup().click(screen.getByRole("button", { name: "Edit GCash" }));
    });

    describe("When the form appears", () => {
      it("Then keyboard focus moves to the name field", () => {
        expect(screen.getByLabelText("Account name")).toHaveFocus();
      });
    });

    describe("When they cancel", () => {
      beforeEach(async () => {
        await userEvent.setup().click(screen.getByRole("button", { name: "Cancel" }));
      });

      it("Then the account is shown again", () => {
        expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("GCash");
      });

      it("Then keyboard focus returns to the Edit button", () => {
        expect(screen.getByRole("button", { name: "Edit GCash" })).toHaveFocus();
      });
    });
  });

  describe("Given the person asks to delete the account", () => {
    beforeEach(async () => {
      await userEvent.setup().click(screen.getByRole("button", { name: "Delete GCash" }));
    });

    describe("When the question appears", () => {
      it("Then it asks for confirmation and warns it cannot be undone", () => {
        expect(screen.getByText(/cannot be undone/)).toBeInTheDocument();
      });

      it("Then nothing is deleted yet", () => {
        expect(fetchMock).not.toHaveBeenCalled();
      });

      it("Then keyboard focus is on the safe choice, Keep it", () => {
        expect(screen.getByRole("button", { name: "Keep it" })).toHaveFocus();
      });
    });

    describe("When they choose Keep it", () => {
      beforeEach(async () => {
        await userEvent.setup().click(screen.getByRole("button", { name: "Keep it" }));
      });

      it("Then the question goes away", () => {
        expect(screen.queryByText(/cannot be undone/)).not.toBeInTheDocument();
      });

      it("Then keyboard focus returns to the Delete button", () => {
        expect(screen.getByRole("button", { name: "Delete GCash" })).toHaveFocus();
      });
    });

    describe("When they confirm and the server deletes it", () => {
      beforeEach(async () => {
        fetchMock.mockResolvedValue(new Response(JSON.stringify({ ok: true }), { status: 200 }));
        await userEvent.setup().click(screen.getByRole("button", { name: "Yes, delete GCash" }));
      });

      it("Then it sends DELETE for that account", () => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/accounts/a1",
          expect.objectContaining({ method: "DELETE" }),
        );
      });

      it("Then the page data is refreshed", () => {
        expect(refresh).toHaveBeenCalledTimes(1);
      });
    });

    describe("When they confirm and the server refuses", () => {
      beforeEach(async () => {
        fetchMock.mockResolvedValue(
          new Response(
            JSON.stringify({
              error: {
                code: "ACCOUNT_NOT_FOUND",
                message: "You have no such account.",
                hint: "Reload.",
              },
            }),
            { status: 404 },
          ),
        );
        await userEvent.setup().click(screen.getByRole("button", { name: "Yes, delete GCash" }));
      });

      it("Then it shows the error code", async () => {
        expect(await screen.findByText("ACCOUNT_NOT_FOUND")).toBeInTheDocument();
      });

      it("Then the page is not refreshed", () => {
        expect(refresh).not.toHaveBeenCalled();
      });
    });
  });
});
