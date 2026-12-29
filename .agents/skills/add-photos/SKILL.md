---
name: add-photos
description: >-
  Use when adding, replacing, or optimizing dish, hero, or gallery photos (from Downloads,
  Desktop, WhatsApp, or phone transfers) into public/images/ and wiring them into menus or gallery.
---

# Add & Optimize Photos

Never copy raw JPG/PNG/HEIC photos directly into `public/images/`—always process them with `npm run images:process` so GPS/EXIF location metadata is stripped, file sizes stay fast, and 280px thumbnails are generated automatically.

## Steps

1. **Sync first:** Run `npm run sync`.
2. **Choose the right category:**
   - `menu-dishes` — individual dish plates used inside `content/menus.json`.
   - `dishes` — signature standalone dishes used in `content/gallery.json` or sharing platters.
   - `editorial` — wide hero/banner shots used in `content/site.json` (`heroImages`) or menu `heroImage`.
3. **Process each photo** (run `node` directly so flags work cleanly on Windows PowerShell 5.1 as well as macOS/Linux):
   ```bash
   node scripts/process-images.mjs --input "<path-to-photo>" --category <dishes|editorial|menu-dishes> --slug <kebab-case-name>
   ```
   The script prints the exact JSON path to use (e.g., `"/images/menu-dishes/lobster-pasta.webp"`).
4. **Wire the photo into JSON:**
   - For a menu dish: set `image` on the course in `content/menus.json`.
   - For the Gallery page: add an entry to `content/gallery.json` (`id`, `src`, `title`, `subtitle`, `category`, `aspect`). Make sure `category` matches one of `categories` in `content/gallery.json` (or add the new category to `categories`).
   - For a hero image: update `heroImages` in `content/site.json`.
5. **Validate:** Run `npm run validate` to confirm the image and thumbnail paths pass.
6. **Preview locally before publishing:** Follow the `preview-and-publish` skill so Loukas can inspect the photo crop and framing at `http://localhost:5173` before publishing.
