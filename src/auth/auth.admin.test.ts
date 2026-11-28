// @vitest-environment node
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";

import { user } from "@/db/schema";

import { promoteAdmin } from "../../scripts/promote-admin.mjs";
import { buildDb } from "../../tests/builders/build-db";
import { createAuth } from "./auth";

const EMAIL = "ada@example.com";

describe("promoteAdmin", () => {
  let db: Awaited<ReturnType<typeof buildDb>>;

  beforeEach(async () => {
    db = await buildDb();
  });

  describe("Given no account exists for the email", () => {
    describe("When the email is promoted", () => {
      it("Then it reports that nothing was found", async () => {
        expect(await promoteAdmin(db.$client, EMAIL)).toBe(false);
      });
    });
  });

  describe("Given a registered, pending account", () => {
    beforeEach(async () => {
      const auth = createAuth(db, {
        secret: "test-secret-test-secret-test-secret-0000",
        baseURL: "http://localhost:3000",
        mailer: null,
      });
      await auth.api.signUpEmail({
        body: { name: "Ada", email: EMAIL, password: "a-long-enough-password" },
      });
    });

    describe("When the email is promoted in a different letter case", () => {
      beforeEach(async () => {
        await promoteAdmin(db.$client, "ADA@Example.com");
      });

      it("Then the account has the admin role", async () => {
        const [row] = await db.select().from(user).where(eq(user.email, EMAIL));

        expect(row?.role).toBe("admin");
      });

      it("Then the account is approved", async () => {
        const [row] = await db.select().from(user).where(eq(user.email, EMAIL));

        expect(row?.status).toBe("approved");
      });
    });
  });
});
