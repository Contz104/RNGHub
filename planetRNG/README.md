# PLANET RNG — *"Explore Worlds Beyond Imagination."*

**Generator #14** | **Phase 16** | **Developer:** CONTZ104 | **Studio:** STARLESS STUDIO  
**Platform:** Standalone Web Application (HTML5, CSS3, Vanilla JavaScript) — GitHub Pages compatible, RM0 cost.

---

## Overview

**PLANET RNG** is a standalone sci-fi planetary and solar system generator inside the **RNGHub** collection. It procedurally generates fictional exoplanets, moons, ecosystems, civilizations, and complete multi-planet star systems with internal consistency across astronomy, climate, geography, resources, lifeforms, and lore.

---

## Key Features

- **17+ Planet Classifications:** Terrestrial Planet, Gas Giant, Ice Giant, Desert Planet, Ocean Planet, Volcanic Planet, Frozen Planet, Forest Planet, Crystal Planet, Toxic Planet, Lava Planet, Artificial Planet, Habitable Planet, Rogue Planet, Oceanic Moon, Ancient Megastructure, Unknown Planet, plus **Original Fictional Classifications**.
- **8 Weighted Rarities (Total = 100%):**
  - Common (34%), Uncommon (22%), Rare (15%), Epic (11%), Legendary (8%), Mythical (5%), Ancient (3%), Unknown (2%).
- **9 Independent Exploration Ranks (Total = 100%):**
  - Rank F (15%), Rank E (18%), Rank D (18%), Rank C (15%), Rank B (12%), Rank A (9%), Rank S (6%), Rank SS (4%), Rank EX (3%) — generated independently from rarity.
- **Internally Consistent Worldbuilding:**
  - Astronomical Characteristics (star system, host star, orbit, rotation, gravity, radius/mass, atmosphere, magnetic field, moons, rings, solar exposure).
  - Environment & Climate, Geography & Landmarks, Natural Resources, Lifeforms & Ecosystem, Civilization Explorer (10 society tiers), Moon Explorer, and Planetary History & Mysteries.
- **Generator Controls:** 6 Attribute Locks (Type, Rarity, Rank, Star System, Climate, Civilization Tier), 9 Individual Section Randomizers, Multi-Planet Batch (3 / 5 / 10), Copy Full Profile, Reset.
- **Procedural 2D Pixel-Art Planet Map:** Interactive `<canvas>` exploration view with 4 switchable modes — *Planet Overview*, *Surface Exploration*, *Civilization Map*, and *Resource Map*.
- **Additional Generation Modes:**
  - **Solar System Generator:** Creates a host star, 4–6 ordered connected planets (inspectable & saveable), asteroid belts, comets, astronomical features, and system history.
  - **Alien Civilization Generator:** Standalone species & society builder including physical characteristics, homeworld, technology, government, culture, architecture, language concept, and historical events.
  - **Planet Comparison:** Neutral side-by-side comparison across Type, Gravity, Climate, Environment, Resources, Lifeforms, Civilization, and Exploration Rank.
- **Optional Free AI Pixel-Art Generator:** Uses Pollinations.ai Classic free tier (zero API key, 45s client cooldown) across **6 Image Types** (*Planet Overview*, *Planet Surface*, *Alien Landscape*, *Civilization / City*, *Planetary Moon*, *Ancient Ruins*), prompt copy, compressed local uploads (max 10 slots with FIFO eviction under `planetRNG_uploads`), remove upload, and cross-free pixel placeholder.
- **Planet Profile Card Export:** 900×1280 PNG Canvas export (with CORS-safe Blob fetching & fallback dialog) and `@media print` PDF export.
- **Interactive Galaxy Database (`planetRNG_*`):** Search, filter by Type, Rarity, Rank, Climate, Civilization, and ★ Favourites Only, sort by Name/Rarity/Newest, Inspect, Compare B, Delete, or Clear with confirmation.

---

## Directory Structure

```text
planetRNG/
├── index.html
├── README.md
├── css/
│   ├── style.css
│   └── print.css
├── js/
│   ├── planetData.js
│   ├── storage.js
│   ├── astronomy.js
│   ├── ecosystem.js
│   ├── civilization.js
│   ├── generator.js
│   ├── solarSystem.js
│   ├── mapGenerator.js
│   ├── comparison.js
│   ├── galaxyDatabase.js
│   ├── imageGenerator.js
│   ├── export.js
│   └── app.js
└── assets/
    ├── icons/planet-icon.svg
    └── placeholders/planet-placeholder.svg
```

---

## Launch Locally

Open `planetRNG/index.html` directly in a modern browser, or start a local HTTP server from the repository root:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/planetRNG/index.html`.

---

*Built for RNGHub by CONTZ104 — STARLESS STUDIO.*
