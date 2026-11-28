"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";

import { authClient } from "./auth-client";
import { FormField } from "./form-field";
import { FormMessages } from "./form-messages";

const WRONG = "The email or password is wrong.";

export function AdminLoginForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(undefined);
    const { data, error: failure } = await authClient.signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    if (failure || !data) {
      setPending(false);
      setError(WRONG);
      return;
    }
    // An ordinary user gets the same message as a wrong password, and no session is kept.
    if ((data.user as { role?: string | null }).role !== "admin") {
      await authClient.signOut();
      setPending(false);
      setError(WRONG);
      return;
    }
    router.push("/admin");
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <FormField id="email" label="Email" type="email" autoComplete="email" />
      <FormField id="password" label="Password" type="password" autoComplete="current-password" />
      <FormMessages error={error} />
      <Button type="submit" disabled={pending}>
        {pending ? "Signing in" : "Sign in as admin"}
      </Button>
    </form>
  );
}
