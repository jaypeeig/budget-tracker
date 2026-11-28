import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { admin } from "better-auth/plugins";

import { type Db, getDb } from "@/db/client";
import * as schema from "@/db/schema";

import { getMailer } from "./auth.mailer";
import { MIN_PASSWORD_LENGTH, type Mailer } from "./auth.types";

/** `mailer: null` turns email off: no verification step, no emailed password reset. */
export type AuthOptions = { secret: string; baseURL: string; mailer: Mailer | null };

function emailFeatures(mailer: Mailer | null) {
  if (!mailer) return { emailAndPassword: {}, emailVerification: undefined };
  return {
    emailAndPassword: {
      requireEmailVerification: true,
      sendResetPassword: async ({
        user,
        url,
      }: {
        user: { name: string; email: string };
        url: string;
      }) => {
        await mailer.send({
          to: user.email,
          subject: "Reset your Budget Tracker password",
          text: `Hi ${user.name},\n\nUse this link to choose a new password. It works for one hour:\n${url}\n\nIf you did not ask for this, ignore this email.`,
        });
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      sendOnSignIn: true,
      autoSignInAfterVerification: false,
      sendVerificationEmail: async ({
        user,
        url,
      }: {
        user: { name: string; email: string };
        url: string;
      }) => {
        await mailer.send({
          to: user.email,
          subject: "Confirm your Budget Tracker email",
          text: `Hi ${user.name},\n\nConfirm your email to finish registering:\n${url}\n\nAfter that, the admin approves your account before you can sign in.`,
        });
      },
    },
  };
}

export function createAuth(db: Db, { secret, baseURL, mailer }: AuthOptions) {
  const email = emailFeatures(mailer);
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
    mailer: getMailer(),
  });
  return shared;
}
