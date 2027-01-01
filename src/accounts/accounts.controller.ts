import { decideAccess } from "@/auth/auth.access";
import {
  InvalidRequestError,
  NotApprovedError,
  NotSignedInError,
  StartingBalanceInvalidError,
  toErrorResponse,
  type ErrorBody,
} from "@/errors/app-error";

import type { AccountsService } from "./accounts.service";
import type { Account, AccountActor, AccountInput } from "./accounts.types";

export type AccountsResponse = {
  status: number;
  body:
    | { ok: true; account: Account }
    | { ok: true; accounts: Account[] }
    | { ok: true }
    | ErrorBody;
};

const AMOUNT = /^\d{1,12}(\.\d{1,2})?$/;

/**
 * "1,500.5" or 1500.5 become 150050 centavos. Only digits with at most two decimals pass, so
 * there is no float arithmetic and no silent rounding.
 */
export function parseAmountToMinor(value: unknown): number {
  if (typeof value !== "string" && typeof value !== "number") {
    throw new StartingBalanceInvalidError("it is missing");
  }
  const text = String(value).replace(/[\s,]/g, "");
  if (text === "") throw new StartingBalanceInvalidError("it is missing");
  if (text.startsWith("-")) throw new StartingBalanceInvalidError("it cannot be negative");
  if (!AMOUNT.test(text)) {
    throw new StartingBalanceInvalidError(
      "use digits with at most two decimals and up to 12 digits before the point",
    );
  }
  const [whole, cents = ""] = text.split(".");
  return Number(whole) * 100 + Number(cents.padEnd(2, "0"));
}

function parseInput(body: unknown): AccountInput {
  if (typeof body !== "object" || body === null) {
    throw new InvalidRequestError("the body must be a JSON object");
  }
  const { name, type, startingBalance } = body as Record<string, unknown>;
  if (name !== undefined && typeof name !== "string") {
    throw new InvalidRequestError("name must be text", { field: "name" });
  }
  if (type !== undefined && typeof type !== "string") {
    throw new InvalidRequestError("type must be text", { field: "type" });
  }
  return {
    name: name ?? "",
    type: type ?? "",
    startingBalanceMinor: parseAmountToMinor(startingBalance),
  };
}

/** Only approved users and admins may manage accounts, and only their own. */
function requireUser(actor: AccountActor | null): AccountActor {
  if (!actor) throw new NotSignedInError();
  const decision = decideAccess(actor);
  if (!decision.allowed) {
    throw decision.redirectTo === "/pending" ? new NotApprovedError() : new NotSignedInError();
  }
  return actor;
}

export function createAccountsController(service: AccountsService) {
  async function guarded(run: () => Promise<AccountsResponse>): Promise<AccountsResponse> {
    try {
      return await run();
    } catch (error) {
      return toErrorResponse(error);
    }
  }

  return {
    list(input: { actor: AccountActor | null }) {
      return guarded(async () => {
        const actor = requireUser(input.actor);
        return { status: 200, body: { ok: true, accounts: await service.list(actor.id) } };
      });
    },

    create(input: { actor: AccountActor | null; body: unknown }) {
      return guarded(async () => {
        const actor = requireUser(input.actor);
        const account = await service.create(actor.id, parseInput(input.body));
        return { status: 201, body: { ok: true, account } };
      });
    },

    update(input: { actor: AccountActor | null; id: string; body: unknown }) {
      return guarded(async () => {
        const actor = requireUser(input.actor);
        const account = await service.update(actor.id, input.id, parseInput(input.body));
        return { status: 200, body: { ok: true, account } };
      });
    },

    remove(input: { actor: AccountActor | null; id: string }) {
      return guarded(async () => {
        const actor = requireUser(input.actor);
        await service.remove(actor.id, input.id);
        return { status: 200, body: { ok: true } };
      });
    },
  };
}

export type AccountsController = ReturnType<typeof createAccountsController>;
