export type User = {
  id: string;
  email: string;
  passwordHash: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

export type LoggedInUser = Pick<User, "id" | "email">;

export type UserRepository = {
  findByEmail(email: string): Promise<User | null>;
};
