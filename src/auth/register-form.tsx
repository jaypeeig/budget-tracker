"use client";

import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { describeSignUpError } from "@/errors/auth-error-messages";

import { authClient } from "./auth-client";
import { FormField } from "./form-field";
import { FormMessages } from "./form-messages";

export function RegisterForm({ emailEnabled }: { emailEnabled: boolean }) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<{ message: string; code: string }>();
  const [status, setStatus] = useState<string>();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(undefined);
    const { error: failure } = await authClient.signUp.email({
      name: String(form.get("name")),
      email: String(form.get("email")),
      password: String(form.get("password")),
      callbackURL: "/login",
    });
    setPending(false);
    if (failure) {
      setError(describeSignUpError(failure));
      return;
    }
    setStatus(
      emailEnabled
        ? "Check your email and open the link to confirm your address. Then the admin approves your account."
        : "Your account is created. The admin approves it before you can sign in.",
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <FormField id="name" label="Name" autoComplete="name" />
      <FormField id="email" label="Email" type="email" autoComplete="email" />
      <FormField
        id="password"
        label="Password"
        type="password"
        autoComplete="new-password"
        minLength={10}
        hint="At least 10 characters."
      />
      <FormMessages error={error?.message} code={error?.code} status={status} />
      <Button type="submit" disabled={pending}>
        {pending ? "Creating account" : "Create account"}
      </Button>
    </form>
  );
}
