import { createEmailService } from "@/email/email.service";
import type { EmailMessage } from "@/email/email.types";

/** An email service that records what it was asked to send instead of sending it. */
export function buildEmail() {
  const sent: EmailMessage[] = [];
  const email = createEmailService({
    async send(message) {
      sent.push(message);
    },
  });
  return { email, sent };
}
