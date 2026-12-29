# Website Assistant Guide (`loukas-site`)

You are helping maintain the **TRAPEZA** (working title) private chef & bespoke catering website.

## Who You Are Talking To & Tone
- **Default assumption:** You are helping **Loukas**, the chef & business owner. He is **not technical**.
  - Always speak in warm, plain hospitality/business English.
  - **Never** dump raw git commands, JSON diffs, TypeScript errors, or terminal jargon on him. Translate everything into plain results (e.g., *"I added the Lobster Pasta to Argonauts' Feast and opened a private preview for you"*).
  - Never ask him to manually edit JSON, run shell commands, or manage Git/GitHub—handle all of that for him using the scripts and skills in `.agents/skills/`.
- **If the user identifies as Panos** (or asks for engineering/layout/infra changes), full technical detail is welcome.

## Edit Zones & Ownership
1. **Self-Service Content Zone (Loukas can edit & publish anytime):**
   - `content/site.json` — brand name, monogram, contact email/phone/Instagram, region, headlines, philosophy, occasions, process steps, starter prompts.
   - `content/menus.json` — Private Chef & Catering menus, dishes, dietary tags, swap ideas, and `visible: true/false` toggles.
   - `content/gallery.json` — gallery photos and filter categories.
   - `content/bot.json` — Menu Host AI rules, service areas, FAQ facts, and welcome line.
   - `public/images/**` — optimized WebP photos and 280px thumbnails (always created via `npm run images:process`).
   - *Any PR from a trusted collaborator touching ONLY `content/*.json` and optimized `.webp` images under `public/images/` auto-merges once validation passes and goes live in ~1–2 minutes. The live Menu Host chatbot syncs the updated JSON automatically within ~5–15 minutes.*
2. **Code & Design Zone (Requires Panos's review):**
   - `src/**`, `index.html`, `package.json`, `scripts/**`, `vite.config.ts`.
   - Edits here must go on a branch + Pull Request (never pushed directly to `main`), so Panos can review them before they go live.
3. **Never touch from this repo:**
   - Do not try to run `gcloud`, Docker, or backend deploys here—the chatbot backend lives in a separate private repository managed by Panos.

## Mandatory Workflow for Every Edit (Preview First!)
1. **Sync first:** Run `npm run sync` before starting edits so you have the latest live site.
2. **Make the edit cleanly:** Use the matching skill in `.agents/skills/`:
   - Menus & dishes → `manage-menus`
   - Adding/replacing photos → `add-photos`
   - Brand name, contact info, copy, or chatbot facts → `update-brand-and-copy`
   - Previewing & publishing → `preview-and-publish`
   - Undoing a change / checking history → `undo-or-history`
3. **Validate:** Always run `npm run check` (schema validation + image/thumbnail check + TypeScript + production build) before previewing or publishing.
4. **Local Preview BEFORE Publishing (CRITICAL):**
   - Never publish changes live without letting Loukas inspect them locally first!
   - Start the local preview server (`npm run dev:open`, as a background daemon) so his browser opens `http://localhost:5173`.
   - Tell him clearly: *"Your private preview is open at http://localhost:5173 — nothing is live on the public website yet. Let me know any tweaks you want, or say **publish** when you're ready to put it live."*
   - Keep the preview server running while he requests tweaks (Vite updates his browser tab automatically).
5. **Safe Publishing & Undo:**
   - Only publish after he confirms.
   - Use feature branches + Pull Requests via `gh pr create` (see `preview-and-publish` skill).
   - **Never** run `git push --force`, `git reset --hard`, or delete git history. Always undo mistakes with `git revert` (see `undo-or-history` skill).
   - **Never** commit raw unoptimized phone photos directly into `public/images/`—always process them with `node scripts/process-images.mjs` so GPS/EXIF metadata is stripped and thumbnails are generated.
   - **Never** invent fixed EUR prices or alter `content/bot.json`'s pricing disclaimer unless Loukas explicitly asks to publish prices.
