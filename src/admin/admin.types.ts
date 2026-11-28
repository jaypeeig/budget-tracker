export type AccountStatus = "pending" | "approved" | "disabled" | "admin";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  status: AccountStatus;
  emailVerified: boolean;
  /** ISO 8601 */
  createdAt: string;
};

export type AdminActor = { id: string; role?: string | null };

export type AdminAction =
  | { action: "approve" }
  | { action: "disable" }
  | { action: "enable" }
  | { action: "set-password"; password: string };

export type AdminRepository = {
  list(): Promise<AdminUser[]>;
  find(id: string): Promise<AdminUser | null>;
  approve(id: string): Promise<void>;
  /** Blocks sign-in and ends every session of the user. */
  disable(id: string): Promise<void>;
  enable(id: string): Promise<void>;
  /** Stores the new password hashed and ends every session of the user. */
  setPassword(id: string, password: string): Promise<void>;
};

export type UserCounts = { pending: number; approved: number; disabled: number };
