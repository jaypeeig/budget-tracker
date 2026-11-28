// @vitest-environment node
import { eq } from "drizzle-orm";
import { beforeEach, describe, expect, it } from "vitest";

import { createAuth, type Auth } from "@/auth/auth";
import { session } from "@/db/schema";

import { promoteAdmin } from "../../scripts/promote-admin.mjs";
import { buildDb } from "../../tests/builders/build-db";
import { createAdminRepository } from "./admin.repository";

const PASSWORD = "a-long-enough-password";
const NEW_PASSWORD = "a-brand-new-password";

type TestDb = Awaited<ReturnType<typeof buildDb>>;

describe("admin repository", () => {
  let db: TestDb;
  let auth: Auth;
  let repository: ReturnType<typeof createAdminRepository>;

  async function register(name: string, email: string) {
    const result = await auth.api.signUpEmail({ body: { name, email, password: PASSWORD } });
    return result.user.id;
  }

  beforeEach(async () => {
    db = await buildDb();
    auth = createAuth(db, {
      secret: "test-secret-test-secret-test-secret-0000",
      baseURL: "http://localhost:3000",
      mailer: null,
    });
    repository = createAdminRepository(db, async (password) =>
      (await auth.$context).password.hash(password),
    );
  });

  describe("Given a freshly registered user", () => {
    describe("When the users are listed", () => {
      it("Then the user is pending", async () => {
        await register("Ada", "ada@example.com");

        expect((await repository.list())[0]?.status).toBe("pending");
      });
    });
  });

  describe("Given a pending user", () => {
    describe("When the admin approves them", () => {
      it("Then they are listed as approved", async () => {
        const id = await register("Ada", "ada@example.com");
        await repository.approve(id);

        expect((await repository.find(id))?.status).toBe("approved");
      });
    });
  });

  describe("Given an approved user who is signed in", () => {
    let id: string;

    beforeEach(async () => {
      id = await register("Ada", "ada@example.com");
      await repository.approve(id);
      await auth.api.signInEmail({ body: { email: "ada@example.com", password: PASSWORD } });
    });

    describe("When the admin disables them", () => {
      beforeEach(async () => {
        await repository.disable(id);
      });

      it("Then they are listed as disabled", async () => {
        expect((await repository.find(id))?.status).toBe("disabled");
      });

      it("Then their sessions are ended", async () => {
        expect(await db.select().from(session).where(eq(session.userId, id))).toHaveLength(0);
      });

      it("Then they cannot sign in again", async () => {
        await expect(
          auth.api.signInEmail({ body: { email: "ada@example.com", password: PASSWORD } }),
        ).rejects.toMatchObject({ body: { code: "BANNED_USER" } });
      });
    });
  });

  describe("Given a disabled user who was never approved", () => {
    describe("When the admin enables them", () => {
      it("Then they go back to pending, not approved", async () => {
        const id = await register("Ada", "ada@example.com");
        await repository.disable(id);
        await repository.enable(id);

        expect((await repository.find(id))?.status).toBe("pending");
      });
    });
  });

  describe("Given a user with a password", () => {
    describe("When the admin sets a new one", () => {
      beforeEach(async () => {
        const id = await register("Ada", "ada@example.com");
        await repository.setPassword(id, NEW_PASSWORD);
      });

      it("Then the new password signs them in", async () => {
        const result = await auth.api.signInEmail({
          body: { email: "ada@example.com", password: NEW_PASSWORD },
        });

        expect(result.user.email).toBe("ada@example.com");
      });

      it("Then the old password stops working", async () => {
        await expect(
          auth.api.signInEmail({ body: { email: "ada@example.com", password: PASSWORD } }),
        ).rejects.toMatchObject({ body: { code: "INVALID_EMAIL_OR_PASSWORD" } });
      });
    });
  });

  describe("Given an account promoted to admin", () => {
    describe("When the users are listed", () => {
      it("Then it shows as admin", async () => {
        const id = await register("Jaypee", "admin@example.com");
        await promoteAdmin(db.$client, "admin@example.com");

        expect((await repository.find(id))?.status).toBe("admin");
      });
    });
  });

  describe("Given an unknown id", () => {
    describe("When it is looked up", () => {
      it("Then nothing is found", async () => {
        expect(await repository.find("nope")).toBeNull();
      });
    });
  });
});
