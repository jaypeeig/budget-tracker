import {
  createBrevoRepository,
  createConsoleRepository,
  createSmtpRepository,
} from "./email.repository";
import { createEmailService } from "./email.service";
import type { EmailRepository, EmailService, ProviderName } from "./email.types";

type Env = Record<string, string | undefined>;

type Adapter = {
  /** Variables that must be set for this provider to work. */
  required: string[];
  create(env: Env): EmailRepository;
};

/**
 * The provider registry. To add a provider: write its repository in email.repository.ts and add
 * one entry here. Nothing else in the app changes.
 */
const ADAPTERS: Record<Exclude<ProviderName, "console">, Adapter> = {
  smtp: {
    required: ["SMTP_HOST", "EMAIL_FROM"],
    create: (env) =>
      createSmtpRepository({
        host: env.SMTP_HOST ?? "",
        port: Number(env.SMTP_PORT) || 587,
        user: env.SMTP_USER,
        password: env.SMTP_PASSWORD,
        from: env.EMAIL_FROM ?? "",
      }),
  },
  brevo: {
    required: ["BREVO_API_KEY", "EMAIL_FROM"],
    create: (env) =>
      createBrevoRepository({ apiKey: env.BREVO_API_KEY ?? "", from: env.EMAIL_FROM ?? "" }),
  },
};

export type EmailSetup =
  | { provider: ProviderName; repository: EmailRepository }
  | { provider: "off"; repository: null; reason: string };

const off = (reason: string): EmailSetup => ({ provider: "off", repository: null, reason });

function chooseProvider(env: Env): string | undefined {
  const chosen = env.EMAIL_PROVIDER?.trim().toLowerCase();
  if (chosen) return chosen;
  if (env.SMTP_HOST) return "smtp";
  if (env.BREVO_API_KEY) return "brevo";
  return undefined;
}

/** Decides which provider to use, or that email is off, and why. Never throws. */
export function resolveEmail(env: Env = process.env): EmailSetup {
  const name = chooseProvider(env);

  if (name === "off") return off("EMAIL_PROVIDER is off");
  if (name === undefined) {
    return env.NODE_ENV === "production"
      ? off("no email provider is configured")
      : { provider: "console", repository: createConsoleRepository() };
  }
  if (name === "console") {
    return env.NODE_ENV === "production"
      ? off("the console provider is for local development only")
      : { provider: "console", repository: createConsoleRepository() };
  }
  if (name !== "smtp" && name !== "brevo") {
    return off(`EMAIL_PROVIDER "${name}" is not known; use smtp, brevo, console or off`);
  }

  const adapter = ADAPTERS[name];
  const missing = adapter.required.filter((variable) => !env[variable]);
  if (missing.length > 0) return off(`${name} needs ${missing.join(", ")}`);
  return { provider: name, repository: adapter.create(env) };
}

export function isEmailEnabled(env: Env = process.env): boolean {
  return resolveEmail(env).repository !== null;
}

/** The email service for the app, or null when email is off. Says why in the server log. */
export function getEmailService(env: Env = process.env): EmailService | null {
  const setup = resolveEmail(env);
  if (!setup.repository) {
    console.warn(`[email] Email is off: ${setup.reason}.`);
    return null;
  }
  return createEmailService(setup.repository);
}
