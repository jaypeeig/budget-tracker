import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";

import { databaseConfig } from "../../scripts/database-config.mjs";
import * as schema from "./schema";

export function createDb(url: string, authToken?: string) {
  return drizzle(createClient({ url, authToken }), { schema });
}

export type Db = ReturnType<typeof createDb>;

let shared: Db | undefined;

/** One connection per server instance. Local dev falls back to a file database. */
export function getDb(): Db {
  const { url, authToken } = databaseConfig();
  shared ??= createDb(url, authToken);
  return shared;
}
