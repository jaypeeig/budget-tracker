import { InvalidCredentialsError } from "./login.service";
import type { LoggedInUser, LoginInput } from "./login.types";

type LoginService = { login(input: LoginInput): Promise<LoggedInUser> };

export type LoginResponse =
  | { status: 200; body: { user: LoggedInUser } }
  | { status: 400 | 401; body: { error: "invalid_input" | "invalid_credentials" } };

function isLoginInput(body: unknown): body is LoginInput {
  if (typeof body !== "object" || body === null) return false;
  const { email, password } = body as Record<string, unknown>;
  return (
    typeof email === "string" &&
    email.includes("@") &&
    typeof password === "string" &&
    password.length > 0
  );
}

export function createLoginController(service: LoginService) {
  return {
    async handle(body: unknown): Promise<LoginResponse> {
      if (!isLoginInput(body)) return { status: 400, body: { error: "invalid_input" } };
      try {
        const user = await service.login(body);
        return { status: 200, body: { user } };
      } catch (error) {
        if (error instanceof InvalidCredentialsError) {
          return { status: 401, body: { error: "invalid_credentials" } };
        }
        throw error;
      }
    },
  };
}
