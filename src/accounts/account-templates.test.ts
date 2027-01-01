import { describe, expect, it } from "vitest";

import { contrast } from "@/design/design-tokens";

import { TEMPLATE_LOOKS } from "./account-templates";
import { ACCOUNT_TEMPLATES, templatesFor } from "./accounts.types";

describe("template card colours", () => {
  describe("Given every template's text placed on its background", () => {
    describe("When the contrast is measured", () => {
      it("Then no template is below 4.5:1", () => {
        const tooLow = ACCOUNT_TEMPLATES.filter((template) => {
          const { background, foreground } = TEMPLATE_LOOKS[template];
          return contrast(background, foreground) < 4.5;
        });

        expect(tooLow).toEqual([]);
      });
    });
  });
});

describe("templatesFor", () => {
  describe("Given a debit account", () => {
    describe("When the templates are listed", () => {
      it("Then every template is offered, On hand first", () => {
        expect(templatesFor("debit")).toEqual([...ACCOUNT_TEMPLATES]);
      });
    });
  });

  describe("Given a credit account", () => {
    describe("When the templates are listed", () => {
      it("Then On hand is left out", () => {
        expect(templatesFor("credit")).not.toContain("on-hand");
      });
    });
  });
});
