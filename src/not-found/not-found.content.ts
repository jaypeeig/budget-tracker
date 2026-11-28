export const NOT_FOUND = {
  title: "404: This page is over budget",
  intro: "We checked every category, every receipt and the back of the couch. It is not here.",
  excusesLabel: "Why it is missing",
  nextExcuseLabel: "Another excuse",
  home: { label: "Back to home", href: "/" },
  signIn: { label: "Sign in", href: "/login" },
  reassurance: "Your real budget is safe. Only this page went missing.",
  excuses: [
    "It was cut in the last round of savings.",
    "It was filed under miscellaneous, where all lost things end up.",
    "It had such a great return that it never came back.",
    "It was a one-time expense and has already been forgotten.",
    "It is still waiting for the refund to clear.",
    "Compound interest took it. Give it a few years.",
    "Inflation made it too expensive to keep.",
    "It went on a spree and nobody can find the receipts.",
  ],
} as const;
