"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { FormMessages } from "@/auth/form-messages";
import { Button } from "@/components/ui/button";

import { AccountForm } from "./account-form";
import { callAccountsApi } from "./accounts-api";
import { ACCOUNT_TYPE_LABELS, type Account } from "./accounts.types";
import { formatMoney } from "./money";

type Mode = "view" | "edit" | "confirm-delete";

export function AccountItem({ account }: { account: Account }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>("view");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<{ text: string; code: string }>();
  // Moving between modes replaces the control that had focus, so put focus somewhere sensible.
  const previous = useRef<Mode>("view");
  const editButton = useRef<HTMLButtonElement>(null);
  const deleteButton = useRef<HTMLButtonElement>(null);
  const keepButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const before = previous.current;
    previous.current = mode;
    if (before === mode) return;
    if (mode === "edit") document.getElementById(`edit-${account.id}-name`)?.focus();
    if (mode === "confirm-delete") keepButton.current?.focus();
    if (mode === "view" && before === "edit") editButton.current?.focus();
    if (mode === "view" && before === "confirm-delete") deleteButton.current?.focus();
  }, [mode, account.id]);

  async function remove() {
    setBusy(true);
    setError(undefined);
    const result = await callAccountsApi("DELETE", `/api/accounts/${account.id}`);
    setBusy(false);
    if (!result.ok) {
      setError({ text: result.text, code: result.code });
      return;
    }
    router.refresh();
  }

  if (mode === "edit") {
    return (
      <div className="flex flex-col gap-3">
        <h2 className="text-xl font-semibold">Edit {account.name}</h2>
        <AccountForm
          account={account}
          onDone={() => setMode("view")}
          onCancel={() => setMode("view")}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <h2 className="text-xl font-semibold">{account.name}</h2>
          <p className="text-muted-foreground">
            <span className="bg-secondary text-secondary-foreground mr-2 inline-block rounded-md px-2 py-0.5 font-semibold">
              {ACCOUNT_TYPE_LABELS[account.type]}
            </span>
            Starting balance {formatMoney(account.startingBalanceMinor, account.currency)}
          </p>
        </div>
        {mode === "view" ? (
          <div className="flex gap-2">
            <Button
              ref={editButton}
              type="button"
              variant="outline"
              aria-label={`Edit ${account.name}`}
              onClick={() => setMode("edit")}
            >
              Edit
            </Button>
            <Button
              ref={deleteButton}
              type="button"
              variant="outline"
              aria-label={`Delete ${account.name}`}
              onClick={() => setMode("confirm-delete")}
            >
              Delete
            </Button>
          </div>
        ) : null}
      </div>

      {mode === "confirm-delete" ? (
        <div className="flex flex-col gap-3">
          <p>Delete {account.name}? This cannot be undone.</p>
          <div className="flex flex-wrap gap-2">
            <Button
              type="button"
              disabled={busy}
              aria-label={`Yes, delete ${account.name}`}
              onClick={remove}
            >
              {busy ? "Deleting" : "Yes, delete"}
            </Button>
            <Button
              ref={keepButton}
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => {
                setMode("view");
                setError(undefined);
              }}
            >
              Keep it
            </Button>
          </div>
        </div>
      ) : null}
      <FormMessages error={error?.text} code={error?.code} />
    </div>
  );
}
