import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { AccountCard } from "./account-card";

describe("AccountCard", () => {
  describe("Given a saved GCash debit account with an account number", () => {
    function renderCard() {
      return render(
        <AccountCard
          variant="heading"
          template="gcash"
          name="My GCash"
          accountNumber="0917 123 4567"
          type="debit"
          balance="₱250.50"
        />,
      );
    }

    describe("When it is shown", () => {
      it("Then the account name is a level 2 heading", () => {
        renderCard();

        expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("My GCash");
      });

      it("Then the template name is on the card", () => {
        renderCard();

        expect(screen.getByText("GCash")).toBeInTheDocument();
      });

      it("Then the account number is on the card", () => {
        renderCard();

        expect(screen.getByText("0917 123 4567")).toBeInTheDocument();
      });

      it("Then the balance is labelled Available balance", () => {
        renderCard();

        expect(screen.getByText("Available balance")).toBeInTheDocument();
      });

      it("Then the amount is shown", () => {
        renderCard();

        expect(screen.getByText("₱250.50")).toBeInTheDocument();
      });

      it("Then the card is blue with white text", () => {
        const { container } = renderCard();

        expect(container.firstElementChild).toHaveStyle({
          backgroundColor: "#0B5FD0",
          color: "#FFFFFF",
        });
      });
    });
  });

  describe("Given a credit card", () => {
    describe("When it is shown", () => {
      it("Then the balance is labelled Amount owed", () => {
        render(
          <AccountCard
            variant="heading"
            template="bpi"
            name="BPI Gold"
            accountNumber={null}
            type="credit"
            balance="₱5,000.00"
          />,
        );

        expect(screen.getByText("Amount owed")).toBeInTheDocument();
      });
    });
  });

  describe("Given an account with no account number", () => {
    describe("When it is shown", () => {
      it("Then only the name sits in the upper right", () => {
        render(
          <AccountCard
            variant="heading"
            template="maya"
            name="Maya"
            accountNumber={null}
            type="debit"
            balance="₱0.00"
          />,
        );

        expect(screen.queryByText(/\d{4}/)).not.toBeInTheDocument();
      });
    });
  });

  describe("Given the live preview above the form", () => {
    function renderPreview() {
      return render(
        <AccountCard
          variant="preview"
          template="unionbank"
          name=""
          accountNumber={null}
          type="debit"
          balance="₱0.00"
        />,
      );
    }

    describe("When it is shown", () => {
      it("Then it is hidden from screen readers, because the fields say the same", () => {
        const { container } = renderPreview();

        expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
      });

      it("Then it adds no heading to the page", () => {
        renderPreview();

        expect(screen.queryByRole("heading", { hidden: true })).not.toBeInTheDocument();
      });

      it("Then an empty name shows a placeholder", () => {
        renderPreview();

        expect(screen.getByText("Account name")).toBeInTheDocument();
      });

      it("Then the orange card has near-black text", () => {
        const { container } = renderPreview();

        expect(container.firstElementChild).toHaveStyle({
          backgroundColor: "#F5841F",
          color: "#1A1A1A",
        });
      });
    });
  });

  describe("Given no template chosen yet", () => {
    describe("When the preview is shown", () => {
      it("Then it asks to choose a template", () => {
        render(
          <AccountCard
            variant="preview"
            template={null}
            name="Wallet"
            accountNumber={null}
            type="debit"
            balance="₱0.00"
          />,
        );

        expect(screen.getByText("Choose a template")).toBeInTheDocument();
      });
    });
  });
});
