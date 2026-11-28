#!/usr/bin/env bash
# Usage: scripts/publish-screenshots.sh <screenshot-dir> <key>
# Pushes <dir>/*.png to the orphan branch `pr-assets` under <key>/ and prints one
# commit-pinned raw URL per image. Uses a temp worktree, so the working tree is untouched.
set -euo pipefail

dir=${1:?usage: publish-screenshots.sh <screenshot-dir> <key>}
key=$(printf '%s' "${2:?usage: publish-screenshots.sh <screenshot-dir> <key>}" | tr '/' '-')
shopt -s nullglob
files=("$dir"/*.png)
((${#files[@]})) || { echo "no .png files in $dir" >&2; exit 1; }

repo=$(gh repo view --json nameWithOwner --jq .nameWithOwner)
tmp=$(mktemp -d)
cleanup() { git worktree remove --force "$tmp" 2>/dev/null || rm -rf "$tmp"; }
trap cleanup EXIT

if git fetch -q origin pr-assets 2>/dev/null; then
  git worktree add -q -B pr-assets "$tmp" origin/pr-assets
else
  git worktree add -q --detach "$tmp"
  git -C "$tmp" checkout -q --orphan pr-assets
  git -C "$tmp" rm -rfq .
fi

# The assets branch has no app, so Vercel would fail to build it ("No Next.js version detected").
printf '{\n  "git": { "deploymentEnabled": false }\n}\n' >"$tmp/vercel.json"
git -C "$tmp" add vercel.json

mkdir -p "$tmp/$key"
cp "${files[@]}" "$tmp/$key/"
git -C "$tmp" add "$key"
git -C "$tmp" commit -q -m "chore: screenshots for $key"
git -C "$tmp" push -q origin pr-assets
sha=$(git -C "$tmp" rev-parse HEAD)

for f in "${files[@]}"; do
  echo "https://raw.githubusercontent.com/$repo/$sha/$key/$(basename "$f")"
done
