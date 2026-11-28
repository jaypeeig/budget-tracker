import { describe, expect, it } from "vitest";

import { createLoginController } from "./login.controller";
import { InvalidCredentialsError } from "./login.service";

const USER = { id: "user-1", email: "ada@example.com" };
const INVALID_INPUT = { status: 400, body: { error: "invalid_input" } };

const acceptingService = { login: async () => USER };
const rejectingService = {
  login: async () => {
    throw new InvalidCredentialsError();
  },
};

describe("login controller", () => {
  describe("Given the body is not an object", () => {
    describe("When handle is called", () => {
      it("Then it responds 400 invalid_input", async () => {
        const result = await createLoginController(acceptingService).handle("nope");

        expect(result).toEqual(INVALID_INPUT);
      });
    });
  });

  describe("Given the email has no @", () => {
    describe("When handle is called", () => {
      it("Then it responds 400 invalid_input", async () => {
        const result = await createLoginController(acceptingService).handle({
          email: "not-an-email",
          password: "secret",
        });

        expect(result).toEqual(INVALID_INPUT);
      });
    });
  });

  describe("Given the password is missing", () => {
    describe("When handle is called", () => {
      it("Then it responds 400 invalid_input", async () => {
        const result = await createLoginController(acceptingService).handle({
          email: USER.email,
        });

        expect(result).toEqual(INVALID_INPUT);
      });
    });
  });

  describe("Given the service rejects the credentials", () => {
    describe("When handle is called with valid input", () => {
      it("Then it responds 401 invalid_credentials", async () => {
        const result = await createLoginController(rejectingService).handle({
          email: USER.email,
          password: "wrong",
        });

        expect(result).toEqual({ status: 401, body: { error: "invalid_credentials" } });
      });
    });
  });

  describe("Given the service accepts the credentials", () => {
    describe("When handle is called with valid input", () => {
      it("Then it responds 200 with the user", async () => {
        const result = await createLoginController(acceptingService).handle({
          email: USER.email,
          password: "secret",
        });

        expect(result).toEqual({ status: 200, body: { user: USER } });
      });
    });
  });
});
