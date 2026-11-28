import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/auth/auth-card";
import { ForgotPasswordForm } from "@/auth/forgot-password-form";

export const metadata: Metadata = { title: "Reset password | Budget Tracker" };

export default function Page() {
  return (
    <AuthCard
      title="Reset your password"
      description="Enter your email and we send you a link to choose a new password."
      footer={
        <Link href="/login" className="underline underline-offset-4">
          Back to sign in
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
