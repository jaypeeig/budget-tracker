// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { proxy } from "./proxy";

function requestFor(path: string, cookie = "") {
  return new NextRequest(`http://localhost:3000${path}`, { headers: { cookie } });
}

const SESSION = "better-auth.session_token=abc.def";

describe("proxy", () => {
  describe("Given a request for the app with no session cookie", () => {
    describe("When the proxy runs", () => {
      it("Then it redirects to the sign-in page", () => {
        const response = proxy(requestFor("/app"));

        expect(response.headers.get("location")).toMatch(/\/login$/);
      });
    });
  });

  describe("Given a request for an admin page with no session cookie", () => {
    describe("When the proxy runs", () => {
      it("Then it redirects to the admin sign-in page", () => {
        const response = proxy(requestFor("/admin"));

        expect(response.headers.get("location")).toMatch(/\/admin\/login$/);
      });
    });
  });

  describe("Given a request for the admin sign-in page with no session cookie", () => {
    describe("When the proxy runs", () => {
      it("Then it lets the request through", () => {
        const response = proxy(requestFor("/admin/login"));

        expect(response.headers.get("location")).toBeNull();
      });
    });
  });

  describe("Given a request with a session cookie", () => {
    describe("When the proxy runs", () => {
      it("Then it lets the request through", () => {
        const response = proxy(requestFor("/admin", SESSION));

        expect(response.headers.get("location")).toBeNull();
      });
    });
  });
});
