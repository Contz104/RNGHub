# GUN RNG — Fictional Sci-Fi & Fantasy Energy Equipment Generator

- **Project:** RNGHub
- **Generator:** GUN RNG (Standalone Module)
- **Developer:** CONTZ104
- **Studio:** STARLESS STUDIO
- **Tech Stack:** HTML5, CSS3, Vanilla JavaScript, Isolated Browser `LocalStorage`, HTML5 Canvas
- **Hosting:** GitHub Pages Compatible (RM0 / Free-First, Zero Paid APIs, Zero Mandatory Backend)

> **Fictional Worldbuilding Notice:** GUN RNG generates **purely imaginary sci-fi and fantasy RPG energy equipment** (such as Energy Blasters, Plasma Casters, Arcane Pistols, Crystal Launchers, Void Emitters, and Celestial Projectors) using abstract RPG attributes, fictional power cores, and lore. It contains **no** real-world firearm specifications, ammunition specs, or construction/modification/operational instructions.

---

## Core Features

1. **Fictional Equipment Generator (17 Categories across 4 Groups):**
   - **Light Equipment:** Energy Pistol, Arcane Blaster, Crystal Sidearm, Plasma Caster
   - **Medium Equipment:** Energy Rifle, Elemental Projector, Pulse Blaster, Arcane Repeater
   - **Heavy Equipment:** Plasma Cannon, Void Launcher, Crystal Cannon, Gravity Emitter
   - **Special Equipment:** Ancient Relic Gun, Experimental Device, Legendary Energy Weapon, Dimensional Blaster, Celestial Projector
   - Supports **6 attribute locks** (Category, Creator, Energy Type, Rarity, Power Rank, Visual Theme), **6 individual section rerolls**, and **batch generation (3 / 5 / 10 items)**.
2. **Weighted Rarity (9 Tiers = 100%) & Independent Power Rank (10 Tiers = 100%):**
   - Rarities: Common, Uncommon, Rare, Epic, Legendary, Mythic, Ancient, Celestial, Transcendent.
   - Ranks: F, E, D, C, B, A, S, SS, SSS, EX.
3. **Energy & Element Generator (14 Fictional Energy Types):**
   - Plasma, Arcane, Crystal, Void, Solar, Lunar, Lightning, Frost, Flame, Gravity, Quantum, Celestial, Shadow, and Pure Energy.
4. **Fictional Ability Generator (10 Abstract RPG Categories):**
   - Beam, Burst, Shield, Pulse, Elemental, Summoning, Utility, Support, Transformation, and Ultimate.
5. **Equipment Evolution Generator:**
   - Creates an Ascendant dual-energy evolved form with boosted abstract RPG stats and new lore while **preserving the original equipment untouched**.
6. **Cosmetic Customization Generator:**
   - Generates purely visual skins (body design, energy core, surface material, decorative pattern, colour scheme, light effect, emblem, aura, cosmetic finish) without modifying gameplay identity or abilities.
7. **Equipment Set Generator:**
   - Generates cohesive **Small (3)**, **Medium (4)**, or **Large (6)** themed collections sharing an energy core, visual identity, lore, and RPG set bonus—with dedicated **900×1280 Set Collection Card PNG** export.
8. **Equipment Comparison:**
   - Neutral side-by-side comparison across 10 attributes showing clear similarities and differences without declaring a universal winner.
9. **Random RPG Loadout Generator:**
   - 3-slot RPG inventory loadout (**Primary**, **Secondary**, **Special**) with per-slot lock checkboxes, per-slot rerolls, shared energy bonus, and Galactic Armory saving.
10. **Galactic Armory (4-Tab Editable Collection):**
    - Isolated `gunRNG_*` `LocalStorage` tabs (**Equipment**, **Evolutions**, **Custom Designs**, **Equipment Sets & Loadouts**) with search, category/rarity/rank/energy/favourites filters, sorting, inline name/note editing, starring (`★`), comparison loading, and deletion.
11. **Optional Free AI Pixel-Art Generator & Exports:**
    - Free **Pollinations.ai Classic** tier (no API key, 45s cooldown) supporting Equipment, Cosmetic Skin, and Equipment Set prompts, compressed local image uploads (10-slot FIFO cap), CORS-safe **900×1280 Equipment Card PNG**, and clean **Print / Save PDF** sheet.

---

## Directory Structure

```text
gunRNG/
|-- index.html
|-- README.md
|-- css/
|   |-- style.css
|   |-- print.css
|-- js/
|   |-- gunData.js
|   |-- storage.js
|   |-- generator.js
|   |-- comparison.js
|   |-- armory.js
|   |-- imageGenerator.js
|   |-- export.js
|   |-- app.js
|-- assets/
    |-- icons/
    |   |-- gun-icon.svg
    |-- placeholders/
        |-- gun-placeholder.svg
```

---

## Running Locally

Open `gunRNG/index.html` directly in any modern desktop or mobile browser, or serve the repository root locally:

```bash
python -m http.server 8080
```

Then visit `http://localhost:8080/gunRNG/index.html`.
