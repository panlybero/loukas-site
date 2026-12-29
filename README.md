# TRAPEZA — Private Chef & Bespoke Catering Website

Production website for private chef dining and bespoke catering, built with **Aegean Dusk** styling, Zod-validated JSON content files, automated WebP image optimization, and a live GCP Cloud Run **Menu Host** AI concierge.

- **Live Staging URL:** `https://plympe.com/loukas-site/`

## Structure

- `content/site.json` — Brand identity, contact info, page headlines, philosophy, occasions, process steps, starter prompts.
- `content/menus.json` — Private Chef & Catering menus, courses, dietary tags, swap ideas, and `visible` toggles.
- `content/gallery.json` — Curated dish gallery and categories.
- `content/bot.json` — Menu Host AI service areas, rules, and FAQ facts (synced live by the Cloud Run backend automatically).
- `public/images/` — Optimized WebP photos + 280px thumbnails.
- `src/` — Modular React 19 + TypeScript + Tailwind v4 frontend.
- `scripts/` — Cross-platform validation, image optimization, and repository sync utilities.

## Commands

```bash
npm run dev:open         # Start local preview server and open browser (http://localhost:5173)
npm run validate         # Validate all content/*.json schemas & image/thumbnail links
npm run check            # Full validation + TypeScript + production build
npm run sync             # Safely sync latest updates from GitHub
node scripts/process-images.mjs --input <file> --category <dishes|editorial|menu-dishes> --slug <name>
```
