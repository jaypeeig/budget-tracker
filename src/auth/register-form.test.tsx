import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { RegisterForm } from "./register-form";

const signUpEmail = vi.hoisted(() => vi.fn<(body: unknown) => Promise<unknown>>());
vi.mock("./auth-client", () => ({ authClient: { signUp: { email: signUpEmail } } }));

const PASSWORD = "a-long-enough-password";

async function fillAndSubmit() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("Name"), "Ada");
  await user.type(screen.getByLabelText("Email"), "ada@example.com");
  await user.type(screen.getByLabelText("Password"), PASSWORD);
  await user.click(screen.getByRole("button", { name: "Create account" }));
}

describe("RegisterForm", () => {
  beforeEach(() => {
    signUpEmail.mockReset();
    render(<RegisterForm />);
  });

  describe("Given the server rejects the registration", () => {
    beforeEach(() => {
      signUpEmail.mockResolvedValue({ error: { code: "FAILED" } });
    });

    describe("When the user submits the form", () => {
      beforeEach(fillAndSubmit);

      it("Then it shows an error", async () => {
        expect(await screen.findByText(/could not create the account/i)).toBeInTheDocument();
      });
    });
  });

  describe("Given the server accepts the registration", () => {
    beforeEach(() => {
      signUpEmail.mockResolvedValue({ error: null });
    });

    describe("When the user submits the form", () => {
      beforeEach(fillAndSubmit);

      it("Then it sends the name, email and password", () => {
        expect(signUpEmail).toHaveBeenCalledWith(
          expect.objectContaining({ name: "Ada", email: "ada@example.com", password: PASSWORD }),
        );
      });

      it("Then it tells the user to check their email", async () => {
        expect(await screen.findByText(/check your email/i)).toBeInTheDocument();
      });
    });
  });
});
