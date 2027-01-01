// @vitest-environment node
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";

import { user } from "@/db/schema";

import { buildDb } from "../../tests/builders/build-db";
import { createAccountsRepository } from "./accounts.repository";
import type { AccountFields } from "./accounts.types";

const ADA = "user-ada";
const BEN = "user-ben";
const GCASH: AccountFields = {
  name: "GCash",
  type: "debit",
  template: "gcash",
  accountNumber: "0917 123 4567",
  currency: "PHP",
  startingBalanceMinor: 25_050,
};

type TestDb = Awaited<ReturnType<typeof buildDb>>;

async function insertUser(db: TestDb, id: string) {
  await db.insert(user).values({ id, name: id, email: `${id}@example.com` });
}

describe("accounts repository", () => {
  let db: TestDb;
  let repository: ReturnType<typeof createAccountsRepository>;

  beforeEach(async () => {
    db = await buildDb();
    await insertUser(db, ADA);
    await insertUser(db, BEN);
    repository = createAccountsRepository(db);
  });

  describe("Given an account was created for a user", () => {
    describe("When it is read back", () => {
      it("Then the fields are stored exactly, with the balance in centavos", async () => {
        const created = await repository.create(ADA, GCASH);

        expect(await repository.find(ADA, created.id)).toMatchObject(GCASH);
      });
    });
  });

  describe("Given a credit account with no account number", () => {
    describe("When it is read back", () => {
      it("Then the type and template are kept and the number is null", async () => {
        const created = await repository.create(ADA, {
          ...GCASH,
          name: "BPI Gold",
          type: "credit",
          template: "bpi",
          accountNumber: null,
        });

        expect(await repository.find(ADA, created.id)).toMatchObject({
          type: "credit",
          template: "bpi",
          accountNumber: null,
        });
      });
    });
  });

  describe("Given an account that belongs to Ada", () => {
    let id: string;

    beforeEach(async () => {
      id = (await repository.create(ADA, GCASH)).id;
    });

    describe("When Ben looks for it", () => {
      it("Then he does not find it", async () => {
        expect(await repository.find(BEN, id)).toBeNull();
      });

      it("Then it is not in his list", async () => {
        expect(await repository.list(BEN)).toEqual([]);
      });
    });

    describe("When Ben tries to update it", () => {
      it("Then nothing is updated", async () => {
        expect(await repository.update(BEN, id, { ...GCASH, name: "Hacked" })).toBeNull();
      });

      it("Then Ada's account keeps its name", async () => {
        await repository.update(BEN, id, { ...GCASH, name: "Hacked" });

        expect((await repository.find(ADA, id))?.name).toBe("GCash");
      });
    });

    describe("When Ben tries to remove it", () => {
      it("Then nothing is removed", async () => {
        expect(await repository.remove(BEN, id)).toBe(false);
      });

      it("Then Ada still has it", async () => {
        await repository.remove(BEN, id);

        expect(await repository.list(ADA)).toHaveLength(1);
      });
    });

    describe("When Ada updates it", () => {
      it("Then the new values are stored", async () => {
        const updated = await repository.update(ADA, id, {
          ...GCASH,
          name: "Maya",
          startingBalanceMinor: 100,
        });

        expect(updated).toMatchObject({ id, name: "Maya", startingBalanceMinor: 100 });
      });
    });

    describe("When Ada removes it", () => {
      it("Then it is gone", async () => {
        await repository.remove(ADA, id);

        expect(await repository.list(ADA)).toEqual([]);
      });
    });
  });

  describe("Given Ada has two accounts created one after the other", () => {
    describe("When she lists them", () => {
      it("Then the older one comes first", async () => {
        await repository.create(ADA, { ...GCASH, name: "First" });
        await new Promise((resolve) => setTimeout(resolve, 5));
        await repository.create(ADA, { ...GCASH, name: "Second" });

        expect((await repository.list(ADA)).map((account) => account.name)).toEqual([
          "First",
          "Second",
        ]);
      });
    });
  });

  describe("Given Ada already has an account called GCash", () => {
    describe("When another called gcash is inserted behind the service's back", () => {
      it("Then the database refuses it", async () => {
        await repository.create(ADA, GCASH);

        await expect(repository.create(ADA, { ...GCASH, name: "gcash" })).rejects.toThrow(
          /Failed query/,
        );
      });
    });
  });

  describe("Given a user who has accounts", () => {
    describe("When the user is deleted", () => {
      it("Then their accounts are deleted with them", async () => {
        await repository.create(ADA, GCASH);
        await db.delete(user).where(eq(user.id, ADA));

        expect(await repository.list(ADA)).toEqual([]);
      });
    });
  });
});
