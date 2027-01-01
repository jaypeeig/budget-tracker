import { describe, expect, it } from "vitest";

import { formatMoney, minorToInput, parseAmountToMinor } from "./money";

describe("formatMoney", () => {
  describe("Given 150050 centavos in PHP", () => {
    describe("When it is formatted", () => {
      it("Then it shows pesos with a separator and two decimals", () => {
        expect(formatMoney(150_050, "PHP")).toBe("₱1,500.50");
      });
    });
  });
});

describe("minorToInput", () => {
  describe("Given 150050 centavos", () => {
    describe("When it is shown in the amount field", () => {
      it("Then it reads 1500.50", () => {
        expect(minorToInput(150_050)).toBe("1500.50");
      });
    });
  });

  describe("Given 5 centavos", () => {
    describe("When it is shown in the amount field", () => {
      it("Then it keeps the leading zero: 0.05", () => {
        expect(minorToInput(5)).toBe("0.05");
      });
    });
  });

  describe("Given zero", () => {
    describe("When it is shown in the amount field", () => {
      it("Then it reads 0.00", () => {
        expect(minorToInput(0)).toBe("0.00");
      });
    });
  });
});

describe("parseAmountToMinor", () => {
  describe("Given an amount with thousands separators and one decimal", () => {
    describe("When it is parsed", () => {
      it("Then it returns centavos", () => {
        expect(parseAmountToMinor("1,500.5")).toBe(150_050);
      });
    });
  });

  describe("Given a number from JSON", () => {
    describe("When it is parsed", () => {
      it("Then it returns centavos without floating point error", () => {
        expect(parseAmountToMinor(0.29)).toBe(29);
      });
    });
  });

  describe("Given a whole amount", () => {
    describe("When it is parsed", () => {
      it("Then it returns that many whole pesos in centavos", () => {
        expect(parseAmountToMinor("1500")).toBe(150_000);
      });
    });
  });

  describe("Given a negative amount", () => {
    describe("When it is parsed", () => {
      it("Then it throws STARTING_BALANCE_INVALID", () => {
        expect(() => parseAmountToMinor("-5")).toThrow(/cannot be negative/);
      });
    });
  });

  describe("Given three decimals", () => {
    describe("When it is parsed", () => {
      it("Then it throws instead of rounding", () => {
        expect(() => parseAmountToMinor("1.005")).toThrow(/two decimals/);
      });
    });
  });

  describe("Given text that is not an amount", () => {
    describe("When it is parsed", () => {
      it("Then it throws", () => {
        expect(() => parseAmountToMinor("abc")).toThrow(/two decimals/);
      });
    });
  });

  describe("Given an empty string", () => {
    describe("When it is parsed", () => {
      it("Then it throws that the amount is missing", () => {
        expect(() => parseAmountToMinor("  ")).toThrow(/missing/);
      });
    });
  });
});
