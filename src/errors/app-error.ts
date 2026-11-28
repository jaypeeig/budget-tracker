export type ErrorCode =
  | "NOT_AUTHORIZED"
  | "INVALID_REQUEST"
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
