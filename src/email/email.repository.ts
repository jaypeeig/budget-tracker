import { createTransport } from "nodemailer";

import { EmailSendFailedError } from "@/errors/app-error";

import type { EmailMessage, EmailRepository } from "./email.types";

/** Brevo's HTTP API. Needs a verified sender address. */
export function createBrevoRepository(options: {
  apiKey: string;
  from: string;
  fetcher?: typeof fetch;
}): EmailRepository {
  const { apiKey, from, fetcher = fetch } = options;
  return {
    async send({ to, subject, text }: EmailMessage) {
      const response = await fetcher("https://api.brevo.com/v3/smtp/email", {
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
      if (!response.ok) throw new EmailSendFailedError("brevo", `HTTP ${response.status}`);
    },
  };
}

/** The part of a nodemailer transport we use, so tests can pass a fake. */
export type SmtpTransport = {
  sendMail(mail: { from: string; to: string; subject: string; text: string }): Promise<unknown>;
};

/** Any SMTP server: Gmail (with an app password), SMTP2GO, Mailjet, Brevo's relay, your own. */
export function createSmtpRepository(options: {
  host: string;
  port: number;
  user?: string;
  password?: string;
  from: string;
  transport?: SmtpTransport;
}): EmailRepository {
  const { host, port, user, password, from } = options;
  const transport: SmtpTransport =
    options.transport ??
    createTransport({
      host,
      port,
      secure: port === 465,
      auth: user ? { user, pass: password } : undefined,
    });
  return {
    async send({ to, subject, text }: EmailMessage) {
      try {
        await transport.sendMail({ from, to, subject, text });
      } catch (error) {
        const reason = error instanceof Error ? error.message : "unknown error";
        throw new EmailSendFailedError("smtp", reason);
      }
    },
  };
}

/** Local development: print the email, links included, to the server console. */
export function createConsoleRepository(): EmailRepository {
  return {
    async send({ to, subject, text }: EmailMessage) {
      console.info(`\n[email] to ${to}: ${subject}\n${text}\n`);
    },
  };
}
