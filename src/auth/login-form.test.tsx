import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { LoginForm } from "./login-form";

const signInEmail = vi.hoisted(() => vi.fn<(body: unknown) => Promise<unknown>>());
const push = vi.hoisted(() => vi.fn<(path: string) => void>());
vi.mock("./auth-client", () => ({ authClient: { signIn: { email: signInEmail } } }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));

async function fillAndSubmit() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Email"), "ada@example.com");
  await user.type(screen.getByLabelText("Password"), "a-long-enough-password");
  await user.click(screen.getByRole("button", { name: "Sign in" }));
}

describe("LoginForm", () => {
  beforeEach(() => {
    signInEmail.mockReset();
    push.mockReset();
    render(<LoginForm />);
  });

  describe("Given the email is not verified yet", () => {
    beforeEach(() => {
      signInEmail.mockResolvedValue({ error: { code: "EMAIL_NOT_VERIFIED" } });
    });

    describe("When the user submits the form", () => {
      beforeEach(fillAndSubmit);

      it("Then it asks them to confirm their email", async () => {
        expect(await screen.findByText(/confirm your email first/i)).toBeInTheDocument();
      });
    });
  });

  describe("Given the account is disabled", () => {
    beforeEach(() => {
      signInEmail.mockResolvedValue({ error: { code: "BANNED_USER" } });
    });

    describe("When the user submits the form", () => {
      beforeEach(fillAndSubmit);

      it("Then it tells them to ask the admin", async () => {
        expect(await screen.findByText(/account is disabled/i)).toBeInTheDocument();
      });
    });
  });

  describe("Given the email or password is wrong", () => {
    beforeEach(() => {
      signInEmail.mockResolvedValue({ error: { code: "INVALID_EMAIL_OR_PASSWORD" } });
    });

    describe("When the user submits the form", () => {
      beforeEach(fillAndSubmit);

      it("Then it shows one generic error for both cases", async () => {
        expect(await screen.findByText(/email or password is wrong/i)).toBeInTheDocument();
      });
    });
  });

  describe("Given the credentials are correct", () => {
    beforeEach(() => {
      signInEmail.mockResolvedValue({ error: null });
    });

    describe("When the user submits the form", () => {
      beforeEach(fillAndSubmit);

      it("Then it goes to the app", async () => {
        await vi.waitFor(() => expect(push).toHaveBeenCalledWith("/app"));
      });
    });
  });
});
