# MONSTER RNG — Discover the Unknown.

Standalone fantasy RPG monster research database generator (**Generator #10 / Phase 12**) by **CONTZ104 / STARLESS STUDIO**, designed to run independently and remain fully compatible with **RNGHub**.

- **Version:** 1.0.0
- **Tagline:** *Discover the Unknown.*
- **Tech Stack:** HTML5, CSS3, Vanilla JavaScript, Browser `LocalStorage`, HTML5 Canvas
- **Hosting:** Static GitHub Pages compatible (`monsterRNG/index.html`)
- **Cost:** RM0 (Free-First, zero paid APIs, zero backend)

---

## Features

- **16 Core Species + Original Procedural Lineages:** Beast, Undead, Elemental, Dragonkin, Insectoid, Aquatic, Avian, Plant Creature, Demon, Spirit, Construct, Slime, Aberration, Ancient Creature, Celestial Creature, Void Creature, plus original composite species names.
- **15 Elemental Affinities** (with dual-element support): Fire, Water, Earth, Wind, Lightning, Ice, Nature, Light, Darkness, Poison, Arcane, Void, Metal, Crystal, Neutral.
- **8 Weighted Rarity Tiers (100% total):** Common (35%), Uncommon (24%), Rare (16%), Epic (11%), Legendary (6%), Mythical (4%), Ancient (3%), Unknown (1%).
- **9 Independent Threat Ranks:** Rank F through Rank EX — rolled independently of rarity.
- **Advanced Generator Controls:** Generate, Regenerate All, Individual Attribute Locking (Species, Element, Rarity, Threat Rank, Habitat, Size), Individual Section Randomizers (Identity, Physical, Abilities, Behaviour, Habitat, Stats, Lore), Multi-Monster Batch Generation (3, 5, or 10), Copy Profile, Reset.
- **Interactive Monster Bestiary:** Save, search by name, filter by species/rarity/element/threat rank, sort by name or rarity, open full profiles, delete individual entries, clear with confirmation.
- **Optional Free AI Pixel-Art Monster Generator:** Pollinations.ai Classic free tier (no API key, ~45s cooldown/IP), generate/regenerate without modifying monster data, visible prompt + Copy Prompt fallback, compressed uploads (max 10), upload removal, restore default placeholder.
- **Collectible Monster Profile Card Preview & Export:** Live card preview, HTML5 Canvas PNG download (with Blob fetch `cache: "force-cache"` + explicit CORS fallback flow), and clean `@media print` PDF export.

---

## Isolated LocalStorage Keys (`monsterRNG_*`)

- `monsterRNG_bestiary` — Saved Bestiary monsters
- `monsterRNG_uploads` — Compressed custom uploaded images (capped at 10 entries)
- `monsterRNG_settings` — Filter preferences, batch count, and attribute locks
- `monsterRNG_current` — Currently viewed specimen
- `monsterRNG_last_ai_ts` — 45-second free-tier AI cooldown timestamp

---

## Launch Locally

From the repository root (`projectRNG/`):

```bash
python -m http.server 8000
```

Then open: `http://localhost:8000/monsterRNG/`
