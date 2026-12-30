# PC RNG — Build Your Dream. Randomize Your Setup.

**PC RNG** (Generator #23 · Phase 25 of **RNGHub**) is a standalone, zero-backend desktop PC build randomizer built with HTML5, CSS3, and Vanilla JavaScript. It pairs curated Malaysian Ringgit (RM) hardware reference data with a 7-point structured hardware compatibility validator, lockable components, per-part rerolls, aesthetic customization, isolated `pcRNG_*` LocalStorage collections, multi-build comparison, optional free AI pixel-art generation, and 3 collectible PNG card exports plus a print-ready PDF specification sheet.

- **Tagline:** *Build Your Dream. Randomize Your Setup.*
- **Developer:** CONTZ104
- **Studio:** STARLESS STUDIO
- **Version:** 1.0.0
- **Live Hosting (GitHub Pages):** [https://contz104.github.io/RNGHub/pcRNG/](https://contz104.github.io/RNGHub/pcRNG/)
- **Cost:** RM0 (Free-First, No Paid APIs, No Mandatory Backend)

> **Reference Data Notice:** Hardware specifications and estimated prices are curated reference data. Real component models use accurate public core specifications; custom/fictional peripheral items are clearly labeled `[Fictional]`. Verify current specifications, compatibility and market prices before purchasing.

---

## Core Features

1. **One Complete Main PC Generator (Zero Auto-Generation on Load):**
   - Clean start state until you click **GENERATE PC** or load a saved rig.
   - 7 Malaysian Ringgit (RM) budget tiers (`Entry-Level RM1,000–RM2,000` through `Extreme RM15,000+`), Random Budget, and optional Custom Min/Max RM bounds with honest error handling if a target falls below dataset minimums.
   - 12 intended PC usages (`Office PC`, `Student PC`, `Programming PC`, `Casual Gaming PC`, `Gaming PC`, `High-End Gaming PC`, `Streaming PC`, `Content Creation PC`, `Video Editing PC`, `3D Rendering PC`, `Workstation PC`, `All-Rounder PC`).
   - Transparent RPG **Rank (E → SSS)** and **Rarity (Common → Godlike)** scoring based on CPU/GPU tier balance, usage RAM fit, storage capacity, and budget efficiency—never price alone.
2. **7-Point Structured Hardware Compatibility Validator (`js/compatibility.js`):**
   - Validates: (1) CPU & Motherboard socket/family/chipset, (2) RAM DDR generation & max capacity, (3) Motherboard & Case form factor, (4) GPU length vs. Case clearance + iGPU display output, (5) CPU Cooler socket & TDP class, (6) PSU wattage vs. estimated load + 25% headroom, and (7) Storage M.2 & SATA slots.
   - Outputs explicit `COMPATIBLE`, `WARNING`, or `INCOMPATIBLE` statuses and never marks a build compatible when structured fields are missing.
3. **Individual Component Rerolls, Locks & Aesthetic Customization:**
   - Lock any of the 8 core components or peripherals before regenerating.
   - Reroll CPU, GPU, Motherboard, RAM, Storage, PSU, Case, Cooling, Peripherals, Colour Theme, or RGB Theme individually—compatibility is re-verified on every reroll and current hardware is preserved if no compatible alternative exists.
   - Apply 8 Style Presets (`Black & Gold`, `Black & Purple`, `White & Silver`, `Black & Red`, `Cyber Blue`, `RGB Rainbow`, `Minimalist Black`, `Clean White`) without changing hardware.
4. **Isolated PC Collection (`pcRNG_*`) & Multi-Build Comparison:**
   - Save, search, filter (Budget, Usage, Rarity, Rank), sort (Newest, Oldest, Cost Low→High, Cost High→Low), delete, JSON export, and schema-validated JSON import.
   - Side-by-side comparison for **2 or more** builds highlighting each build's strengths without forcing an automatic winner.
5. **Optional Free AI Pixel-Art & 3 PNG Cards + PDF Export:**
   - Pollinations.ai Classic free tier (no API key, ~45s cooldown), prompt copy, 10-slot FIFO compressed image uploads (≤ 420px JPEG), and cross-free pixel-art SVG fallback.
   - Exports **PC Build Card PNG**, **PC Specification Card PNG**, **Complete PC Setup Card PNG** (900×1280 HTML5 Canvas with CORS guard), and a clean `@media print` **PDF Specification Sheet**.

---

## Project Structure

```text
pcRNG/
|-- index.html
|-- README.md
|-- css/
|   |-- style.css
|   |-- print.css
|-- js/
|   |-- data.js
|   |-- compatibility.js
|   |-- generator.js
|   |-- collection.js
|   |-- image-generator.js
|   |-- export.js
|   |-- app.js
|-- assets/
|   |-- icons/pc-icon.svg
|   |-- placeholders/pc-placeholder.svg
```

---

## LocalStorage Keys (Strictly Isolated)

- `pcRNG_collection` — Saved PC builds
- `pcRNG_recent` — Last 6 generated builds
- `pcRNG_uploads` — Up to 10 FIFO compressed custom setup images
- `pcRNG_settings` — Sound, animations, reduce-motion, and terminal theme
- `pcRNG_last_ai_ts` — Pollinations.ai 45-second cooldown timestamp
