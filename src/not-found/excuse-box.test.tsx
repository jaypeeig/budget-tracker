import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";

import { ExcuseBox } from "./excuse-box";

const EXCUSES = ["First excuse.", "Second excuse.", "Third excuse."];

describe("ExcuseBox", () => {
  beforeEach(() => {
    render(<ExcuseBox excuses={EXCUSES} label="Why it is missing" nextLabel="Another excuse" />);
  });

  describe("Given the box has just appeared", () => {
    describe("When nothing has been pressed", () => {
      it("Then it shows the first excuse", () => {
        expect(screen.getByText("First excuse.")).toBeInTheDocument();
      });
    });
  });

  describe("Given the first excuse is showing", () => {
    describe("When the user presses Another excuse", () => {
      beforeEach(async () => {
        await userEvent.setup().click(screen.getByRole("button", { name: "Another excuse" }));
      });

      it("Then it shows the second excuse", () => {
        expect(screen.getByText("Second excuse.")).toBeInTheDocument();
      });
    });
  });

  describe("Given the last excuse is showing", () => {
    describe("When the user presses Another excuse again", () => {
      beforeEach(async () => {
        const user = userEvent.setup();
        const button = screen.getByRole("button", { name: "Another excuse" });
        await user.click(button);
        await user.click(button);
        await user.click(button);
      });

      it("Then it starts over with the first excuse", () => {
        expect(screen.getByText("First excuse.")).toBeInTheDocument();
      });
    });
  });
});
