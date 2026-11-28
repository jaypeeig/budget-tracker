import { AuthCard } from "./auth-card";
import { SignOutButton } from "./sign-out-button";

export function AdminHome({ name }: { name: string }) {
  return (
    <AuthCard
      title="Admin"
      description={`Welcome, ${name}. The list of registered users arrives next.`}
    >
      <SignOutButton redirectTo="/admin/login" />
    </AuthCard>
  );
}
