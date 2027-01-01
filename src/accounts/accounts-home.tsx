import { AuthCard } from "@/auth/auth-card";
import { SignOutButton } from "@/auth/sign-out-button";

import { AccountItem } from "./account-item";
import { getAccountsService } from "./accounts.runtime";
import type { Account } from "./accounts.types";
import { AddAccount } from "./add-account";

/** What an approved user sees at /app: add a first account, or manage the ones they have. */
export async function AccountsHome({ userId, name }: { userId: string; name: string }) {
  const accounts = await getAccountsService().list(userId);
  return <AccountsView name={name} accounts={accounts} />;
}

export function AccountsView({ name, accounts }: { name: string; accounts: Account[] }) {
  if (accounts.length === 0) {
    return (
      <AuthCard
        title={`Welcome, ${name}`}
        description="Add your first account to start. Pick a template, such as cash on hand, GCash or your bank, and see it as a card."
      >
        <AddAccount hasAccounts={false} />
        <SignOutButton />
      </AuthCard>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-12">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Your accounts</h1>
          <p className="text-muted-foreground">Signed in as {name}</p>
        </div>
        <SignOutButton />
      </header>

      <ul className="flex flex-col gap-4">
        {accounts.map((account) => (
          <li key={account.id} className="border-border bg-card rounded-xl border p-4">
            <AccountItem account={account} />
          </li>
        ))}
      </ul>

      <AddAccount hasAccounts />
    </main>
  );
}
