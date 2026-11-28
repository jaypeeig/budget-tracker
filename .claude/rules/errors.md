---
paths:
  - "src/**/*.ts"
  - "src/**/*.tsx"
---

# Errors

A failure should tell the person what went wrong, what to do next, and give a code they can quote. Never show a catch-all like "something went wrong" on its own.

## Throw named errors with codes (`src/errors/app-error.ts`)

- Expected failures are subclasses of `AppError`: a stable `code` (`USER_NOT_FOUND`), an HTTP `status`, a descriptive `message` that includes the facts (`No user with id "u-42" exists.`), an optional `hint` (what to do) and optional `details` (machine-readable, never secrets).
- Add a new class and a new member of `ErrorCode` when a new failure appears. Codes are SCREAMING_SNAKE_CASE, stable and never reused for something else.
- Services throw them. Repositories do not decide business failures. Controllers never invent messages.
- Messages say what happened to the person, not how the code works: no stack traces, SQL, table names or file paths.

## Controllers turn errors into responses

- `toErrorResponse(error)` returns `{ status, body: { error: { code, message, hint } } }` for an `AppError`.
- Anything else becomes `UNEXPECTED_ERROR` (500) with a short `reference`. The real error is logged with the same reference (`[ab12cd34] UNEXPECTED_ERROR`), so the person can quote it and you can find the log line. Never return the internal message.

## The UI shows message, hint and code

- Show the server's message and hint, then `Error code: <code>` (`FormMessages` has a `code` prop).
- A network failure is `NETWORK_ERROR`. A non-JSON answer falls back to `HTTP_<status>`. Never swallow an error silently.
- Sign-in, password reset and other places where detail would reveal which accounts exist stay deliberately vague: one generic message for every cause. Sign-up and admin tools may be specific.

## Tests

For each new error: a service test that it is thrown with the right code, and a controller test for its status and code. Assert on `code`, never on message text.
