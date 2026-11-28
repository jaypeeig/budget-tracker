import type { Metadata } from "next";
import { Suspense } from "react";

import { WhenApproved } from "@/auth/access-gates";
import { AppHome } from "@/auth/app-home";

export const metadata: Metadata = { title: "Your budget | Budget Tracker" };

export default function Page() {
  return (
    <Suspense fallback={<p className="text-muted-foreground p-6 text-base">Loading</p>}>
      <WhenApproved>{(name) => <AppHome name={name} />}</WhenApproved>
    </Suspense>
  );
}
