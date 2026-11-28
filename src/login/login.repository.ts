import type { User, UserRepository } from "./login.types";

export function createInMemoryUserRepository(users: User[]): UserRepository {
  const byEmail = new Map(users.map((user) => [user.email.toLowerCase(), user]));
  return {
    async findByEmail(email) {
      return byEmail.get(email) ?? null;
    },
  };
}

/** Reads users from a JSON string such as the LOGIN_USERS env var. Invalid or empty input gives no users. */
export function parseUsers(raw: string | undefined): User[] {
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as User[]) : [];
  } catch {
    return [];
  }
}
