// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  buildAccount,
  buildAccountsRepository,
} from "../../tests/builders/build-accounts-repository";
import { createAccountsController, parseAmountToMinor } from "./accounts.controller";
import { createAccountsService } from "./accounts.service";

const APPROVED = { id: "user-ada", role: null, status: "approved" };
const PENDING = { id: "user-pat", role: null, status: "pending" };
const VALID_BODY = { name: "GCash", type: "e-wallet", startingBalance: "250.50" };

function controllerWith(seed: Record<string, ReturnType<typeof buildAccount>[]> = {}) {
  const { repository } = buildAccountsRepository(seed);
  return createAccountsController(createAccountsService(repository));
}

describe("accounts controller", () => {
  describe("Given nobody is signed in", () => {
    describe("When the accounts are requested", () => {
      it("Then it answers 401 NOT_SIGNED_IN", async () => {
        expect(await controllerWith().list({ actor: null })).toMatchObject({
          status: 401,
          body: { error: { code: "NOT_SIGNED_IN" } },
        });
      });
    });

    describe("When an account is created", () => {
      it("Then it answers 401 NOT_SIGNED_IN", async () => {
        expect(await controllerWith().create({ actor: null, body: VALID_BODY })).toMatchObject({
          status: 401,
          body: { error: { code: "NOT_SIGNED_IN" } },
        });
      });
    });
  });

  describe("Given a user still waiting for approval", () => {
    describe("When an account is created", () => {
      it("Then it answers 403 NOT_APPROVED", async () => {
        expect(await controllerWith().create({ actor: PENDING, body: VALID_BODY })).toMatchObject({
          status: 403,
          body: { error: { code: "NOT_APPROVED" } },
        });
      });
    });
  });

  describe("Given an approved user", () => {
    describe("When the body is not a JSON object", () => {
      it("Then it answers 400 INVALID_REQUEST", async () => {
        expect(await controllerWith().create({ actor: APPROVED, body: undefined })).toMatchObject({
          status: 400,
          body: { error: { code: "INVALID_REQUEST" } },
        });
      });
    });

    describe("When the name is not text", () => {
      it("Then it answers 400 INVALID_REQUEST", async () => {
        const response = await controllerWith().create({
          actor: APPROVED,
          body: { ...VALID_BODY, name: 42 },
        });

        expect(response).toMatchObject({
          status: 400,
          body: { error: { code: "INVALID_REQUEST" } },
        });
      });
    });

    describe("When the starting balance is missing", () => {
      it("Then it answers 422 STARTING_BALANCE_INVALID", async () => {
        const response = await controllerWith().create({
          actor: APPROVED,
          body: { name: "GCash", type: "e-wallet" },
        });

        expect(response).toMatchObject({
          status: 422,
          body: { error: { code: "STARTING_BALANCE_INVALID" } },
        });
      });
    });

    describe("When the type is missing", () => {
      it("Then it answers 422 ACCOUNT_TYPE_INVALID", async () => {
        const response = await controllerWith().create({
          actor: APPROVED,
          body: { name: "GCash", startingBalance: "0" },
        });

        expect(response).toMatchObject({
          status: 422,
          body: { error: { code: "ACCOUNT_TYPE_INVALID" } },
        });
      });
    });

    describe("When the name is already used", () => {
      it("Then it answers 409 ACCOUNT_NAME_TAKEN", async () => {
        const response = await controllerWith({
          [APPROVED.id]: [buildAccount({ name: "GCash" })],
        }).create({ actor: APPROVED, body: VALID_BODY });

        expect(response).toMatchObject({
          status: 409,
          body: { error: { code: "ACCOUNT_NAME_TAKEN" } },
        });
      });
    });

    describe("When a valid account is created", () => {
      it("Then it answers 201 with the account in pesos and centavos", async () => {
        const response = await controllerWith().create({ actor: APPROVED, body: VALID_BODY });

        expect(response).toMatchObject({
          status: 201,
          body: {
            ok: true,
            account: { name: "GCash", currency: "PHP", startingBalanceMinor: 25_050 },
          },
        });
      });
    });

    describe("When an account that does not exist is updated", () => {
      it("Then it answers 404 ACCOUNT_NOT_FOUND", async () => {
        const response = await controllerWith().update({
          actor: APPROVED,
          id: "missing",
          body: VALID_BODY,
        });

        expect(response).toMatchObject({
          status: 404,
          body: { error: { code: "ACCOUNT_NOT_FOUND" } },
        });
      });
    });

    describe("When one of their accounts is updated", () => {
      it("Then it answers 200 with the new values", async () => {
        const response = await controllerWith({
          [APPROVED.id]: [buildAccount({ id: "a1", name: "Old" })],
        }).update({ actor: APPROVED, id: "a1", body: VALID_BODY });

        expect(response).toMatchObject({
          status: 200,
          body: { account: { id: "a1", name: "GCash" } },
        });
      });
    });

    describe("When an account that does not exist is deleted", () => {
      it("Then it answers 404 ACCOUNT_NOT_FOUND", async () => {
        expect(await controllerWith().remove({ actor: APPROVED, id: "missing" })).toMatchObject({
          status: 404,
          body: { error: { code: "ACCOUNT_NOT_FOUND" } },
        });
      });
    });

    describe("When one of their accounts is deleted", () => {
      it("Then it answers 200", async () => {
        const response = await controllerWith({
          [APPROVED.id]: [buildAccount({ id: "a1" })],
        }).remove({ actor: APPROVED, id: "a1" });

        expect(response).toEqual({ status: 200, body: { ok: true } });
      });
    });
  });

  describe("Given an admin", () => {
    describe("When they list accounts", () => {
      it("Then it answers 200, because admins may use the app too", async () => {
        const response = await controllerWith().list({ actor: { id: "admin", role: "admin" } });

        expect(response).toMatchObject({ status: 200, body: { ok: true, accounts: [] } });
      });
    });
  });
});

describe("parseAmountToMinor", () => {
  describe("Given an amount with thousands separators and one decimal", () => {
    describe("When it is parsed", () => {
      it("Then it returns centavos", () => {
        expect(parseAmountToMinor("1,500.5")).toBe(150_050);
      });
    });
  });

  describe("Given a number from JSON", () => {
    describe("When it is parsed", () => {
      it("Then it returns centavos without floating point error", () => {
        expect(parseAmountToMinor(0.29)).toBe(29);
      });
    });
  });

  describe("Given a whole amount", () => {
    describe("When it is parsed", () => {
      it("Then it returns that many whole pesos in centavos", () => {
        expect(parseAmountToMinor("1500")).toBe(150_000);
      });
    });
  });

  describe("Given a negative amount", () => {
    describe("When it is parsed", () => {
      it("Then it throws STARTING_BALANCE_INVALID", () => {
        expect(() => parseAmountToMinor("-5")).toThrow(/cannot be negative/);
      });
    });
  });

  describe("Given three decimals", () => {
    describe("When it is parsed", () => {
      it("Then it throws instead of rounding", () => {
        expect(() => parseAmountToMinor("1.005")).toThrow(/two decimals/);
      });
    });
  });

  describe("Given text that is not an amount", () => {
    describe("When it is parsed", () => {
      it("Then it throws", () => {
        expect(() => parseAmountToMinor("abc")).toThrow(/two decimals/);
      });
    });
  });

  describe("Given an empty string", () => {
    describe("When it is parsed", () => {
      it("Then it throws that the amount is missing", () => {
        expect(() => parseAmountToMinor("  ")).toThrow(/missing/);
      });
    });
  });
});
