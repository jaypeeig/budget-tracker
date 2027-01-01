import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { AmountKeypad } from "./amount-keypad";

const changes = vi.hoisted(() => vi.fn<(next: string) => void>());

/** The keypad is controlled, so it needs a parent that keeps the value, like the form does. */
function Harness({ start = "" }: { start?: string }) {
  const [value, setValue] = useState(start);
  return (
    <AmountKeypad
      id="amount"
      label="Starting balance (PHP)"
      value={value}
      onChange={(next) => {
        changes(next);
        setValue(next);
      }}
      hint="In pesos."
    />
  );
}

const display = () => screen.getByLabelText("Starting balance (PHP)");
const key = (name: string) => screen.getByRole("button", { name });

async function press(...names: string[]) {
  const user = userEvent.setup();
  await names.reduce(
    (previous, name) => previous.then(() => user.click(key(name))),
    Promise.resolve(),
  );
}

describe("AmountKeypad", () => {
  beforeEach(() => {
    changes.mockReset();
  });

  describe("Given an empty keypad", () => {
    beforeEach(() => {
      render(<Harness />);
    });

    describe("When it is first shown", () => {
      it("Then the display shows ₱0", () => {
        expect(display()).toHaveValue("₱0");
      });

      it("Then the display does not open the phone keyboard", () => {
        expect(display()).toHaveAttribute("inputmode", "none");
      });

      it("Then the display cannot be typed into natively", () => {
        expect(display()).toHaveAttribute("readonly");
      });

      it("Then the hint is attached to the display", () => {
        expect(display()).toHaveAccessibleDescription("In pesos.");
      });

      it("Then it has the digits 0 to 9, a decimal point, delete and clear", () => {
        expect(screen.getAllByRole("button").map((button) => button.textContent)).toEqual([
          "1",
          "2",
          "3",
          "4",
          "5",
          "6",
          "7",
          "8",
          "9",
          ".",
          "0",
          "Delete",
          "Clear",
        ]);
      });

      it("Then the keys are grouped under a name that says what they set", () => {
        expect(
          screen.getByRole("group", { name: "Starting balance (PHP) keypad" }),
        ).toBeInTheDocument();
      });
    });

    describe("When 1, 5, 0, 0, a point and 5 are pressed", () => {
      beforeEach(async () => {
        await press("1", "5", "0", "0", "Decimal point", "5");
      });

      it("Then the display shows ₱1,500.5", () => {
        expect(display()).toHaveValue("₱1,500.5");
      });

      it("Then the parent was told the amount as plain text", () => {
        expect(changes).toHaveBeenLastCalledWith("1500.5");
      });

      it("Then the amount is announced in words for screen readers", () => {
        expect(screen.getByRole("status")).toHaveTextContent("1,500.5 pesos");
      });
    });

    describe("When the point is pressed first", () => {
      it("Then the display shows ₱0.", async () => {
        await press("Decimal point");

        expect(display()).toHaveValue("₱0.");
      });
    });

    describe("When three decimals are typed", () => {
      it("Then the third is ignored", async () => {
        await press("1", "Decimal point", "2", "5", "9");

        expect(display()).toHaveValue("₱1.25");
      });
    });

    describe("When 0 is pressed twice and then 7", () => {
      it("Then there are no leading zeros: ₱7", async () => {
        await press("0", "0", "7");

        expect(display()).toHaveValue("₱7");
      });
    });
  });

  describe("Given the amount 1500.5", () => {
    beforeEach(() => {
      render(<Harness start="1500.5" />);
    });

    describe("When Delete is pressed", () => {
      it("Then the last digit goes", async () => {
        await press("Delete last digit");

        expect(display()).toHaveValue("₱1,500.");
      });
    });

    describe("When Clear is pressed", () => {
      it("Then the display shows ₱0 again", async () => {
        await press("Clear amount");

        expect(display()).toHaveValue("₱0");
      });
    });
  });

  describe("Given a physical keyboard and the display focused", () => {
    beforeEach(async () => {
      render(<Harness />);
      await userEvent.setup().click(display());
    });

    describe("When 4 and 2 are typed", () => {
      it("Then the display shows ₱42", async () => {
        await userEvent.setup().keyboard("42");

        expect(display()).toHaveValue("₱42");
      });
    });

    describe("When 4, 2 and Backspace are typed", () => {
      it("Then the display shows ₱4", async () => {
        await userEvent.setup().keyboard("42{Backspace}");

        expect(display()).toHaveValue("₱4");
      });
    });

    describe("When a comma is typed as the decimal", () => {
      it("Then it is taken as the decimal point", async () => {
        await userEvent.setup().keyboard("3,5");

        expect(display()).toHaveValue("₱3.5");
      });
    });

    describe("When letters are typed", () => {
      it("Then they are ignored", async () => {
        await userEvent.setup().keyboard("abc");

        expect(display()).toHaveValue("₱0");
      });
    });

    describe("When 9 and then Escape are typed", () => {
      it("Then the amount is cleared", async () => {
        await userEvent.setup().keyboard("9{Escape}");

        expect(display()).toHaveValue("₱0");
      });
    });

    describe("When Tab is pressed", () => {
      it("Then focus moves on to the first key instead of being taken by the keypad", async () => {
        await userEvent.setup().tab();

        expect(key("1")).toHaveFocus();
      });
    });
  });
});
