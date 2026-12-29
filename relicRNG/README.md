# RELIC RNG — Fantasy Magical Artifact Generator

Part of **RNGHub** (*Your World. Your Randomness.*) by **CONTZ104 / STARLESS STUDIO**.

- **Version:** 1.0.0 (RNGHub Phase 9)
- **Live App:** [https://contz104.github.io/RNGHub/relicRNG/](https://contz104.github.io/RNGHub/relicRNG/)
- **Stack:** HTML5, CSS3, Vanilla JavaScript, Local JSON, Browser `LocalStorage`, HTML5 Canvas
- **Cost:** RM0 (Free-First, zero paid APIs, zero backend)

---

## Features

- **20 Relic Types** (Ancient Sword, Magical Staff, Enchanted Ring, Cursed Necklace, Sacred Crown, Ancient Shield, Magical Tome, Elemental Crystal, Legendary Armour, Divine Relic, Mysterious Mask, Forgotten Key, Ancient Compass, Magical Lantern, Enchanted Gauntlet, Soul Gem, Celestial Orb, Arcane Pendant, Mystic Instrument, Unknown Artifact).
- **16 Magical Elements** (Fire, Water, Wind, Earth, Lightning, Ice, Light, Darkness, Arcane, Nature, Blood, Soul, Time, Space, Void, Neutral).
- **7 Weighted Rarity Tiers (100% total):** Common (40%), Uncommon (25%), Rare (16%), Epic (10%), Legendary (5%), Mythic (3%), Divine (1%) with rarity-themed styling.
- **5 Generation Modes:** Full Random, Type Focused, Element Focused, Rarity Hunt (honest weighted roll counter), and Custom Relic.
- **7 Balanced Attributes (1–100):** Magical Power, Durability, Stability, Energy, Influence, Corruption, Potential.
- **Coherent Abilities, History & Lore:** Element/type-aligned abilities, original creator, creation era, purpose, previous owner, historical events, discovery location, known legends, hidden secret, and special characteristics.
- **Free AI Pixel-Art Relic Generator:** Pollinations.ai Classic free tier (~45s cooldown/IP, no API key), 4 controls (`GENERATE IMAGE`, `REGENERATE IMAGE`, `UPLOAD IMAGE`, `RESTORE DEFAULT`), upload removal, Canvas compression (max 10 uploaded entries), visible prompt box with `COPY PROMPT` fallback, and strictly zero cross-shaped icons/placeholders.
- **Collectible Card Export:** HTML5 Canvas PNG card (remote AI art fetched via `fetch(..., { mode: "cors", cache: "force-cache" })` -> `Blob` with clean `objectURL` revocation and explicit CORS fallback flow) plus clean `@media print` PDF export.

---

## Isolated LocalStorage Keys

- `relic_rng_saved` — Saved Relics vault (up to 30 entries)
- `relic_rng_history` — Generation history (up to 25 entries)
- `relic_rng_uploads` — Compressed custom uploaded images (capped at 10 entries)
- `relic_rng_settings` — Last selected generation mode and customization controls
- `relic_rng_last_ai_ts` — Free-tier 45-second cooldown timestamp
