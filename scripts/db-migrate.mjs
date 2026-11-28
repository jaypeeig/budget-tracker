import { mkdirSync } from "node:fs";

// Applies the SQL files in ./drizzle to the database named by TURSO_DATABASE_URL.
// Without it, uses the local file database .data/dev.db.
// Production: run it with the production variables, e.g. after `vercel env pull`.
import { createClient } from "@libsql/client";
import { drizzle } from "drizzle-orm/libsql";
import { migrate } from "drizzle-orm/libsql/migrator";

import { databaseConfig } from "./database-config.mjs";

const { url, authToken } = databaseConfig();
if (url.startsWith("file:")) mkdirSync(".data", { recursive: true });

const client = createClient({ url, authToken });
await migrate(drizzle(client), { migrationsFolder: "drizzle" });
console.log(`Migrations applied to ${url.startsWith("file:") ? url : new URL(url).host}`);
client.close();
