# QUEST RNG — Every Adventure Begins With a Quest.

Standalone procedural fantasy RPG quest generator (**Generator #12 / Phase 14**) by **CONTZ104 / STARLESS STUDIO**, designed to run independently and remain compatible with **RNGHub**.

- **Version:** 1.0.0
- **Tagline:** *Every Adventure Begins With a Quest.*
- **Tech Stack:** HTML5, CSS3, Vanilla JavaScript, Browser `LocalStorage`, HTML5 Canvas
- **Hosting:** Static GitHub Pages compatible (`questRNG/index.html`)
- **Cost:** RM0 (Free-First, zero paid APIs, zero backend)

---

## Features

- **16 Core Quest Categories + Original Categories:** Main Story, Side, Exploration, Hunting, Escort, Collection, Investigation, Rescue, Survival, Delivery, Dungeon, Boss, Mystery, Legendary, Secret, World Event, plus procedural original categories.
- **10 Coherent Objective Styles:** Defeat creature, discover ancient location, recover lost relic, investigate incident, protect settlement, locate missing NPC, deliver item, explore region, solve mystery, and complete magical trial.
- **8 Weighted Rarity Tiers (100%) & 9 Independent Difficulty Ranks (`Rank F`–`Rank EX`).**
- **Complete RPG Quest Dossier:** Quest Giver NPC, Region & Location, Primary/Secondary/Optional/Hidden Objectives, Completion/Success/Failure conditions, Storyline & Twist, 7 Obstacle categories, Difficulty & Rarity-scaled Rewards, 5 Narrative Outcomes, and Quest Connections.
- **Connected Quest Chain Generator (`js/questChain.js`):** Generates Short (3), Medium (5), or Long (7) logically linked quest sequences with shared Story Arc, Main Antagonist, Final Reward, and Story Conclusion—every step can be inspected or posted straight to the Quest Board.
- **Interactive Quest Board (`js/questBoard.js`):** Save, open, search by name/NPC/location, filter by category/rarity/difficulty/status, sort by name or difficulty, **mark Available / Accepted / Completed / Failed** with persistent `LocalStorage`, delete individual quests, and clear with confirmation.
- **Optional Free AI Pixel-Art Quest Generator (`js/imageGenerator.js`):** Pollinations.ai Classic free tier (~45s cooldown/IP, no API key) supporting **5 image types** (`Quest Scene`, `Quest Location`, `Quest NPC`, `Quest Objective`, `Quest Boss / Creature`), visible prompt + Copy Prompt fallback, compressed uploads (max 10 in `questRNG_uploads`), upload removal, and cross-free default SVG placeholder.
- **Quest Card Preview & Export (`js/export.js` + `css/print.css`):** Live card preview, `900×1260` PNG download via Canvas (Blob fetch `cache: "force-cache"` + explicit CORS fallback flow), and clean `@media print` PDF export.

---

## Isolated LocalStorage Keys (`questRNG_*`)

- `questRNG_board` — Saved quests & persistent statuses (`Available`, `Accepted`, `Completed`, `Failed`)
- `questRNG_uploads` — Compressed custom uploaded images (capped at 10 entries)
- `questRNG_settings` — Filter preferences, batch count, chain length, image type, and attribute locks
- `questRNG_current` — Currently viewed quest
- `questRNG_chain` — Latest generated Quest Chain
- `questRNG_last_ai_ts` — 45-second free-tier AI cooldown timestamp

---

## Launch Locally

From the repository root (`projectRNG/`):

```bash
python -m http.server 8000
```

Then open: `http://localhost:8000/questRNG/`
