import {
  AccountNameRequiredError,
  AccountNameTakenError,
  AccountNameTooLongError,
  AccountNotFoundError,
  AccountTypeInvalidError,
  StartingBalanceInvalidError,
} from "@/errors/app-error";

import {
  ACCOUNT_TYPES,
  DEFAULT_CURRENCY,
  MAX_NAME_LENGTH,
  MAX_STARTING_BALANCE_MINOR,
  type Account,
  type AccountFields,
  type AccountInput,
  type AccountRepository,
  type AccountType,
} from "./accounts.types";

function isAccountType(value: string): value is AccountType {
  return (ACCOUNT_TYPES as readonly string[]).includes(value);
}

function sameName(a: string, b: string): boolean {
  return a.toLowerCase() === b.toLowerCase();
}

/** Checks the business rules and returns the trimmed fields to store. Throws named errors. */
function validate(input: AccountInput): AccountFields {
  const name = input.name.trim();
  if (name.length === 0) throw new AccountNameRequiredError();
  if (name.length > MAX_NAME_LENGTH)
    throw new AccountNameTooLongError(MAX_NAME_LENGTH, name.length);
  if (!isAccountType(input.type)) throw new AccountTypeInvalidError(input.type, ACCOUNT_TYPES);

  const balance = input.startingBalanceMinor;
  if (!Number.isInteger(balance)) {
    throw new StartingBalanceInvalidError("it must be a whole number of centavos");
  }
  if (balance < 0) throw new StartingBalanceInvalidError("it cannot be negative");
  if (balance > MAX_STARTING_BALANCE_MINOR) {
    throw new StartingBalanceInvalidError("it is larger than 999,999,999,999.99");
  }
  return { name, type: input.type, currency: DEFAULT_CURRENCY, startingBalanceMinor: balance };
}

export function createAccountsService(repository: AccountRepository) {
  /** Names are unique per user, ignoring case. `exceptId` lets an account keep its own name. */
  async function assertNameFree(userId: string, name: string, exceptId?: string) {
    const others = (await repository.list(userId)).filter((account) => account.id !== exceptId);
    if (others.some((account) => sameName(account.name, name))) {
      throw new AccountNameTakenError(name);
    }
  }

  return {
    list(userId: string): Promise<Account[]> {
      return repository.list(userId);
    },

    async create(userId: string, input: AccountInput): Promise<Account> {
      const fields = validate(input);
      await assertNameFree(userId, fields.name);
      return repository.create(userId, fields);
    },

    async update(userId: string, id: string, input: AccountInput): Promise<Account> {
      const existing = await repository.find(userId, id);
      if (!existing) throw new AccountNotFoundError(id);
      const fields = validate(input);
      await assertNameFree(userId, fields.name, id);
      const updated = await repository.update(userId, id, fields);
      if (!updated) throw new AccountNotFoundError(id);
      return updated;
    },

    /**
     * Deleting is allowed because an account holds nothing but its starting balance today.
     * Revisit this rule when transactions arrive.
     */
    async remove(userId: string, id: string): Promise<void> {
      const removed = await repository.remove(userId, id);
      if (!removed) throw new AccountNotFoundError(id);
    },
  };
}

export type AccountsService = ReturnType<typeof createAccountsService>;
