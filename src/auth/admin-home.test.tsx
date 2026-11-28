import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AdminHome } from "./admin-home";

vi.mock("./auth-client", () => ({ authClient: { signOut: vi.fn<() => Promise<unknown>>() } }));
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn<(path: string) => void>(), refresh: vi.fn<() => void>() }),
}));

describe("AdminHome", () => {
  describe("Given an admin named Jaypee", () => {
    beforeEach(() => {
      render(<AdminHome name="Jaypee" />);
    });

    describe("When the page is shown", () => {
      it("Then the heading says Admin", () => {
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Admin");
      });

      it("Then it welcomes them by name", () => {
        expect(screen.getByText(/welcome, jaypee/i)).toBeInTheDocument();
      });
    });
  });
});
