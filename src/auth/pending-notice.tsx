import { AuthCard } from "./auth-card";
import { SignOutButton } from "./sign-out-button";

export function PendingNotice() {
  return (
    <AuthCard
      title="Waiting for approval"
      description="The admin has to approve your account before you can use Budget Tracker. Check back later."
    >
      <SignOutButton />
    </AuthCard>
  );
}
