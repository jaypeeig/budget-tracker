import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { decideAccess, decideAdminAccess } from "./auth.access";
import { getCurrentUser } from "./auth.session";

/** Shows its children to approved users and admins; sends everyone else where they belong. */
export async function WhenApproved({
  children,
}: {
  children: (user: { id: string; name: string }) => ReactNode;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  const decision = decideAccess(user);
  if (!decision.allowed) redirect(decision.redirectTo);
  return children({ id: user.id, name: user.name });
}

/** Shows its children only to signed-in users still waiting for approval. */
export async function WhenPending({ children }: { children: ReactNode }) {
  const decision = decideAccess(await getCurrentUser());
  if (decision.allowed) redirect("/app");
  if (decision.redirectTo !== "/pending") redirect(decision.redirectTo);
  return children;
}

/** Shows its children only to admins; everyone else goes to the admin sign-in page. */
export async function WhenAdmin({
  children,
}: {
  children: (admin: { id: string; name: string }) => ReactNode;
}) {
  const user = await getCurrentUser();
  const decision = decideAdminAccess(user);
  if (!user || !decision.allowed) redirect("/admin/login");
  return children({ id: user.id, name: user.name });
}
