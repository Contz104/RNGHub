# DRAGON RNG — *"Legends Are Born With Wings."*

**Generator #15** | **Phase 17** | **Developer:** CONTZ104 | **Studio:** STARLESS STUDIO  
**Platform:** Standalone Web Application (HTML5, CSS3, Vanilla JavaScript) — GitHub Pages compatible, RM0 cost.

---

## Overview

**DRAGON RNG** is a standalone dark fantasy RPG dragon archive and procedural generator inside **RNGHub**. It creates original fictional dragons with coherent species anatomy, compatible age and size scales, primary and secondary elemental affinities, 10 RPG abilities, 9 balanced statistics, territorial habitats, personalities, and legendary chronicles.

---

## Key Features

- **18 Dragon Species:** Western Dragon, Eastern Dragon, Wyvern, Drake, Wyrm, Sea Dragon, Sky Dragon, Amphithere, Hydra, Ancient Dragon, Celestial Dragon, Shadow Dragon, Crystal Dragon, Undead Dragon, Mechanical Dragon, Primordial Dragon, Void Dragon, and **Original Hybrid Dragon**.
- **Compatible Age & Size System:** 7 Age Categories (*Hatchling* → *Primordial*) automatically paired with compatible Size Categories (*Tiny* → *World-Sized*).
- **18 Elemental Affinities:** Fire, Water, Earth, Wind, Lightning, Ice, Nature, Light, Darkness, Poison, Arcane, Void, Metal, Crystal, Plasma, Time, Space, and Neutral — with primary & optional secondary resonance influencing scales, breath, habitat, and lore.
- **9 Weighted Rarities (Total = 100%):** Common (32%), Uncommon (22%), Rare (15%), Epic (11%), Legendary (7%), Mythical (5%), Ancient (4%), Divine (3%), Unknown (1%).
- **9 Independent Power Ranks (Total = 100%):** Rank F (16%) through Rank EX (2%), rolled strictly independently from rarity.
- **9 Balanced RPG Statistics:** HP, Attack, Defence, Speed, Intelligence, Magic, Elemental Power, Resistance, and Stamina.
- **Generator Controls:** 6 Attribute Locks (Species, Rarity, Power Rank, Element, Age/Size, Habitat), 8 Individual Section Randomizers, Multi-Dragon Flight Batch (3 / 5 / 10), Copy Full Profile, and Reset.
- **4 Additional Worldbuilding Modes:**
  - **Dragon Egg Generator:** Generates matching eggs with predicted species & element — plus a **HATCH PREDICTION** button to hatch the egg straight into a live Hatchling dragon.
  - **Dragon Lineage Generator:** Ancestral families, bloodlines, generational chronicles, inherited abilities, legendary ancestors, and lineage secrets.
  - **Dragon Pair Generator:** Fictional worldbuilding pair chronicles (co-guardians, kin, allies, rivals, elemental counterparts — not a romance simulator).
  - **Dragon Comparison:** Neutral side-by-side comparison across Species, Age, Size, Rarity, Element, Abilities, all 9 Statistics, and Power Rank.
- **Optional Free AI Pixel-Art Generator:** Uses Pollinations.ai Classic free tier (no API key, 45s client cooldown) across **5 Artwork Styles** (*Dragon Portrait*, *Full Body Dragon Sprite*, *Dragon Battle Artwork*, *Legendary Dragon Illustration*, *Dragon Egg Illustration*), copyable prompt, compressed local uploads (max 10 slots with FIFO eviction under `dragonRNG_uploads`), remove upload, and cross-free pixel placeholder.
- **Dragon Profile Card Export:** 900×1280 PNG Canvas export (CORS-safe Blob fetch + graceful fallback) and `@media print` PDF export.
- **Interactive Dragon Compendium (`dragonRNG_*`):** Search, filter by Species, Rarity, Element, Age, Power Rank, and ★ Favourites Only, sort by Newest/Name/Rarity, Inspect, Compare B, Delete, or Clear with confirmation.

---

## Directory Structure

```text
dragonRNG/
├── index.html
├── README.md
├── css/
│   ├── style.css
│   └── print.css
├── js/
│   ├── dragonData.js
│   ├── storage.js
│   ├── appearance.js
│   ├── abilities.js
│   ├── statistics.js
│   ├── generator.js
│   ├── eggGenerator.js
│   ├── lineageGenerator.js
│   ├── pairGenerator.js
│   ├── comparison.js
│   ├── compendium.js
│   ├── imageGenerator.js
│   ├── export.js
│   └── app.js
└── assets/
    ├── icons/dragon-icon.svg
    └── placeholders/dragon-placeholder.svg
```

---

## Launch Locally

Open `dragonRNG/index.html` directly in a browser, or start a static HTTP server from the repository root:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/dragonRNG/index.html`.

---

*Built for RNGHub by CONTZ104 — STARLESS STUDIO.*
