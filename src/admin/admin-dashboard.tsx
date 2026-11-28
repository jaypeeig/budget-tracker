import { SignOutButton } from "@/auth/sign-out-button";
import { cn } from "@/lib/utils";

import type { AccountStatus, AdminUser, UserCounts } from "./admin.types";
import { UserActions } from "./user-actions";

const BADGE: Record<AccountStatus, { label: string; className: string }> = {
  pending: { label: "Pending", className: "bg-accent text-accent-foreground" },
  approved: { label: "Approved", className: "bg-secondary text-secondary-foreground" },
  disabled: { label: "Disabled", className: "border border-destructive text-destructive" },
  admin: { label: "Admin", className: "bg-primary text-primary-foreground" },
};

const DATE = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

function StatusBadge({ status }: { status: AccountStatus }) {
  return (
    <span
      className={cn("inline-block rounded-md px-2 py-0.5 font-semibold", BADGE[status].className)}
    >
      {BADGE[status].label}
    </span>
  );
}

type AdminDashboardProps = {
  admin: { name: string };
  users: AdminUser[];
  counts: UserCounts;
};

export function AdminDashboard({ admin, users, counts }: AdminDashboardProps) {
  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-8 px-6 py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Admin</h1>
          <p className="text-muted-foreground">Signed in as {admin.name}</p>
        </div>
        <SignOutButton redirectTo="/admin/login" />
      </header>

      <dl className="grid gap-3 sm:grid-cols-3">
        {(
          [
            ["Waiting for approval", counts.pending],
            ["Approved", counts.approved],
            ["Disabled", counts.disabled],
          ] as const
        ).map(([label, value]) => (
          <div key={label} className="border-border bg-card rounded-xl border px-4 py-3">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="text-3xl font-bold">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="flex flex-col gap-3">
        <h2 id="users-heading" className="text-xl font-semibold">
          Registered users
        </h2>
        {users.length === 0 ? (
          <p>No one has registered yet.</p>
        ) : (
          <section
            aria-labelledby="users-heading"
            // A scrollable region must be reachable by keyboard, or its overflow is unusable.
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
            tabIndex={0}
            className="border-border overflow-x-auto rounded-xl border"
          >
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-muted">
                  <th scope="col" className="px-4 py-3 font-semibold">
                    User
                  </th>
                  <th scope="col" className="hidden px-4 py-3 font-semibold sm:table-cell">
                    Status
                  </th>
                  <th scope="col" className="px-4 py-3 font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-border border-t align-top">
                    <th scope="row" className="px-4 py-3 text-left font-normal">
                      <span className="block font-semibold">{user.name}</span>
                      <span className="block [overflow-wrap:anywhere]">{user.email}</span>
                      <span className="text-muted-foreground block">
                        Registered {DATE.format(new Date(user.createdAt))}
                      </span>
                      <span className="mt-2 block sm:hidden">
                        <StatusBadge status={user.status} />
                      </span>
                    </th>
                    <td className="hidden px-4 py-3 sm:table-cell">
                      <StatusBadge status={user.status} />
                    </td>
                    <td className="px-4 py-3">
                      <UserActions user={user} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}
      </div>
    </main>
  );
}
