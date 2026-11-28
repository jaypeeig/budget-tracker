// @vitest-environment node
import { beforeEach, describe, expect, it } from "vitest";

import { createEmailService } from "./email.service";
import type { EmailMessage } from "./email.types";

const INPUT = { to: "ada@example.com", name: "Ada", url: "https://example.com/link?token=t" };

describe("email service", () => {
  let sent: EmailMessage[];
  let service: ReturnType<typeof createEmailService>;

  beforeEach(() => {
    sent = [];
    service = createEmailService({
      async send(message) {
        sent.push(message);
      },
    });
  });

  describe("Given a new registration", () => {
    describe("When the verification email is sent", () => {
      beforeEach(async () => {
        await service.sendVerification(INPUT);
      });

      it("Then it goes to the person's address", () => {
        expect(sent[0]?.to).toBe("ada@example.com");
      });

      it("Then it contains the confirmation link", () => {
        expect(sent[0]?.text).toContain("https://example.com/link?token=t");
      });

      it("Then it tells them the admin approves the account next", () => {
        expect(sent[0]?.text).toContain("the admin approves your account");
      });
    });
  });

  describe("Given someone who forgot their password", () => {
    describe("When the reset email is sent", () => {
      beforeEach(async () => {
        await service.sendPasswordReset(INPUT);
      });

      it("Then the subject says it is a password reset", () => {
        expect(sent[0]?.subject).toBe("Reset your Budget Tracker password");
      });

      it("Then it contains the reset link", () => {
        expect(sent[0]?.text).toContain("https://example.com/link?token=t");
      });
    });
  });
});
