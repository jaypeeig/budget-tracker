"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";

import { authClient } from "./auth-client";
import { FormField } from "./form-field";
import { FormMessages } from "./form-messages";

export function LoginForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(undefined);
    const { error: failure } = await authClient.signIn.email({
      email: String(form.get("email")),
      password: String(form.get("password")),
    });
    setPending(false);
    if (failure?.code === "EMAIL_NOT_VERIFIED") {
      setError("Confirm your email first. We sent you a new link.");
      return;
    }
    if (failure?.code === "BANNED_USER") {
      setError("This account is disabled. Ask the admin.");
      return;
    }
    if (failure) {
      setError("The email or password is wrong.");
      return;
    }
    router.push("/app");
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <FormField id="email" label="Email" type="email" autoComplete="email" />
      <FormField id="password" label="Password" type="password" autoComplete="current-password" />
      <FormMessages error={error} />
      <Button type="submit" disabled={pending}>
        {pending ? "Signing in" : "Sign in"}
      </Button>
    </form>
  );
}
