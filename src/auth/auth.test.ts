// @vitest-environment node
import { APIError } from "better-auth/api";
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";

import { account, user } from "@/db/schema";

import { buildDb } from "../../tests/builders/build-db";
import { buildMailer } from "../../tests/builders/build-mailer";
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
  let sent: ReturnType<typeof buildMailer>["sent"];

  beforeEach(async () => {
    db = await buildDb();
    const built = buildMailer();
    sent = built.sent;
    auth = createAuth(db, {
      secret: SECRET,
      baseURL: "http://localhost:3000",
      mailer: built.mailer,
    });
  });

  describe("Given a password shorter than 10 characters", () => {
    describe("When someone signs up", () => {
      it("Then the sign-up is rejected", async () => {
        await expect(signUp(auth, { password: "short" })).rejects.toBeInstanceOf(APIError);
      });
    });
  });

  describe("Given an email that is already registered", () => {
    beforeEach(async () => {
      await signUp(auth);
    });

    describe("When someone signs up with the same email", () => {
      beforeEach(async () => {
        await signUp(auth).catch(() => undefined);
      });

      it("Then no second user is created", async () => {
        const rows = await db.select().from(user).where(eq(user.email, EMAIL));

        expect(rows).toHaveLength(1);
      });
    });
  });

  describe("Given an unregistered email", () => {
    describe("When someone asks for a password reset", () => {
      it("Then no email is sent", async () => {
        await auth.api.requestPasswordReset({
          body: { email: "nobody@example.com", redirectTo: "/reset-password" },
        });

        expect(sent).toHaveLength(0);
      });
    });
  });

  describe("Given a registered user", () => {
    beforeEach(async () => {
      await signUp(auth);
      sent.length = 0;
    });

    describe("When they ask for a password reset", () => {
      it("Then a reset link is emailed to them", async () => {
        await auth.api.requestPasswordReset({
          body: { email: EMAIL, redirectTo: "/reset-password" },
        });

        expect(sent.map((message) => message.to)).toEqual([EMAIL]);
      });
    });
  });

  describe("Given email is off", () => {
    beforeEach(() => {
      auth = createAuth(db, { secret: SECRET, baseURL: "http://localhost:3000", mailer: null });
    });

    describe("When someone signs up and then signs in", () => {
      it("Then sign-in works without verifying an email", async () => {
        await signUp(auth);

        const result = await auth.api.signInEmail({ body: { email: EMAIL, password: PASSWORD } });

        expect(result.user.email).toBe(EMAIL);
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

      it("Then the email is not verified yet", async () => {
        const [row] = await db.select().from(user).where(eq(user.email, EMAIL));

        expect(row?.emailVerified).toBe(false);
      });

      it("Then the password is stored hashed", async () => {
        const [row] = await db.select().from(account);

        expect(row?.password).not.toBe(PASSWORD);
      });

      it("Then a verification email is sent to that address", () => {
        expect(sent.map((message) => message.to)).toEqual([EMAIL]);
      });

      it("Then signing in is refused until the email is verified", async () => {
        await expect(
          auth.api.signInEmail({ body: { email: EMAIL, password: PASSWORD } }),
        ).rejects.toBeInstanceOf(APIError);
      });
    });
  });
});
