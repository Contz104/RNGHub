# ASSASSIN'S CREED RNG — Nothing Is True. Everything Is Random.

- **Project:** RNGHub (Expansion Generator #22 / Phase 24)
- **Developer:** CONTZ104
- **Studio:** STARLESS STUDIO
- **Tech Stack:** HTML5, CSS3, Vanilla JavaScript, Isolated Browser `LocalStorage`, HTML5 Canvas
- **Hosting:** GitHub Pages Compatible (RM0 / Free-First, Zero Paid APIs, Zero Mandatory Backend)

> **Unofficial Fan-Made Disclaimer:** ASSASSIN'S CREED RNG is an unofficial fan-made historical-fiction concept generator inspired by the Assassin's Creed universe. It has **no official affiliation** with Ubisoft. All generated descriptions, quotes, organizations, missions, eras, and Hidden Blade designs are 100% original fictional concepts. All Hidden Blade entries are strictly cosmetic/lore items with zero real-world construction, mechanism, concealment, modification, or usage instructions.

---

## Core Features

1. **Clean Startup & Simplified Collapsible UI:** Zero auto-generation on load (`#emptyState` standby screen until you click **GENERATE COMPLETE ASSASSIN**), concise 5-link navbar, and collapsible `<details>` drawers (`+ OPEN` / `− HIDE`).
2. **Complete Assassin Profile & Identity Generator:** 10 archetypes, gender-neutral/optional presentation, ranks, appearance, skills, backstory, 4 identity locks, and partial rerolls for Name, Appearance, Personality, Backstory, Brotherhood, Era, Hidden Blade, Creed, Mission, and Artifact.
3. **Mandatory Hidden Blade System (Cosmetic & Lore Only):** All 10 fictional Hidden Blade types, 7 aesthetic material themes, 7 weighted rarity tiers, full 8-option **Cosmetic Customization Studio**, isolated `assassinsCreedRNG_hidden_blades` collection with search/filter/sort, **JSON export/import**, non-operational visual **Comparison**, **PNG Card**, and **PDF Report**.
4. **Brotherhood & Rival Order Generator:** 8 fictional faction archetypes, symbols, leadership structures, traditions, and fictional rival orders.
5. **Historical-Inspired Era Generator:** 9 fictionalized creative eras clearly distinguished from documented historical facts.
6. **Creed & Philosophy Generator:** Original principles, moral conflicts, and 100% original quotes.
7. **Narrative Mission & Chain Generator:** 10 storytelling/exploration/diplomacy/mystery categories + 3-chapter Mission Chains.
8. **Legendary Artifact Generator:** 8 fictional artifact categories with search/filter & comparison.
9. **Central Assassin Archive (`assassinsCreedRNG_*`):** Saves all 8 entry types with search, filter, sort, individual delete, confirmed Delete All, **JSON Export**, and **Validated JSON Import**.
10. **Optional Free AI Pixel-Art & 7 PNG Card Exports:** Pollinations.ai Classic free tier (45s cooldown, 5 prompt modes, 10-slot FIFO compressed uploads ≤ 5 MB), CORS-safe 900×1280 PNG export for all 7 card types, and clean print-to-PDF styling.
11. **Persistent Settings:** Web Audio chime toggle, UI animations toggle, Reduce Motion option, and 3 Animus themes (`Animus Obsidian`, `Renaissance Gilt`, `Midnight Archive`).

---

## Directory Structure

```text
assassinsCreedRNG/
|-- index.html
|-- README.md
|-- css/
|   |-- style.css
|   |-- print.css
|-- js/
|   |-- data.js
|   |-- hidden-blade.js
|   |-- generator.js
|   |-- archive.js
|   |-- image-generator.js
|   |-- export.js
|   |-- app.js
|-- assets/
    |-- icons/
    |   |-- ac-icon.svg
    |-- placeholders/
        |-- assassin-placeholder.svg
```
