import { APIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";

import { account, user } from "@/db/schema";

import { buildDb } from "../../tests/builders/build-db";
import { type Auth, createAuth } from "./auth";

const SECRET = "test-secret-test-secret-test-secret-0000";
const PASSWORD = "a-long-enough-password";
const EMAIL = "ada@example.com";

type TestDb = Awaited<ReturnType<typeof buildDb>>;

function signUp(auth: Auth, overrides: { email?: string; password?: string } = {}) {
  return auth.api.signUpEmail({
    body: { name: "Ada", email: EMAIL, password: PASSWORD, ...overrides },
  });
}

describe("auth", () => {
  let db: TestDb;
  let auth: Auth;

  beforeEach(async () => {
    db = await buildDb();
    auth = createAuth(db, { secret: SECRET, baseURL: "http://localhost:3000" });
  });

  describe("Given an email that is already registered", () => {
    beforeEach(async () => {
      await signUp(auth);
    });

    describe("When someone signs up with the same email", () => {
      it("Then the sign-up is rejected", async () => {
        await expect(signUp(auth)).rejects.toBeInstanceOf(APIError);
      });
    });
  });

  describe("Given a password shorter than 10 characters", () => {
    describe("When someone signs up", () => {
      it("Then the sign-up is rejected", async () => {
        await expect(signUp(auth, { password: "short" })).rejects.toBeInstanceOf(APIError);
      });
    });
  });

  describe("Given an empty database", () => {
    describe("When someone signs up with a valid email and password", () => {
      beforeEach(async () => {
        await signUp(auth);
      });

      it("Then the user can be read back by email", async () => {
        const rows = await db.select().from(user).where(eq(user.email, EMAIL));

        expect(rows).toHaveLength(1);
      });

      it("Then the new account is pending approval", async () => {
        const [row] = await db.select().from(user).where(eq(user.email, EMAIL));

        expect(row?.status).toBe("pending");
      });

      it("Then the password is stored hashed", async () => {
        const [row] = await db.select().from(account);

        expect(row?.password).not.toBe(PASSWORD);
      });
    });
  });
});
