import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AdminLoginForm } from "./admin-login-form";

const signInEmail = vi.hoisted(() => vi.fn<(body: unknown) => Promise<unknown>>());
const signOut = vi.hoisted(() => vi.fn<() => Promise<unknown>>());
const push = vi.hoisted(() => vi.fn<(path: string) => void>());
vi.mock("./auth-client", () => ({ authClient: { signIn: { email: signInEmail }, signOut } }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

async function fillAndSubmit() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Email"), "admin@example.com");
  await user.type(screen.getByLabelText("Password"), "a-long-enough-password");
  await user.click(screen.getByRole("button", { name: "Sign in as admin" }));
}

describe("AdminLoginForm", () => {
  beforeEach(() => {
    signInEmail.mockReset();
    signOut.mockReset();
    signOut.mockResolvedValue({ error: null });
    push.mockReset();
    render(<AdminLoginForm />);
  });

  describe("Given the credentials are wrong", () => {
    beforeEach(() => {
      signInEmail.mockResolvedValue({ data: null, error: { code: "INVALID_EMAIL_OR_PASSWORD" } });
    });

    describe("When the form is submitted", () => {
      beforeEach(fillAndSubmit);

      it("Then it shows the generic error", async () => {
        expect(await screen.findByText(/email or password is wrong/i)).toBeInTheDocument();
      });
    });
  });

  describe("Given the credentials belong to an ordinary user", () => {
    beforeEach(() => {
      signInEmail.mockResolvedValue({ data: { user: { role: "user" } }, error: null });
    });

    describe("When the form is submitted", () => {
      beforeEach(fillAndSubmit);

      it("Then it shows the same generic error", async () => {
        expect(await screen.findByText(/email or password is wrong/i)).toBeInTheDocument();
      });

      it("Then the session is ended again", () => {
        expect(signOut).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe("Given the credentials belong to an admin", () => {
    beforeEach(() => {
      signInEmail.mockResolvedValue({ data: { user: { role: "admin" } }, error: null });
    });

    describe("When the form is submitted", () => {
      beforeEach(fillAndSubmit);

      it("Then it goes to the admin page", async () => {
        await vi.waitFor(() => expect(push).toHaveBeenCalledWith("/admin"));
      });
    });
  });
});
