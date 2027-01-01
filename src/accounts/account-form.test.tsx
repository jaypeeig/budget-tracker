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

const KEY_NAMES: Record<string, string> = { ".": "Decimal point" };

/** The amount field, which opens the keypad when pressed. */
const balanceField = () => screen.getByRole("button", { name: /^Starting balance \(PHP\)/ });

/** Opens the keypad, clears the amount, presses each character, and closes it with Done. */
async function typeAmountOnKeypad(amount: string) {
  const user = userEvent.setup();
  await user.click(balanceField());
  await user.click(screen.getByRole("button", { name: "Clear amount" }));
  await [...amount].reduce(
    (previous, character) =>
      previous.then(() =>
        user.click(screen.getByRole("button", { name: KEY_NAMES[character] ?? character })),
      ),
    Promise.resolve(),
  );
  await user.click(screen.getByRole("button", { name: "Done" }));
}

async function fillNewAccountAndSubmit() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Account name"), "My GCash");
  await user.type(screen.getByLabelText(/Account number/), "0917 123 4567");
  await user.click(screen.getByRole("radio", { name: "GCash" }));
  await typeAmountOnKeypad("250.50");
  await user.click(screen.getByRole("button", { name: "Add account" }));
}

/** Presses Tab `count` times and names each field that gets focus (radios by their value). */
async function focusOrder(count: number): Promise<string[]> {
  const user = userEvent.setup();
  const seen: string[] = [];
  for (let press = 0; press < count; press++) {
    await user.tab();
    const field = document.activeElement as HTMLInputElement;
    seen.push(field.type === "radio" ? field.value : field.id);
  }
  return seen;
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
      it("Then the keyboard reaches type, name, number, template and balance in that order", async () => {
        expect(await focusOrder(5)).toEqual([
          "debit",
          "new-account-name",
          "new-account-number",
          "on-hand",
          "new-account-balance",
        ]);
      });

      it("Then there are two types, Debit and Credit", () => {
        expect(
          screen
            .getAllByRole("radio", { name: /^(Debit|Credit)/ })
            .map((r) => r.getAttribute("value")),
        ).toEqual(["debit", "credit"]);
      });

      it("Then Debit is the chosen type", () => {
        expect(screen.getByRole("radio", { name: /^Debit/ })).toBeChecked();
      });

      it("Then the account number is optional", () => {
        expect(screen.getByLabelText(/Account number/)).not.toBeRequired();
      });

      it("Then it offers all eight templates", () => {
        expect(
          screen
            .getAllByRole("radio", { name: (name) => !/^(Debit|Credit)/.test(name) })
            .map((radio) => radio.getAttribute("value")),
        ).toEqual(["on-hand", "gcash", "maya", "gotyme", "bpi", "unionbank", "bdo", "maribank"]);
      });

      it("Then no template is chosen yet", () => {
        expect(screen.getByText("Choose a template")).toBeInTheDocument();
      });

      it("Then the starting balance starts at ₱0", () => {
        expect(balanceField()).toHaveTextContent("₱0");
      });

      it("Then the balance opens a keypad dialog instead of the phone keyboard", () => {
        expect(balanceField()).toHaveAttribute("aria-haspopup", "dialog");
      });

      it("Then the balance label says PHP", () => {
        expect(balanceField()).toHaveAccessibleName(/Starting balance \(PHP\)/);
      });
    });

    describe("When the person types a name, a number and picks GCash", () => {
      beforeEach(async () => {
        const user = userEvent.setup();
        await user.type(screen.getByLabelText("Account name"), "My GCash");
        await user.type(screen.getByLabelText(/Account number/), "0917 123 4567");
        await user.click(screen.getByRole("radio", { name: "GCash" }));
      });

      it("Then the card shows the name", () => {
        expect(screen.getAllByText("My GCash")).toHaveLength(1);
      });

      it("Then the card shows the number", () => {
        expect(screen.getByText("0917 123 4567")).toBeInTheDocument();
      });

      it("Then the card shows the template in blue", () => {
        expect(
          screen.getByText("GCash", { selector: "p" }).closest("div[aria-hidden]"),
        ).toHaveStyle({
          backgroundColor: "#0B5FD0",
        });
      });
    });

    describe("When the person keys in 1500.5 on the keypad", () => {
      it("Then the card shows it as pesos", async () => {
        await typeAmountOnKeypad("1500.5");

        expect(screen.getByText("₱1,500.50")).toBeInTheDocument();
      });
    });

    describe("When the person has only typed 12 and the decimal point", () => {
      it("Then the card shows ₱12.00", async () => {
        await typeAmountOnKeypad("12.");

        expect(screen.getByText("₱12.00")).toBeInTheDocument();
      });
    });

    describe("When the person chooses Credit", () => {
      beforeEach(async () => {
        await userEvent.setup().click(screen.getByRole("radio", { name: /^Credit/ }));
      });

      it("Then On hand is no longer offered", () => {
        expect(screen.queryByRole("radio", { name: "On hand" })).not.toBeInTheDocument();
      });

      it("Then the card says Amount owed", () => {
        expect(screen.getByText("Amount owed")).toBeInTheDocument();
      });
    });

    describe("When On hand was chosen and then the person switches to Credit", () => {
      it("Then the template is cleared, because On hand cannot be credit", async () => {
        const user = userEvent.setup();
        await user.click(screen.getByRole("radio", { name: "On hand" }));
        await user.click(screen.getByRole("radio", { name: /^Credit/ }));

        expect(screen.getByText("Choose a template")).toBeInTheDocument();
      });
    });

    describe("When the server accepts the account", () => {
      beforeEach(async () => {
        fetchMock.mockReturnValue(jsonResponse(201, { ok: true, account: buildAccount() }));
        await fillNewAccountAndSubmit();
      });

      it("Then it posts every field to /api/accounts", () => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/accounts",
          expect.objectContaining({
            method: "POST",
            body: JSON.stringify({
              name: "My GCash",
              type: "debit",
              template: "gcash",
              accountNumber: "0917 123 4567",
              startingBalance: "250.50",
            }),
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

  describe("Given the edit form for a BPI credit card with 1500.50 pesos owed", () => {
    const account = buildAccount({
      id: "a1",
      name: "BPI Gold",
      type: "credit",
      template: "bpi",
      accountNumber: "4321",
      startingBalanceMinor: 150_050,
    });

    beforeEach(() => {
      render(<AccountForm account={account} onDone={vi.fn<() => void>()} />);
    });

    describe("When it is first shown", () => {
      it("Then the name is filled in", () => {
        expect(screen.getByLabelText("Account name")).toHaveValue("BPI Gold");
      });

      it("Then the account number is filled in", () => {
        expect(screen.getByLabelText(/Account number/)).toHaveValue("4321");
      });

      it("Then the balance is filled in as pesos and centavos", () => {
        expect(balanceField()).toHaveTextContent("₱1,500.50");
      });

      it("Then Credit is the chosen type", () => {
        expect(screen.getByRole("radio", { name: /^Credit/ })).toBeChecked();
      });

      it("Then BPI is the chosen template", () => {
        expect(screen.getByRole("radio", { name: "BPI" })).toBeChecked();
      });
    });

    describe("When the person saves a new name", () => {
      it("Then it sends a PUT to that account", async () => {
        fetchMock.mockReturnValue(jsonResponse(200, { ok: true, account }));
        const user = userEvent.setup();
        await user.clear(screen.getByLabelText("Account name"));
        await user.type(screen.getByLabelText("Account name"), "BPI Platinum");
        await user.click(screen.getByRole("button", { name: "Save changes" }));

        expect(fetchMock).toHaveBeenCalledWith(
          "/api/accounts/a1",
          expect.objectContaining({ method: "PUT" }),
        );
      });
    });
  });

  describe("Given the edit form for an account with exactly 1500 pesos", () => {
    beforeEach(() => {
      render(
        <AccountForm
          account={buildAccount({ id: "a2", startingBalanceMinor: 150_000 })}
          onDone={vi.fn<() => void>()}
        />,
      );
    });

    describe("When it is first shown", () => {
      it("Then the amount shows without .00, so more digits can be keyed in", () => {
        expect(balanceField()).toHaveTextContent("₱1,500");
      });
    });

    describe("When a 5 is pressed on the keypad and Done is pressed", () => {
      it("Then it becomes ₱15,005", async () => {
        const user = userEvent.setup();
        await user.click(balanceField());
        await user.click(screen.getByRole("button", { name: "5" }));
        await user.click(screen.getByRole("button", { name: "Done" }));

        expect(balanceField()).toHaveTextContent("₱15,005");
      });
    });
  });
});
