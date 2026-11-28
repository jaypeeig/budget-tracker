import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthCard } from "@/auth/auth-card";
import { ResetPasswordForm } from "@/auth/reset-password-form";

export const metadata: Metadata = { title: "Choose a new password | Budget Tracker" };

type SearchParams = PageProps<"/reset-password">["searchParams"];

/** The token comes from the emailed link, so reading it is runtime data and sits behind Suspense. */
async function ResetFormWithToken({ searchParams }: { searchParams: SearchParams }) {
  const { token } = await searchParams;
  if (typeof token !== "string" || token === "") {
    return (
      <p role="alert" className="text-destructive text-base">
        This link is missing its token. Ask for a new reset link.
      </p>
    );
  }
  return <ResetPasswordForm token={token} />;
}

export default function Page({ searchParams }: PageProps<"/reset-password">) {
  return (
    <AuthCard
      title="Choose a new password"
      description="Pick a password you have not used elsewhere."
      footer={
        <Link href="/forgot-password" className="underline underline-offset-4">
          Need a new link?
        </Link>
      }
    >
      <Suspense fallback={<p className="text-muted-foreground text-base">Loading</p>}>
        <ResetFormWithToken searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}
