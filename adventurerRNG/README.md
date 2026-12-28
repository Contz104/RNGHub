# ADVENTURER RNG — Fantasy Adventurer Generator

Part of **RNGHub** by **CONTZ104 / STARLESS STUDIO**.

- **Version:** 1.0.0
- **Theme:** Dark Fantasy RPG Adventurer Registry & Collectible Cards
- **Technology:** HTML5, CSS3, Vanilla JavaScript, Local JSON, `LocalStorage`, HTML5 Canvas
- **Hub Return Path:** `../RNGHub/index.html`

## Features
- **16 Races & 20 Classes** with class specializations, weapon/armour tendencies, and signature abilities.
- **Background & Origin:** 12 background archetypes, childhood, training, motivations, achievements, failures, secrets, and objectives.
- **9 Attributes (1–100):** STR, AGI, INT, VIT, WIS, DEX, CHA, LCK, MNA.
- **Independent Adventurer Rank (F–SSS):** Computed from stats, completed quests, and adventure history — completely separate from rarity!
- **7-Tier Weighted Rarity (100%):** Common 40%, Uncommon 25%, Rare 16%, Epic 10%, Legendary 5%, Mythic 3%, Divine 1%.
- **5 Generation Modes:** Full Random, Class Focused, Race Focused, Rarity Hunt, Custom Build.
- **AI Pixel-Art Portrait Generator (`js/image-generator.js`):** Pollinations.ai Classic free tier (~45s cooldown per IP), 4 controls (`GENERATE`, `REGENERATE`, `UPLOAD`, `RESTORE`), Canvas compression (max 10 uploads), `COPY PROMPT`.
- **Collectible Card Export (`js/export.js` + `css/print.css`):** `DOWNLOAD CARD (PNG)` with Blob `cache: "force-cache"` + CORS fallback toast, and `SAVE / PRINT PDF`.
- **Thematic Assets:** Pixel banner & compass diamond SVGs (zero cross symbols).

## LocalStorage Keys
- `rnghub_adventurer_saved`
- `rnghub_adventurer_history`
- `rnghub_adventurer_settings`
- `rnghub_adventurer_uploaded_images` (max 10 entries)
