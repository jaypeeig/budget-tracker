export type ErrorCode =
  | "NOT_AUTHORIZED"
  | "NOT_SIGNED_IN"
  | "NOT_APPROVED"
  | "INVALID_REQUEST"
  | "ACCOUNT_NOT_FOUND"
  | "ACCOUNT_NAME_REQUIRED"
  | "ACCOUNT_NAME_TOO_LONG"
  | "ACCOUNT_NAME_TAKEN"
  | "ACCOUNT_TYPE_INVALID"
  | "ACCOUNT_TEMPLATE_INVALID"
  | "ACCOUNT_NUMBER_INVALID"
  | "STARTING_BALANCE_INVALID"
  | "USER_NOT_FOUND"
  | "ADMIN_PROTECTED"
  | "PASSWORD_TOO_SHORT"
  | "EMAIL_SEND_FAILED"
  | "UNEXPECTED_ERROR";

type AppErrorOptions = {
  /** What the person can do about it. */
  hint?: string;
  /** Machine-readable facts, such as which field was wrong. Never secrets. */
  details?: Record<string, unknown>;
};

/** A failure we expected and can explain. Every one has a stable code, an HTTP status and a message. */
export class AppError extends Error {
  readonly code: ErrorCode;
  readonly status: number;
  readonly hint?: string;
  readonly details?: Record<string, unknown>;

  constructor(code: ErrorCode, status: number, message: string, options: AppErrorOptions = {}) {
    super(message);
    this.name = new.target.name;
    this.code = code;
    this.status = status;
    this.hint = options.hint;
    this.details = options.details;
  }
}

export class NotAuthorizedError extends AppError {
  constructor() {
    super("NOT_AUTHORIZED", 403, "Only the admin can do this.", {
      hint: "Sign in at /admin/login with the admin account.",
    });
  }
}

export class InvalidRequestError extends AppError {
  constructor(problem: string, details?: Record<string, unknown>) {
    super("INVALID_REQUEST", 400, `The request is not valid: ${problem}`, {
      hint: "Reload the page and try again.",
      details,
    });
  }
}

export class NotSignedInError extends AppError {
  constructor() {
    super("NOT_SIGNED_IN", 401, "You are not signed in.", {
      hint: "Sign in and try again.",
    });
  }
}

export class NotApprovedError extends AppError {
  constructor() {
    super("NOT_APPROVED", 403, "Your account is not approved yet.", {
      hint: "Wait for the admin to approve your account, then sign in again.",
    });
  }
}

export class AccountNotFoundError extends AppError {
  constructor(accountId: string) {
    super("ACCOUNT_NOT_FOUND", 404, `You have no account with id "${accountId}".`, {
      hint: "Reload the page. The account may have been deleted.",
      details: { accountId },
    });
  }
}

export class AccountNameRequiredError extends AppError {
  constructor() {
    super("ACCOUNT_NAME_REQUIRED", 422, "The account needs a name.", {
      hint: "Type a name such as BPI Savings, GCash or Wallet.",
      details: { field: "name" },
    });
  }
}

export class AccountNameTooLongError extends AppError {
  constructor(maximum: number, actual: number) {
    super(
      "ACCOUNT_NAME_TOO_LONG",
      422,
      `The account name can be at most ${maximum} characters; it has ${actual}.`,
      {
        hint: `Shorten the name to ${maximum} characters or fewer.`,
        details: { field: "name", maximum, actual },
      },
    );
  }
}

export class AccountNameTakenError extends AppError {
  constructor(name: string) {
    super("ACCOUNT_NAME_TAKEN", 409, `You already have an account named "${name}".`, {
      hint: "Choose a different name, or edit the existing account.",
      details: { field: "name" },
    });
  }
}

export class AccountTypeInvalidError extends AppError {
  constructor(received: string, allowed: readonly string[]) {
    super(
      "ACCOUNT_TYPE_INVALID",
      422,
      received ? `"${received}" is not an account type.` : "Choose an account type.",
      {
        hint: `Choose one of: ${allowed.join(", ")}.`,
        details: { field: "type", allowed },
      },
    );
  }
}

export class AccountTemplateInvalidError extends AppError {
  constructor(
    received: string,
    allowed: readonly string[],
    problem?: string,
    /** The names to show the person, in the same order as `allowed`. */
    labels: readonly string[] = allowed,
  ) {
    super(
      "ACCOUNT_TEMPLATE_INVALID",
      422,
      problem ??
        (received ? `"${received}" is not an account template.` : "Choose an account template."),
      {
        hint: `Choose one of: ${labels.join(", ")}.`,
        details: { field: "template", allowed },
      },
    );
  }
}

export class AccountNumberInvalidError extends AppError {
  constructor(problem: string) {
    super("ACCOUNT_NUMBER_INVALID", 422, `The account number is not valid: ${problem}`, {
      hint: "Leave it blank, or use digits, spaces and hyphens only, such as the last 4 digits.",
      details: { field: "accountNumber" },
    });
  }
}

export class StartingBalanceInvalidError extends AppError {
  constructor(problem: string) {
    super("STARTING_BALANCE_INVALID", 422, `The starting balance is not valid: ${problem}`, {
      hint: "Type an amount of 0 or more with at most two decimals, such as 1500 or 1500.50.",
      details: { field: "startingBalance" },
    });
  }
}

export class UserNotFoundError extends AppError {
  constructor(userId: string) {
    super("USER_NOT_FOUND", 404, `No user with id "${userId}" exists.`, {
      hint: "Reload the list. The account may have been removed.",
      details: { userId },
    });
  }
}

export class AdminProtectedError extends AppError {
  constructor(userId: string) {
    super("ADMIN_PROTECTED", 409, "An admin account cannot be disabled.", {
      hint: "Remove the admin role first if you really mean to disable this account.",
      details: { userId },
    });
  }
}

export class PasswordTooShortError extends AppError {
  constructor(minimum: number, actual: number) {
    super(
      "PASSWORD_TOO_SHORT",
      422,
      `The password must be at least ${minimum} characters; it has ${actual}.`,
      {
        hint: `Use ${minimum} or more characters.`,
        details: { minimum, actual },
      },
    );
  }
}

export class EmailSendFailedError extends AppError {
  constructor(provider: string, reason: string) {
    super("EMAIL_SEND_FAILED", 502, `Could not send the email through ${provider}: ${reason}`, {
      hint: "Check the email settings in Vercel and the provider's dashboard.",
      details: { provider },
    });
  }
}

export type ErrorBody = {
  error: { code: ErrorCode; message: string; hint?: string; reference?: string };
};

/**
 * Turns any thrown value into an HTTP status and a body the page can show. Unexpected errors
 * get a short reference that is also written to the server log, so the person can quote it and
 * the log line can be found, without leaking internals.
 */
export function toErrorResponse(
  error: unknown,
  log: (line: string, error: unknown) => void = (line, cause) => console.error(line, cause),
  makeReference: () => string = () => crypto.randomUUID().slice(0, 8),
): { status: number; body: ErrorBody } {
  if (error instanceof AppError) {
    return {
      status: error.status,
      body: { error: { code: error.code, message: error.message, hint: error.hint } },
    };
  }
  const reference = makeReference();
  log(`[${reference}] UNEXPECTED_ERROR`, error);
  return {
    status: 500,
    body: {
      error: {
        code: "UNEXPECTED_ERROR",
        message: "Something went wrong on our side.",
        hint: `Try again. If it keeps happening, tell the admin the reference ${reference}.`,
        reference,
      },
    },
  };
}
