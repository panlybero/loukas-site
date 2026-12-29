---
name: update-brand-and-copy
description: >-
  Use when renaming the business brand, updating contact details (email, phone, WhatsApp,
  Instagram), editing headlines, philosophy, occasions, process steps, or updating Menu Host
  chatbot rules/service areas/FAQ facts.
---

# Update Brand, Copy & Chatbot Rules

All brand details, site copy, and chatbot knowledge live in `content/site.json` and `content/bot.json`.

## Steps

1. **Sync first:** Run `npm run sync`.
2. **Edit the right file:**
   - **Brand name / contact / page copy (`content/site.json`):**
     - `brand.name`, `brand.monogram` (1–3 letters shown in Menu Host avatar), `brand.seoTitle`, `brand.seoDescription`
     - `brand.email`, `brand.phone` (formatted display), `brand.phoneRaw` (digits only with country code, e.g., `"306949125698"`, used for WhatsApp links), `brand.instagramHandle`, `brand.instagramUrl`
     - `home`, `philosophy`, `privateChefPage`, `cateringPage`, `galleryPage`, `inquirePage`, `occasions`, `process`, `conciergePrompts`
     - If `brand.monogram` changes, you may also update the letter in `public/favicon.svg` (note: touching `public/favicon.svg` triggers Panos's code-review PR instead of content auto-merge, so mention that).
   - **Menu Host chatbot facts (`content/bot.json`):**
     - `welcomeMessage` — first greeting shown in the chat drawer.
     - `serviceAreas` — regions/islands served.
     - `serviceScope` — summaries of Private Chef, Catering, Villa/Yacht services.
     - `pricingPolicy` — how the bot handles price/availability questions.
     - `toneRules` — voice and brevity rules.
     - `faqFacts` — policies, dietary notes, add-ons (sommelier, waitstaff, etc.).
3. **Validate:** Run `npm run validate` to verify email/URL/phone formats and schema integrity.
4. **Preview locally before publishing:** Follow the `preview-and-publish` skill so Loukas can read the updated copy in the browser before it goes live. Remember to tell him that chatbot rule updates go live automatically within ~5 minutes after publishing.
