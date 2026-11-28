import { desc, eq, and } from "drizzle-orm";

import type { Db } from "@/db/client";
import { account, session, user } from "@/db/schema";

import type { AccountStatus, AdminRepository, AdminUser } from "./admin.types";

type UserRow = typeof user.$inferSelect;

function statusOf(row: UserRow): AccountStatus {
  if (row.role === "admin") return "admin";
  if (row.banned) return "disabled";
  return row.status === "approved" ? "approved" : "pending";
}

function toAdminUser(row: UserRow): AdminUser {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    status: statusOf(row),
    emailVerified: row.emailVerified,
    createdAt: row.createdAt.toISOString(),
  };
}

export function createAdminRepository(
  db: Db,
  hashPassword: (password: string) => Promise<string>,
): AdminRepository {
  const endSessions = (id: string) => db.delete(session).where(eq(session.userId, id));

  return {
    async list() {
      const rows = await db.select().from(user).orderBy(desc(user.createdAt));
      return rows.map(toAdminUser);
    },

    async find(id) {
      const [row] = await db.select().from(user).where(eq(user.id, id));
      return row ? toAdminUser(row) : null;
    },

    async approve(id) {
      await db.update(user).set({ status: "approved" }).where(eq(user.id, id));
    },

    async disable(id) {
      await db
        .update(user)
        .set({ banned: true, banReason: "Disabled by the admin" })
        .where(eq(user.id, id));
      await endSessions(id);
    },

    async enable(id) {
      await db
        .update(user)
        .set({ banned: false, banReason: null, banExpires: null })
        .where(eq(user.id, id));
    },

    async setPassword(id, password) {
      const hash = await hashPassword(password);
      await db
        .update(account)
        .set({ password: hash })
        .where(and(eq(account.userId, id), eq(account.providerId, "credential")));
      await endSessions(id);
    },
  };
}
