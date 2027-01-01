import { and, asc, eq } from "drizzle-orm";

import type { Db } from "@/db/client";
import { financialAccount } from "@/db/schema";

import type {
  Account,
  AccountFields,
  AccountRepository,
  AccountTemplate,
  AccountType,
} from "./accounts.types";

type Row = typeof financialAccount.$inferSelect;

function toAccount(row: Row): Account {
  return {
    id: row.id,
    name: row.name,
    type: row.type as AccountType,
    template: row.template as AccountTemplate,
    accountNumber: row.accountNumber,
    currency: row.currency,
    startingBalanceMinor: row.startingBalanceMinor,
    createdAt: row.createdAt.toISOString(),
  };
}

/** Every query carries the user id, so one user can never read or change another's accounts. */
export function createAccountsRepository(db: Db): AccountRepository {
  const owned = (userId: string, id: string) =>
    and(eq(financialAccount.userId, userId), eq(financialAccount.id, id));

  return {
    async list(userId) {
      const rows = await db
        .select()
        .from(financialAccount)
        .where(eq(financialAccount.userId, userId))
        .orderBy(asc(financialAccount.createdAt), asc(financialAccount.name));
      return rows.map(toAccount);
    },

    async find(userId, id) {
      const [row] = await db.select().from(financialAccount).where(owned(userId, id));
      return row ? toAccount(row) : null;
    },

    async create(userId, fields: AccountFields) {
      const [row] = await db
        .insert(financialAccount)
        .values({ id: crypto.randomUUID(), userId, ...fields })
        .returning();
      return toAccount(row);
    },

    async update(userId, id, fields: AccountFields) {
      const [row] = await db
        .update(financialAccount)
        .set(fields)
        .where(owned(userId, id))
        .returning();
      return row ? toAccount(row) : null;
    },

    async remove(userId, id) {
      const rows = await db
        .delete(financialAccount)
        .where(owned(userId, id))
        .returning({ id: financialAccount.id });
      return rows.length > 0;
    },
  };
}
