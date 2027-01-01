"use client";

import { useRouter } from "next/navigation";
import { type FormEvent, useState } from "react";

import { FormField } from "@/auth/form-field";
import { FormMessages } from "@/auth/form-messages";
import { Button } from "@/components/ui/button";

import { AccountCard } from "./account-card";
import { TEMPLATE_LOOKS } from "./account-templates";
import { callAccountsApi } from "./accounts-api";
import {
  ACCOUNT_TEMPLATE_LABELS,
  ACCOUNT_TYPE_DESCRIPTIONS,
  ACCOUNT_TYPE_LABELS,
  ACCOUNT_TYPES,
  DEFAULT_CURRENCY,
  MAX_ACCOUNT_NUMBER_LENGTH,
  MAX_NAME_LENGTH,
  templatesFor,
  type Account,
  type AccountTemplate,
  type AccountType,
} from "./accounts.types";
import { toAmountText } from "./amount-entry";
import { AmountKeypad } from "./amount-keypad";
import { formatMoney, minorToInput, parseAmountToMinor } from "./money";

type AccountFormProps = {
  /** Present when editing; absent when adding. */
  account?: Account;
  /** Called after the account is saved. */
  onDone: () => void;
  /** Shows a Cancel button when given. */
  onCancel?: () => void;
};

/** What the card shows for the typed balance. Anything that is not an amount yet shows a dash. */
function previewBalance(text: string): string {
  try {
    return formatMoney(parseAmountToMinor(toAmountText(text)), DEFAULT_CURRENCY);
  } catch {
    return "—";
  }
}

export function AccountForm({ account, onDone, onCancel }: AccountFormProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<{ text: string; code: string }>();
  const [type, setType] = useState<AccountType>(account?.type ?? "debit");
  const [name, setName] = useState(account?.name ?? "");
  const [accountNumber, setAccountNumber] = useState(account?.accountNumber ?? "");
  const [template, setTemplate] = useState<AccountTemplate | "">(account?.template ?? "");
  // "1500.00" is shown as "1500": the keypad types digits, so a trailing .00 would block typing.
  const [balance, setBalance] = useState(
    account ? minorToInput(account.startingBalanceMinor).replace(/\.00$/, "") : "0",
  );
  // Ids must be unique on the page, because the add form and several edit forms can be open.
  const prefix = account ? `edit-${account.id}` : "new-account";
  const editing = Boolean(account);

  function chooseType(next: AccountType) {
    setType(next);
    // Cash on hand cannot be a credit account, so drop a template that no longer fits.
    if (template && !templatesFor(next).includes(template)) setTemplate("");
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(undefined);
    const result = await callAccountsApi(
      editing ? "PUT" : "POST",
      editing ? `/api/accounts/${account?.id}` : "/api/accounts",
      { name, type, template, accountNumber, startingBalance: toAmountText(balance) },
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
      <AccountCard
        variant="preview"
        template={template || null}
        name={name}
        accountNumber={accountNumber.trim() || null}
        type={type}
        balance={previewBalance(balance)}
      />

      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-base leading-none font-medium">Account type</legend>
        <div className="flex flex-wrap gap-2">
          {ACCOUNT_TYPES.map((option) => (
            <label
              key={option}
              className="border-input has-checked:border-primary has-checked:bg-secondary has-focus-visible:ring-ring/50 flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-base has-focus-visible:ring-3"
            >
              <input
                type="radio"
                name={`${prefix}-type`}
                value={option}
                required
                checked={type === option}
                onChange={() => chooseType(option)}
                className="accent-primary size-5"
              />
              <span>
                {ACCOUNT_TYPE_LABELS[option]}{" "}
                <span className="text-muted-foreground">({ACCOUNT_TYPE_DESCRIPTIONS[option]})</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <FormField
        id={`${prefix}-name`}
        label="Account name"
        autoComplete="off"
        maxLength={MAX_NAME_LENGTH}
        value={name}
        onChange={(event) => setName(event.target.value)}
        hint="For example BPI Savings, GCash or Wallet."
      />

      <FormField
        id={`${prefix}-number`}
        label="Account number (optional)"
        autoComplete="off"
        inputMode="numeric"
        required={false}
        maxLength={MAX_ACCOUNT_NUMBER_LENGTH}
        value={accountNumber}
        onChange={(event) => setAccountNumber(event.target.value)}
        hint="Only for your own reference. Digits, spaces and hyphens. The last 4 digits are enough."
      />

      <fieldset className="flex flex-col gap-1.5">
        <legend className="mb-1.5 text-base leading-none font-medium">Template</legend>
        <div className="flex flex-wrap gap-2">
          {templatesFor(type).map((option) => (
            <label
              key={option}
              className="border-input has-checked:border-primary has-checked:bg-secondary has-focus-visible:ring-ring/50 flex min-h-10 cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-base has-focus-visible:ring-3"
            >
              <input
                type="radio"
                name={`${prefix}-template`}
                value={option}
                required
                checked={template === option}
                onChange={() => setTemplate(option)}
                className="accent-primary size-5"
              />
              <span
                aria-hidden="true"
                className="border-border size-4 shrink-0 rounded-full border"
                style={{ backgroundColor: TEMPLATE_LOOKS[option].background }}
              />
              {ACCOUNT_TEMPLATE_LABELS[option]}
            </label>
          ))}
        </div>
      </fieldset>

      <AmountKeypad
        id={`${prefix}-balance`}
        label={`Starting balance (${DEFAULT_CURRENCY})`}
        value={balance}
        onChange={setBalance}
        hint={
          type === "credit"
            ? "How much you owe right now, in pesos. Use 0 if nothing is owed."
            : "In Philippine pesos (PHP). Use 0 if it starts empty."
        }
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
