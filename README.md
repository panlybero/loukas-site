# TRAPEZA — Private Chef & Bespoke Catering Website

Production website for private chef dining and bespoke catering, built with **Aegean Dusk** styling, pure JSON content management, automated image optimization, and a live GCP Cloud Run **Menu Host** AI concierge.

- **Staging URL:** `https://plympe.com/loukas-site/`
- **Agent Guide:** See [`AGENTS.md`](./AGENTS.md) and `.agents/skills/`
- **Windows Onboarding:** See [`WINDOWS_SETUP.md`](./WINDOWS_SETUP.md)

## Structure

- `content/site.json` — Brand identity, contact info, page headlines, philosophy, occasions, process steps, starter prompts.
- `content/menus.json` — Private Chef & Catering menus, courses, dietary tags, swap ideas, and `visible` toggles.
- `content/gallery.json` — Curated dish gallery and categories.
- `content/bot.json` — Menu Host AI service areas, rules, and FAQ facts (synced live by the Cloud Run backend automatically).
- `public/images/` — Optimized WebP photos + 280px thumbnails.
- `src/` — Modular React 19 + TypeScript + Tailwind v4 frontend.
- `scripts/` — Windows-safe validation, image optimization, and git sync utilities.

## Commands

```bash
npm run dev              # Start local preview server (http://localhost:5173)
npm run validate         # Validate all content/*.json schemas & image/thumbnail links
npm run check            # Full validation + TypeScript + production build
npm run images:process -- --input <file> --category <dishes|editorial|menu-dishes> --slug <name>
npm run sync             # Safely pull latest changes from origin/main
```

## Publishing Model

- Pull Requests modifying **only** `content/**` and `public/images/**` automatically merge once CI (`npm run check`) passes and deploy to GitHub Pages in ~60 seconds.
- Pull Requests modifying code (`src/**`, `scripts/**`, workflows, configs) require review from `@panlybero`.
- The Menu Host chatbot backend lives in a separate private repo (`panlybero/loukas-site-backend`) and automatically picks up `content/*.json` updates from the published site within minutes.
