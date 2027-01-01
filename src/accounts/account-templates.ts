import type { AccountTemplate } from "./accounts.types";

export type TemplateLook = {
  /** The card's background. */
  background: string;
  /** Text on the card. Each pair is at least 4.5:1 (checked in account-templates.test.ts). */
  foreground: string;
};

/**
 * Card colours, one per template. These are the wallets' and banks' own colours, so they are
 * data here and not design-system tokens. The card keeps them in light and dark mode.
 */
export const TEMPLATE_LOOKS: Record<AccountTemplate, TemplateLook> = {
  "on-hand": { background: "#0F6B3F", foreground: "#FFFFFF" },
  gcash: { background: "#0B5FD0", foreground: "#FFFFFF" },
  maya: { background: "#111111", foreground: "#FFFFFF" },
  gotyme: { background: "#00707D", foreground: "#FFFFFF" },
  bpi: { background: "#B3121F", foreground: "#FFFFFF" },
  // Orange is too light for white text, so the text on it is near black.
  unionbank: { background: "#F5841F", foreground: "#1A1A1A" },
  bdo: { background: "#0A2F6B", foreground: "#FFFFFF" },
  maribank: { background: "#6A1B9A", foreground: "#FFFFFF" },
};
