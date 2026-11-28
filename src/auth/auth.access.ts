import type { AccessDecision, AccessUser, AdminDecision } from "./auth.types";

/** Who may use the app: approved users and admins. Everyone else is sent somewhere useful. */
export function decideAccess(user: AccessUser | null): AccessDecision {
  if (!user) return { allowed: false, redirectTo: "/login" };
  if (user.role === "admin" || user.status === "approved") return { allowed: true };
  return { allowed: false, redirectTo: "/pending" };
}

/** Admin pages: only admins. Signed-out visitors and ordinary users get the same answer. */
export function decideAdminAccess(user: AccessUser | null): AdminDecision {
  return user?.role === "admin"
    ? { allowed: true }
    : { allowed: false, redirectTo: "/admin/login" };
}
