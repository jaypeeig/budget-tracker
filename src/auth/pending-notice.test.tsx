import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { PendingNotice } from "./pending-notice";

vi.mock("./auth-client", () => ({ authClient: { signOut: vi.fn<() => Promise<unknown>>() } }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn<(path: string) => void>(), refresh: vi.fn<() => void>() }),
}));

describe("PendingNotice", () => {
  describe("Given a user whose account is waiting for approval", () => {
    beforeEach(() => {
      render(<PendingNotice />);
    });

    describe("When the page is shown", () => {
      it("Then the heading says they are waiting for approval", () => {
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Waiting for approval");
      });

      it("Then they can sign out", () => {
        expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
      });
    });
  });
});
