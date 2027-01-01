/** At most 12 digits before the point and 2 after: the same limits the API accepts. */
export const MAX_INTEGER_DIGITS = 12;
export const MAX_DECIMALS = 2;

export type EntryKey =
  | "0"
  | "1"
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "."
  | "backspace"
  | "clear";

const DIGIT = /^[0-9]$/;

/**
 * Applies one key press to the amount typed so far, as text ("1500.5"). Presses that would break
 * a rule do nothing: no second point, no third decimal, no leading zeros, no 13th digit.
 */
export function pressKey(current: string, key: EntryKey): string {
  if (key === "clear") return "";
  if (key === "backspace") return current.slice(0, -1);
  if (key === ".") {
    if (current.includes(".")) return current;
    return current === "" ? "0." : `${current}.`;
  }
  if (!DIGIT.test(key)) return current;

  const [whole, decimals] = current.split(".");
  if (decimals !== undefined) {
    return decimals.length >= MAX_DECIMALS ? current : current + key;
  }
  if (whole === "" || whole === "0") return key;
  return (whole ?? "").length >= MAX_INTEGER_DIGITS ? current : current + key;
}

/** What the display shows: the peso sign, thousands separators, and the digits exactly as typed. */
export function formatEntry(entry: string): string {
  const [whole = "", decimals] = entry.split(".");
  const grouped = (whole === "" ? "0" : whole).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  return decimals === undefined ? `₱${grouped}` : `₱${grouped}.${decimals}`;
}

/** The typed text as an amount the API accepts: nothing becomes 0 and a trailing point is dropped. */
export function toAmountText(entry: string): string {
  const trimmed = entry.endsWith(".") ? entry.slice(0, -1) : entry;
  return trimmed === "" ? "0" : trimmed;
}

/**
 * Maps a physical key to a keypad key, or null for keys the keypad leaves alone: Tab, Enter and
 * Escape keep moving focus, pressing buttons and closing the dialog.
 */
export function keyFromKeyboard(key: string): EntryKey | null {
  if (DIGIT.test(key)) return key as EntryKey;
  if (key === "." || key === ",") return ".";
  if (key === "Backspace") return "backspace";
  if (key === "Delete") return "clear";
  return null;
}
