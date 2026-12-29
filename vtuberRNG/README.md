# VTUBER RNG — Virtual Creator & VTuber Concept Generator

- **Project:** RNGHub
- **Generator:** VTUBER RNG (#19 / Phase 21)
- **Developer:** CONTZ104
- **Studio:** STARLESS STUDIO
- **Tech Stack:** HTML5, CSS3, Vanilla JavaScript, Isolated Browser `LocalStorage`, HTML5 Canvas
- **Hosting:** GitHub Pages Compatible (RM0 / Free-First, Zero Paid APIs, Zero Mandatory Backend)

> **Fictional Worldbuilding Notice:** VTUBER RNG creates 100% original fictional virtual creator concepts, lore, branding, schedules, and progression categories for entertainment and creative brainstorming. It never connects to real streaming platforms or accounts.

---

## Core Features

1. **Complete VTuber Profile Generator:** Combines Identity, Archetype, Avatar Appearance, Lore, Personality, Streaming Style, Channel Branding, 11 Asset Concepts, Debut Plan, Content Ideas, Community Identity, and Growth Progression across **8 Profile Presets** (`Fantasy`, `Cyberpunk`, `Gaming`, `Idol`, `Mystery`, `Monster`, `Sci-fi`, `Original`).
2. **19 VTuber Archetypes & 9 Weighted Rarities (100% Total):** Includes `Human`, `Catgirl / Catboy`, `Kitsune`, `Dragon`, `Vampire`, `Demon`, `Angelic Fantasy`, `Elf`, `Android`, `Cyborg`, `Robot`, `Ghost`, `Slime`, `Magical Girl`, `Space Traveler`, `Ancient Entity`, `Original Species`, `Cyber Fox`, and `Star Spirit`.
3. **Avatar Appearance & Alternate Outfits (13 Outfit Themes):** Generates 2D avatar descriptions, colour palettes, motifs, headwear, and accessories, plus alternate outfits that preserve the active VTuber identity.
4. **VTuber Lore Generator (10 Origin Worlds):** Supports both **Short** and **Detailed** lore modes.
5. **Personality & Streaming Style (14 Personalities, 13 Content Categories):** Catchphrases, quirks, energy levels, stream atmosphere, and fictional weekly schedules.
6. **Channel Branding & 11 Stream Asset Concepts:** Consistent brand palettes plus a category filter across all 11 conceptual VTuber assets (PFP, Banner, Overlay, Starting Soon, Ending, Offline, Chat Box, Sub Badges, Emotes, Membership Badges, Signature Background).
7. **Debut & Growth Planner:** Debut theme, announcement, week-1 & month-1 content plans, milestone events, and 6 fictional progression categories (`Newcomer` → `Legendary Virtual Icon`).
8. **Content Idea Generator (1 / 5 / 10 Ideas):** Tailored video/stream ideas with individual card rerolls and Virtual Talent Archive saving.
9. **VTuber Collaboration Generator:** Generates two-creator collab concepts with independent **Lock VTuber A** and **Lock VTuber B** controls.
10. **Virtual Talent Archive (6 Tabs):** Isolated `vtuberRNG_*` `LocalStorage` tabs (**VTuber Profiles**, **Avatar Designs**, **Lore**, **Branding**, **Content Ideas**, **Collaborations**) with search, filters, sorting, favourites (`★`), inline editing, comparison loading, and deletion.
11. **Neutral VTuber Comparison:** 10-dimension side-by-side comparison highlighting similarities and differences without declaring a universal winner.
12. **Optional Free AI Pixel-Art & Exports:** Pollinations.ai Classic free tier (45s cooldown, 4 prompt modes, 10-slot FIFO compressed uploads), CORS-safe **900×1280 Profile Card PNG**, and complete **Creator Profile Sheet Print-to-PDF**.

---

## Directory Structure

```text
vtuberRNG/
|-- index.html
|-- README.md
|-- css/
|   |-- style.css
|   |-- print.css
|-- js/
|   |-- vtuberData.js
|   |-- storage.js
|   |-- generator.js
|   |-- comparison.js
|   |-- archive.js
|   |-- imageGenerator.js
|   |-- export.js
|   |-- app.js
|-- assets/
    |-- icons/
    |   |-- vtuber-icon.svg
    |-- placeholders/
        |-- vtuber-placeholder.svg
```
