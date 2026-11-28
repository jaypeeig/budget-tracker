export type EmailMessage = {
  to: string;
  subject: string;
  text: string;
};

export type Mailer = {
  send(message: EmailMessage): Promise<void>;
};

export type AccessUser = {
  role?: string | null;
  status?: string | null;
};

export type AccessDecision =
  | { allowed: true }
  | { allowed: false; redirectTo: "/login" | "/pending" };

export type AdminDecision = { allowed: true } | { allowed: false; redirectTo: "/admin/login" };

export const MIN_PASSWORD_LENGTH = 10;
