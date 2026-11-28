// @vitest-environment node
import { readFileSync } from "node:fs";

import { describe, expect, it } from "vitest";

import { contrast, readTokens, resolveColor } from "./design-tokens";

const CSS = readFileSync("src/app/globals.css", "utf8");
const LIGHT = readTokens(CSS, ":root");
const DARK = { ...LIGHT, ...readTokens(CSS, ".dark") };

/** [text token, background token]: body text needs 4.5:1 (WCAG 1.4.3). */
const TEXT_PAIRS = [
  ["foreground", "background"],
  ["card-foreground", "card"],
  ["primary-foreground", "primary"],
  ["secondary-foreground", "secondary"],
  ["accent-foreground", "accent"],
  ["muted-foreground", "background"],
  ["muted-foreground", "muted"],
  ["destructive", "background"],
] as const;

/** [boundary token, background token]: field borders and focus rings need 3:1 (WCAG 1.4.11). */
const BOUNDARY_PAIRS = [
  ["input", "background"],
  ["input", "card"],
  ["ring", "background"],
] as const;

describe("design tokens, light theme", () => {
  describe("Given each text colour and the surface it sits on", () => {
    describe("When their contrast is measured", () => {
      it.each(TEXT_PAIRS)("Then --%s on --%s is at least 4.5:1", (text, surface) => {
        expect(
          contrast(resolveColor(LIGHT, text), resolveColor(LIGHT, surface)),
        ).toBeGreaterThanOrEqual(4.5);
      });
    });
  });

  describe("Given each field border and focus ring and the surface it sits on", () => {
    describe("When their contrast is measured", () => {
      it.each(BOUNDARY_PAIRS)("Then --%s on --%s is at least 3:1", (boundary, surface) => {
        expect(
          contrast(resolveColor(LIGHT, boundary), resolveColor(LIGHT, surface)),
        ).toBeGreaterThanOrEqual(3);
      });
    });
  });
});

describe("design tokens, dark theme", () => {
  describe("Given each text colour and the surface it sits on", () => {
    describe("When their contrast is measured", () => {
      it.each(TEXT_PAIRS)("Then --%s on --%s is at least 4.5:1", (text, surface) => {
        expect(
          contrast(resolveColor(DARK, text), resolveColor(DARK, surface)),
        ).toBeGreaterThanOrEqual(4.5);
      });
    });
  });

  describe("Given each field border and focus ring and the surface it sits on", () => {
    describe("When their contrast is measured", () => {
      it.each(BOUNDARY_PAIRS)("Then --%s on --%s is at least 3:1", (boundary, surface) => {
        expect(
          contrast(resolveColor(DARK, boundary), resolveColor(DARK, surface)),
        ).toBeGreaterThanOrEqual(3);
      });
    });
  });
});
