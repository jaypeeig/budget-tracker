# Workflow

Every change, however small, goes through a branch and a pull request to `main`. `main` requires the `check` CI job.

1. Branch from an updated `main`: `feat/`, `fix/`, `chore/` or `docs/` plus a short name.
2. Small, focused commits, one concern each (the `committer` agent follows this).
3. Update the docs in the same PR as the change that makes them stale (the `docs-hygiene` skill). `pnpm verify` must pass: lint (including every `jsx-a11y` rule), docs check, format, typecheck, tests, build and the WCAG 2.2 AA scan (`pnpm a11y`). The pre-push hook runs it, and CI runs the same checks.
4. Open the PR with the `pr-creator` agent. The description has only three sections: Summary, Breaking changes (`None` if none), Screenshots (`No UI change` if none).
5. Merge only when the user says so, once CI has passed on the latest commit. Use rebase merge so the small commits stay in history.
6. After a merge, check CI on `main` and the production deploy. A failed production build leaves the previous deployment live: read why with `vercel inspect <url> --logs`.

Never force-push `main`. Never change Vercel settings, run destructive commands or enter secrets without the user's approval; see `deployment.md`.

The `feature-builder` agent runs steps 1 to 4 end to end for one change.
