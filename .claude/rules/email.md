---
paths:
  - "src/email/**"
  - "src/auth/auth.ts"
---

# Email

The app sends email through one port, `EmailRepository` (`src/email/email.types.ts`): `send({ to, subject, text })`. Providers are adapters. Nothing outside `src/email/` knows which one is in use.

```
auth.ts → EmailService (the emails we write) → EmailRepository (port) → Brevo | SMTP | console
```

- **`email.service.ts`** holds the wording of each email (verification, password reset). Add a new email here.
- **`email.repository.ts`** holds the adapters. Failures throw `EmailSendFailedError` (`EMAIL_SEND_FAILED`) naming the provider and the reason.
- **`email.config.ts`** picks the adapter from environment variables and never throws. If email is not configured correctly it is **off**, with the reason written to the server log (`[email] Email is off: smtp needs EMAIL_FROM.`). Off means no verification step and no emailed reset; the admin sets passwords instead.

## Environment variables (Vercel, Production)

| Variable                                               | Meaning                                                                                                                                              |
| ------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `EMAIL_PROVIDER`                                       | `smtp`, `brevo`, `console` (local only) or `off`. Optional: with it unset, SMTP is used if `SMTP_HOST` is set, else Brevo if `BREVO_API_KEY` is set. |
| `EMAIL_FROM`                                           | The sender address. Required by every provider.                                                                                                      |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` | SMTP server. Port defaults to 587 (STARTTLS); 465 uses TLS.                                                                                          |
| `BREVO_API_KEY`                                        | Brevo's API key (not its SMTP key).                                                                                                                  |

A change to these takes effect at the next deploy.

## Gmail (simplest, no domain needed)

1. Turn on 2-Step Verification for the Google account, then create an **App password** (Google Account, Security, App passwords).
2. Set `SMTP_HOST=smtp.gmail.com`, `SMTP_PORT=465`, `SMTP_USER=<the gmail address>`, `SMTP_PASSWORD=<the app password>`, `EMAIL_FROM=<the gmail address>`. Mark the password sensitive.
3. Redeploy. About 500 emails a day, sent from that Gmail address.

SMTP2GO, Mailjet and Brevo's SMTP relay work the same way with their own host, user and password.

## Adding a provider

1. Write `createXRepository(options)` in `email.repository.ts`, returning an `EmailRepository`. Throw `EmailSendFailedError("x", reason)` on failure.
2. Add one entry to `ADAPTERS` in `email.config.ts` with its required variables.
3. Add tests: success, and failure giving `EMAIL_SEND_FAILED`. Use a fake client, or `tests/builders/build-smtp-sink.ts` for anything that speaks SMTP.

Never write verification or reset links to production logs: the `console` provider is refused in production.
