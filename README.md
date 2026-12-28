# HER RNG

> **Your Profile. Your Random Match.**

A retro pixel-art fictional girlfriend character RNG generator built with HTML5, CSS3, Vanilla JavaScript, local JSON datasets, and browser `LocalStorage`.

- **Developer:** CONTZ
- **Studio:** STARLESS STUDIO
- **Version:** 1.0
- **Hosting:** GitHub Pages (static site, no backend required)

---

## Features

- **Landing Page** — HER RNG pixel logo, tagline, intro, and quick start CTA.
- **Profile Setup** — Name, age, occupation/study status, optional height & weight (profile info only, never used for judgment or compatibility), lifestyle rhythm, multi-select personality (8 options), multi-select interests (9 options), and custom hobbies with quick-add tags.
- **RNG Engine** — Combines profile-based attributes (shared interests, similar hobbies, personality synergy, lifestyle rhythm) with randomized attributes (name, age, occupation, height, primary + 1–2 secondary traits, hobbies, favourite things/activities, background). Uses anti-repeat checks against recent rolls.
- **Lightweight Generation Animation** — Slot-style cycling of names, occupations, traits, and interests with a pixel progress bar.
- **Result Page** — Full character sheet, temporary **pixel-art placeholder** (artwork TBD), entertainment-only **compatibility score (0%–100%)** with breakdown, `GENERATE AGAIN`, and `BACK TO PROFILE`.
- **Local Data Management** — Saves profile, latest character, generation history (up to 20 rolls), and CRT scanline preference in browser `LocalStorage`. Zero external servers or APIs.
- **Responsive Design** — Optimized for Android phones, tablets, laptops, and desktops.

---

## Project Structure

```text
.
├── index.html
├── .nojekyll
├── README.md
├── css/
│   └── styles.css
├── js/
│   ├── storage.js        # LocalStorage wrapper
│   ├── compatibility.js  # Entertainment-only compatibility scoring
│   ├── rng.js            # Character RNG engine
│   └── app.js            # UI controller & animations
└── data/
    ├── config.json
    ├── names.json
    ├── occupations.json
    ├── personalities.json
    └── traits.json
```

---

## Local Development

You can serve the folder with any static HTTP server:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

---

## Disclaimer

HER RNG is built purely for entertainment and fictional character generation. Height and weight are optional profile fields and are never used to judge physical attractiveness, personal worth, or compatibility. The compatibility percentage is fictional and not a scientific relationship prediction.
