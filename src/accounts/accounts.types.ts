/** Debit is money you hold; credit is money you owe. */
export const ACCOUNT_TYPES = ["debit", "credit"] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  debit: "Debit",
  credit: "Credit",
};

export const ACCOUNT_TYPE_DESCRIPTIONS: Record<AccountType, string> = {
  debit: "Cash on hand",
  credit: "Money you owe",
};

/** Where the money is kept. Each one has its own card colour (see account-templates.ts). */
export const ACCOUNT_TEMPLATES = [
  "on-hand",
  "gcash",
  "maya",
  "gotyme",
  "bpi",
  "unionbank",
  "bdo",
  "maribank",
] as const;
export type AccountTemplate = (typeof ACCOUNT_TEMPLATES)[number];

export const ACCOUNT_TEMPLATE_LABELS: Record<AccountTemplate, string> = {
  "on-hand": "On hand",
  gcash: "GCash",
  maya: "Maya",
  gotyme: "GoTyme",
  bpi: "BPI",
  unionbank: "UnionBank",
  bdo: "BDO",
  maribank: "Maribank",
};

/** Cash in your pocket cannot be a credit account. */
export const DEBIT_ONLY_TEMPLATES: readonly AccountTemplate[] = ["on-hand"];

/** The templates that can be used with a type. */
export function templatesFor(type: AccountType): AccountTemplate[] {
  return ACCOUNT_TEMPLATES.filter(
    (template) => type === "debit" || !DEBIT_ONLY_TEMPLATES.includes(template),
  );
}

/** Only the Philippine peso for now. Each account stores its currency, so more can be added later. */
export const DEFAULT_CURRENCY = "PHP";
export const MAX_NAME_LENGTH = 60;
export const MAX_ACCOUNT_NUMBER_LENGTH = 30;
/** 999,999,999,999.99 in centavos: well inside JavaScript's safe integer range. */
export const MAX_STARTING_BALANCE_MINOR = 99_999_999_999_999;

export type Account = {
  id: string;
  name: string;
  type: AccountType;
  template: AccountTemplate;
  /** Optional, for the person's own reference. */
  accountNumber: string | null;
  currency: string;
  /**
   * Centavos. Money is always an integer in minor units, never a float. For a debit account it is
   * what you hold; for a credit account it is what you owe.
   */
  startingBalanceMinor: number;
  /** ISO 8601 */
  createdAt: string;
};

/** What a person submits, already parsed by the controller. */
export type AccountInput = {
  name: string;
  type: string;
  template: string;
  /** Blank means no account number. */
  accountNumber: string;
  startingBalanceMinor: number;
};

/** What the service hands to the repository: validated, trimmed, with the currency set. */
export type AccountFields = {
  name: string;
  type: AccountType;
  template: AccountTemplate;
  accountNumber: string | null;
  currency: string;
  startingBalanceMinor: number;
};

/** Every method is scoped to one user: no query can reach another user's accounts. */
export type AccountRepository = {
  list(userId: string): Promise<Account[]>;
  find(userId: string, id: string): Promise<Account | null>;
  create(userId: string, fields: AccountFields): Promise<Account>;
  /** Returns null when the user has no such account. */
  update(userId: string, id: string, fields: AccountFields): Promise<Account | null>;
  /** Returns false when the user has no such account. */
  remove(userId: string, id: string): Promise<boolean>;
};

/** The signed-in person making a request. */
export type AccountActor = { id: string; role?: string | null; status?: string | null };
