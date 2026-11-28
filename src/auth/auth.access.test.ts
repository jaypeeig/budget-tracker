import { describe, expect, it } from "vitest";

import { decideAccess, decideAdminAccess } from "./auth.access";

describe("decideAccess", () => {
  describe("Given nobody is signed in", () => {
    describe("When access is decided", () => {
      it("Then it redirects to the sign-in page", () => {
        expect(decideAccess(null)).toEqual({ allowed: false, redirectTo: "/login" });
      });
    });
  });

  describe("Given a user whose account is pending", () => {
    describe("When access is decided", () => {
      it("Then it redirects to the waiting page", () => {
        expect(decideAccess({ role: "user", status: "pending" })).toEqual({
          allowed: false,
          redirectTo: "/pending",
        });
      });
    });
  });

  describe("Given a user with no status recorded", () => {
    describe("When access is decided", () => {
      it("Then it treats the account as pending", () => {
        expect(decideAccess({ role: null, status: null })).toEqual({
          allowed: false,
          redirectTo: "/pending",
        });
      });
    });
  });

  describe("Given an approved user", () => {
    describe("When access is decided", () => {
      it("Then access is allowed", () => {
        expect(decideAccess({ role: "user", status: "approved" })).toEqual({ allowed: true });
      });
    });
  });

  describe("Given an admin whose status is still pending", () => {
    describe("When access is decided", () => {
      it("Then access is allowed, because admins need no approval", () => {
        expect(decideAccess({ role: "admin", status: "pending" })).toEqual({ allowed: true });
      });
    });
  });
});

describe("decideAdminAccess", () => {
  describe("Given nobody is signed in", () => {
    describe("When admin access is decided", () => {
      it("Then it redirects to the admin sign-in page", () => {
        expect(decideAdminAccess(null)).toEqual({ allowed: false, redirectTo: "/admin/login" });
      });
    });
  });

  describe("Given an approved user who is not an admin", () => {
    describe("When admin access is decided", () => {
      it("Then it gives the same redirect as for a visitor", () => {
        expect(decideAdminAccess({ role: "user", status: "approved" })).toEqual({
          allowed: false,
          redirectTo: "/admin/login",
        });
      });
    });
  });

  describe("Given an admin", () => {
    describe("When admin access is decided", () => {
      it("Then access is allowed", () => {
        expect(decideAdminAccess({ role: "admin", status: "pending" })).toEqual({ allowed: true });
      });
    });
  });
});
