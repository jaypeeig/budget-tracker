// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import { createBrevoMailer, getMailer, isEmailEnabled } from "./auth.mailer";

const MESSAGE = { to: "ada@example.com", subject: "Verify", text: "https://example.com/verify" };

function fetcherReturning(status: number) {
  return vi.fn<typeof fetch>(async () => new Response("{}", { status }));
}

describe("mailer", () => {
  describe("Given Brevo rejects the request", () => {
    describe("When an email is sent", () => {
      it("Then it throws", async () => {
        const mailer = createBrevoMailer({
          apiKey: "k",
          from: "me@example.com",
          fetcher: fetcherReturning(401),
        });

        await expect(mailer.send(MESSAGE)).rejects.toBeInstanceOf(Error);
      });
    });
  });

  describe("Given production without Brevo settings", () => {
    const env = { NODE_ENV: "production" } as NodeJS.ProcessEnv;

    describe("When the mailer is requested", () => {
      it("Then email is off", () => {
        expect(getMailer(env)).toBeNull();
      });

      it("Then isEmailEnabled is false", () => {
        expect(isEmailEnabled(env)).toBe(false);
      });
    });
  });

  describe("Given production with Brevo settings", () => {
    describe("When isEmailEnabled is asked", () => {
      it("Then it is true", () => {
        const env = { NODE_ENV: "production", BREVO_API_KEY: "k", EMAIL_FROM: "me@example.com" };

        expect(isEmailEnabled(env as NodeJS.ProcessEnv)).toBe(true);
      });
    });
  });

  describe("Given a Brevo key and a verified sender", () => {
    describe("When an email is sent", () => {
      it("Then it posts to Brevo with the api-key header", async () => {
        const fetcher = fetcherReturning(201);
        await createBrevoMailer({ apiKey: "secret-key", from: "me@example.com", fetcher }).send(
          MESSAGE,
        );

        expect(fetcher.mock.calls[0]?.[1]?.headers).toMatchObject({ "api-key": "secret-key" });
      });

      it("Then the body carries the recipient, sender and subject", async () => {
        const fetcher = fetcherReturning(201);
        await createBrevoMailer({ apiKey: "k", from: "me@example.com", fetcher }).send(MESSAGE);

        expect(JSON.parse(String(fetcher.mock.calls[0]?.[1]?.body))).toMatchObject({
          sender: { email: "me@example.com" },
          to: [{ email: MESSAGE.to }],
          subject: MESSAGE.subject,
        });
      });
    });
  });
});
