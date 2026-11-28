import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { SignOutButton } from "./sign-out-button";

const signOut = vi.hoisted(() => vi.fn<() => Promise<unknown>>());
const push = vi.hoisted(() => vi.fn<(path: string) => void>());
vi.mock("./auth-client", () => ({ authClient: { signOut } }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh: vi.fn<() => void>() }) }));

describe("SignOutButton", () => {
  describe("Given a signed-in user", () => {
    beforeEach(() => {
      signOut.mockReset();
      signOut.mockResolvedValue({ error: null });
      push.mockReset();
      render(<SignOutButton />);
    });

    describe("When they press Sign out", () => {
      beforeEach(async () => {
        await userEvent.setup().click(screen.getByRole("button", { name: "Sign out" }));
      });

      it("Then the session is ended", () => {
        expect(signOut).toHaveBeenCalledTimes(1);
      });

      it("Then they land on the sign-in page", () => {
        expect(push).toHaveBeenCalledWith("/login");
      });
    });
  });
});
