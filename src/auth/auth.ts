import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";

import { type Db, getDb } from "@/db/client";
import * as schema from "@/db/schema";
import { getEmailService } from "@/email/email.config";
import type { EmailService } from "@/email/email.types";

import { MIN_PASSWORD_LENGTH } from "./auth.types";

/** `email: null` turns email off: no verification step, no emailed password reset. */
export type AuthOptions = { secret: string; baseURL: string; email: EmailService | null };

type Account = { user: { name: string; email: string }; url: string };

function emailFeatures(email: EmailService | null) {
  if (!email) return { emailAndPassword: {}, emailVerification: undefined };
  return {
    emailAndPassword: {
      requireEmailVerification: true,
      sendResetPassword: ({ user, url }: Account) =>
        email.sendPasswordReset({ to: user.email, name: user.name, url }),
    },
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true,
      autoSignInAfterVerification: false,
      sendVerificationEmail: ({ user, url }: Account) =>
        email.sendVerification({ to: user.email, name: user.name, url }),
    },
  };
}

export function createAuth(db: Db, { secret, baseURL, email: emailService }: AuthOptions) {
  const email = emailFeatures(emailService);
  return betterAuth({
    secret,
    baseURL,
    database: drizzleAdapter(db, { provider: "sqlite", schema }),
    emailAndPassword: {
      enabled: true,
      minPasswordLength: MIN_PASSWORD_LENGTH,
      ...email.emailAndPassword,
    },
    emailVerification: email.emailVerification,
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
    email: getEmailService(),
  });
  return shared;
}
