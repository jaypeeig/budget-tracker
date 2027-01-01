import { getDb } from "@/db/client";

import { createAccountsRepository } from "./accounts.repository";
import { createAccountsService } from "./accounts.service";

/** The real accounts service, wired to the database. */
export function getAccountsService() {
  return createAccountsService(createAccountsRepository(getDb()));
}
