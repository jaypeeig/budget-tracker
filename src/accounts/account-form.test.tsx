import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { buildAccount } from "../../tests/builders/build-accounts-repository";
import { AccountForm } from "./account-form";

const refresh = vi.hoisted(() => vi.fn<() => void>());
const fetchMock = vi.hoisted(() => vi.fn<(url: string, init?: RequestInit) => Promise<Response>>());
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }));

function jsonResponse(status: number, body: unknown) {
  return Promise.resolve(new Response(JSON.stringify(body), { status }));
}

async function fillNewAccountAndSubmit() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Account name"), "GCash");
  await user.click(screen.getByRole("radio", { name: "E-wallet" }));
  await user.clear(screen.getByLabelText(/Starting balance/));
  await user.type(screen.getByLabelText(/Starting balance/), "250.50");
  await user.click(screen.getByRole("button", { name: "Add account" }));
}

describe("AccountForm", () => {
  beforeEach(() => {
    refresh.mockReset();
    fetchMock.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  describe("Given the add form is shown", () => {
    const onDone = vi.fn<() => void>();

    beforeEach(() => {
      onDone.mockReset();
      render(<AccountForm onDone={onDone} />);
    });

    describe("When it is first shown", () => {
      it("Then the starting balance starts at 0", () => {
        expect(screen.getByLabelText(/Starting balance/)).toHaveValue("0");
      });

      it("Then the balance label says PHP", () => {
        expect(screen.getByLabelText("Starting balance (PHP)")).toBeInTheDocument();
      });

      it("Then it offers bank, e-wallet and cash", () => {
        expect(screen.getAllByRole("radio").map((radio) => radio.getAttribute("value"))).toEqual([
          "bank",
          "e-wallet",
          "cash",
        ]);
      });

      it("Then no type is chosen yet", () => {
        expect(
          screen.getAllByRole("radio").filter((radio) => (radio as HTMLInputElement).checked),
        ).toEqual([]);
      });
    });

    describe("When the server accepts the account", () => {
      beforeEach(async () => {
        fetchMock.mockReturnValue(jsonResponse(201, { ok: true, account: buildAccount() }));
        await fillNewAccountAndSubmit();
      });

      it("Then it posts the name, type and balance to /api/accounts", () => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/accounts",
          expect.objectContaining({
            method: "POST",
            body: JSON.stringify({ name: "GCash", type: "e-wallet", startingBalance: "250.50" }),
          }),
        );
      });

      it("Then the page data is refreshed", () => {
        expect(refresh).toHaveBeenCalledTimes(1);
      });

      it("Then the caller is told it is done", () => {
        expect(onDone).toHaveBeenCalledTimes(1);
      });
    });

    describe("When the server refuses the name", () => {
      beforeEach(async () => {
        fetchMock.mockReturnValue(
          jsonResponse(409, {
            error: {
              code: "ACCOUNT_NAME_TAKEN",
              message: 'You already have an account named "GCash".',
              hint: "Choose a different name.",
            },
          }),
        );
        await fillNewAccountAndSubmit();
      });

      it("Then it shows the message and the hint", async () => {
        expect(await screen.findByText(/already have an account named/)).toHaveTextContent(
          "Choose a different name.",
        );
      });

      it("Then it shows the error code", async () => {
        expect(await screen.findByText("ACCOUNT_NAME_TAKEN")).toBeInTheDocument();
      });

      it("Then the form stays open", () => {
        expect(onDone).not.toHaveBeenCalled();
      });
    });

    describe("When the network is down", () => {
      it("Then it shows NETWORK_ERROR", async () => {
        fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
        await fillNewAccountAndSubmit();

        expect(await screen.findByText("NETWORK_ERROR")).toBeInTheDocument();
      });
    });

    describe("When the server answers with something that is not JSON", () => {
      it("Then it shows the HTTP status as the code", async () => {
        fetchMock.mockResolvedValue(new Response("<html>", { status: 502 }));
        await fillNewAccountAndSubmit();

        expect(await screen.findByText("HTTP_502")).toBeInTheDocument();
      });
    });
  });

  describe("Given the edit form for a cash account with 1500.50 pesos", () => {
    const account = buildAccount({
      id: "a1",
      name: "Wallet",
      type: "cash",
      startingBalanceMinor: 150_050,
    });

    beforeEach(() => {
      render(<AccountForm account={account} onDone={vi.fn<() => void>()} />);
    });

    describe("When it is first shown", () => {
      it("Then the name is filled in", () => {
        expect(screen.getByLabelText("Account name")).toHaveValue("Wallet");
      });

      it("Then the balance is filled in as pesos and centavos", () => {
        expect(screen.getByLabelText(/Starting balance/)).toHaveValue("1500.50");
      });

      it("Then the current type is chosen", () => {
        expect(screen.getByRole("radio", { name: "Cash" })).toBeChecked();
      });
    });

    describe("When the person saves a new name", () => {
      it("Then it sends a PUT to that account", async () => {
        fetchMock.mockReturnValue(jsonResponse(200, { ok: true, account }));
        const user = userEvent.setup();
        await user.clear(screen.getByLabelText("Account name"));
        await user.type(screen.getByLabelText("Account name"), "Pocket");
        await user.click(screen.getByRole("button", { name: "Save changes" }));

        expect(fetchMock).toHaveBeenCalledWith(
          "/api/accounts/a1",
          expect.objectContaining({ method: "PUT" }),
        );
      });
    });
  });
});
