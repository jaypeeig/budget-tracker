import type { HomeFeature } from "./home.types";

export const HERO = {
  title: "Budget Tracker",
  tagline: "Know where your money goes. Set a budget, log what you spend, and stay on plan.",
  primaryAction: { label: "Get started", href: "#features" },
  secondaryAction: {
    label: "View on GitHub",
    href: "https://github.com/jaypeeig/budget-tracker",
  },
} as const;

export const FEATURES: HomeFeature[] = [
  {
    title: "Log expenses",
    description: "Record each purchase in seconds, with a category and a note.",
  },
  {
    title: "Set monthly budgets",
    description: "Give every category a limit and see how much is left.",
  },
  {
    title: "See where it goes",
    description: "Spot the categories that eat your month before they do.",
  },
];
