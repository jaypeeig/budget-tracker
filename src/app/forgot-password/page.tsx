import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/auth/auth-card";
import { ForgotPasswordForm } from "@/auth/forgot-password-form";
import { isEmailEnabled } from "@/email/email.config";

export const metadata: Metadata = { title: "Reset password | Budget Tracker" };

export default function Page() {
  return (
    <AuthCard
      title="Reset your password"
      description="Lost your password? Here is how to get back in."
      footer={
        <Link href="/login" className="underline underline-offset-4">
          Back to sign in
        </Link>
      }
    >
      {isEmailEnabled() ? (
        <ForgotPasswordForm />
      ) : (
        <p className="text-base">
          Reset by email is not available yet. Ask the admin to set a new password for you.
        </p>
      )}
    </AuthCard>
  );
}
