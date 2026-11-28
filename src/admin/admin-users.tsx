import { AdminDashboard } from "./admin-dashboard";
import { getAdminService } from "./admin.runtime";

/** Loads the users on the server, then renders the dashboard. Call it inside <Suspense>. */
export async function AdminUsers({ admin }: { admin: { name: string } }) {
  const { users, counts } = await getAdminService().listUsers();
  return <AdminDashboard admin={admin} users={users} counts={counts} />;
}
