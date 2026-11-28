// @vitest-environment node
import { describe, expect, it } from "vitest";

import { isEmailEnabled, resolveEmail } from "./email.config";

const SMTP = {
  SMTP_HOST: "smtp.gmail.com",
  SMTP_USER: "me@gmail.com",
  SMTP_PASSWORD: "app-password",
  EMAIL_FROM: "me@gmail.com",
};
const BREVO = { BREVO_API_KEY: "key", EMAIL_FROM: "me@example.com" };

describe("resolveEmail", () => {
  describe("Given EMAIL_PROVIDER names a provider that is not known", () => {
    describe("When the provider is resolved", () => {
      it("Then email is off and the reason lists the valid names", () => {
        expect(resolveEmail({ EMAIL_PROVIDER: "carrier-pigeon" })).toMatchObject({
          provider: "off",
          reason: 'EMAIL_PROVIDER "carrier-pigeon" is not known; use smtp, brevo, console or off',
        });
      });
    });
  });

  describe("Given EMAIL_PROVIDER=smtp without a sender address", () => {
    describe("When the provider is resolved", () => {
      it("Then email is off and the reason names the missing variable", () => {
        expect(resolveEmail({ EMAIL_PROVIDER: "smtp", SMTP_HOST: "smtp.gmail.com" })).toMatchObject(
          {
            provider: "off",
            reason: "smtp needs EMAIL_FROM",
          },
        );
      });
    });
  });

  describe("Given EMAIL_PROVIDER=off", () => {
    describe("When the provider is resolved", () => {
      it("Then email is off even though Brevo is configured", () => {
        expect(resolveEmail({ EMAIL_PROVIDER: "off", ...BREVO }).provider).toBe("off");
      });
    });
  });

  describe("Given production with nothing configured", () => {
    describe("When the provider is resolved", () => {
      it("Then email is off", () => {
        expect(resolveEmail({ NODE_ENV: "production" }).provider).toBe("off");
      });
    });
  });

  describe("Given production asking for the console provider", () => {
    describe("When the provider is resolved", () => {
      it("Then email is off, so links are never written to production logs", () => {
        expect(resolveEmail({ NODE_ENV: "production", EMAIL_PROVIDER: "console" }).provider).toBe(
          "off",
        );
      });
    });
  });

  describe("Given local development with nothing configured", () => {
    describe("When the provider is resolved", () => {
      it("Then it prints emails to the console", () => {
        expect(resolveEmail({ NODE_ENV: "development" }).provider).toBe("console");
      });
    });
  });

  describe("Given SMTP settings and no EMAIL_PROVIDER", () => {
    describe("When the provider is resolved", () => {
      it("Then it uses smtp", () => {
        expect(resolveEmail({ NODE_ENV: "production", ...SMTP }).provider).toBe("smtp");
      });
    });
  });

  describe("Given Brevo settings and no EMAIL_PROVIDER", () => {
    describe("When the provider is resolved", () => {
      it("Then it uses brevo", () => {
        expect(resolveEmail({ NODE_ENV: "production", ...BREVO }).provider).toBe("brevo");
      });
    });
  });

  describe("Given both are configured and EMAIL_PROVIDER picks one", () => {
    describe("When the provider is resolved", () => {
      it("Then the explicit choice wins", () => {
        expect(
          resolveEmail({ NODE_ENV: "production", EMAIL_PROVIDER: "brevo", ...SMTP, ...BREVO })
            .provider,
        ).toBe("brevo");
      });
    });
  });
});

describe("isEmailEnabled", () => {
  describe("Given a complete SMTP setup", () => {
    describe("When it is asked", () => {
      it("Then it is true", () => {
        expect(isEmailEnabled({ NODE_ENV: "production", ...SMTP })).toBe(true);
      });
    });
  });

  describe("Given an incomplete setup in production", () => {
    describe("When it is asked", () => {
      it("Then it is false", () => {
        expect(isEmailEnabled({ NODE_ENV: "production", SMTP_HOST: "smtp.gmail.com" })).toBe(false);
      });
    });
  });
});
