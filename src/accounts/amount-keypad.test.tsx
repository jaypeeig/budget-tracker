import { render, screen, waitFor, within } from "@testing-library/react";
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

const field = () => screen.getByRole("button", { name: /^Starting balance \(PHP\)/ });
const dialog = () => screen.getByRole("dialog", { name: "Starting balance (PHP)" });
const key = (name: string) => within(dialog()).getByRole("button", { name });
const display = () => within(dialog()).getByRole("status");

async function openKeypad() {
  await userEvent.setup().click(field());
}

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

  describe("Given the amount field before anyone touches it", () => {
    beforeEach(() => {
      render(<Harness />);
    });

    describe("When the page is shown", () => {
      it("Then the field shows ₱0", () => {
        expect(field()).toHaveTextContent("₱0");
      });

      it("Then the keypad is not open", () => {
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });

      it("Then the field says it opens a dialog", () => {
        expect(field()).toHaveAttribute("aria-haspopup", "dialog");
      });

      it("Then the hint is attached to the field", () => {
        expect(field()).toHaveAccessibleDescription("In pesos.");
      });
    });

    describe("When the field only receives keyboard focus", () => {
      it("Then the keypad does not open, so tabbing through a form is not interrupted", async () => {
        await userEvent.setup().tab();

        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });
    });

    describe("When the field is clicked", () => {
      beforeEach(openKeypad);

      it("Then the keypad opens as a dialog named after the field", () => {
        expect(dialog()).toBeInTheDocument();
      });

      it("Then it has the digits 0 to 9, a decimal point, delete, clear and done", () => {
        expect(
          within(dialog())
            .getAllByRole("button")
            .map((button) => button.textContent),
        ).toEqual([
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
          "Done",
        ]);
      });

      it("Then keyboard focus moves to Done, so typing digits and pressing Enter finishes", async () => {
        await waitFor(() => expect(key("Done")).toHaveFocus());
      });

      it("Then the display starts at ₱0", () => {
        expect(display()).toHaveTextContent("₱0");
      });
    });

    describe("When the field is activated with the Enter key", () => {
      it("Then the keypad opens", async () => {
        const user = userEvent.setup();
        await user.tab();
        await user.keyboard("{Enter}");

        expect(dialog()).toBeInTheDocument();
      });
    });

    describe("When the field is activated with the Space key", () => {
      it("Then the keypad opens", async () => {
        const user = userEvent.setup();
        await user.tab();
        await user.keyboard(" ");

        expect(dialog()).toBeInTheDocument();
      });
    });
  });

  describe("Given the keypad is open", () => {
    beforeEach(async () => {
      render(<Harness />);
      await openKeypad();
    });

    describe("When 1, 5, 0, 0, a point and 5 are pressed", () => {
      beforeEach(async () => {
        await press("1", "5", "0", "0", "Decimal point", "5");
      });

      it("Then the display shows ₱1,500.5", () => {
        expect(display()).toHaveTextContent("₱1,500.5");
      });

      it("Then the parent was told the amount as plain text", () => {
        expect(changes).toHaveBeenLastCalledWith("1500.5");
      });
    });

    describe("When the point is pressed first", () => {
      it("Then the display shows ₱0.", async () => {
        await press("Decimal point");

        expect(display()).toHaveTextContent("₱0.");
      });
    });

    describe("When three decimals are typed", () => {
      it("Then the third is ignored", async () => {
        await press("1", "Decimal point", "2", "5", "9");

        expect(display()).toHaveTextContent("₱1.25");
      });
    });

    describe("When 0 is pressed twice and then 7", () => {
      it("Then there are no leading zeros: ₱7", async () => {
        await press("0", "0", "7");

        expect(display()).toHaveTextContent("₱7");
      });
    });

    describe("When 4, 2 and Delete are pressed", () => {
      it("Then the last digit goes: ₱4", async () => {
        await press("4", "2", "Delete last digit");

        expect(display()).toHaveTextContent("₱4");
      });
    });

    describe("When 9 and then Clear are pressed", () => {
      it("Then the display shows ₱0 again", async () => {
        await press("9", "Clear amount");

        expect(display()).toHaveTextContent("₱0");
      });
    });

    describe("When digits are typed on a physical keyboard", () => {
      it("Then the display follows them", async () => {
        await userEvent.setup().keyboard("42");

        expect(display()).toHaveTextContent("₱42");
      });
    });

    describe("When Backspace is typed after 4 and 2", () => {
      it("Then the last digit goes", async () => {
        await userEvent.setup().keyboard("42{Backspace}");

        expect(display()).toHaveTextContent("₱4");
      });
    });

    describe("When a comma is typed as the decimal", () => {
      it("Then it is taken as the decimal point", async () => {
        await userEvent.setup().keyboard("3,5");

        expect(display()).toHaveTextContent("₱3.5");
      });
    });

    describe("When letters are typed", () => {
      it("Then they are ignored", async () => {
        await userEvent.setup().keyboard("abc");

        expect(display()).toHaveTextContent("₱0");
      });
    });

    describe("When Delete is typed after a 9", () => {
      it("Then the amount is cleared", async () => {
        await userEvent.setup().keyboard("9{Delete}");

        expect(display()).toHaveTextContent("₱0");
      });
    });
  });

  describe("Given an amount of 125 was keyed in", () => {
    beforeEach(async () => {
      render(<Harness />);
      await openKeypad();
      await press("1", "2", "5");
    });

    describe("When Done is pressed", () => {
      beforeEach(async () => {
        await press("Done");
      });

      it("Then the keypad closes", () => {
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });

      it("Then the field shows the amount that was set", () => {
        expect(field()).toHaveTextContent("₱125");
      });

      it("Then keyboard focus returns to the field", () => {
        expect(field()).toHaveFocus();
      });
    });

    describe("When Escape is pressed", () => {
      beforeEach(async () => {
        await userEvent.setup().keyboard("{Escape}");
      });

      it("Then the keypad closes", () => {
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      });

      it("Then the amount is still set, because closing keeps it", () => {
        expect(field()).toHaveTextContent("₱125");
      });
    });
  });

  describe("Given the keypad is open and the person types on a physical keyboard", () => {
    describe("When they type 1, 2, 5 and press Enter", () => {
      it("Then Done is pressed for them and the amount is set", async () => {
        render(<Harness />);
        await openKeypad();
        await waitFor(() => expect(key("Done")).toHaveFocus());
        await userEvent.setup().keyboard("125{Enter}");

        expect(field()).toHaveTextContent("₱125");
      });
    });
  });

  describe("Given a saved amount of 1500.5", () => {
    describe("When the keypad is opened again", () => {
      it("Then the display shows the amount so it can be changed", async () => {
        render(<Harness start="1500.5" />);
        await openKeypad();

        expect(display()).toHaveTextContent("₱1,500.5");
      });
    });
  });
});
