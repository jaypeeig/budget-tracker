"use client";

import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";

import { authClient } from "./auth-client";
import { FormField } from "./form-field";
import { FormMessages } from "./form-messages";

export function ForgotPasswordForm() {
  const [pending, setPending] = useState(false);
  const [status, setStatus] = useState<string>();

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    await authClient.requestPasswordReset({
      email: String(form.get("email")),
      redirectTo: "/reset-password",
    });
    setPending(false);
    // Same answer for every address, so the form never reveals who is registered.
    setStatus("If that email is registered, a reset link is on its way.");
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <FormField id="email" label="Email" type="email" autoComplete="email" />
      <FormMessages status={status} />
      <Button type="submit" disabled={pending}>
        {pending ? "Sending" : "Send reset link"}
      </Button>
    </form>
  );
}
