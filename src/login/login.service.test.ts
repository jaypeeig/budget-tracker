import { beforeEach, describe, expect, it } from "vitest";

import { buildUser, CORRECT_PASSWORD } from "../../tests/builders/build-user";
import { createLoginService, InvalidCredentialsError } from "./login.service";
import type { User } from "./login.types";

const WRONG_PASSWORD = "wrong-password";

function serviceWith(...users: User[]) {
  const byEmail = new Map(users.map((user) => [user.email, user]));
  return createLoginService({ findByEmail: async (email) => byEmail.get(email) ?? null });
}

describe("login service", () => {
  describe("Given no user exists for the email", () => {
    describe("When login is called", () => {
      it("Then it throws InvalidCredentialsError", async () => {
        const service = serviceWith();

        await expect(
          service.login({ email: "nobody@example.com", password: CORRECT_PASSWORD }),
        ).rejects.toBeInstanceOf(InvalidCredentialsError);
      });
    });
  });

  describe("Given a user exists but the password is wrong", () => {
    let user: User;

    beforeEach(async () => {
      user = await buildUser();
    });

    describe("When login is called", () => {
      it("Then it throws InvalidCredentialsError", async () => {
        const service = serviceWith(user);

        await expect(
          service.login({ email: user.email, password: WRONG_PASSWORD }),
        ).rejects.toBeInstanceOf(InvalidCredentialsError);
      });
    });
  });

  describe("Given a user exists and the password is correct", () => {
    let user: User;

    beforeEach(async () => {
      user = await buildUser();
    });

    describe("When login is called with the email in a different case and padded", () => {
      it("Then it returns the user without the password hash", async () => {
        const service = serviceWith(user);

        const result = await service.login({
          email: `  ${user.email.toUpperCase()} `,
          password: CORRECT_PASSWORD,
        });

        expect(result).toEqual({ id: user.id, email: user.email });
      });
    });
  });
});
