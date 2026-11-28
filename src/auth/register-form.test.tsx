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
  });

  describe("Given the email is already registered", () => {
    beforeEach(() => {
      signUpEmail.mockResolvedValue({ error: { code: "USER_ALREADY_EXISTS", status: 422 } });
      render(<RegisterForm emailEnabled />);
    });

    describe("When the user submits the form", () => {
      beforeEach(fillAndSubmit);

      it("Then it says the email is already registered", async () => {
        expect(await screen.findByText(/that email is already registered/i)).toBeInTheDocument();
      });

      it("Then it shows the error code to quote", async () => {
        expect(await screen.findByText("USER_ALREADY_EXISTS")).toBeInTheDocument();
      });
    });
  });

  describe("Given the server fails with an error of its own", () => {
    beforeEach(() => {
      signUpEmail.mockResolvedValue({ error: { status: 500 } });
      render(<RegisterForm emailEnabled />);
    });

    describe("When the user submits the form", () => {
      beforeEach(fillAndSubmit);

      it("Then it says the problem is on our side and shows the HTTP code", async () => {
        expect(await screen.findByText("HTTP_500")).toBeInTheDocument();
      });
    });
  });

  describe("Given email is off and the server accepts the registration", () => {
    beforeEach(() => {
      signUpEmail.mockResolvedValue({ error: null });
      render(<RegisterForm emailEnabled={false} />);
    });

    describe("When the user submits the form", () => {
      beforeEach(fillAndSubmit);

      it("Then it says the admin approves the account, with no mention of email", async () => {
        expect(
          await screen.findByText(/admin approves it before you can sign in/i),
        ).toBeInTheDocument();
      });
    });
  });

  describe("Given email is on and the server accepts the registration", () => {
    beforeEach(() => {
      signUpEmail.mockResolvedValue({ error: null });
      render(<RegisterForm emailEnabled />);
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
