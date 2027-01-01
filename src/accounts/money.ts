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
