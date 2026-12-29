---
name: manage-menus
description: >-
  Use when adding, editing, reordering, hiding, or removing Private Chef or Catering menus,
  dishes, dietary tags, swap ideas, or recipe notes in content/menus.json.
---

# Manage Menus & Dishes

All menus live in `content/menus.json`. Both the website and the live Menu Host chatbot read this single file.

## Steps

1. **Sync first:** Run `npm run sync` so you are editing the latest version.
2. **Read `content/menus.json`** and inspect the existing menus.
   - `serviceTrack` must be `"private-chef"` (seated multi-course tasting menus) or `"catering"` (passed bites, slates, sharing boards).
   - Every menu needs a unique lowercase kebab-case `id` (e.g., `"aegean-summer-table"`), `visible` (`true` or `false` — use `false` to temporarily hide a seasonal menu without deleting it!), `name`, `subtitle`, `category`, `idealFor`, `courseCountLabel`, `indicativeRange`, `heroImage`, and `courses`.
   - Every course needs a unique `id` inside its menu, `course` (e.g., `"Amuse-Bouche"`, `"Starter"`, `"Main Course"`, `"Passed Bite 01"`), `name`, `description`, optional `image` (path starting with `/images/`), optional `dietary` array, optional `swapIdeas` array, and optional `recipeNotes` (used by Menu Host to answer ingredient/prep questions).
3. **Photos for new dishes:**
   - If the user provided a new photo file, use the `add-photos` skill FIRST (`npm run images:process`) so the WebP image and its 280px thumbnail exist before referencing it.
   - If no new photo was provided yet, ask if they want to attach one or reuse an existing `/images/...` photo temporarily.
4. **Update `courseCountLabel`** if you added or removed courses (e.g., `"4 Courses"` -> `"5 Courses"`).
5. **Validate:** Run `npm run validate`. Fix any reported schema or missing-image errors immediately.
6. **Preview locally before publishing:** Follow the `preview-and-publish` skill to open `http://localhost:5173` and let the user review the menu before publishing live.
