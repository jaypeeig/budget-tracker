import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import Home from "./page";

describe("Home page", () => {
  describe("Given the home page is rendered", () => {
    beforeEach(() => {
      render(<Home />);
    });

    describe("When the page loads", () => {
      it("Then it shows a main landmark", () => {
        expect(screen.getByRole("main")).toBeInTheDocument();
      });

      it("Then it shows a level 1 heading", () => {
        expect(screen.getByRole("heading", { level: 1 })).toBeInTheDocument();
      });
    });
  });
});
