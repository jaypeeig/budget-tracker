// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import {
  AdminProtectedError,
  AppError,
  InvalidRequestError,
  NotAuthorizedError,
  PasswordTooShortError,
  toErrorResponse,
  UserNotFoundError,
} from "./app-error";

describe("AppError subclasses", () => {
  describe("Given a user that does not exist", () => {
    describe("When the error is created", () => {
      it("Then the message names the user id", () => {
        expect(new UserNotFoundError("u-42").message).toContain("u-42");
      });

      it("Then it carries the code USER_NOT_FOUND and status 404", () => {
        expect(new UserNotFoundError("u-42")).toMatchObject({
          code: "USER_NOT_FOUND",
          status: 404,
        });
      });
    });
  });

  describe("Given a password that is too short", () => {
    describe("When the error is created", () => {
      it("Then the message says the minimum and the actual length", () => {
        expect(new PasswordTooShortError(10, 4).message).toBe(
          "The password must be at least 10 characters; it has 4.",
        );
      });

      it("Then the details hold the numbers, not the password", () => {
        expect(new PasswordTooShortError(10, 4).details).toEqual({ minimum: 10, actual: 4 });
      });
    });
  });

  describe("Given any expected error", () => {
    describe("When its name is read", () => {
      it("Then it is the class name, so logs show which error it was", () => {
        expect(new AdminProtectedError("a-1").name).toBe("AdminProtectedError");
      });

      it("Then it is an AppError", () => {
        expect(new NotAuthorizedError()).toBeInstanceOf(AppError);
      });
    });
  });
});

describe("toErrorResponse", () => {
  describe("Given an expected error", () => {
    describe("When it is turned into a response", () => {
      it("Then the status, code, message and hint come through", () => {
        const { status, body } = toErrorResponse(new InvalidRequestError("action is missing"));

        expect({ status, ...body.error }).toEqual({
          status: 400,
          code: "INVALID_REQUEST",
          message: "The request is not valid: action is missing",
          hint: "Reload the page and try again.",
        });
      });
    });
  });

  describe("Given an unexpected error", () => {
    describe("When it is turned into a response", () => {
      it("Then the person gets a reference and no internal detail", () => {
        const { status, body } = toErrorResponse(
          new Error("SQLITE_ERROR: no such table user"),
          () => undefined,
          () => "ab12cd34",
        );

        expect({ status, ...body.error }).toEqual({
          status: 500,
          code: "UNEXPECTED_ERROR",
          message: "Something went wrong on our side.",
          hint: "Try again. If it keeps happening, tell the admin the reference ab12cd34.",
          reference: "ab12cd34",
        });
      });

      it("Then the real error is logged with the same reference", () => {
        const log = vi.fn<(line: string, error: unknown) => void>();
        const cause = new Error("SQLITE_ERROR: no such table user");

        toErrorResponse(cause, log, () => "ab12cd34");

        expect(log).toHaveBeenCalledWith("[ab12cd34] UNEXPECTED_ERROR", cause);
      });
    });
  });
});
