type AuthClientError = { code?: string; status?: number } | null | undefined;

export type DescribedError = { message: string; code: string };

/**
 * Plain-language text for a failed sign-up, with the code so it can be quoted. Used for sign-up
 * only: sign-in and password reset stay deliberately vague so nobody can probe which emails exist.
 */
export function describeSignUpError(error: AuthClientError): DescribedError {
  const code = error?.code ?? (error?.status ? `HTTP_${error.status}` : "NETWORK_ERROR");

  switch (error?.code) {
    case "USER_ALREADY_EXISTS":
    case "USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL":
      return {
        code,
        message:
          "That email is already registered. Sign in instead, or ask the admin to reset your password.",
      };
    case "PASSWORD_TOO_SHORT":
      return { code, message: "The password is too short. Use 10 or more characters." };
    case "PASSWORD_TOO_LONG":
      return { code, message: "The password is too long. Use 128 characters or fewer." };
    case "INVALID_EMAIL":
      return { code, message: "That does not look like an email address. Check it for typos." };
  }
  if (error?.status === 429) {
    return { code, message: "Too many attempts. Wait a minute, then try again." };
  }
  if (!error?.status) {
    return { code, message: "Could not reach the server. Check your connection and try again." };
  }
  if (error.status >= 500) {
    return {
      code,
      message:
        "Something went wrong on our side. Try again in a moment. If it keeps happening, tell the admin this code.",
    };
  }
  return {
    code,
    message: "We could not create the account. If it keeps happening, tell the admin this code.",
  };
}
