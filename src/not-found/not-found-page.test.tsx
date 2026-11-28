import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";

import { NotFoundPage } from "./not-found-page";
import { NOT_FOUND } from "./not-found.content";

describe("NotFoundPage", () => {
  describe("Given a visitor lands on a page that does not exist", () => {
    beforeEach(() => {
      render(<NotFoundPage />);
    });

    describe("When the page is shown", () => {
      it("Then the heading says the page is over budget", () => {
        expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(NOT_FOUND.title);
      });

      it("Then it offers a way back home", () => {
        expect(screen.getByRole("link", { name: NOT_FOUND.home.label })).toHaveAttribute(
          "href",
          "/",
        );
      });

      it("Then it offers the sign-in page", () => {
        expect(screen.getByRole("link", { name: NOT_FOUND.signIn.label })).toHaveAttribute(
          "href",
          "/login",
        );
      });

      it("Then it starts with the first excuse", () => {
        expect(screen.getByText(NOT_FOUND.excuses[0])).toBeInTheDocument();
      });

      it("Then it reassures them that their real budget is safe", () => {
        expect(screen.getByText(NOT_FOUND.reassurance)).toBeInTheDocument();
      });
    });
  });
});
