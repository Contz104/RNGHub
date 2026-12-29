# WEAPON RNG — *"Every Weapon Has a Legend."*

**Generator #13** | **Phase 15** | **Developer:** CONTZ104 | **Studio:** STARLESS STUDIO  
**Platform:** Standalone Web Application (HTML5, CSS3, Vanilla JavaScript) — GitHub Pages compatible, RM0 cost.

---

## Overview

**WEAPON RNG** procedurally generates original fictional fantasy and sci-fi RPG weapons with coherent identities, physical appearance details, elemental affinities, RPG abilities, balanced equipment statistics, creation lore, and unlock requirements.

> **Fictional RPG Notice:** All generated weapons, materials, crafting myths, and abilities are purely fictional tabletop/RPG creative content. No real-world weapon construction, modification, or operational instructions exist anywhere in this application.

---

## Key Features

- **23+ Weapon Categories:** Sword, Greatsword, Dagger, Dual Blades, Spear, Lance, Axe, Great Axe, Hammer, Staff, Wand, Bow, Crossbow, Scythe, Shield, Gauntlet, Whip, Musical Weapon, Magical Artifact, Energy Weapon, Arcane Blaster, Ancient Relic Weapon, Transforming Weapon, plus **Original Fictional Categories** (e.g., *Astral Chakram*, *Chrono Lantern-Flail*).
- **9 Weighted Rarities (Total = 100%):**
  - Common (32%), Uncommon (22%), Rare (15%), Epic (11%), Legendary (7%), Mythical (5%), Ancient (4%), Divine (3%), Unknown (1%).
- **9 Independent Weapon Ranks (Total = 100%):**
  - Rank F (16%), Rank E (18%), Rank D (18%), Rank C (15%), Rank B (12%), Rank A (9%), Rank S (6%), Rank SS (4%), Rank EX (2%) — rolled strictly independently from rarity.
- **15 Elemental Affinities:** Fire, Water, Earth, Wind, Lightning, Ice, Nature, Light, Darkness, Poison, Arcane, Void, Metal, Crystal, and Neutral (with dual-element resonance).
- **7 Balanced RPG Equipment Statistics:** Attack Power, Magic Power, Critical Rating, Speed Rating, Durability, Elemental Power, Special Effect Rating.
- **6 Attribute Locks & 6 Section Randomizers:** Lock Category, Rarity, Rank, Element, Material, or Origin/Forge; reroll Identity, Appearance, Abilities, Statistics, Origin & Lore, or Requirements individually.
- **Multi-Weapon Batch Generator:** Forge 3, 5, or 10 weapons at once.
- **Weapon Set Generator:** Forge a coordinated 4-weapon Armory Set sharing theme, civilization, creator, elemental affinity, visual palette, plus 2-piece & 4-piece RPG set bonuses.
- **Legendary Weapon Generator:** Dedicated mythic forge generating Legendary, Mythical, Ancient, or Divine armaments with elevated titles, historical chronicles, and special unlock conditions.
- **Side-by-Side Weapon Comparison:** Compare any two weapons across Rarity, Rank, all 7 Stats, Main/Ultimate Abilities, Elemental Affinity, and Unique Traits with balanced, neutral tactical notes.
- **Optional Free AI Pixel-Art Generator:** Uses Pollinations.ai Classic free tier (zero API key, 45-second client cooldown) across **4 Artwork Styles** (*RPG Item Icon*, *Weapon Showcase*, *Legendary Weapon Artwork*, *Ancient Relic Illustration*), with copyable prompts, local image upload (compressed to max 420px JPEG, capped at 10 slots with FIFO eviction), and default SVG placeholder. Regenerating artwork never alters generated weapon data.
- **Collectible Weapon Profile Card Export:** Download a 900×1280 PNG card via Canvas (with explicit CORS handling & graceful fallback notice) or print/save a formatted PDF via `@media print`.
- **Interactive Local Armory:** Search, filter by Category/Rarity/Element/Rank, toggle **★ Favourites Only**, sort by Name/Rarity/Newest, Inspect, Load into Comparison Slot B, Delete, or Clear with confirmation. All `LocalStorage` keys are strictly isolated under `weaponRNG_*`.

---

## Directory Structure

```text
weaponRNG/
├── index.html
├── README.md
├── css/
│   ├── style.css
│   └── print.css
├── js/
│   ├── weaponData.js
│   ├── storage.js
│   ├── generator.js
│   ├── weaponSet.js
│   ├── comparison.js
│   ├── armory.js
│   ├── imageGenerator.js
│   ├── export.js
│   └── app.js
└── assets/
    ├── icons/weapon-icon.svg
    └── placeholders/weapon-placeholder.svg
```

---

## Launch Locally

Open `weaponRNG/index.html` directly in any modern browser, or serve the repository root locally:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/weaponRNG/index.html`.

---

*Built for RNGHub by CONTZ104 — STARLESS STUDIO.*
