# GUILD RNG — Fantasy Organization Generator

Part of **RNGHub** (*Your World. Your Randomness.*) by **CONTZ104 / STARLESS STUDIO**.

- **Version:** 1.0.0 (RNGHub Phase 10)
- **Live App:** [https://contz104.github.io/RNGHub/guildRNG/](https://contz104.github.io/RNGHub/guildRNG/)
- **Stack:** HTML5, CSS3, Vanilla JavaScript, Local JSON, Browser `LocalStorage`, HTML5 Canvas
- **Cost:** RM0 (Free-First, zero paid APIs, zero backend)

---

## Features

- **20 Guild Types:** Adventurer Guild, Mercenary Guild, Mage Association, Assassin Guild, Knight Order, Merchant Guild, Explorer Guild, Alchemist Guild, Hunter Guild, Healer Association, Blacksmith Guild, Thieves Guild, Scholar Society, Monster Research Guild, Arcane Order, Royal Guard Organization, Adventurer Support Guild, Treasure Hunter Guild, Ancient Guardian Order, and Independent Adventurer Company.
- **15 Specializations:** Combat, Exploration, Magic, Research, Crafting, Trading, Healing, Hunting, Intelligence, Defence, Archaeology, Monster Studies, Treasure Recovery, Diplomacy, and Transportation.
- **6 Distinct Rank Structures:** Chartered Hall Hierarchy, Regimental Command Chain, Conclave Circle Structure, Directorate & Chapter Board, Compartmentalized Cell Network, and Collegiate Fellows Assembly.
- **7 Weighted Rarity Tiers (100% total):** Common (40%), Uncommon (25%), Rare (16%), Epic (10%), Legendary (5%), Mythic (3%), Divine (1%) with rarity-themed styling and balanced attribute tradeoffs.
- **5 Generation Modes:** Full Random, Type Focused, Specialization Focused, Rarity Hunt (honest weighted roll counter), and Custom Guild.
- **Complete Organization Profile:** 8 Attributes (1–100), membership counts (`active <= total`), founding members, leadership team, notable members, requirements/restrictions, 7 resource categories, 6 diplomatic relationship categories, history, achievements, failures, rules, traditions, secrets, and current objectives.
- **Free AI Pixel-Art Guild Emblem Generator:** Pollinations.ai Classic free tier (~45s cooldown/IP, no API key), 4 controls (`GENERATE IMAGE`, `REGENERATE IMAGE`, `UPLOAD IMAGE`, `RESTORE DEFAULT`), upload removal, Canvas compression (max 10 uploaded entries), visible prompt box with `COPY PROMPT` fallback, and strictly zero cross-shaped icons/placeholders.
- **Triple Export Suite:**
  - **EXPORT GUILD CARD:** 900×1260 collectible PNG card via Canvas.
  - **EXPORT BANNER:** 1280×420 wide heraldic PNG banner via Canvas.
  - **PRINT / SAVE PDF:** Clean `@media print` charter layout via `window.print()`.

---

## Isolated LocalStorage Keys

- `guild_rng_saved` — Saved Guilds vault (up to 30 entries)
- `guild_rng_history` — Generation History (up to 25 entries)
- `guild_rng_uploads` — Compressed custom uploaded emblems (capped at 10 entries)
- `guild_rng_settings` — Last selected generation mode and customization controls
- `guild_rng_last_ai_ts` — 45-second free-tier AI cooldown timestamp
