# CLASS RNG — Fantasy RPG Character Identity Generator

Part of **RNGHub** by **CONTZ104 / STARLESS STUDIO**.

- **Version:** 1.0.0
- **Technology:** HTML5, CSS3, Vanilla JavaScript, Local JSON, `LocalStorage`
- **Hub Return Path:** `../RNGHub/index.html`

---

## Features
- **20 Fantasy RPG Classes** (Knight, Assassin, Mage, Paladin, Necromancer, Ranger, Berserker, Summoner, Dark Knight, Spellblade, Cleric, Monk, Reaper, Warlord, Druid, Artificer, Elementalist, Shadow Hunter, Blood Mage, Arcane Archer).
- **14 Races & 10 Origins** with trait hooks that weave into generated background stories.
- **12 Elemental Affinities** with compatible class leanings and unique element abilities.
- **Compatible Ability System:** Generates 2 class-category main abilities + 1 element-matched main ability, plus 1–2 passive abilities.
- **7-Tier Rarity System (Total = 100%):**
  - Common: 40%
  - Uncommon: 25%
  - Rare: 16%
  - Epic: 10%
  - Legendary: 5%
  - Mythic: 3%
  - Divine: 1%
- **Balanced Statistics (1–100):** Strength, Agility, Intelligence, Vitality, Wisdom, and Luck shaped by class bias, race bonus, and a modest rarity lift (`+0` to `+12`).
- **3 Generation Modes:** Full Random, Class Focused (by category), and Element Focused.
- **Save & History System:** Isolated `LocalStorage` keys (`class_rng_saved_v1`, `class_rng_history_v1`, `class_rng_latest_v1`, `class_rng_prefs_v1`) — never touches HER RNG data.

---

## Directory Structure
```text
classRNG/
├── index.html
├── README.md
├── assets/portraits/class-placeholder.svg
├── css/
│   ├── style.css
│   └── responsive.css
├── data/
│   ├── classes.json
│   ├── races.json
│   ├── origins.json
│   ├── elements.json
│   ├── abilities.json
│   └── names.json
└── js/
    ├── rarity.js
    ├── stats.js
    ├── storage.js
    ├── generator.js
    └── main.js
```

## Expanding & Maintaining
To add a new class, race, origin, element, or ability, simply append an entry to the matching file inside `classRNG/data/`. No core code changes are needed unless introducing a new class category.
