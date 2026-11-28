import { MIN_PASSWORD_LENGTH } from "@/auth/auth.types";
import { AdminProtectedError, PasswordTooShortError, UserNotFoundError } from "@/errors/app-error";

import type { AccountStatus, AdminRepository, AdminUser, UserCounts } from "./admin.types";

/** Pending first, because those are the ones waiting for the admin. */
const ORDER: Record<AccountStatus, number> = { pending: 0, approved: 1, disabled: 2, admin: 3 };

export function createAdminService(repository: AdminRepository) {
  async function existing(id: string): Promise<AdminUser> {
    const found = await repository.find(id);
    if (!found) throw new UserNotFoundError(id);
    return found;
  }

  return {
    async listUsers(): Promise<{ users: AdminUser[]; counts: UserCounts }> {
      const all = await repository.list();
      const users = [...all].sort(
        (a, b) => ORDER[a.status] - ORDER[b.status] || b.createdAt.localeCompare(a.createdAt),
      );
      const count = (status: AccountStatus) => users.filter((u) => u.status === status).length;
      return {
        users,
        counts: {
          pending: count("pending"),
          approved: count("approved"),
          disabled: count("disabled"),
        },
      };
    },

    async approve(id: string): Promise<AdminUser> {
      await existing(id);
      await repository.approve(id);
      return existing(id);
    },

    async disable(id: string): Promise<AdminUser> {
      const target = await existing(id);
      if (target.status === "admin") throw new AdminProtectedError(id);
      await repository.disable(id);
      return existing(id);
    },

    async enable(id: string): Promise<AdminUser> {
      await existing(id);
      await repository.enable(id);
      return existing(id);
    },

    async setPassword(id: string, password: string): Promise<AdminUser> {
      await existing(id);
      if (password.length < MIN_PASSWORD_LENGTH) {
        throw new PasswordTooShortError(MIN_PASSWORD_LENGTH, password.length);
      }
      await repository.setPassword(id, password);
      return existing(id);
    },
  };
}

export type AdminService = ReturnType<typeof createAdminService>;
