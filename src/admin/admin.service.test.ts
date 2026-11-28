// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";

import { AdminProtectedError, UserNotFoundError } from "@/errors/app-error";

import { buildAdminRepository, buildAdminUser } from "../../tests/builders/build-admin-repository";
import { createAdminService } from "./admin.service";

const PENDING = buildAdminUser({
  id: "p",
  name: "Pat",
  status: "pending",
  createdAt: "2026-11-03T00:00:00.000Z",
});
const OLD_PENDING = buildAdminUser({
  id: "p2",
  name: "Pia",
  status: "pending",
  createdAt: "2026-11-01T00:00:00.000Z",
});
const APPROVED = buildAdminUser({ id: "a", name: "Ada", status: "approved" });
const DISABLED = buildAdminUser({ id: "d", name: "Dee", status: "disabled" });
const ADMIN = buildAdminUser({ id: "x", name: "Jaypee", status: "admin" });

function serviceWith(...users: ReturnType<typeof buildAdminUser>[]) {
  const { repository, calls } = buildAdminRepository(users);
  return { service: createAdminService(repository), calls };
}

describe("admin service", () => {
  describe("Given a user id that does not exist", () => {
    describe("When the admin approves it", () => {
      it("Then it throws UserNotFoundError", async () => {
        const { service } = serviceWith(PENDING);

        await expect(service.approve("nope")).rejects.toBeInstanceOf(UserNotFoundError);
      });
    });
  });

  describe("Given an admin account", () => {
    describe("When the admin tries to disable it", () => {
      let outcome: unknown;
      let calls: string[];

      beforeEach(async () => {
        const built = serviceWith(ADMIN);
        calls = built.calls;
        outcome = await built.service.disable("x").catch((error: unknown) => error);
      });

      it("Then it throws AdminProtectedError", () => {
        expect(outcome).toBeInstanceOf(AdminProtectedError);
      });

      it("Then nothing is changed", () => {
        expect(calls).toEqual([]);
      });
    });
  });

  describe("Given a password shorter than the minimum", () => {
    describe("When the admin sets it", () => {
      it("Then it throws PASSWORD_TOO_SHORT with the real lengths", async () => {
        const { service } = serviceWith(APPROVED);

        await expect(service.setPassword("a", "short")).rejects.toMatchObject({
          code: "PASSWORD_TOO_SHORT",
          details: { minimum: 10, actual: 5 },
        });
      });
    });
  });

  describe("Given a long enough password", () => {
    describe("When the admin sets it", () => {
      it("Then the repository stores it for that user", async () => {
        const { service, calls } = serviceWith(APPROVED);

        await service.setPassword("a", "a-long-enough-password");

        expect(calls).toEqual(["setPassword:a:a-long-enough-password"]);
      });
    });
  });

  describe("Given a pending user", () => {
    describe("When the admin approves them", () => {
      it("Then the returned user is approved", async () => {
        const { service } = serviceWith(PENDING);

        expect((await service.approve("p")).status).toBe("approved");
      });
    });
  });

  describe("Given an approved user", () => {
    describe("When the admin disables them", () => {
      it("Then the returned user is disabled", async () => {
        const { service } = serviceWith(APPROVED);

        expect((await service.disable("a")).status).toBe("disabled");
      });
    });
  });

  describe("Given a disabled user", () => {
    describe("When the admin enables them", () => {
      it("Then the returned user can sign in again", async () => {
        const { service } = serviceWith(DISABLED);

        expect((await service.enable("d")).status).not.toBe("disabled");
      });
    });
  });

  describe("Given users in every state", () => {
    describe("When the list is requested", () => {
      it("Then pending users come first, newest first, then approved, disabled and admins", async () => {
        const { service } = serviceWith(ADMIN, DISABLED, APPROVED, OLD_PENDING, PENDING);

        const { users } = await service.listUsers();

        expect(users.map((u) => u.id)).toEqual(["p", "p2", "a", "d", "x"]);
      });

      it("Then the counts cover pending, approved and disabled", async () => {
        const { service } = serviceWith(ADMIN, DISABLED, APPROVED, OLD_PENDING, PENDING);

        const { counts } = await service.listUsers();

        expect(counts).toEqual({ pending: 2, approved: 1, disabled: 1 });
      });
    });
  });
});
