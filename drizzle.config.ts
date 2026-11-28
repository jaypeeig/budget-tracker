import { defineConfig } from "drizzle-kit";

import { databaseConfig } from "./scripts/database-config.mjs";

export default defineConfig({
  dialect: "turso",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: databaseConfig(),
});
