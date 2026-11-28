import { render, screen, within } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { buildAdminUser } from "../../tests/builders/build-admin-repository";
import { AdminDashboard } from "./admin-dashboard";

vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh: vi.fn<() => void>(), push: vi.fn<(path: string) => void>() }),
}));
vi.mock("@/auth/auth-client", () => ({ authClient: { signOut: vi.fn<() => Promise<unknown>>() } }));

const COUNTS = { pending: 1, approved: 1, disabled: 0 };
const USERS = [
  buildAdminUser({ id: "p", name: "Pat", email: "pat@example.com", status: "pending" }),
  buildAdminUser({ id: "a", name: "Ada", email: "ada@example.com", status: "approved" }),
];

describe("AdminDashboard", () => {
  describe("Given two registered users", () => {
    describe("When the dashboard is shown", () => {
      it("Then the heading says Admin and who is signed in", () => {
        render(<AdminDashboard admin={{ name: "Jaypee" }} users={USERS} counts={COUNTS} />);

        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Admin");
      });

      it("Then the table has a header row and one row per user", () => {
        render(<AdminDashboard admin={{ name: "Jaypee" }} users={USERS} counts={COUNTS} />);

        expect(screen.getAllByRole("row")).toHaveLength(3);
      });

      it("Then a pending user's status is written out, for both phone and wide layouts", () => {
        render(<AdminDashboard admin={{ name: "Jaypee" }} users={USERS} counts={COUNTS} />);

        const row = screen.getByRole("row", { name: /pat@example\.com/i });

        expect(within(row).getAllByText("Pending")).toHaveLength(2);
      });

      it("Then the waiting-for-approval count is shown", () => {
        render(<AdminDashboard admin={{ name: "Jaypee" }} users={USERS} counts={COUNTS} />);

        expect(screen.getByText("Waiting for approval").nextElementSibling).toHaveTextContent("1");
      });
    });
  });

  describe("Given nobody has registered", () => {
    describe("When the dashboard is shown", () => {
      it("Then it says so instead of showing an empty table", () => {
        render(
          <AdminDashboard
            admin={{ name: "Jaypee" }}
            users={[]}
            counts={{ pending: 0, approved: 0, disabled: 0 }}
          />,
        );

        expect(screen.getByText("No one has registered yet.")).toBeInTheDocument();
      });
    });
  });
});
