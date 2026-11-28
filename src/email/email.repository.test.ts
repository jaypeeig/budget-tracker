// @vitest-environment node
import { describe, expect, it, vi } from "vitest";

import {
  createBrevoRepository,
  createConsoleRepository,
  createSmtpRepository,
  type SmtpTransport,
} from "./email.repository";

const MESSAGE = { to: "ada@example.com", subject: "Verify", text: "https://example.com/verify" };

function fetcherReturning(status: number) {
  return vi.fn<typeof fetch>(async () => new Response("{}", { status }));
}

describe("Brevo repository", () => {
  describe("Given Brevo rejects the request", () => {
    describe("When an email is sent", () => {
      it("Then it throws EMAIL_SEND_FAILED naming the provider and the status", async () => {
        const repository = createBrevoRepository({
          apiKey: "k",
          from: "me@example.com",
          fetcher: fetcherReturning(401),
        });

        await expect(repository.send(MESSAGE)).rejects.toMatchObject({
          code: "EMAIL_SEND_FAILED",
          message: "Could not send the email through brevo: HTTP 401",
        });
      });
    });
  });

  describe("Given a key and a verified sender", () => {
    describe("When an email is sent", () => {
      it("Then it posts with the api-key header", async () => {
        const fetcher = fetcherReturning(201);
        await createBrevoRepository({ apiKey: "secret-key", from: "me@example.com", fetcher }).send(
          MESSAGE,
        );

        expect(fetcher.mock.calls[0]?.[1]?.headers).toMatchObject({ "api-key": "secret-key" });
      });

      it("Then the body carries the recipient, sender and subject", async () => {
        const fetcher = fetcherReturning(201);
        await createBrevoRepository({ apiKey: "k", from: "me@example.com", fetcher }).send(MESSAGE);

        expect(JSON.parse(String(fetcher.mock.calls[0]?.[1]?.body))).toMatchObject({
          sender: { email: "me@example.com" },
          to: [{ email: MESSAGE.to }],
          subject: MESSAGE.subject,
        });
      });
    });
  });
});

describe("SMTP repository", () => {
  const options = {
    host: "smtp.example.com",
    port: 587,
    user: "me",
    password: "pw",
    from: "me@example.com",
  };

  describe("Given the SMTP server refuses the connection", () => {
    describe("When an email is sent", () => {
      it("Then it throws EMAIL_SEND_FAILED with the server's reason", async () => {
        const transport: SmtpTransport = {
          sendMail: vi
            .fn<SmtpTransport["sendMail"]>()
            .mockRejectedValue(new Error("connect ECONNREFUSED")),
        };

        await expect(
          createSmtpRepository({ ...options, transport }).send(MESSAGE),
        ).rejects.toMatchObject({
          code: "EMAIL_SEND_FAILED",
          message: "Could not send the email through smtp: connect ECONNREFUSED",
        });
      });
    });
  });

  describe("Given a working SMTP server", () => {
    describe("When an email is sent", () => {
      it("Then the transport gets the sender, recipient, subject and text", async () => {
        const sendMail = vi.fn<SmtpTransport["sendMail"]>().mockResolvedValue({});
        await createSmtpRepository({ ...options, transport: { sendMail } }).send(MESSAGE);

        expect(sendMail).toHaveBeenCalledWith({
          from: "me@example.com",
          to: MESSAGE.to,
          subject: MESSAGE.subject,
          text: MESSAGE.text,
        });
      });
    });
  });
});

describe("console repository", () => {
  describe("Given local development", () => {
    describe("When an email is sent", () => {
      it("Then it is printed with the link", async () => {
        const info = vi.spyOn(console, "info").mockImplementation(() => undefined);
        await createConsoleRepository().send(MESSAGE);

        expect(info).toHaveBeenCalledWith(expect.stringContaining("https://example.com/verify"));
        info.mockRestore();
      });
    });
  });
});
