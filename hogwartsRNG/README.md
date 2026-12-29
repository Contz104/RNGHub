# HOGWARTS RNG — Discover Your Magical Identity

- **Project:** RNGHub (Expansion Generator #21 / Phase 23)
- **Developer:** CONTZ104
- **Studio:** STARLESS STUDIO
- **Tech Stack:** HTML5, CSS3, Vanilla JavaScript, Isolated Browser `LocalStorage`, HTML5 Canvas
- **Hosting:** GitHub Pages Compatible (RM0 / Free-First, Zero Paid APIs, Zero Mandatory Backend)

> **Unofficial Fan-Made Disclaimer:** HOGWARTS RNG is an unofficial fan-made magical character generator inspired by the wizarding-school fantasy genre. It has **no official affiliation** with any author, publisher, studio, or trademark holder. All descriptions, spells, magical creatures, and lore are 100% original fan-made content.

---

## Implemented Generators & Features

1. **Complete Wizard Profile & Student Generator:** Generates full name, alias, gender-neutral/optional presentation, age, birth month, magical heritage, bloodline, personality strengths/weaknesses, favourite/least subjects, magical talent, special skill, reputation, student rank, and backstory—combined with House, Wand, Patronus, Favourite Spell, Companion Creature, and School Life with independent section rerolls.
2. **House Sorting System:** Four castle houses (`Gryffindor`, `Slytherin`, `Ravenclaw`, `Hufflepuff`) with distinctive visual house cards, original fan-made summaries, House History, and an "All 4 Houses" reference view.
3. **Wand Generator:** 12 woods, 7 fantasy cores, length, flexibility, affinity, strength, appearance, partial rerolls (**Reroll Wood**, **Reroll Core**, **Reroll Appearance** preserving untouched fields), and **Compare Wands**.
4. **Patronus Generator:** 12 guardian animals (including mythical phoenix-spirit and wyrm-drake), elemental associations, symbolic meanings, **Reroll Animal**, and Patronus Collection.
5. **Original Spell Generator:** 100% original fictional spells across 9 categories with **Generate 5 Spells**, **Reroll Category**, **Search & Filter**, and **Compare Spells**.
6. **Original Magical Creature Generator:** 6 fantasy creature categories with habitat, behaviour, fictional I–V danger rating, collection search/filter, and **Compare Creatures**.
7. **Magical School Life Generator:** Academic year, class schedule, club, extracurriculars, achievement, school event, friendly rival, memorable castle moment, and full School Year Summary.
8. **Wizard Archive (`hogwartsRNG_*`):** Saves all 8 entry types with search, category filter, date/name sorting, deletion, **JSON Export**, and **Validated JSON Import**.
9. **AI Pixel-Art Image Generator:** Optional free **Pollinations.ai Classic** tier (45s cooldown, no API key), custom image upload validation (PNG/JPG/WebP/GIF, ≤ 5 MB) & compression (max 10 uploads in `hogwartsRNG_uploads`), Remove Upload, and Restore Default.
10. **5 PNG Export Cards + Parchment PDF Print:** Export 900×1280 PNG cards for **Complete Wizard**, **Wizard Identity**, **House**, **Wand**, and **Patronus** (with CORS-safe fallback handling), plus clean parchment-styled Print-to-PDF.
11. **Persistent Settings:** Web Audio sound chimes toggle, animation toggle, 3 visual themes (`Castle Midnight`, `Antique Parchment Study`, `Astral Observatory`), Reduce Motion, Restore Defaults, and Clear Local Data (isolated strictly to `hogwartsRNG_*`).

---

## Directory Structure

```text
hogwartsRNG/
|-- index.html
|-- README.md
|-- css/
|   |-- style.css
|   |-- print.css
|-- js/
|   |-- data.js
|   |-- generator.js
|   |-- archive.js
|   |-- image-generator.js
|   |-- export.js
|   |-- app.js
|-- assets/
    |-- icons/
    |   |-- hogwarts-icon.svg
    |-- placeholders/
        |-- wizard-placeholder.svg
```
