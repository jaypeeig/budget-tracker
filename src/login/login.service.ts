import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

import type { LoggedInUser, LoginInput, UserRepository } from "./login.types";

const scryptAsync = promisify(scrypt);
const KEY_LENGTH = 64;

export class InvalidCredentialsError extends Error {
  constructor() {
    super("Invalid credentials");
    this.name = "InvalidCredentialsError";
  }
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("hex");
  const key = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;
  return `${salt}:${key.toString("hex")}`;
}

async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  const [salt, expected] = passwordHash.split(":");
  if (!salt || !expected) return false;
  const actual = (await scryptAsync(password, salt, KEY_LENGTH)) as Buffer;
  const expectedKey = Buffer.from(expected, "hex");
  return actual.length === expectedKey.length && timingSafeEqual(actual, expectedKey);
}

export function createLoginService(repository: UserRepository) {
  return {
    async login({ email, password }: LoginInput): Promise<LoggedInUser> {
      const user = await repository.findByEmail(email.trim().toLowerCase());
      // Same error for unknown email and wrong password: do not reveal which accounts exist.
      if (!user || !(await verifyPassword(password, user.passwordHash))) {
        throw new InvalidCredentialsError();
      }
      return { id: user.id, email: user.email };
    },
  };
}
