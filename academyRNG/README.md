# ACADEMY RNG — Create Your Legacy. Shape Your Academy.

**ACADEMY RNG** (Generator #24 · Phase 26 of **RNGHub**) is a standalone, zero-backend fictional academy generator built with HTML5, CSS3, and Vanilla JavaScript. Following the focused **One Complete Main Generator + Supporting Features** architecture of Phase 6 (CREATURE RNG) and Phase 25 (PC RNG), a single click produces a complete institutional dossier spanning 12 interconnected sections, deterministic ranking, isolated `academyRNG_*` LocalStorage collection, multi-academy comparison, optional free AI pixel-art, and 3 collectible PNG cards + print-ready PDF dossier.

- **Tagline:** *Create Your Legacy. Shape Your Academy.*
- **Developer:** CONTZ104
- **Studio:** STARLESS STUDIO
- **Version:** 1.0.0
- **Live Hosting (GitHub Pages):** [https://contz104.github.io/RNGHub/academyRNG/](https://contz104.github.io/RNGHub/academyRNG/)
- **Cost:** RM0 (Free-First, No Paid APIs, No Mandatory Backend)

---

## Core Features

1. **One Complete Main Generator (Zero Auto-Generation on Load):**
   - Clean start state (`#emptyState`) until you press **GENERATE ACADEMY** or load a saved academy.
   - 12 distinct academy genres (`Modern School`, `Elite Academy`, `Fantasy Academy`, `Magical Academy`, `Military-Inspired Academy`, `Science Academy`, `Technology Academy`, `Arts Academy`, `Sports Academy`, `Mystery Academy`, `Futuristic Academy`, `Supernatural Academy`) and 5 size tiers (`Small`, `Medium`, `Large`, `Massive`, `Elite Institution`).
   - Generates all 12 institutional sections in one profile: Identity, Philosophy & History, Emblem & Visual Identity, Academic System, Subjects & Curriculum (5 categories), Teachers & Staff Roster, Internationally Consistent Student Population (4 year levels summing exactly to total + 100% performance distribution), Facilities, Clubs & Activities, Factions & Organizations, Events, and Story & Lore.
2. **Deterministic Ranking & Rarity Model:**
   - Evaluates 7 institutional metrics (Academic Reputation, Teaching Quality, Facilities, Student Achievements, Historical Prestige, Curriculum Diversity, Student Satisfaction) into **Rank (E → SSS)** and **Rarity (Common → Ancient)** with a transparent written explanation.
3. **Independent Section Rerolls, Locks & Customization:**
   - Lock/unlock any section before regenerating.
   - Reroll Name, Type (with confirmation to realign or preserve other sections), History, Emblem, Curriculum, Staff, Student Population, Facilities, Clubs, Factions, Events, or Lore independently without overwriting unrelated sections.
   - Customize Name, Motto, Type, Colours, Emblem, Uniform, Architecture, and Description using 10 Visual Presets (`Dark Academia`, `Royal Academy`, `Magical Academy`, `Modern Elite`, `Futuristic Institute`, `Gothic Academy`, `Classical Academy`, `Cyber Academy`, `Fantasy Academy`, `Minimalist Academy`).
4. **Isolated Collection (`academyRNG_*`) & 13-Dimension Comparison (`js/comparison.js`):**
   - Save complete customized profiles, search by name/alias/ID, filter by Type, Size, Rank, and Rarity, sort by Date, Reputation, or Student Population, delete individually or clear all (confirm-gated), and export/import schema-validated JSON backups.
   - Compare 2 or more academies side-by-side with standout highlights and balanced strength summaries (never declares a single automatic winner).
5. **Optional Free AI Pixel-Art & 3 PNG Cards + PDF Export:**
   - Pollinations.ai Classic free tier (no API key, 45s cooldown), prompt copy, 10-slot FIFO compressed image uploads (≤ 420px JPEG), and cross-free pixel-art SVG fallback.
   - Exports **Academy Identity Card PNG**, **Academy Emblem Card PNG**, **Complete Academy Profile Card PNG** (900×1280 Canvas with CORS guard), and an academic `@media print` **PDF Dossier**.

---

## Project Structure

```text
academyRNG/
|-- index.html
|-- README.md
|-- css/
|   |-- style.css
|   |-- print.css
|-- js/
|   |-- data.js
|   |-- generator.js
|   |-- collection.js
|   |-- comparison.js
|   |-- image-generator.js
|   |-- export.js
|   |-- app.js
|-- assets/
|   |-- icons/academy-icon.svg
|   |-- placeholders/academy-placeholder.svg
```

---

## Isolated LocalStorage Keys

- `academyRNG_collection` — Saved academy profiles
- `academyRNG_recent` — Last 6 generated academies
- `academyRNG_uploads` — Up to 10 FIFO compressed custom campus images
- `academyRNG_settings` — Sound, animations, reduce-motion, and archive theme
- `academyRNG_last_ai_ts` — Pollinations.ai 45-second cooldown timestamp
