import { hashPassword } from "@/login/login.service";
import type { User } from "@/login/login.types";

export const CORRECT_PASSWORD = "correct-password";

export async function buildUser(overrides: Partial<User> = {}): Promise<User> {
  return {
    id: "user-1",
    email: "ada@example.com",
    passwordHash: await hashPassword(CORRECT_PASSWORD),
    ...overrides,
  };
}
