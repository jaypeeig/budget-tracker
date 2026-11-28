import type { Metadata } from "next";
import Link from "next/link";

import { AuthCard } from "@/auth/auth-card";
import { LoginForm } from "@/auth/login-form";

export const metadata: Metadata = { title: "Sign in | Budget Tracker" };

export default function Page() {
  return (
    <AuthCard
      title="Sign in"
      description="Use the email and password you registered with."
      footer={
        <>
          <Link href="/register" className="underline underline-offset-4">
            Create an account
          </Link>
          <Link href="/forgot-password" className="underline underline-offset-4">
            Forgot your password?
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthCard>
  );
}
