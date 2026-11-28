import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AppHome } from "./app-home";

vi.mock("./auth-client", () => ({ authClient: { signOut: vi.fn<() => Promise<unknown>>() } }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn<(path: string) => void>(), refresh: vi.fn<() => void>() }),
}));

describe("AppHome", () => {
  describe("Given an approved user named Ada", () => {
    beforeEach(() => {
      render(<AppHome name="Ada" />);
    });

    describe("When the page is shown", () => {
      it("Then it greets them by name", () => {
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Welcome, Ada");
      });

      it("Then they can sign out", () => {
        expect(screen.getByRole("button", { name: "Sign out" })).toBeInTheDocument();
      });
    });
  });
});
