import type { Metadata } from "next";

import { AdminLoginForm } from "@/auth/admin-login-form";
import { AuthCard } from "@/auth/auth-card";

export const metadata: Metadata = { title: "Admin sign in | Budget Tracker" };

export default function Page() {
  return (
    <AuthCard title="Admin sign in" description="For the site admin only.">
      <AdminLoginForm />
    </AuthCard>
  );
}
