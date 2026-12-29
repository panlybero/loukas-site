---
name: preview-and-publish
description: >-
  Use whenever the user wants to preview local changes in their browser before pushing,
  or is ready to publish/deploy their edits live to the website.
---

# Local Preview & Safe Publish Workflow

Always let Loukas **preview changes locally in his browser** before pushing anything to GitHub.

## Part 1: Local Preview (Before Publishing)

1. **Validate everything:**
   ```bash
   npm run check
   ```
   If anything fails, fix it first—never preview or publish broken content.
2. **Start the local preview server** in the background (daemon mode) so it opens automatically in Loukas's browser:
   ```bash
   npm run dev:open
   ```
   *(If the preview server is already running from earlier in this session, don't start a second one—Vite hot-reloads edits automatically.)*
3. **Tell Loukas clearly in plain English:**
   - Summarize what you changed in 1–3 bullets.
   - Give him the local link: `http://localhost:5173`.
   - Reassure him: *"This is a private preview on your computer—nothing is live on the real website yet. Tell me any tweaks you'd like, or say **publish** when you're happy with it."*
4. **Stop and wait for his confirmation.** Never publish without his explicit go-ahead.

## Part 2: Publish Live (After Confirmation)

1. **Run final check:** `npm run check`
2. **Inspect changed files carefully:** Run `git status --short` and classify the edit:
   - **Content-only:** Every intended modified/added file is inside `content/*.json` or `public/images/**/*.webp`.
   - **Code/design change:** Any file outside `content/` and `public/images/` (e.g., `src/**`, `index.html`, `package.json`).
   - *(If `package-lock.json` was accidentally dirtied locally, restore it with `git checkout -- package-lock.json` so it does not block content auto-merge.)*
3. **Create a clean branch, stage ONLY intended files (never blindly run `git add -A`), commit, and open a Pull Request** (never push directly to `main` and never use `--force`):
   ```bash
   git checkout -b update/<short-kebab-summary>-<MMDD-HHMM>
   # For content-only updates:
   git add content/ public/images/
   # (Or stage the exact edited files for code/layout changes.)
   git commit -m "<Short plain-English summary of what changed>"
   git push -u origin HEAD
   gh pr create --base main --title "<Short plain-English summary>" --body "<1-2 sentence plain-English summary>"
   ```
4. **Optionally watch CI pass** using the PR number returned by `gh pr create`:
   ```bash
   gh pr checks <PR-number> --watch
   ```
5. **Return local workspace cleanly to `main`:**
   ```bash
   git checkout main
   ```
6. **Report status in plain English:**
   - **If content-only:** Tell Loukas: *"Your update is being checked and published automatically right now! It will be live at `https://plympe.com/loukas-site/` in about 1–2 minutes, and your Menu Host chatbot will know the updated info within ~5–15 minutes."*
   - **If code/design change:** Tell Loukas: *"Since this change adjusts the website's layout/code (not just menu content), I've sent it as a review proposal to Panos before it goes live."* Share the PR link in case he wants to send it to Panos.
