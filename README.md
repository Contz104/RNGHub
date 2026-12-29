# RNGHub — Your World. Your Randomness.

A unified retro pixel-art collection platform bringing **nine independent RNG generators** together under one free-first static website.

- **Developer:** CONTZ104
- **Studio:** STARLESS STUDIO
- **Version:** 1.0.0 (Phase 10 — All 9 Generators Available)
- **Hosting:** GitHub Pages ([https://contz104.github.io/RNGHub/](https://contz104.github.io/RNGHub/))
- **Target Cost:** RM0 (Free-First)

---

## Available Generators

| # | Generator | Category | Status | Live App / Path | README |
|---|---|---|---|---|---|
| 1 | **HER RNG** | Character Generator | **Available** | [Open HER RNG](https://contz104.github.io/RNGHub/herRNG/) (`herRNG/index.html`) | [herRNG/README.md](herRNG/README.md) |
| 2 | **CLASS RNG** | Fantasy RPG | **Available** | [Open CLASS RNG](https://contz104.github.io/RNGHub/classRNG/) (`classRNG/index.html`) | [classRNG/README.md](classRNG/README.md) |
| 3 | **KINGDOM RNG** | World Generator | **Available** | [Open KINGDOM RNG](https://contz104.github.io/RNGHub/kingdomRNG/) (`kingdomRNG/index.html`) | [kingdomRNG/README.md](kingdomRNG/README.md) |
| 4 | **CYBER RNG** | Cyberpunk | **Available** | [Open CYBER RNG](https://contz104.github.io/RNGHub/cyberRNG/) (`cyberRNG/index.html`) | [cyberRNG/README.md](cyberRNG/README.md) |
| 5 | **CREATURE RNG** | Fantasy Creature | **Available** | [Open CREATURE RNG](https://contz104.github.io/RNGHub/creatureRNG/) (`creatureRNG/index.html`) | [creatureRNG/README.md](creatureRNG/README.md) |
| 6 | **ADVENTURER RNG** | Character Generator | **Available** | [Open ADVENTURER RNG](https://contz104.github.io/RNGHub/adventurerRNG/) (`adventurerRNG/index.html`) | [adventurerRNG/README.md](adventurerRNG/README.md) |
| 7 | **LIFE RNG** | Life Scenario | **Available** | [Open LIFE RNG](https://contz104.github.io/RNGHub/lifeRNG/) (`lifeRNG/index.html`) | [lifeRNG/README.md](lifeRNG/README.md) |
| 8 | **RELIC RNG** | Artifact Generator | **Available** | [Open RELIC RNG](https://contz104.github.io/RNGHub/relicRNG/) (`relicRNG/index.html`) | [relicRNG/README.md](relicRNG/README.md) |
| 9 | **GUILD RNG** | Organization Generator | **Available** | [Open GUILD RNG](https://contz104.github.io/RNGHub/guildRNG/) (`guildRNG/index.html`) | [guildRNG/README.md](guildRNG/README.md) |

### About the Available Generators
- **HER RNG** ([README](herRNG/README.md)): Malaysian-inspired fictional girlfriend character generator featuring user profile setup, validation, 40/30/30 entertainment-only compatibility scoring, "Why looking for a GF/BF" prompts, generation history, local JSON datasets, and optional free AI pixel-art portrait generation (Pollinations.ai Classic tier + prompt copy & compressed image upload fallbacks).
- **CLASS RNG** ([README](classRNG/README.md)): Fantasy RPG character identity generator with 20 classes, 14 races, 10 origins, 12 elements, 7 rarity tiers (100% total), balanced stats, compatible abilities, AI pixel-art portraits, and PNG/PDF card export.
- **KINGDOM RNG** ([README](kingdomRNG/README.md)): Fantasy world-building generator with 15 kingdom types, coherent geography & climates, capitals, royal families, military, economy, culture, diplomacy, history, ratings, collapsible dossiers, and AI pixel-art fantasy maps.
- **CYBER RNG** ([README](cyberRNG/README.md)): Cyberpunk identity database terminal with 10 faction types, 10 specializations, cybernetic tech, narrative abilities, 7 stats, weighted rarities, AI pixel-art portraits, and PNG/PDF card export.
- **CREATURE RNG** ([README](creatureRNG/README.md)): Fantasy bestiary generator with 16 creature families, 15 elements (dual-element support), 7 rarity tiers + Rarity Hunt mode, 8 stats, relationships, lore, AI pixel-art creature sprites, and collectible PNG/PDF card export.
- **ADVENTURER RNG** ([README](adventurerRNG/README.md)): Fantasy adventurer generator with 16 races, 20 classes, compatible equipment, 3–5 abilities, 9 stats, independent F–SSS ranks, adventure history, guilds, AI pixel-art portraits, and collectible PNG/PDF card export.
- **LIFE RNG** ([README](lifeRNG/README.md)): Alternative-life story generator with 10 family backgrounds, 15 study fields + self-taught/apprenticeship paths, 15 career industries, chronological 8–15 event timelines, social relationships, 8 personality stats, 12 life outcomes, 5 generation modes (including Custom Life), AI pixel-art life scenes, and collectible PNG/PDF chronicle card export.
- **RELIC RNG** ([README](relicRNG/README.md)): Fantasy magical artifact generator with 20 relic types, 16 magical elements, 7 weighted rarity tiers (40% Common to 1% Divine), 5 generation modes (including Rarity Hunt & Custom Relic), 7 attributes, matched abilities, rich origin/lore/secrets, AI pixel-art artifact illustrations, and collectible PNG/PDF card export.
- **GUILD RNG** ([README](guildRNG/README.md)): Fantasy organization generator with 20 guild types, 15 specializations, 6 internal rank structures, 7 weighted rarity tiers, 5 generation modes, leadership & member rosters, 8 attributes, resources, diplomacy, lore, AI pixel-art guild emblems, collectible PNG cards, wide PNG banners, and PDF print export.

---

## Project Structure

```text
projectRNG/
├── .github/workflows/static.yml
├── .nojekyll
├── index.html                  # Redirects to RNGHub/index.html
├── README.md
├── assets/
│   ├── logo/rnghub-logo.svg
│   └── shared/theme.css
├── RNGHub/                     # Central hub website
│   ├── index.html
│   ├── css/
│   │   ├── style.css
│   │   └── responsive.css
│   ├── js/
│   │   ├── main.js
│   │   ├── navigation.js
│   │   └── collection.js
│   └── assets/
│       └── logo/rnghub-logo.svg
├── herRNG/                     # Standalone HER RNG v1.2.1
│   ├── index.html
│   ├── README.md
│   └── css/, js/, data/, assets/
├── classRNG/                   # Standalone CLASS RNG v1.0.0
│   ├── index.html
│   ├── README.md
│   └── css/, js/, data/, assets/
├── kingdomRNG/                 # Standalone KINGDOM RNG v1.0.0
│   ├── index.html
│   ├── README.md
│   └── css/, js/, data/, assets/
├── cyberRNG/                   # Standalone CYBER RNG v1.0.0
│   ├── index.html
│   ├── README.md
│   └── css/, js/, data/, assets/
├── creatureRNG/                # Standalone CREATURE RNG v1.0.0
│   ├── index.html
│   ├── README.md
│   └── css/, js/, data/, assets/
├── adventurerRNG/              # Standalone ADVENTURER RNG v1.0.0
│   ├── index.html
│   ├── README.md
│   └── css/, js/, data/, assets/
├── lifeRNG/                    # Standalone LIFE RNG v1.0.0
│   ├── index.html
│   ├── README.md
│   └── css/, js/, data/, assets/
├── relicRNG/                   # Standalone RELIC RNG v1.0.0
│   ├── index.html
│   ├── README.md
│   └── css/, js/, data/, assets/
└── guildRNG/                   # Standalone GUILD RNG v1.0.0
    ├── index.html
    ├── README.md
    └── css/, js/, data/, assets/
```

---

## Technologies Used

- HTML5, CSS3 & Vanilla JavaScript (zero frameworks, zero mandatory backend)
- Local JSON datasets per generator
- Browser `LocalStorage` for profiles, preferences, and saved results
- GitHub Pages static hosting
- Optional free Pollinations.ai Classic tier for pixel-art image/map prompts (with local upload & prompt copy fallbacks)

---

## Run Locally

```bash
python -m http.server 8000
```

- **RNGHub:** `http://localhost:8000/` (redirects to `RNGHub/index.html`)
- **HER RNG:** `http://localhost:8000/herRNG/`
- **CLASS RNG:** `http://localhost:8000/classRNG/`
- **KINGDOM RNG:** `http://localhost:8000/kingdomRNG/`
- **CYBER RNG:** `http://localhost:8000/cyberRNG/`
- **CREATURE RNG:** `http://localhost:8000/creatureRNG/`
- **ADVENTURER RNG:** `http://localhost:8000/adventurerRNG/`
- **LIFE RNG:** `http://localhost:8000/lifeRNG/`
- **RELIC RNG:** `http://localhost:8000/relicRNG/`
- **GUILD RNG:** `http://localhost:8000/guildRNG/`
