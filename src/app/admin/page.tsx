import type { Metadata } from "next";
import { Suspense } from "react";

import { AdminUsers } from "@/admin/admin-users";
import { WhenAdmin } from "@/auth/access-gates";

export const metadata: Metadata = { title: "Admin | Budget Tracker" };

export default function Page() {
  return (
    <Suspense fallback={<p className="text-muted-foreground p-6 text-base">Loading</p>}>
      <WhenAdmin>{(admin) => <AdminUsers admin={admin} />}</WhenAdmin>
    </Suspense>
  );
}
