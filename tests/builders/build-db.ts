import { migrate } from "drizzle-orm/libsql/migrator";

import { createDb } from "@/db/client";

/** A fresh in-memory database with every migration applied. */
export async function buildDb() {
  const db = createDb(":memory:");
  await migrate(db, { migrationsFolder: "drizzle" });
  return db;
}
