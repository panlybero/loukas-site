---
name: undo-or-history
description: >-
  Use when the user asks what changed recently on the website, or wants to undo, revert,
  or roll back a recent published or local change.
---

# View History & Safely Undo Changes

Never use `git reset --hard` or `git push --force` to undo published changes. Always use safe `git revert` through a Pull Request so nothing is ever lost permanently.

## Case A: Undo Local Unsaved/Unpublished Edits (Not Published Yet)

1. Check `git status --short`.
2. Summarize the local uncommitted edits in plain English and ask Loukas to confirm he wants to discard them.
3. Once confirmed, restore only the affected files with `git checkout -- <files>` (and delete newly generated untracked images if requested).

## Case B: Show Recent Published Changes

1. Run `npm run sync` to fetch latest `main`.
2. Run:
   ```bash
   git log -n 8 --pretty=format:"%h | %ad | %s" --date=short
   ```
3. Present the list to Loukas in **plain English** (date + human description—no need to show commit hashes unless Panos asks).

## Case C: Roll Back a Published Change

1. Ask Loukas which change from the list he wants to undo, and confirm.
2. Create a revert branch from up-to-date `main`:
   ```bash
   git checkout main
   npm run sync
   git checkout -b undo/<short-label>
   git revert --no-edit <commit-hash>
   npm run check
   git push -u origin HEAD
   gh pr create --base main --title "Undo: <original change summary>" --body "Reverts <commit-hash> as requested."
   git checkout main
   ```
3. Tell Loukas in plain English that the rollback is underway and will be live at `https://plympe.com/loukas-site/` in ~1–2 minutes (or awaiting Panos's review if the reverted change touched code files).
