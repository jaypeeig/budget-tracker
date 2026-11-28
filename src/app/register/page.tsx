import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/auth/auth-card";
import { RegisterForm } from "@/auth/register-form";
import { isEmailEnabled } from "@/email/email.config";

export const metadata: Metadata = { title: "Create account | Budget Tracker" };

export default function Page() {
  return (
    <AuthCard
      title="Create account"
      description="Register with your email. The admin approves every account."
      footer={
        <Link href="/login" className="underline underline-offset-4">
          Already registered? Sign in
        </Link>
      }
    >
      <RegisterForm emailEnabled={isEmailEnabled()} />
    </AuthCard>
  );
}
