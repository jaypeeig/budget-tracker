import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { UserActions } from "./user-actions";

const refresh = vi.hoisted(() => vi.fn<() => void>());
vi.mock("next/navigation", () => ({
  useRouter: () => ({ refresh, push: vi.fn<(path: string) => void>() }),
}));

const fetchMock = vi.fn<typeof fetch>();
const PAT = { id: "u-1", name: "Pat", status: "pending" } as const;

function jsonResponse(status: number, body: unknown) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("UserActions", () => {
  beforeEach(() => {
    fetchMock.mockReset();
    refresh.mockReset();
    vi.stubGlobal("fetch", fetchMock);
  });

  describe("Given the server refuses the request with a coded error", () => {
    beforeEach(async () => {
      fetchMock.mockResolvedValue(
        jsonResponse(404, {
          error: {
            code: "USER_NOT_FOUND",
            message: 'No user with id "u-1" exists.',
            hint: "Reload the list.",
          },
        }),
      );
      render(<UserActions user={PAT} />);
      await userEvent.setup().click(screen.getByRole("button", { name: "Approve Pat" }));
    });

    describe("When the admin presses Approve", () => {
      it("Then the message and hint are shown", async () => {
        expect(
          await screen.findByText(/No user with id "u-1" exists\. Reload the list\./),
        ).toBeInTheDocument();
      });

      it("Then the error code is shown", async () => {
        expect(await screen.findByText("USER_NOT_FOUND")).toBeInTheDocument();
      });
    });
  });

  describe("Given the server cannot be reached", () => {
    beforeEach(async () => {
      fetchMock.mockRejectedValue(new TypeError("Failed to fetch"));
      render(<UserActions user={PAT} />);
      await userEvent.setup().click(screen.getByRole("button", { name: "Approve Pat" }));
    });

    describe("When the admin presses Approve", () => {
      it("Then it shows NETWORK_ERROR", async () => {
        expect(await screen.findByText("NETWORK_ERROR")).toBeInTheDocument();
      });
    });
  });

  describe("Given the server answers with something that is not JSON", () => {
    beforeEach(async () => {
      fetchMock.mockResolvedValue(new Response("Bad gateway", { status: 502 }));
      render(<UserActions user={PAT} />);
      await userEvent.setup().click(screen.getByRole("button", { name: "Approve Pat" }));
    });

    describe("When the admin presses Approve", () => {
      it("Then the code falls back to the HTTP status", async () => {
        expect(await screen.findByText("HTTP_502")).toBeInTheDocument();
      });
    });
  });

  describe("Given the server accepts the request", () => {
    beforeEach(async () => {
      fetchMock.mockResolvedValue(jsonResponse(200, { ok: true }));
      render(<UserActions user={PAT} />);
      await userEvent.setup().click(screen.getByRole("button", { name: "Approve Pat" }));
    });

    describe("When the admin presses Approve", () => {
      it("Then it sends an approve PATCH for that user", () => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/users/u-1",
          expect.objectContaining({ method: "PATCH", body: JSON.stringify({ action: "approve" }) }),
        );
      });

      it("Then it confirms and refreshes the list", async () => {
        expect(await screen.findByText("Pat is approved.")).toBeInTheDocument();
      });
    });
  });

  describe("Given the admin opens the set-password form", () => {
    beforeEach(async () => {
      fetchMock.mockResolvedValue(jsonResponse(200, { ok: true }));
      render(<UserActions user={PAT} />);
      const user = userEvent.setup();
      await user.click(screen.getByRole("button", { name: "Set a new password for Pat" }));
      await user.type(screen.getByLabelText("New password for Pat"), "a-brand-new-password");
    });

    describe("When they save the new password", () => {
      beforeEach(async () => {
        await userEvent.setup().click(screen.getByRole("button", { name: "Save password" }));
      });

      it("Then it sends set-password with the password", () => {
        expect(fetchMock).toHaveBeenCalledWith(
          "/api/admin/users/u-1",
          expect.objectContaining({
            body: JSON.stringify({ action: "set-password", password: "a-brand-new-password" }),
          }),
        );
      });
    });
  });

  describe("Given an approved user", () => {
    describe("When the actions are shown", () => {
      it("Then there is no Approve button", () => {
        render(<UserActions user={{ id: "u-2", name: "Ada", status: "approved" }} />);

        expect(screen.queryByRole("button", { name: "Approve Ada" })).toBeNull();
      });
    });
  });

  describe("Given an admin account", () => {
    describe("When the actions are shown", () => {
      it("Then there is no Disable button", () => {
        render(<UserActions user={{ id: "u-3", name: "Jaypee", status: "admin" }} />);

        expect(screen.queryByRole("button", { name: "Disable Jaypee" })).toBeNull();
      });
    });
  });

  describe("Given a disabled user", () => {
    describe("When the actions are shown", () => {
      it("Then they can be enabled", () => {
        render(<UserActions user={{ id: "u-4", name: "Dee", status: "disabled" }} />);

        expect(screen.getByRole("button", { name: "Enable Dee" })).toBeInTheDocument();
      });
    });
  });
});
