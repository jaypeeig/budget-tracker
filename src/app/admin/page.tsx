import type { Metadata } from "next";
import { Suspense } from "react";

import { WhenAdmin } from "@/auth/access-gates";
import { AdminHome } from "@/auth/admin-home";

export const metadata: Metadata = { title: "Admin | Budget Tracker" };

export default function Page() {
  return (
    <Suspense fallback={<p className="text-muted-foreground p-6 text-base">Loading</p>}>
      <WhenAdmin>{(name) => <AdminHome name={name} />}</WhenAdmin>
    </Suspense>
  );
}
