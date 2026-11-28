import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { ResetPasswordForm } from "./reset-password-form";

const resetPassword = vi.hoisted(() => vi.fn<(body: unknown) => Promise<unknown>>());
vi.mock("./auth-client", () => ({ authClient: { resetPassword } }));

const NEW_PASSWORD = "a-brand-new-password";

async function fillAndSubmit() {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("New password"), NEW_PASSWORD);
  await user.click(screen.getByRole("button", { name: "Save new password" }));
}

describe("ResetPasswordForm", () => {
  beforeEach(() => {
    resetPassword.mockReset();
    render(<ResetPasswordForm token="token-123" />);
  });

  describe("Given the link has expired", () => {
    beforeEach(() => {
      resetPassword.mockResolvedValue({ error: { code: "INVALID_TOKEN" } });
    });

    describe("When the user submits a new password", () => {
      beforeEach(fillAndSubmit);

      it("Then it says the link has expired", async () => {
        expect(await screen.findByText(/link has expired/i)).toBeInTheDocument();
      });
    });
  });

  describe("Given the link is valid", () => {
    beforeEach(() => {
      resetPassword.mockResolvedValue({ error: null });
    });

    describe("When the user submits a new password", () => {
      beforeEach(fillAndSubmit);

      it("Then it sends the token with the new password", () => {
        expect(resetPassword).toHaveBeenCalledWith({
          newPassword: NEW_PASSWORD,
          token: "token-123",
        });
      });

      it("Then it links to the sign-in page", async () => {
        expect(await screen.findByRole("link", { name: "Sign in" })).toHaveAttribute(
          "href",
          "/login",
        );
      });
    });
  });
});
