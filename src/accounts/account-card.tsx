import { cn } from "@/lib/utils";

import { TEMPLATE_LOOKS } from "./account-templates";
import { ACCOUNT_TEMPLATE_LABELS, type AccountTemplate, type AccountType } from "./accounts.types";

type AccountCardProps = {
  /** Null while the person has not picked one yet (only in the form's preview). */
  template: AccountTemplate | null;
  name: string;
  accountNumber: string | null;
  type: AccountType;
  /** The balance, already formatted. */
  balance: string;
  /**
   * "heading" is a real account: its name is the card's h2.
   * "preview" is the live copy shown above the form: it repeats what the fields say, so it is
   * hidden from screen readers.
   */
  variant: "heading" | "preview";
};

/** Upper left: the template. Upper right: the name and number. Lower left: the balance. */
export function AccountCard({
  template,
  name,
  accountNumber,
  type,
  balance,
  variant,
}: AccountCardProps) {
  const look = template ? TEMPLATE_LOOKS[template] : null;
  const Name = variant === "heading" ? "h2" : "p";

  return (
    <div
      aria-hidden={variant === "preview" ? true : undefined}
      style={look ? { backgroundColor: look.background, color: look.foreground } : undefined}
      className={cn(
        "border-border flex min-h-44 w-full max-w-md flex-col justify-between gap-6 rounded-2xl border p-5",
        !look && "bg-muted text-foreground",
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <p className="text-xl font-semibold">
          {template ? ACCOUNT_TEMPLATE_LABELS[template] : "Choose a template"}
        </p>
        {/* Sits at the upper right, but the text inside stays left-aligned. */}
        <div className="min-w-0 text-left break-words">
          <Name className="text-xl font-semibold">{name.trim() || "Account name"}</Name>
          {accountNumber ? <p className="text-base">{accountNumber}</p> : null}
        </div>
      </div>
      <div>
        <p className="text-base">{type === "credit" ? "Amount owed" : "Available balance"}</p>
        <p className="text-2xl font-semibold">{balance}</p>
      </div>
    </div>
  );
}
