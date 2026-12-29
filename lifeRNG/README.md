# LIFE RNG — Alternative-Life Biography & Timeline Simulator

Part of **RNGHub** by **CONTZ104 / STARLESS STUDIO**.

- **Version:** 1.0.0
- **Theme:** Retro Pixel-Art Life Simulation Database & Collectible Life Story Cards
- **Technology:** HTML5, CSS3, Vanilla JavaScript, Local JSON, `LocalStorage`, HTML5 Canvas
- **Hub Return Path:** `../RNGHub/index.html`

## Features
- **Identity System:** Full name, nickname, gender presentation, adult age, birth date, birthplace, nationality, cultural background, intelligence profile, natural talent, life archetype, and rarity.
- **Family & Childhood:** 10 family backgrounds (Working Class through Unknown Background), household details, early talent, childhood dream, and early challenges kept consistent across the timeline.
- **Education System:** 15 fields of study plus traditional University, Postgraduate, Polytechnic, Master Apprenticeship, and Self-Taught alternative tracks.
- **Career System:** 15 career industries with age-consistent progression, skills, challenges, career pivots, and retirement status.
- **Chronological Life Timeline (`js/timeline.js`):** Strictly ordered 8–15 milestones across life stages (`0–5` Early Childhood through `66+` Later Life) — never generates events past `currentAge` or graduation before entry.
- **Relationships, Personality & Financial/Achievements:** Non-romantic social relationships, 8 personality bars + 3–5 defining traits, broad fictional financial categories (not real financial advice), and 12 balanced life outcomes.
- **5 Generation Modes:** Full Random, Career Focused, Background Focused, Alternative Path, and Custom Life (Starting Age, Current Age, Career Category, Education Path, Family Background, Life Outcome Preference).
- **7-Tier Weighted Rarity (100%):** Common 40%, Uncommon 25%, Rare 16%, Epic 10%, Legendary 5%, Mythic 3%, Divine 1% (influences uniqueness, NOT wealth, happiness, or worth).
- **AI Pixel-Art Image Generator (`js/image-generator.js`):** Pollinations.ai Classic free tier (~45s cooldown per IP), dynamically chooses fitting subject (Portrait, Career Scene, Hometown Memory, Milestone, Achievement, or Life-Story Scene), 4 controls (`GENERATE`, `REGENERATE`, `UPLOAD`, `RESTORE`), Canvas compression (max 10 uploads), and `COPY PROMPT` with `execCommand` fallback.
- **Life Story Card Export (`js/export.js` + `css/print.css`):** `DOWNLOAD CARD (PNG)` with Blob `cache: "force-cache"` + clean `objectURL` revocation & CORS fallback toast, plus `SAVE / PRINT PDF`.
- **Thematic Assets:** Pixel hourglass icon & rising-sun storybook placeholder (zero cross symbols).

## LocalStorage Keys
- `rnghub_life_saved`
- `rnghub_life_history`
- `rnghub_life_settings`
- `rnghub_life_uploaded_images` (max 10 entries)

## Run Locally & GitHub Pages
Serve from repository root with `python -m http.server 8000` and open `/lifeRNG/index.html`. All paths are relative and include `?v=1.0.8` cache-busting for GitHub Pages.

## Known Limitations
- Pollinations.ai free Classic tier rate-limits to ~1 image per 45 seconds per IP.
- If CORS blocks Canvas export of a remote AI image, PNG export notifies the user via toast and falls back safely to the placeholder (uploaded art and PDF printing always include the image).
