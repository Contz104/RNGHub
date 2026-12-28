# RNGHub — Your World. Your Randomness.

A unified retro pixel-art collection platform bringing **nine independent RNG generators** together under one free-first static website.

- **Developer:** CONTZ104
- **Studio:** STARLESS STUDIO
- **Version:** 1.0.0 (Phase 5 — HER, CLASS, KINGDOM & CYBER RNG Available)
- **Hosting:** GitHub Pages ([https://contz104.github.io/RNGHub/](https://contz104.github.io/RNGHub/))
- **Target Cost:** RM0 (Free-First)

---

## Available Generators

| # | Generator | Category | Status | Path |
|---|---|---|---|---|
| 1 | **HER RNG** | Character Generator | **Available** | `herRNG/index.html` |
| 2 | **CLASS RNG** | Fantasy RPG | **Available** | `classRNG/index.html` |
| 3 | **KINGDOM RNG** | World Generator | **Available** | `kingdomRNG/index.html` |
| 4 | **CYBER RNG** | Cyberpunk | **Available** | `cyberRNG/index.html` |
| 5 | **CREATURE RNG** | Fantasy Creature | Coming Soon | Planned (`creatureRNG/`) |
| 6 | **ADVENTURER RNG** | Character Generator | Coming Soon | Planned (`adventurerRNG/`) |
| 7 | **LIFE RNG** | Life Scenario | Coming Soon | Planned (`lifeRNG/`) |
| 8 | **RELIC RNG** | Artifact Generator | Coming Soon | Planned (`relicRNG/`) |
| 9 | **GUILD RNG** | Organization Generator | Coming Soon | Planned (`guildRNG/`) |

### About HER RNG
HER RNG (`herRNG/`) is a Malaysian-inspired fictional girlfriend character generator featuring user profile setup, validation, 40/30/30 entertainment-only compatibility scoring, "Why looking for a GF/BF" prompts, generation history, local JSON datasets, and optional free AI pixel-art portrait generation (Pollinations.ai Classic tier + prompt copy & compressed image upload fallbacks).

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
└── herRNG/                     # Standalone integrated HER RNG v1.2.1
    ├── index.html
    ├── README.md
    ├── css/
    ├── js/
    ├── data/
    └── assets/
```

---

## Technologies Used

- HTML5, CSS3 & Vanilla JavaScript (zero frameworks, zero mandatory backend)
- Local JSON datasets per generator
- Browser `LocalStorage` for profiles, preferences, and saved results
- GitHub Pages static hosting

---

## Run Locally

```bash
python -m http.server 8000
```

- **RNGHub:** `http://localhost:8000/` (redirects to `RNGHub/index.html`)
- **HER RNG directly:** `http://localhost:8000/herRNG/`
