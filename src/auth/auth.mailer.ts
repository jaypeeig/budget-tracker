import type { EmailMessage, Mailer } from "./auth.types";

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";

type BrevoOptions = {
  apiKey: string;
  /** A sender address verified in Brevo. */
  from: string;
  fetcher?: typeof fetch;
};

export function createBrevoMailer({ apiKey, from, fetcher = fetch }: BrevoOptions): Mailer {
  return {
    async send({ to, subject, text }: EmailMessage) {
      const response = await fetcher(BREVO_URL, {
        method: "POST",
        headers: {
          "api-key": apiKey,
          "content-type": "application/json",
          accept: "application/json",
        },
        body: JSON.stringify({
          sender: { email: from },
          to: [{ email: to }],
          subject,
          textContent: text,
        }),
      });
      if (!response.ok) throw new Error(`Brevo rejected the email (${response.status})`);
    },
  };
}

/** Local development: print the email, links included, to the server console. */
export function createConsoleMailer(): Mailer {
  return {
    async send({ to, subject, text }: EmailMessage) {
      console.info(`\n[email] to ${to}: ${subject}\n${text}\n`);
    },
  };
}

function createUnconfiguredMailer(): Mailer {
  return {
    async send() {
      throw new Error("Email is not configured: set BREVO_API_KEY and EMAIL_FROM");
    },
  };
}

export function getMailer(env: NodeJS.ProcessEnv = process.env): Mailer {
  if (env.BREVO_API_KEY && env.EMAIL_FROM) {
    return createBrevoMailer({ apiKey: env.BREVO_API_KEY, from: env.EMAIL_FROM });
  }
  return env.NODE_ENV === "production" ? createUnconfiguredMailer() : createConsoleMailer();
}
