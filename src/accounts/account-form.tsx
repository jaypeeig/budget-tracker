"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { FormField } from "@/auth/form-field";
import { FormMessages } from "@/auth/form-messages";
import { Button } from "@/components/ui/button";

import { callAccountsApi } from "./accounts-api";
import {
  ACCOUNT_TYPE_LABELS,
  ACCOUNT_TYPES,
  DEFAULT_CURRENCY,
  MAX_NAME_LENGTH,
  type Account,
} from "./accounts.types";
import { minorToInput } from "./money";

type AccountFormProps = {
  /** Present when editing; absent when adding. */
  account?: Account;
  /** Called after the account is saved. */
  onDone: () => void;
  /** Shows a Cancel button when given. */
  onCancel?: () => void;
};

export function AccountForm({ account, onDone, onCancel }: AccountFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<{ text: string; code: string }>();
  // Ids must be unique on the page, because the add form and several edit forms can be open.
  const prefix = account ? `edit-${account.id}` : "new-account";
  const editing = Boolean(account);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError(undefined);
    const result = await callAccountsApi(
      editing ? "PUT" : "POST",
      editing ? `/api/accounts/${account?.id}` : "/api/accounts",
      {
        name: String(form.get(`${prefix}-name`) ?? ""),
        type: String(form.get(`${prefix}-type`) ?? ""),
        startingBalance: String(form.get(`${prefix}-balance`) ?? ""),
      },
    );
    setPending(false);
    if (!result.ok) {
      setError({ text: result.text, code: result.code });
      return;
    }
    router.refresh();
    onDone();
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <FormField
        id={`${prefix}-name`}
        label="Account name"
        autoComplete="off"
        maxLength={MAX_NAME_LENGTH}
        defaultValue={account?.name}
        hint="For example BPI Savings, GCash or Wallet."
      />

      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-base leading-none font-medium">Account type</legend>
        <div className="flex flex-wrap gap-2">
          {ACCOUNT_TYPES.map((type) => (
            <label
              key={type}
              className="border-input has-checked:border-primary has-checked:bg-secondary has-focus-visible:ring-ring/50 flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-base has-focus-visible:ring-3"
            >
              <input
                type="radio"
                name={`${prefix}-type`}
                value={type}
                required
                defaultChecked={account?.type === type}
                className="accent-primary size-5"
              />
              {ACCOUNT_TYPE_LABELS[type]}
            </label>
          ))}
        </div>
      </fieldset>

      <FormField
        id={`${prefix}-balance`}
        label={`Starting balance (${DEFAULT_CURRENCY})`}
        inputMode="decimal"
        autoComplete="off"
        defaultValue={account ? minorToInput(account.startingBalanceMinor) : "0"}
        hint="In Philippine pesos (PHP), such as 1500 or 1500.50. Use 0 if it starts empty."
      />

      <FormMessages error={error?.text} code={error?.code} />
      <div className="flex flex-wrap gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving" : editing ? "Save changes" : "Add account"}
        </Button>
        {onCancel ? (
          <Button type="button" variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}
