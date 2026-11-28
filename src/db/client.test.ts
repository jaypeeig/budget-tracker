// @vitest-environment node
import { describe, expect, it } from "vitest";

import { databaseConfig } from "../../scripts/database-config.mjs";

describe("databaseConfig", () => {
  describe("Given DATABASE_URL and DATABASE_AUTH_TOKEN are set", () => {
    describe("When the config is read", () => {
      it("Then it uses them even if the Turso integration variables exist", () => {
        const env = {
          DATABASE_URL: "libsql://stable.example.io",
          DATABASE_AUTH_TOKEN: "stable-token",
          TURSO_DATABASE_URL: "libsql://per-deployment.example.io",
          TURSO_AUTH_TOKEN: "per-deployment-token",
        };

        expect(databaseConfig(env)).toEqual({
          url: "libsql://stable.example.io",
          authToken: "stable-token",
        });
      });
    });
  });

  describe("Given DATABASE_URL is set without a token", () => {
    describe("When the config is read", () => {
      it("Then it never borrows the token of another database", () => {
        const env = { DATABASE_URL: "libsql://stable.example.io", TURSO_AUTH_TOKEN: "other-token" };

        expect(databaseConfig(env).authToken).toBeUndefined();
      });
    });
  });

  describe("Given only the Turso integration variables", () => {
    describe("When the config is read", () => {
      it("Then it falls back to them", () => {
        const env = { TURSO_DATABASE_URL: "libsql://x.example.io", TURSO_AUTH_TOKEN: "t" };

        expect(databaseConfig(env)).toEqual({ url: "libsql://x.example.io", authToken: "t" });
      });
    });
  });

  describe("Given no database variables", () => {
    describe("When the config is read", () => {
      it("Then it uses the local file database", () => {
        expect(databaseConfig({}).url).toBe("file:.data/dev.db");
      });
    });
  });
});
