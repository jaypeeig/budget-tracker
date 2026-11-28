import type { EmailRepository, EmailService } from "./email.types";

export function createEmailService(repository: EmailRepository): EmailService {
  return {
    sendVerification({ to, name, url }) {
      return repository.send({
        to,
        subject: "Confirm your Budget Tracker email",
        text: `Hi ${name},\n\nConfirm your email to finish registering:\n${url}\n\nAfter that, the admin approves your account before you can sign in.`,
      });
    },

    sendPasswordReset({ to, name, url }) {
      return repository.send({
        to,
        subject: "Reset your Budget Tracker password",
        text: `Hi ${name},\n\nUse this link to choose a new password. It works for one hour:\n${url}\n\nIf you did not ask for this, ignore this email.`,
      });
    },
  };
}
