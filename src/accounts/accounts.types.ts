export const ACCOUNT_TYPES = ["bank", "e-wallet", "cash"] as const;
export type AccountType = (typeof ACCOUNT_TYPES)[number];

export const ACCOUNT_TYPE_LABELS: Record<AccountType, string> = {
  bank: "Bank",
  "e-wallet": "E-wallet",
  cash: "Cash",
};

/** Only the Philippine peso for now. Each account stores its currency, so more can be added later. */
export const DEFAULT_CURRENCY = "PHP";
export const MAX_NAME_LENGTH = 60;
/** 999,999,999,999.99 in centavos: well inside JavaScript's safe integer range. */
export const MAX_STARTING_BALANCE_MINOR = 99_999_999_999_999;

export type Account = {
  id: string;
  name: string;
  type: AccountType;
  currency: string;
  /** Centavos. Money is always an integer in minor units, never a float. */
  startingBalanceMinor: number;
  /** ISO 8601 */
  createdAt: string;
};

/** What a person submits, already parsed by the controller. */
export type AccountInput = {
  name: string;
  type: string;
  startingBalanceMinor: number;
};

/** What the service hands to the repository: validated, trimmed, with the currency set. */
export type AccountFields = {
  name: string;
  type: AccountType;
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
