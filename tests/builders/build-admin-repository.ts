import type { AdminRepository, AdminUser } from "@/admin/admin.types";

export function buildAdminUser(overrides: Partial<AdminUser> = {}): AdminUser {
  return {
    id: "user-1",
    name: "Ada",
    email: "ada@example.com",
    status: "pending",
    emailVerified: false,
    createdAt: "2026-11-01T10:00:00.000Z",
    ...overrides,
  };
}

/** An in-memory AdminRepository that records what it was asked to do. */
export function buildAdminRepository(users: AdminUser[]) {
  const stored = new Map(users.map((u) => [u.id, u]));
  const calls: string[] = [];
  const set = (id: string, status: AdminUser["status"]) => {
    const found = stored.get(id);
    if (found) stored.set(id, { ...found, status });
  };

  const repository: AdminRepository = {
    async list() {
      return [...stored.values()];
    },
    async find(id) {
      return stored.get(id) ?? null;
    },
    async approve(id) {
      calls.push(`approve:${id}`);
      set(id, "approved");
    },
    async disable(id) {
      calls.push(`disable:${id}`);
      set(id, "disabled");
    },
    async enable(id) {
      calls.push(`enable:${id}`);
      set(id, "approved");
    },
    async setPassword(id, password) {
      calls.push(`setPassword:${id}:${password}`);
    },
  };
  return { repository, calls };
}
