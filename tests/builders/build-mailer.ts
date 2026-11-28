import type { EmailMessage, Mailer } from "@/auth/auth.types";

/** A mailer that records what it was asked to send. */
export function buildMailer() {
  const sent: EmailMessage[] = [];
  const mailer: Mailer = {
    async send(message) {
      sent.push(message);
    },
  };
  return { mailer, sent };
}
