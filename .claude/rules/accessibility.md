# Accessibility: WCAG 2.2 AA

Every page must meet WCAG 2.2 level AA. `pnpm a11y` (axe-core in Chromium) scans every static route in `src/app` at desktop and mobile sizes, in light and dark mode, against the `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa` and `wcag22aa` rules. It fails the pre-push hook (`pnpm verify`) and the CI `check` job, so a violation blocks the PR.

## Enforced by

- `pnpm lint`: every `jsx-a11y` rule is an error (`.oxlintrc.json`), so missing `alt`, unlabeled controls, positive `tabindex`, click handlers on divs and the like fail while you write the code.
- `pnpm a11y`: axe-core scan of the built app, described above. It also seeds a throwaway database and signs in as a pending user, an approved user and the admin, so `/pending`, `/app` and `/admin` are scanned as the people who see them. A visible label must be part of a control's accessible name (WCAG 2.5.3): `aria-label="Approve Pat"` on a button that says Approve.
- Pre-push hook and the CI `check` job run both, on every PR and every push to `main`.

## Build to these

- Use native elements: `button` for actions, `a` for navigation, `label` tied to every input. One `h1` per page, headings in order, one `main` landmark.
- Text contrast at least 4.5:1 (3:1 for large text and UI borders). Never convey meaning by colour alone.
- A form field's border needs 3:1 against the page (WCAG 1.4.11). axe does not check it, so look at the screenshot. The shadcn `--input` token is set to meet it; keep it that way.
- Click and tap targets at least 24 by 24 CSS px, or spaced so a 24px circle around each does not overlap another target (WCAG 2.5.8).
- Everything works by keyboard, with a visible focus ring that nothing covers (2.4.7, 2.4.11). Do not remove outlines without a replacement.
- Images have `alt` (empty `alt=""` when decorative). Icon-only controls have an accessible name.
- Set `lang` on `<html>` and a unique `<title>` per page.
- Layouts reflow at 320px width with no horizontal scroll, and survive 200% zoom.
- Link text makes sense out of context. No "click here".

## What the check does not cover

Automated rules find about a third of WCAG problems. Review by hand: keyboard order and traps, meaningful `alt` text, error messages and instructions in forms, motion and timing, screen-reader announcements. Run the keyboard through any new interactive feature before opening the PR.

A new public route is picked up automatically. A new route behind sign-in needs a persona in `PERSONAS` in `scripts/check-a11y.mjs`. A persona can also list `views`: buttons pressed one at a time (from a fresh page load) so the scan covers the state they open, such as an add or edit form. Sign-in is rate limited, so personas sign in one after another. Dynamic routes (`[param]`) are not scanned yet.
