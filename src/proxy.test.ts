// @vitest-environment node
import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";

import { proxy } from "./proxy";

function requestWith(cookie = "") {
  return new NextRequest("http://localhost:3000/app", { headers: { cookie } });
}

describe("proxy", () => {
  describe("Given a request with no session cookie", () => {
    describe("When the proxy runs", () => {
      it("Then it redirects to the sign-in page", () => {
        const response = proxy(requestWith());

        expect(response.headers.get("location")).toMatch(/\/login$/);
      });
    });
  });

  describe("Given a request with a session cookie", () => {
    describe("When the proxy runs", () => {
      it("Then it lets the request through", () => {
        const response = proxy(requestWith("better-auth.session_token=abc.def"));

        expect(response.headers.get("location")).toBeNull();
      });
    });
  });
});
