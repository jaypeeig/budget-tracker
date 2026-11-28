// @vitest-environment node
import { describe, expect, it } from "vitest";

import { buildAdminRepository, buildAdminUser } from "../../tests/builders/build-admin-repository";
import { createAdminController } from "./admin.controller";
import { createAdminService } from "./admin.service";

const ADMIN_ACTOR = { id: "x", role: "admin" };
const PENDING = buildAdminUser({ id: "p", status: "pending" });
const OTHER_ADMIN = buildAdminUser({ id: "x2", status: "admin" });

function controllerWith(...users: ReturnType<typeof buildAdminUser>[]) {
  const { repository } = buildAdminRepository(users);
  return createAdminController(createAdminService(repository));
}

describe("admin controller", () => {
  describe("Given nobody is signed in", () => {
    describe("When a request arrives", () => {
      it("Then it answers 403 NOT_AUTHORIZED", async () => {
        const response = await controllerWith(PENDING).handle({
          actor: null,
          userId: "p",
          body: { action: "approve" },
        });

        expect(response).toMatchObject({
          status: 403,
          body: { error: { code: "NOT_AUTHORIZED" } },
        });
      });
    });
  });

  describe("Given an ordinary signed-in user", () => {
    describe("When a request arrives", () => {
      it("Then it answers 403 NOT_AUTHORIZED too", async () => {
        const response = await controllerWith(PENDING).handle({
          actor: { id: "u", role: "user" },
          userId: "p",
          body: { action: "approve" },
        });

        expect(response).toMatchObject({
          status: 403,
          body: { error: { code: "NOT_AUTHORIZED" } },
        });
      });
    });
  });

  describe("Given an admin sends an unknown action", () => {
    describe("When the request is handled", () => {
      it("Then it answers 400 INVALID_REQUEST and names the field", async () => {
        const response = await controllerWith(PENDING).handle({
          actor: ADMIN_ACTOR,
          userId: "p",
          body: { action: "delete" },
        });

        expect(response).toMatchObject({
          status: 400,
          body: { error: { code: "INVALID_REQUEST", message: expect.stringContaining("action") } },
        });
      });
    });
  });

  describe("Given an admin sends set-password without a password", () => {
    describe("When the request is handled", () => {
      it("Then it answers 400 INVALID_REQUEST", async () => {
        const response = await controllerWith(PENDING).handle({
          actor: ADMIN_ACTOR,
          userId: "p",
          body: { action: "set-password" },
        });

        expect(response).toMatchObject({
          status: 400,
          body: { error: { code: "INVALID_REQUEST" } },
        });
      });
    });
  });

  describe("Given an admin targets a user that does not exist", () => {
    describe("When the request is handled", () => {
      it("Then it answers 404 USER_NOT_FOUND", async () => {
        const response = await controllerWith(PENDING).handle({
          actor: ADMIN_ACTOR,
          userId: "ghost",
          body: { action: "approve" },
        });

        expect(response).toMatchObject({
          status: 404,
          body: { error: { code: "USER_NOT_FOUND" } },
        });
      });
    });
  });

  describe("Given an admin targets another admin", () => {
    describe("When they try to disable it", () => {
      it("Then it answers 409 ADMIN_PROTECTED", async () => {
        const response = await controllerWith(OTHER_ADMIN).handle({
          actor: ADMIN_ACTOR,
          userId: "x2",
          body: { action: "disable" },
        });

        expect(response).toMatchObject({
          status: 409,
          body: { error: { code: "ADMIN_PROTECTED" } },
        });
      });
    });
  });

  describe("Given an admin sets a password that is too short", () => {
    describe("When the request is handled", () => {
      it("Then it answers 422 PASSWORD_TOO_SHORT", async () => {
        const response = await controllerWith(PENDING).handle({
          actor: ADMIN_ACTOR,
          userId: "p",
          body: { action: "set-password", password: "short" },
        });

        expect(response).toMatchObject({
          status: 422,
          body: { error: { code: "PASSWORD_TOO_SHORT" } },
        });
      });
    });
  });

  describe("Given an admin approves a pending user", () => {
    describe("When the request is handled", () => {
      it("Then it answers 200 with the approved user", async () => {
        const response = await controllerWith(PENDING).handle({
          actor: ADMIN_ACTOR,
          userId: "p",
          body: { action: "approve" },
        });

        expect(response).toMatchObject({
          status: 200,
          body: { ok: true, user: { id: "p", status: "approved" } },
        });
      });
    });
  });
});
