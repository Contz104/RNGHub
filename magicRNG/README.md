# MAGIC RNG — Fantasy Magic & Spell Generator

**Generator #16** | **Phase 18** | **Developer:** CONTZ104 | **Studio:** STARLESS STUDIO  
**Platform:** Standalone Web Application (HTML5, CSS3, Vanilla JavaScript) — GitHub Pages compatible, RM0 cost.

---

## Overview

**MAGIC RNG** is a standalone dark fantasy RPG magic, spell, hybrid combination, and worldbuilding magic system generator inside **RNGHub**. All content is purely original fictional fantasy lore suitable for tabletop RPGs, games, and stories.

---

## Key Features

- **Magic Generator:** Generates complete 16-field magic profiles across **15+ Magic Categories** (Elemental, Arcane, Nature, Divine, Shadow, Time, Space, Illusion, Gravity, Sound, Crystal, Void, Bloodless Curse, Celestial, Ancient), 20 Elemental Affinities, **8 Weighted Rarities (100% total)**, and **9 Independent Magic Ranks (100% total)**, with 6 attribute locks, 6 individual section rerolls, and multi-magic batches (3 / 5 / 10).
- **Spell Generator:** Conjures standalone RPG spells across **9 Spell Types** (Offensive, Defensive, Support, Healing, Summoning, Transformation, Illusion, Utility, Ultimate) with target, range, duration, casting concept, strengths, weaknesses, limitations, and mastery requirements.
- **Magic Combination Generator:** Combines two magic elements into hybrid disciplines (with curated iconic fusions like *Fire + Wind = Solar Tempest*, *Ice + Shadow = Frozen Eclipse*, *Crystal + Gravity = Gravitational Prism* plus procedural combinations) and **Parent A / Parent B locks** so you can lock one parent while rerolling the other.
- **Magic System Generator:** Builds complete fantasy RPG magic systems with source of magic, mechanics, schools, access requirements, mastery progression, limitations, fictional risks, cultural roles, history, and forbidden branches.
- **Magic Mastery & Evolution:** Evolves any generated magic through the 9-tier Mastery Ladder (*Beginner* → *Legendary Mastery*) with unlocked abilities, enhanced properties, new visuals, and evolution requirements.
- **4-Tab Grimoire Collection (`magicRNG_*`):** Separate tabs for **Magic**, **Spells**, **Hybrid Magic**, and **Magic Systems**, complete with search, category/rarity/rank filters, ★ Favourites toggle, alphabetical & rarity sorting, Open, Compare B, Delete, and Clear with confirmation.
- **Neutral Magic Comparison:** Compares two saved or generated Magic profiles side by side with explicit **Similarities** and **Differences** — never declaring a universal winner.
- **Optional Free AI Pixel-Art Generator:** Pollinations.ai Classic free tier (no API key, 45s client cooldown), auto-constructed prompts for Magic, Spells, or Hybrids, prompt copy, compressed local uploads (10-slot FIFO cap under `magicRNG_uploads`), remove upload, and cross-free pixel placeholder.
- **Magic Card & Grimoire Page Export:** 900×1280 PNG via HTML Canvas (CORS-safe Blob fetch + graceful fallback) and `@media print` PDF styles.

---

## Directory Structure

```text
magicRNG/
├── index.html
├── README.md
├── css/
│   ├── style.css
│   └── print.css
├── js/
│   ├── magicData.js
│   ├── storage.js
│   ├── generator.js
│   ├── comparison.js
│   ├── grimoire.js
│   ├── imageGenerator.js
│   ├── export.js
│   └── app.js
└── assets/
    ├── icons/magic-icon.svg
    └── placeholders/magic-placeholder.svg
```

---

## Launch Locally

Open `magicRNG/index.html` directly in any modern browser, or serve the repository root locally:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/magicRNG/index.html`.

---

*Built for RNGHub by CONTZ104 — STARLESS STUDIO.*
