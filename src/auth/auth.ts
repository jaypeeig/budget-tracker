import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";

import { type Db, getDb } from "@/db/client";
import * as schema from "@/db/schema";

export type AuthOptions = { secret: string; baseURL: string };

export function createAuth(db: Db, { secret, baseURL }: AuthOptions) {
  return betterAuth({
    secret,
    baseURL,
    database: drizzleAdapter(db, { provider: "sqlite", schema }),
    emailAndPassword: { enabled: true, minPasswordLength: 10 },
    user: {
      additionalFields: {
        // pending until an admin approves the account
        status: { type: "string", required: false, defaultValue: "pending", input: false },
      },
    },
    plugins: [admin(), nextCookies()],
  });
}

export type Auth = ReturnType<typeof createAuth>;

let shared: Auth | undefined;

/** Built on first request so `next build` works without the environment variables. */
export function getAuth(): Auth {
  shared ??= createAuth(getDb(), {
    secret: process.env.BETTER_AUTH_SECRET ?? "",
    baseURL: process.env.BETTER_AUTH_URL ?? "http://localhost:3000",
  });
  return shared;
}
