import type { Metadata } from "next";
import { Suspense } from "react";

import { WhenPending } from "@/auth/access-gates";
import { PendingNotice } from "@/auth/pending-notice";

export const metadata: Metadata = { title: "Waiting for approval | Budget Tracker" };

export default function Page() {
  return (
    <Suspense fallback={<p className="text-muted-foreground p-6 text-base">Loading</p>}>
      <WhenPending>
        <PendingNotice />
      </WhenPending>
    </Suspense>
  );
}
