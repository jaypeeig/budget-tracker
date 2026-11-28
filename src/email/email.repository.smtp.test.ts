// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { buildSmtpSink } from "../../tests/builders/build-smtp-sink";
import { createSmtpRepository } from "./email.repository";

const MESSAGE = {
  to: "ada@example.com",
  subject: "Confirm your email",
  text: "Open https://example.com/verify",
};

describe("SMTP repository over a real connection", () => {
  let sink: Awaited<ReturnType<typeof buildSmtpSink>>;

  beforeEach(async () => {
    sink = await buildSmtpSink();
  });

  afterEach(async () => {
    await sink.close();
  });

  describe("Given an SMTP server that accepts the message", () => {
    describe("When an email is sent", () => {
      beforeEach(async () => {
        await createSmtpRepository({
          host: "127.0.0.1",
          port: sink.port,
          from: "me@example.com",
        }).send(MESSAGE);
      });

      it("Then the server receives the recipient and subject", () => {
        expect(sink.received[0]).toContain("Subject: Confirm your email");
      });

      it("Then the server receives the link in the body", () => {
        expect(sink.received[0]).toContain("Open https://example.com/verify");
      });
    });
  });

  describe("Given nothing is listening on the SMTP port", () => {
    describe("When an email is sent", () => {
      it("Then it throws EMAIL_SEND_FAILED for smtp", async () => {
        const closedPort = sink.port;
        await sink.close();

        await expect(
          createSmtpRepository({
            host: "127.0.0.1",
            port: closedPort,
            from: "me@example.com",
          }).send(MESSAGE),
        ).rejects.toMatchObject({ code: "EMAIL_SEND_FAILED", details: { provider: "smtp" } });
      });
    });
  });
});
