# CREATURE RNG — Fantasy Creature Generator

Part of **RNGHub** by **CONTZ104 / STARLESS STUDIO**.

- **Version:** 1.0.0
- **Theme:** Dark Fantasy Creature Database & Collectible Cards
- **Technology:** HTML5, CSS3, Vanilla JavaScript, Local JSON, `LocalStorage`, HTML5 Canvas
- **Hub Return Path:** `../RNGHub/index.html`

## Features
- **16 Creature Families** with original fictional species (Dragon, Wyvern, Beast, Undead, Demon, Angelic Being, Elemental, Spirit, Mythical Creature, Aquatic Creature, Insectoid, Plant Creature, Construct, Celestial Creature, Shadow Creature, Ancient Being).
- **15 Elements** with dual-element support.
- **Weighted Rarity System (100%):** Common 40%, Uncommon 25%, Rare 16%, Epic 10%, Legendary 5%, Mythic 3%, Divine 1%.
- **4 Generation Modes:** Full Random, Type Focused, Element Focused, and Rarity Hunt (transparently boosted odds, never falsely guaranteed).
- **8 Attributes (1–100):** Strength, Speed, Intelligence, Durability, Magic Power, Adaptability, Awareness, Potential.
- **AI Pixel-Art Image Generator (`js/image-generator.js`):** Pollinations.ai Classic free tier (no API key, ~45s cooldown per IP), creature-focused prompts only, 4 controls (`GENERATE IMAGE`, `REGENERATE IMAGE`, `UPLOAD IMAGE`, `RESTORE DEFAULT`), Canvas compression (max 10 uploaded entries), and `COPY PROMPT` with `execCommand` fallback.
- **Collectible Card Export (`js/export.js` + `css/print.css`):** `DOWNLOAD CARD (PNG)` with Blob `cache: "force-cache"` + CORS fallback toast, and `SAVE / PRINT PDF` with clean `@media print` layout.
- **Thematic Assets:** Pixel mythical eye/horn SVGs (zero cross symbols).

## LocalStorage Keys
- `rnghub_creature_saved`
- `rnghub_creature_history`
- `rnghub_creature_settings`
- `rnghub_creature_uploaded_images` (max 10 entries)

## Known Limitations
- Pollinations.ai free Classic tier enforces ~1 image per 45 seconds per IP.
- If a remote AI image blocks CORS canvas reads, PNG export falls back gracefully to the default placeholder with a toast notice (uploaded art and PDF printing always include the image).
