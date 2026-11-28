"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { FormField } from "@/auth/form-field";
import { FormMessages } from "@/auth/form-messages";
import { Button } from "@/components/ui/button";

import type { AdminUser } from "./admin.types";

type Outcome = { kind: "error"; text: string; code: string } | { kind: "ok"; text: string };

export function UserActions({ user }: { user: Pick<AdminUser, "id" | "name" | "status"> }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [outcome, setOutcome] = useState<Outcome>();
  const [settingPassword, setSettingPassword] = useState(false);
  const passwordFieldId = `password-${user.id}`;

  async function send(body: Record<string, string>, done: string) {
    setBusy(true);
    setOutcome(undefined);
    try {
      const response = await fetch(`/api/admin/users/${user.id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json().catch(() => undefined);
      if (!response.ok) {
        const failure = data?.error;
        setOutcome({
          kind: "error",
          code: failure?.code ?? `HTTP_${response.status}`,
          text: [failure?.message ?? "The server answered with an error.", failure?.hint]
            .filter(Boolean)
            .join(" "),
        });
        return;
      }
      setOutcome({ kind: "ok", text: done });
      setSettingPassword(false);
      router.refresh();
    } catch {
      setOutcome({
        kind: "error",
        code: "NETWORK_ERROR",
        text: "Could not reach the server. Check your connection and try again.",
      });
    } finally {
      setBusy(false);
    }
  }

  function onSetPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get(passwordFieldId));
    void send({ action: "set-password", password }, `New password saved for ${user.name}.`);
  }

  const { status, name } = user;
  return (
    <div className="flex flex-col items-start gap-2">
      <div className="flex flex-wrap gap-2">
        {status === "pending" ? (
          <Button
            type="button"
            disabled={busy}
            aria-label={`Approve ${name}`}
            onClick={() => send({ action: "approve" }, `${name} is approved.`)}
          >
            Approve
          </Button>
        ) : null}
        {status === "pending" || status === "approved" ? (
          <Button
            type="button"
            variant="outline"
            disabled={busy}
            aria-label={`Disable ${name}`}
            onClick={() => send({ action: "disable" }, `${name} is disabled.`)}
          >
            Disable
          </Button>
        ) : null}
        {status === "disabled" ? (
          <Button
            type="button"
            disabled={busy}
            aria-label={`Enable ${name}`}
            onClick={() => send({ action: "enable" }, `${name} can sign in again.`)}
          >
            Enable
          </Button>
        ) : null}
        <Button
          type="button"
          variant="outline"
          disabled={busy}
          aria-label={`Set a new password for ${name}`}
          aria-expanded={settingPassword}
          onClick={() => setSettingPassword((open) => !open)}
        >
          Set password
        </Button>
      </div>
      {settingPassword ? (
        <form onSubmit={onSetPassword} className="flex w-full max-w-sm flex-col gap-3">
          <FormField
            id={passwordFieldId}
            label={`New password for ${name}`}
            type="password"
            autoComplete="new-password"
            minLength={10}
            hint="At least 10 characters."
          />
          <div className="flex gap-2">
            <Button type="submit" disabled={busy}>
              Save password
            </Button>
            <Button type="button" variant="outline" onClick={() => setSettingPassword(false)}>
              Cancel
            </Button>
          </div>
        </form>
      ) : null}
      <FormMessages
        error={outcome?.kind === "error" ? outcome.text : undefined}
        code={outcome?.kind === "error" ? outcome.code : undefined}
        status={outcome?.kind === "ok" ? outcome.text : undefined}
      />
    </div>
  );
}
