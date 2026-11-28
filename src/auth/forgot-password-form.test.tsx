import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ForgotPasswordForm } from "./forgot-password-form";

const requestPasswordReset = vi.hoisted(() => vi.fn<(body: unknown) => Promise<unknown>>());
vi.mock("./auth-client", () => ({ authClient: { requestPasswordReset } }));

describe("ForgotPasswordForm", () => {
  beforeEach(() => {
    requestPasswordReset.mockReset();
    requestPasswordReset.mockResolvedValue({ error: null });
    render(<ForgotPasswordForm />);
  });

  describe("Given the user types an email address", () => {
    describe("When they submit the form", () => {
      beforeEach(async () => {
        const user = userEvent.setup();
        await user.type(screen.getByLabelText("Email"), "ada@example.com");
        await user.click(screen.getByRole("button", { name: "Send reset link" }));
      });

      it("Then it asks for a reset link that returns to the reset page", () => {
        expect(requestPasswordReset).toHaveBeenCalledWith({
          email: "ada@example.com",
          redirectTo: "/reset-password",
        });
      });

      it("Then it shows the same neutral message whether or not the email is registered", async () => {
        expect(await screen.findByText(/if that email is registered/i)).toBeInTheDocument();
      });
    });
  });
});
