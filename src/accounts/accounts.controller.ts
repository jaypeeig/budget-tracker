import { decideAccess } from "@/auth/auth.access";
import {
  InvalidRequestError,
  NotApprovedError,
  NotSignedInError,
  toErrorResponse,
  type ErrorBody,
} from "@/errors/app-error";

import type { AccountsService } from "./accounts.service";
import type { Account, AccountActor, AccountInput } from "./accounts.types";
import { parseAmountToMinor } from "./money";

export type AccountsResponse = {
  status: number;
  body:
    | { ok: true; account: Account }
    | { ok: true; accounts: Account[] }
    | { ok: true }
    | ErrorBody;
};

function parseInput(body: unknown): AccountInput {
  if (typeof body !== "object" || body === null) {
    throw new InvalidRequestError("the body must be a JSON object");
  }
  const { name, type, template, accountNumber, startingBalance } = body as Record<string, unknown>;
  if (name !== undefined && typeof name !== "string") {
    throw new InvalidRequestError("name must be text", { field: "name" });
  }
  if (type !== undefined && typeof type !== "string") {
    throw new InvalidRequestError("type must be text", { field: "type" });
  }
  if (template !== undefined && typeof template !== "string") {
    throw new InvalidRequestError("template must be text", { field: "template" });
  }
  if (accountNumber !== undefined && accountNumber !== null && typeof accountNumber !== "string") {
    throw new InvalidRequestError("accountNumber must be text", { field: "accountNumber" });
  }
  return {
    name: name ?? "",
    type: type ?? "",
    template: template ?? "",
    accountNumber: accountNumber ?? "",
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
