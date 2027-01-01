import { StartingBalanceInvalidError } from "@/errors/app-error";

const FORMATTERS = new Map<string, Intl.NumberFormat>();

/** 150050 centavos in PHP becomes "₱1,500.50". For display only: never do arithmetic on the result. */
export function formatMoney(minor: number, currency: string): string {
  let formatter = FORMATTERS.get(currency);
  if (!formatter) {
    formatter = new Intl.NumberFormat("en-PH", { style: "currency", currency });
    FORMATTERS.set(currency, formatter);
  }
  return formatter.format(minor / 100);
}

/** 150050 becomes "1500.50", the way the amount field shows it. Integer maths, no float. */
export function minorToInput(minor: number): string {
  const cents = String(minor % 100).padStart(2, "0");
  return `${Math.floor(minor / 100)}.${cents}`;
}

const AMOUNT = /^\d{1,12}(\.\d{1,2})?$/;

/**
 * "1,500.5" or 1500.5 become 150050 centavos. Only digits with at most two decimals pass, so
 * there is no float arithmetic and no silent rounding.
 */
export function parseAmountToMinor(value: unknown): number {
  if (typeof value !== "string" && typeof value !== "number") {
    throw new StartingBalanceInvalidError("it is missing");
  }
  const text = String(value).replace(/[\s,]/g, "");
  if (text === "") throw new StartingBalanceInvalidError("it is missing");
  if (text.startsWith("-")) throw new StartingBalanceInvalidError("it cannot be negative");
  if (!AMOUNT.test(text)) {
    throw new StartingBalanceInvalidError(
      "use digits with at most two decimals and up to 12 digits before the point",
    );
  }
  const [whole, cents = ""] = text.split(".");
  return Number(whole) * 100 + Number(cents.padEnd(2, "0"));
}
