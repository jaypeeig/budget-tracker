import { describe, expect, it } from "vitest";

import { formatMoney, minorToInput } from "./money";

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
