import type { Account, AccountRepository } from "@/accounts/accounts.types";

export function buildAccount(overrides: Partial<Account> = {}): Account {
  return {
    id: "account-1",
    name: "BPI Savings",
    type: "debit",
    template: "bpi",
    accountNumber: null,
    currency: "PHP",
    startingBalanceMinor: 150_000,
    createdAt: "2026-11-01T10:00:00.000Z",
    ...overrides,
  };
}

/** An in-memory AccountRepository that keeps every user's accounts apart, like the real one. */
export function buildAccountsRepository(seed: Record<string, Account[]> = {}) {
  const stored = new Map(Object.entries(seed).map(([userId, rows]) => [userId, [...rows]]));
  let counter = 0;
  const rowsOf = (userId: string) => stored.get(userId) ?? [];

  const repository: AccountRepository = {
    async list(userId) {
      return [...rowsOf(userId)];
    },
    async find(userId, id) {
      return rowsOf(userId).find((row) => row.id === id) ?? null;
    },
    async create(userId, fields) {
      counter += 1;
      const created = buildAccount({ id: `new-${counter}`, ...fields });
      stored.set(userId, [...rowsOf(userId), created]);
      return created;
    },
    async update(userId, id, fields) {
      const found = rowsOf(userId).find((row) => row.id === id);
      if (!found) return null;
      const updated = { ...found, ...fields };
      stored.set(
        userId,
        rowsOf(userId).map((row) => (row.id === id ? updated : row)),
      );
      return updated;
    },
    async remove(userId, id) {
      const before = rowsOf(userId).length;
      stored.set(
        userId,
        rowsOf(userId).filter((row) => row.id !== id),
      );
      return rowsOf(userId).length < before;
    },
  };
  return { repository, rowsOf };
}
