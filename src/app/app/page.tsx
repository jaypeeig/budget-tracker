import type { Metadata } from "next";
import { Suspense } from "react";

import { AccountsHome } from "@/accounts/accounts-home";
import { WhenApproved } from "@/auth/access-gates";

export const metadata: Metadata = { title: "Your accounts | Budget Tracker" };

export default function Page() {
  return (
    <Suspense fallback={<p className="text-muted-foreground p-6 text-base">Loading</p>}>
      <WhenApproved>{(user) => <AccountsHome userId={user.id} name={user.name} />}</WhenApproved>
    </Suspense>
  );
}
