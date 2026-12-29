# BACKSTORY RNG — Character Lore & Story Generator

**Generator #18** | **Phase 20** | **Developer:** CONTZ104 | **Studio:** STARLESS STUDIO  
**Platform:** Standalone Web Application (HTML5, CSS3, Vanilla JavaScript) — GitHub Pages compatible, RM0 cost.

---

## Overview

**BACKSTORY RNG** is a standalone multi-genre character lore, chronological timeline, character arc, and narrative backstory generator inside **RNGHub**. It supports **Fantasy RPG, Medieval Fantasy, Dark Fantasy, Sci-Fi, Cyberpunk, Modern Fiction, and Original Character (OC)** worlds with internally consistent names, species, occupations, homelands, and story templates.

---

## Key Features

- **Character Identity & Multi-Style Naming:** Supports 7 World Settings and 7 distinct naming styles, 8 weighted rarities (100% total), 6 section locks, 8 individual section rerolls, and multi-character batches (3 / 5 / 10).
- **Origin Story Generator (10 Presets):** Orphan, Noble Family, Commoner, Royal Bloodline, Exiled Family, Forgotten Tribe, Wandering Nomad, Former Apprentice, Mysterious Origin, and Ancient Bloodline.
- **Chronological Life Events Timeline:** Generates 3–10 strictly ascending age-ordered life events across 12 Event Categories consistent with the character's age stage.
- **Personality & Motivation Generator:** Full 15-field personality sheet plus 12 Primary Motivations suitable for general fictional storytelling.
- **Relationship History Generator:** Creates 1–6 fictional storytelling connections across 10 archetypes (family, friendship, mentorship, rivalry, companions, guardians).
- **Major Conflict, Character Arc (10 Presets + 6 Endings) & Secrets (10 Categories):** Structured RPG character arcs (*Hero's Journey, Tragic Hero, Redemption Arc, Fallen Hero, Coming of Age, Reluctant Hero, Anti-Hero, Mysterious Wanderer, Legacy Seeker, Custom Arc*) paired with 6 ending tones.
- **Complete Backstory Document (7 Writing Styles):** Live-switchable structured narratives (*Short Biography, Detailed Biography, Novel Style, RPG Character Profile, Dark Fantasy Narrative, Adventure Narrative, Mystery Narrative*) without altering underlying character facts.
- **Story Connection Generator:** Links two characters across 9 connection types with independent **Lock Character A** & **Lock Character B** toggles.
- **Editable 5-Tab Chronicle Archive (`backstoryRNG_*`):** Separate tabs for **Characters**, **Backstories**, **Timelines**, **Character Arcs**, and **Connections**, supporting Search, Setting/Origin/Personality/Arc filters, Date & Alphabetical sorting, ★ Favourites, **inline Edit** (rename & add author notes), Open, Delete, and Clear Tab with confirmation.
- **Optional Free AI Pixel-Art Portrait & Exports:** Pollinations.ai Classic free tier (no API key, 45s cooldown) tailored to world setting, prompt copy, compressed local uploads (10-slot FIFO cap under `backstoryRNG_uploads`), 900×1280 PNG Character Profile Card via Canvas (with CORS guard & fallback), and paginated `@media print` Backstory Document PDF export.

---

## Directory Structure

```text
backstoryRNG/
├── index.html
├── README.md
├── css/
│   ├── style.css
│   └── print.css
├── js/
│   ├── backstoryData.js
│   ├── storage.js
│   ├── generator.js
│   ├── archive.js
│   ├── imageGenerator.js
│   ├── export.js
│   └── app.js
└── assets/
    ├── icons/backstory-icon.svg
    └── placeholders/backstory-placeholder.svg
```

---

## Launch Locally

Open `backstoryRNG/index.html` directly in any modern browser, or start a local HTTP server from the repository root:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000/backstoryRNG/index.html`.

---

*Built for RNGHub by CONTZ104 — STARLESS STUDIO.*
