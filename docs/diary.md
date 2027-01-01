# Project diary

A short log of what was done and what comes next. Newest entry first. Add an entry when a feature merges.

## Next steps

Each one is a separate branch and pull request.

1. **Fix the user flow.** Today a signed-in person lands on `/app`, which is only the accounts page. The journey needs to read clearly from the first visit to sign-out:
   - Landing page: show "Go to my accounts" instead of Sign in / Register when a session exists.
   - `/login` and `/register`: when already signed in, send an approved user to `/app`, a pending user to `/pending`, and an admin to `/admin`.
   - After sign-in, register and password reset, end on the right page for that person, not a dead end.
   - A person who disables, signs out or loses approval must not see a stale page (check back and forward navigation).
   - Add a persona test in `pnpm a11y` for each step.
2. **Navigation bar for signed-in pages.** One shared header (a `nav` landmark) on `/app` and the pages that follow:
   - Brand link to `/app`.
   - Link to **Wallets** (the accounts page; rename "Your accounts" to "Wallets" in headings and titles to match).
   - The person's name and a **Sign out** button, visible on every signed-in page (today Sign out is repeated inside each page).
   - Collapses to a menu on a phone, 40px targets, visible focus, current page marked with `aria-current="page"`.
   - Signed-out pages keep **Sign in** and **Register** links.
   - Admins also get an **Admin** link.
3. **Account login and sign-out.**
   - Sign out from the shared header, with focus and the page landing sensibly after it.
   - Show who is signed in (name, and email in the menu).
   - Decide whether a "switch account" or "manage my account" page is needed (change name, change password).
4. **Merge the keypad** (PR #49) when approved.
5. **Transactions and categories** (plan milestone M2), after the flow and navigation are settled.
6. **Housekeeping.** Remove the unused Supabase Marketplace integration from the Vercel project (the free plan pauses it and it broke deploys once).

## Entries

### Amount keypad modal (PR #49, open)

- The starting balance opens a keypad in a modal: a bottom sheet on phones, a centred dialog on desktop.
- The amount is set as keys are pressed, so Done, Escape and a click outside all keep it.
- Opens on tap, click, Enter or Space, not on plain focus, to meet WCAG 3.2.1.
- The accessibility scan now opens the modal in the add and edit forms.
- Possible follow-up: operator keys (+ − × ÷) for sums.

### Money accounts (PR #48, merged)

- Types Debit (cash on hand) and Credit (money you owe); name; optional account number; templates On hand, GCash, Maya, GoTyme, BPI, UnionBank, BDO, Maribank; starting balance in PHP as whole centavos.
- A card in the template's colour shows the template (upper left), name and number (upper right) and balance (lower left).
- Add, list, edit, delete. A new user sees the add form until they have an account. Names are unique per user, ignoring case.

### Security report in CI (PR #47, merged)

- A separate workflow builds a CycloneDX SBOM with Syft, scans it with Grype and writes a detailed report to the run summary. It fails on a critical vulnerability.

### Deploy fix

- Production deploys failed with "Resource provisioning failed" because the Supabase Marketplace project was paused. Once it was back up, a redeploy worked.
- Twenty unused integration variables were removed from Vercel with approval. It did not fix the failure, but they were orphaned.

### Product plan

- The plan mimics the Tarsi budget tracker (only its public pages are known). Milestones: M1 accounts, M2 transactions, M3 budgets, M4 dashboard, M5 recurring, M6 goals and debts, M7 import and export, M8 currency and profiles, M9 sharing, M10 polish.
