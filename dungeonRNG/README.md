# DUNGEON RNG — Every Dungeon Hides a Story.

Standalone procedural fantasy RPG dungeon generator (**Generator #11 / Phase 13**) by **CONTZ104 / STARLESS STUDIO**, designed to run independently and remain compatible with **RNGHub**.

- **Version:** 1.0.0
- **Tagline:** *Every Dungeon Hides a Story.*
- **Tech Stack:** HTML5, CSS3, Vanilla JavaScript, Browser `LocalStorage`, HTML5 Canvas
- **Hosting:** Static GitHub Pages compatible (`dungeonRNG/index.html`)
- **Cost:** RM0 (Free-First, zero paid APIs, zero backend)

---

## Features

- **16 Core Dungeon Types + Original Procedural Types:** Ancient Ruins, Abandoned Castle, Underground Labyrinth, Forgotten Temple, Haunted Mansion, Crystal Cavern, Volcanic Dungeon, Frozen Fortress, Sunken City, Magical Tower, Underground Prison, Ancient Battlefield, Monster Nest, Corrupted Sanctuary, Dimensional Rift, Forgotten Civilization, plus procedural original types.
- **Multi-Floor & 14-Room Procedural Structure:** Generates 2–6 themed floors with connected room graphs spanning Entrance Hall, Combat Room, Treasure Room, Puzzle Room, Trap Room, Rest Area, Library, Prison, Shrine, Boss Arena, Hidden Chamber, Ancient Laboratory, Storage Room, and Exit Chamber.
- **Interactive 2D Pixel Dungeon Map (`js/mapGenerator.js`):** Floor switching, room connection corridors, dashed secret passages, click-to-inspect Room Inspector, label toggle, Discover/Hide Hidden Rooms toggle, and map reset.
- **8 Weighted Rarity Tiers (100%) & 9 Independent Threat Ranks (`Rank F`–`Rank EX`).**
- **Full Generator Controls:** Attribute Locking (Type, Rarity, Threat Rank, Environment, Floor Count, Boss), Individual Section Randomizers, Multi-Dungeon Batch Generation (3/5/10), Copy Profile, Reset.
- **Boss, Inhabitants, Traps & 7 Treasure Categories.**
- **Interactive Dungeon Archive:** Save, open, search by name/boss/ID, filter by type/rarity/threat rank/environment, sort by name or rarity, delete, and clear with confirmation.
- **Optional Free AI Pixel-Art Dungeon Generator:** Pollinations.ai Classic free tier (~45s cooldown/IP, no API key) supporting **4 scene views** (`Exterior`, `Environment`, `Boss Arena`, `Special Room`), visible prompt + Copy Prompt, compressed uploads (max 10 in `dungeonRNG_uploads`), upload removal, and cross-free default SVG placeholder.
- **Dungeon Report Card Preview & Export:** Live preview, `900×1260` PNG export via Canvas (Blob fetch `cache: "force-cache"` + explicit CORS fallback flow), and clean `@media print` PDF export.

---

## Isolated LocalStorage Keys (`dungeonRNG_*`)

- `dungeonRNG_archive` — Saved dungeons
- `dungeonRNG_uploads` — Compressed custom uploaded images (capped at 10 entries)
- `dungeonRNG_settings` — Filter preferences, batch count, scene mode, and attribute locks
- `dungeonRNG_current` — Currently viewed dungeon
- `dungeonRNG_last_ai_ts` — 45-second free-tier AI cooldown timestamp

---

## Launch Locally

From the repository root (`projectRNG/`):

```bash
python -m http.server 8000
```

Then open: `http://localhost:8000/dungeonRNG/`
