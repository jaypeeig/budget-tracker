// @vitest-environment node
import { describe, expect, it } from "vitest";

import {
  buildAccount,
  buildAccountsRepository,
} from "../../tests/builders/build-accounts-repository";
import { createAccountsService } from "./accounts.service";
import {
  MAX_ACCOUNT_NUMBER_LENGTH,
  MAX_NAME_LENGTH,
  MAX_STARTING_BALANCE_MINOR,
} from "./accounts.types";

const ADA = "user-ada";
const BEN = "user-ben";
const VALID = {
  name: "GCash",
  type: "debit",
  template: "gcash",
  accountNumber: "",
  startingBalanceMinor: 25_050,
};

function serviceWith(seed: Record<string, ReturnType<typeof buildAccount>[]> = {}) {
  const { repository, rowsOf } = buildAccountsRepository(seed);
  return { service: createAccountsService(repository), rowsOf };
}

describe("accounts service create", () => {
  describe("Given a name that is only spaces", () => {
    describe("When an account is created", () => {
      it("Then it throws ACCOUNT_NAME_REQUIRED", async () => {
        const { service } = serviceWith();

        await expect(service.create(ADA, { ...VALID, name: "   " })).rejects.toMatchObject({
          code: "ACCOUNT_NAME_REQUIRED",
        });
      });
    });
  });

  describe("Given a name longer than the limit", () => {
    describe("When an account is created", () => {
      it("Then it throws ACCOUNT_NAME_TOO_LONG", async () => {
        const { service } = serviceWith();
        const name = "x".repeat(MAX_NAME_LENGTH + 1);

        await expect(service.create(ADA, { ...VALID, name })).rejects.toMatchObject({
          code: "ACCOUNT_NAME_TOO_LONG",
        });
      });
    });
  });

  describe("Given a type that is not debit or credit", () => {
    describe("When an account is created", () => {
      it("Then it throws ACCOUNT_TYPE_INVALID", async () => {
        const { service } = serviceWith();

        await expect(service.create(ADA, { ...VALID, type: "bank" })).rejects.toMatchObject({
          code: "ACCOUNT_TYPE_INVALID",
        });
      });
    });
  });

  describe("Given a template that does not exist", () => {
    describe("When an account is created", () => {
      it("Then it throws ACCOUNT_TEMPLATE_INVALID", async () => {
        const { service } = serviceWith();

        await expect(service.create(ADA, { ...VALID, template: "paypal" })).rejects.toMatchObject({
          code: "ACCOUNT_TEMPLATE_INVALID",
        });
      });
    });
  });

  describe("Given no template was chosen", () => {
    describe("When an account is created", () => {
      it("Then it throws ACCOUNT_TEMPLATE_INVALID", async () => {
        const { service } = serviceWith();

        await expect(service.create(ADA, { ...VALID, template: "" })).rejects.toMatchObject({
          code: "ACCOUNT_TEMPLATE_INVALID",
        });
      });
    });
  });

  describe("Given a credit account on the On hand template", () => {
    describe("When an account is created", () => {
      it("Then it throws ACCOUNT_TEMPLATE_INVALID, because money you owe is not cash on hand", async () => {
        const { service } = serviceWith();

        await expect(
          service.create(ADA, { ...VALID, type: "credit", template: "on-hand" }),
        ).rejects.toMatchObject({ code: "ACCOUNT_TEMPLATE_INVALID" });
      });
    });
  });

  describe("Given an account number with letters in it", () => {
    describe("When an account is created", () => {
      it("Then it throws ACCOUNT_NUMBER_INVALID", async () => {
        const { service } = serviceWith();

        await expect(
          service.create(ADA, { ...VALID, accountNumber: "12AB34" }),
        ).rejects.toMatchObject({ code: "ACCOUNT_NUMBER_INVALID" });
      });
    });
  });

  describe("Given an account number longer than the limit", () => {
    describe("When an account is created", () => {
      it("Then it throws ACCOUNT_NUMBER_INVALID", async () => {
        const { service } = serviceWith();
        const accountNumber = "1".repeat(MAX_ACCOUNT_NUMBER_LENGTH + 1);

        await expect(service.create(ADA, { ...VALID, accountNumber })).rejects.toMatchObject({
          code: "ACCOUNT_NUMBER_INVALID",
        });
      });
    });
  });

  describe("Given a negative starting balance", () => {
    describe("When an account is created", () => {
      it("Then it throws STARTING_BALANCE_INVALID", async () => {
        const { service } = serviceWith();

        await expect(
          service.create(ADA, { ...VALID, startingBalanceMinor: -1 }),
        ).rejects.toMatchObject({ code: "STARTING_BALANCE_INVALID" });
      });
    });
  });

  describe("Given a starting balance that is not a whole number of centavos", () => {
    describe("When an account is created", () => {
      it("Then it throws STARTING_BALANCE_INVALID", async () => {
        const { service } = serviceWith();

        await expect(
          service.create(ADA, { ...VALID, startingBalanceMinor: 10.5 }),
        ).rejects.toMatchObject({ code: "STARTING_BALANCE_INVALID" });
      });
    });
  });

  describe("Given a starting balance above the maximum", () => {
    describe("When an account is created", () => {
      it("Then it throws STARTING_BALANCE_INVALID", async () => {
        const { service } = serviceWith();

        await expect(
          service.create(ADA, { ...VALID, startingBalanceMinor: MAX_STARTING_BALANCE_MINOR + 1 }),
        ).rejects.toMatchObject({ code: "STARTING_BALANCE_INVALID" });
      });
    });
  });

  describe("Given the user already has an account called GCash", () => {
    describe("When they create another called ' gcash ' in other letters", () => {
      it("Then it throws ACCOUNT_NAME_TAKEN", async () => {
        const { service } = serviceWith({ [ADA]: [buildAccount({ name: "GCash" })] });

        await expect(service.create(ADA, { ...VALID, name: " gcash " })).rejects.toMatchObject({
          code: "ACCOUNT_NAME_TAKEN",
        });
      });
    });
  });

  describe("Given another user already has an account called GCash", () => {
    describe("When this user creates one called GCash", () => {
      it("Then the account is created", async () => {
        const { service } = serviceWith({ [BEN]: [buildAccount({ name: "GCash" })] });

        expect(await service.create(ADA, VALID)).toMatchObject({ name: "GCash" });
      });
    });
  });

  describe("Given a valid GCash debit account with a starting balance of 250.50 pesos", () => {
    describe("When the account is created with extra spaces around the name", () => {
      it("Then it is saved in Philippine pesos, trimmed, with no account number", async () => {
        const { service } = serviceWith();

        expect(await service.create(ADA, { ...VALID, name: "  GCash  " })).toMatchObject({
          name: "GCash",
          type: "debit",
          template: "gcash",
          accountNumber: null,
          currency: "PHP",
          startingBalanceMinor: 25_050,
        });
      });

      it("Then it appears in the user's list", async () => {
        const { service, rowsOf } = serviceWith();
        await service.create(ADA, VALID);

        expect(rowsOf(ADA)).toHaveLength(1);
      });
    });
  });

  describe("Given an account number with spaces around it", () => {
    describe("When the account is created", () => {
      it("Then the number is saved trimmed", async () => {
        const { service } = serviceWith();

        expect(
          await service.create(ADA, { ...VALID, accountNumber: " 0917 123-4567 " }),
        ).toMatchObject({ accountNumber: "0917 123-4567" });
      });
    });
  });

  describe("Given a credit card on the BPI template with 5,000 pesos owed", () => {
    describe("When the account is created", () => {
      it("Then it is saved as a credit account on that template", async () => {
        const { service } = serviceWith();

        expect(
          await service.create(ADA, {
            ...VALID,
            name: "BPI Gold",
            type: "credit",
            template: "bpi",
            startingBalanceMinor: 500_000,
          }),
        ).toMatchObject({ type: "credit", template: "bpi", startingBalanceMinor: 500_000 });
      });
    });
  });

  describe("Given cash on hand", () => {
    describe("When the account is created with the On hand template", () => {
      it("Then it is accepted as a debit account", async () => {
        const { service } = serviceWith();

        expect(
          await service.create(ADA, { ...VALID, name: "Wallet", template: "on-hand" }),
        ).toMatchObject({ type: "debit", template: "on-hand" });
      });
    });
  });

  describe("Given a starting balance of zero", () => {
    describe("When the account is created", () => {
      it("Then it is accepted", async () => {
        const { service } = serviceWith();

        expect(await service.create(ADA, { ...VALID, startingBalanceMinor: 0 })).toMatchObject({
          startingBalanceMinor: 0,
        });
      });
    });
  });
});

describe("accounts service list", () => {
  describe("Given two users who each have accounts", () => {
    describe("When one of them lists their accounts", () => {
      it("Then they see only their own", async () => {
        const { service } = serviceWith({
          [ADA]: [buildAccount({ id: "a1", name: "Ada's wallet" })],
          [BEN]: [buildAccount({ id: "b1", name: "Ben's wallet" })],
        });

        expect((await service.list(ADA)).map((account) => account.id)).toEqual(["a1"]);
      });
    });
  });
});

describe("accounts service update", () => {
  describe("Given an account id that does not exist", () => {
    describe("When it is updated", () => {
      it("Then it throws ACCOUNT_NOT_FOUND", async () => {
        const { service } = serviceWith();

        await expect(service.update(ADA, "missing", VALID)).rejects.toMatchObject({
          code: "ACCOUNT_NOT_FOUND",
        });
      });
    });
  });

  describe("Given an account that belongs to another user", () => {
    describe("When this user updates it", () => {
      it("Then it throws ACCOUNT_NOT_FOUND", async () => {
        const { service } = serviceWith({ [BEN]: [buildAccount({ id: "b1" })] });

        await expect(service.update(ADA, "b1", VALID)).rejects.toMatchObject({
          code: "ACCOUNT_NOT_FOUND",
        });
      });

      it("Then the other user's account is unchanged", async () => {
        const { service, rowsOf } = serviceWith({
          [BEN]: [buildAccount({ id: "b1", name: "Ben's" })],
        });
        await service.update(ADA, "b1", VALID).catch(() => undefined);

        expect(rowsOf(BEN)[0]?.name).toBe("Ben's");
      });
    });
  });

  describe("Given two accounts, Wallet and GCash", () => {
    describe("When Wallet is renamed to GCash", () => {
      it("Then it throws ACCOUNT_NAME_TAKEN", async () => {
        const { service } = serviceWith({
          [ADA]: [
            buildAccount({ id: "w", name: "Wallet", template: "on-hand" }),
            buildAccount({ id: "g", name: "GCash", template: "gcash" }),
          ],
        });

        await expect(
          service.update(ADA, "w", { ...VALID, name: "GCash", template: "on-hand" }),
        ).rejects.toMatchObject({ code: "ACCOUNT_NAME_TAKEN" });
      });
    });
  });

  describe("Given an account called GCash", () => {
    describe("When it is saved again as gcash with a new balance", () => {
      it("Then it is updated, because the name only clashes with itself", async () => {
        const { service } = serviceWith({ [ADA]: [buildAccount({ id: "g", name: "GCash" })] });

        expect(
          await service.update(ADA, "g", { ...VALID, name: "gcash", startingBalanceMinor: 500 }),
        ).toMatchObject({ id: "g", name: "gcash", startingBalanceMinor: 500 });
      });
    });
  });

  describe("Given a debit account on BPI", () => {
    describe("When it is changed to a credit account on UnionBank with an account number", () => {
      it("Then the type, template and number are all updated", async () => {
        const { service } = serviceWith({ [ADA]: [buildAccount({ id: "a1" })] });

        expect(
          await service.update(ADA, "a1", {
            ...VALID,
            type: "credit",
            template: "unionbank",
            accountNumber: "1234",
          }),
        ).toMatchObject({ type: "credit", template: "unionbank", accountNumber: "1234" });
      });
    });
  });
});

describe("accounts service remove", () => {
  describe("Given an account id that does not exist", () => {
    describe("When it is removed", () => {
      it("Then it throws ACCOUNT_NOT_FOUND", async () => {
        const { service } = serviceWith();

        await expect(service.remove(ADA, "missing")).rejects.toMatchObject({
          code: "ACCOUNT_NOT_FOUND",
        });
      });
    });
  });

  describe("Given an account that belongs to another user", () => {
    describe("When this user removes it", () => {
      it("Then it throws ACCOUNT_NOT_FOUND", async () => {
        const { service } = serviceWith({ [BEN]: [buildAccount({ id: "b1" })] });

        await expect(service.remove(ADA, "b1")).rejects.toMatchObject({
          code: "ACCOUNT_NOT_FOUND",
        });
      });

      it("Then the other user's account is still there", async () => {
        const { service, rowsOf } = serviceWith({ [BEN]: [buildAccount({ id: "b1" })] });
        await service.remove(ADA, "b1").catch(() => undefined);

        expect(rowsOf(BEN)).toHaveLength(1);
      });
    });
  });

  describe("Given one of the user's own accounts", () => {
    describe("When it is removed", () => {
      it("Then it is gone from their list", async () => {
        const { service, rowsOf } = serviceWith({ [ADA]: [buildAccount({ id: "a1" })] });
        await service.remove(ADA, "a1");

        expect(rowsOf(ADA)).toHaveLength(0);
      });
    });
  });
});
