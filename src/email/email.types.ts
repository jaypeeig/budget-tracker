export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
};

/**
 * The port. Anything that can deliver an email is an EmailRepository: Brevo, SMTP, the console.
 * The rest of the app depends on this type only, so changing provider touches no other code.
 */
export type EmailRepository = {
  send(message: EmailMessage): Promise<void>;
};

type EmailRecipient = { to: string; name: string; url: string };

/** The emails the app sends, written once and delivered by whichever repository is configured. */
export type EmailService = {
  sendVerification(input: EmailRecipient): Promise<void>;
  sendPasswordReset(input: EmailRecipient): Promise<void>;
};

export type ProviderName = "brevo" | "smtp" | "console";
