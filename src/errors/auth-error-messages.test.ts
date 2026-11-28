import { describe, expect, it } from "vitest";

import { describeSignUpError } from "./auth-error-messages";

describe("describeSignUpError", () => {
  describe("Given the email is already registered", () => {
    describe("When the error is described", () => {
      it("Then it says so and keeps the code", () => {
        expect(describeSignUpError({ code: "USER_ALREADY_EXISTS", status: 422 })).toEqual({
          code: "USER_ALREADY_EXISTS",
          message:
            "That email is already registered. Sign in instead, or ask the admin to reset your password.",
        });
      });
    });
  });

  describe("Given the password is too short", () => {
    describe("When the error is described", () => {
      it("Then it tells the person how long it must be", () => {
        expect(describeSignUpError({ code: "PASSWORD_TOO_SHORT", status: 400 }).message).toBe(
          "The password is too short. Use 10 or more characters.",
        );
      });
    });
  });

  describe("Given the request never reached the server", () => {
    describe("When the error is described", () => {
      it("Then it blames the connection, with the code NETWORK_ERROR", () => {
        expect(describeSignUpError({ status: 0 })).toEqual({
          code: "NETWORK_ERROR",
          message: "Could not reach the server. Check your connection and try again.",
        });
      });
    });
  });

  describe("Given the server is rate limiting", () => {
    describe("When the error is described", () => {
      it("Then it asks them to wait", () => {
        expect(describeSignUpError({ status: 429 }).message).toBe(
          "Too many attempts. Wait a minute, then try again.",
        );
      });
    });
  });

  describe("Given the server fails with an error of its own", () => {
    describe("When the error is described", () => {
      it("Then the code falls back to the HTTP status", () => {
        expect(describeSignUpError({ status: 503 }).code).toBe("HTTP_503");
      });
    });
  });

  describe("Given a code we have no text for", () => {
    describe("When the error is described", () => {
      it("Then the generic message still carries the code", () => {
        expect(describeSignUpError({ code: "SOMETHING_NEW", status: 400 })).toEqual({
          code: "SOMETHING_NEW",
          message:
            "We could not create the account. If it keeps happening, tell the admin this code.",
        });
      });
    });
  });
});
