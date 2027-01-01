import { describe, expect, it } from "vitest";

import {
  formatEntry,
  keyFromKeyboard,
  MAX_INTEGER_DIGITS,
  pressKey,
  toAmountText,
} from "./amount-entry";

describe("pressKey", () => {
  describe("Given nothing typed yet", () => {
    describe("When 5 is pressed", () => {
      it("Then the amount is 5", () => {
        expect(pressKey("", "5")).toBe("5");
      });
    });

    describe("When the decimal point is pressed", () => {
      it("Then the amount is 0.", () => {
        expect(pressKey("", ".")).toBe("0.");
      });
    });

    describe("When delete is pressed", () => {
      it("Then the amount stays empty", () => {
        expect(pressKey("", "backspace")).toBe("");
      });
    });
  });

  describe("Given the amount is 0", () => {
    describe("When 0 is pressed again", () => {
      it("Then it stays 0, with no leading zeros", () => {
        expect(pressKey("0", "0")).toBe("0");
      });
    });

    describe("When 7 is pressed", () => {
      it("Then the 0 is replaced: 7", () => {
        expect(pressKey("0", "7")).toBe("7");
      });
    });

    describe("When the decimal point is pressed", () => {
      it("Then the amount is 0.", () => {
        expect(pressKey("0", ".")).toBe("0.");
      });
    });
  });

  describe("Given the amount is 15", () => {
    describe("When 0 is pressed", () => {
      it("Then the amount is 150", () => {
        expect(pressKey("15", "0")).toBe("150");
      });
    });

    describe("When the decimal point and then 5 are pressed", () => {
      it("Then the amount is 15.5", () => {
        expect(pressKey(pressKey("15", "."), "5")).toBe("15.5");
      });
    });
  });

  describe("Given the amount already has a decimal point", () => {
    describe("When the decimal point is pressed again", () => {
      it("Then nothing changes", () => {
        expect(pressKey("1.5", ".")).toBe("1.5");
      });
    });
  });

  describe("Given the amount already has two decimals", () => {
    describe("When another digit is pressed", () => {
      it("Then nothing changes, so there are never three decimals", () => {
        expect(pressKey("1.25", "9")).toBe("1.25");
      });
    });
  });

  describe("Given the amount already has the most digits allowed before the point", () => {
    describe("When another digit is pressed", () => {
      it("Then nothing changes", () => {
        const full = "1".repeat(MAX_INTEGER_DIGITS);

        expect(pressKey(full, "2")).toBe(full);
      });
    });

    describe("When the decimal point is pressed", () => {
      it("Then the decimals can still be typed", () => {
        const full = "1".repeat(MAX_INTEGER_DIGITS);

        expect(pressKey(pressKey(full, "."), "5")).toBe(`${full}.5`);
      });
    });
  });

  describe("Given the amount is 1500.5", () => {
    describe("When delete is pressed", () => {
      it("Then the last digit goes: 1500.", () => {
        expect(pressKey("1500.5", "backspace")).toBe("1500.");
      });
    });

    describe("When clear is pressed", () => {
      it("Then the amount is empty", () => {
        expect(pressKey("1500.5", "clear")).toBe("");
      });
    });
  });
});

describe("formatEntry", () => {
  describe("Given nothing typed", () => {
    describe("When it is formatted", () => {
      it("Then it shows ₱0", () => {
        expect(formatEntry("")).toBe("₱0");
      });
    });
  });

  describe("Given 1500.5", () => {
    describe("When it is formatted", () => {
      it("Then it has a separator and keeps the digits as typed", () => {
        expect(formatEntry("1500.5")).toBe("₱1,500.5");
      });
    });
  });

  describe("Given 1234567. with the point just typed", () => {
    describe("When it is formatted", () => {
      it("Then the point is still shown", () => {
        expect(formatEntry("1234567.")).toBe("₱1,234,567.");
      });
    });
  });

  describe("Given 999", () => {
    describe("When it is formatted", () => {
      it("Then no separator is added", () => {
        expect(formatEntry("999")).toBe("₱999");
      });
    });
  });
});

describe("toAmountText", () => {
  describe("Given a trailing decimal point", () => {
    describe("When it is converted for the API", () => {
      it("Then the point is dropped", () => {
        expect(toAmountText("12.")).toBe("12");
      });
    });
  });

  describe("Given nothing typed", () => {
    describe("When it is converted for the API", () => {
      it("Then it is 0", () => {
        expect(toAmountText("")).toBe("0");
      });
    });
  });

  describe("Given 0.", () => {
    describe("When it is converted for the API", () => {
      it("Then it is 0", () => {
        expect(toAmountText("0.")).toBe("0");
      });
    });
  });

  describe("Given 1500.50", () => {
    describe("When it is converted for the API", () => {
      it("Then it is unchanged", () => {
        expect(toAmountText("1500.50")).toBe("1500.50");
      });
    });
  });
});

describe("keyFromKeyboard", () => {
  describe("Given the physical key 7", () => {
    describe("When it is mapped", () => {
      it("Then it is the 7 key", () => {
        expect(keyFromKeyboard("7")).toBe("7");
      });
    });
  });

  describe("Given a comma, as many keypads have for the decimal", () => {
    describe("When it is mapped", () => {
      it("Then it is the decimal point", () => {
        expect(keyFromKeyboard(",")).toBe(".");
      });
    });
  });

  describe("Given Backspace", () => {
    describe("When it is mapped", () => {
      it("Then it is delete", () => {
        expect(keyFromKeyboard("Backspace")).toBe("backspace");
      });
    });
  });

  describe("Given Delete", () => {
    describe("When it is mapped", () => {
      it("Then it is clear", () => {
        expect(keyFromKeyboard("Delete")).toBe("clear");
      });
    });
  });

  describe("Given Escape", () => {
    describe("When it is mapped", () => {
      it("Then it is left alone, so it can close the dialog", () => {
        expect(keyFromKeyboard("Escape")).toBeNull();
      });
    });
  });

  describe("Given Tab", () => {
    describe("When it is mapped", () => {
      it("Then it is left alone, so the keyboard can still move focus", () => {
        expect(keyFromKeyboard("Tab")).toBeNull();
      });
    });
  });

  describe("Given Enter", () => {
    describe("When it is mapped", () => {
      it("Then it is left alone, so the form can still submit", () => {
        expect(keyFromKeyboard("Enter")).toBeNull();
      });
    });
  });

  describe("Given a letter", () => {
    describe("When it is mapped", () => {
      it("Then it is ignored", () => {
        expect(keyFromKeyboard("a")).toBeNull();
      });
    });
  });
});
