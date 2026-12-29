# BOSS RNG — Fantasy Boss & Encounter Generator

**Generator #17** | **Phase 19** | **Developer:** CONTZ104 | **Studio:** STARLESS STUDIO  
**Platform:** Standalone Web Application (HTML5, CSS3, Vanilla JavaScript) — GitHub Pages compatible, RM0 cost.

---

## Overview

**BOSS RNG** is a standalone fantasy RPG boss, multi-phase battle, arena, and complete encounter generator inside **RNGHub**. All stats, abilities, arenas, and lore are purely fictional RPG design concepts crafted for tabletop campaigns, game design, and creative inspiration.

---

## Key Features

- **Boss Generator:** Generates full 23-field Boss profiles across **10 Boss Types** (*Mini-Boss, Dungeon Boss, Field Boss, Guardian Boss, Ancient Boss, Legendary Boss, Raid Boss, World Boss, Secret Boss, Final Boss*), 12 Species, 12 Elemental Affinities, **8 Weighted Rarities (100% total)**, and **9 Independent Threat Ranks (100% total)** — with 6 Lock/Unlock controls, 6 individual section rerolls, and multi-boss roster batches (3 / 5 / 10).
- **Boss Ability Generator:** Generates 2–6 fictional RPG abilities scaled by Threat Rank across **9 Ability Categories** (*Physical, Elemental, Magical, Defensive, Summoning, Transformation, Support, Ultimate, Passive*), complete with RPG effects, visuals, cooldowns, limitations, and counterplay hints.
- **Boss Phase Generator (1–4 Phases):** Creates structured multi-phase encounters with visual transformations, new abilities, behaviour shifts, difficulty modifiers, special mechanics, transitions, and an **individual per-phase reroll button** so any single phase can be rerolled without changing the others.
- **Boss Arena Generator + Conceptual Pixel-Art Preview:** Builds fictional battle arenas (e.g., *Forgotten Throne*, *Eclipse Cathedral*, *Abyssal Core*, *Crystal Wasteland*, *Ancient Dragon Sanctuary*) with an interactive HTML5 `<canvas>` conceptual game-environment preview.
- **Boss Encounter Generator (5 Difficulty Presets):** Combines Boss, Abilities, Phases, Arena, Victory/Defeat conditions, Rewards, and Post-Battle Story Event across **Easy, Normal, Hard, Nightmare, and Legendary** presets — plus standalone **Encounter Report PNG** export.
- **Boss Evolution Generator:** Generates an evolved mythic form with new title, dual element, updated stats, enhanced abilities, and an extra battle phase while strictly preserving the original boss profile untouched.
- **Boss Relationship Generator:** Connects fictional bosses across 8 archetypes (*Ancient Rival, Former Guardian, Master and Creation, Sibling Entities, Sealed Enemy, Fallen King, Forgotten Ally, Creator and Destroyer*).
- **Hall of Legends (`bossRNG_*`):** 4 dedicated local collection tabs (**Bosses**, **Encounters**, **Evolutions**, **Relationships**) with Search (name/ID), Boss Type / Rarity / Threat Rank filters, Alphabetical & Threat Rank sorting, ★ Favourites toggle, Open, Compare B, Delete, and Clear Tab with confirmation.
- **Neutral Boss Comparison:** Compares two saved or generated bosses side by side with explicit **Similarities** and **Differences** — never declaring a universal winner.
- **Optional Free AI Pixel-Art Generator:** Pollinations.ai Classic free tier (no API key, 45s cooldown) supporting both **Boss Character** and **Boss Arena** artwork prompts, prompt copy, compressed local uploads (10-slot FIFO cap under `bossRNG_uploads`), remove upload, and cross-free pixel placeholder.
- **Boss Profile Card & Encounter Export:** 900×1280 PNG Boss Profile Card and 900×1280 PNG Encounter Report via Canvas (CORS-safe Blob fetch + graceful fallback) plus `@media print` PDF export.

---

## Directory Structure

```text
bossRNG/
├── index.html
├── README.md
├── css/
│   ├── style.css
│   └── print.css
├── js/
│   ├── bossData.js
│   ├── storage.js
│   ├── generator.js
│   ├── arenaPreview.js
│   ├── comparison.js
│   ├── hallOfLegends.js
│   ├── imageGenerator.js
│   ├── export.js
│   └── app.js
└── assets/
    ├── icons/boss-icon.svg
    └── placeholders/boss-placeholder.svg
```

---

## Launch Locally

Open `bossRNG/index.html` directly in any modern browser, or start a local HTTP server from the repository root:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/bossRNG/index.html`.

---

*Built for RNGHub by CONTZ104 — STARLESS STUDIO.*
