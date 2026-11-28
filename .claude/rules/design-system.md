---
paths:
  - "src/**/*.tsx"
  - "src/app/globals.css"
---

# Design system

Calm, spacious, cool blues on white, with slate neutrals. Modelled on the public colour and type guidance of a university style guide. Take the principles, not the identity: **never add that university's name, logo, coat of arms or licensed fonts, and never imply any affiliation.** Their name and marks are reserved for University business.

## Tokens (`src/app/globals.css`)

Use the role tokens (`bg-primary`, `text-muted-foreground`, `border-input`). No hex colours or Tailwind palette colours inside components.

| Role                                 | Colour                                | Use                                            |
| ------------------------------------ | ------------------------------------- | ---------------------------------------------- |
| `--foreground`                       | Slate 4 `#232830`                     | Text on white. Never pure black.               |
| `--primary` / `--primary-foreground` | Dark blue `#133844` / white           | Main buttons and actions.                      |
| `--accent` / `--accent-foreground`   | Blue `#8ee8d8` / dark blue            | The prominent colour: hero panels, highlights. |
| `--secondary`                        | Light blue `#d1f9f1`                  | Quiet surfaces. Text on it is dark blue.       |
| `--muted` / `--muted-foreground`     | Slate 1 `#eceef1` / Slate 3 `#546072` | Hints, descriptions.                           |
| `--input`                            | Slate 3                               | Field borders (3:1 against the page).          |
| `--border`                           | Slate 2 `#b5bdc8`                     | Decoration only, not field boundaries.         |
| `--ring`                             | Dark blue                             | Keyboard focus. Warm blue fails 3:1 on white.  |
| `--destructive`                      | `#dd3025`                             | Error text on white (4.6:1).                   |

## Rules

- Blue text on white is not allowed. White text on the light accent blue is not allowed: use dark blue on it.
- Typeface: Open Sans (400, 600, 700) via `next/font`, headings bold. The University's own headline face is licensed and not used.
- Text is at least 16px (`text-base` or larger) with 140% leading. Do not use `text-sm` or `text-xs` for content.
- Left-align text. Centre only short text of three lines or fewer. No justified or right-aligned text.
- Bold is for headings. Do not bold running text for emphasis. Links are underlined.
- Leave generous white space. One accent per screen, not a rainbow.
- Interactive targets are at least 40px tall. `Button` only has the sizes `default`, `lg` and `icon` for that reason: do not add smaller ones.

## Enforced by

`src/design/design-tokens.test.ts` reads `globals.css` and fails if any text token drops under 4.5:1, or any field border or focus ring under 3:1, in the light or dark theme. `pnpm a11y` and the `jsx-a11y` lint rules cover the rest of WCAG 2.2 AA. Type size, alignment and the no-logo rule are review conventions.
