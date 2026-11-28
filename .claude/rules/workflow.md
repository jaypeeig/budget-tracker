# Workflow

Every change, however small, goes through a branch and a pull request to `main`. `main` requires the `check` CI job.

1. Branch from an updated `main`: `feat/`, `fix/`, `chore/` or `docs/` plus a short name.
2. Small, focused commits, one concern each (the `committer` agent follows this).
3. `pnpm verify` must pass: lint (including every `jsx-a11y` rule), format, typecheck, tests, build and the WCAG 2.2 AA scan (`pnpm a11y`). The pre-push hook runs it, and CI runs the same checks.
4. Open the PR with the `pr-creator` agent. The description has only three sections: Summary, Breaking changes (`None` if none), Screenshots (`No UI change` if none).
5. Merge only when the user says so. Use rebase merge so the small commits stay in history.

The `feature-builder` agent runs steps 1 to 4 end to end for one change.
