import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { HomePage } from "./home-page";
import { FEATURES, HERO } from "./home.content";

describe("HomePage", () => {
  describe("Given the home page is rendered", () => {
    beforeEach(() => {
      render(<HomePage />);
    });

    describe("When the page loads", () => {
      it("Then it shows the product name as the level 1 heading", () => {
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(HERO.title);
      });

      it("Then it links the primary action to the features section", () => {
        expect(screen.getByRole("link", { name: HERO.primaryAction.label })).toHaveAttribute(
          "href",
          HERO.primaryAction.href,
        );
      });

      it("Then it links the secondary action to the repository", () => {
        expect(screen.getByRole("link", { name: HERO.secondaryAction.label })).toHaveAttribute(
          "href",
          HERO.secondaryAction.href,
        );
      });

      it.each(FEATURES)("Then it shows the $title feature", ({ title }) => {
        expect(screen.getByText(title)).toBeInTheDocument();
      });
    });
  });
});
