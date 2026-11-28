import { AuthCard } from "./auth-card";
import { SignOutButton } from "./sign-out-button";

export function AppHome({ name }: { name: string }) {
  return (
    <AuthCard
      title={`Welcome, ${name}`}
      description="You are signed in. Your budget tools are coming next."
    >
      <SignOutButton />
    </AuthCard>
  );
}
