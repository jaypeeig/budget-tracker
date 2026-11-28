"use client";

import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";

import { authClient } from "./auth-client";

export function SignOutButton({ redirectTo = "/login" }: { redirectTo?: string }) {
  const router = useRouter();

  async function signOut() {
    await authClient.signOut();
    router.push(redirectTo);
    router.refresh();
  }

  return (
    <Button type="button" variant="outline" onClick={signOut}>
      Sign out
    </Button>
  );
}
