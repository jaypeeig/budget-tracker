export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
};

export type Mailer = {
  send(message: EmailMessage): Promise<void>;
};
