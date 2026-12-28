# HER RNG v1.1.0 — Pixel Girlfriend Update

> **Your Profile. Your Random Match.**

A retro pixel-art fictional girlfriend character RNG generator built with HTML5, CSS3, Vanilla JavaScript, local JSON datasets, and browser `LocalStorage`.

- **Developer:** CONTZ
- **Studio:** STARLESS STUDIO
- **Version:** **v1.2.1** (*Integrated into RNGHub — Phase 2*)
- **Hub Return Path:** `../RNGHub/index.html` (`← RNGHUB` button in top bar)
- **Hosting:** GitHub Pages (static site, no backend required)

---

## Standalone Maintenance & RNGHub Integration

HER RNG lives completely independently inside `herRNG/`. All CSS, JavaScript, JSON datasets, and placeholder assets use relative paths inside this folder, and all original `LocalStorage` keys (`her_rng_profile_v1`, `her_rng_latest_character_v1`, `her_rng_history_v2`, `her_rng_images_v1`, `her_rng_prefs_v1`, `her_rng_roll_count_v1`, `her_rng_last_ai_img_ts`) are preserved untouched for backward compatibility.

You can open `herRNG/index.html` directly without going through the main RNGHub homepage.

---

## What's New in v1.1.0

- **Malaysian Female Name Database:** Replaced generic names with a diverse Malaysian female name generator featuring 60+ given names (including Alya, Aisyah, Nurin, Hana, Sofea, Amira, Balqis, Damia, Iman, Maisarah, Nadhirah, Qistina, Syafiqa, Farah, Natasha, Humaira, Zara, Batrisyia, Aqilah, Adelia, Nurul, Ain, Hani, Sabrina, Mariam, Aleesya, Insyirah, Yasmin, Dania, and more) with natural two-part combinations and anti-repeat logic.
- **Malaysian-Inspired Character Identity:** Added subtle Malaysian background flavor (e.g., KL cafés, Penang/Melaka trips, local favourite foods) while keeping varied, believable fictional lifestyles.
- **AI Pixel Art Character Image Generator (Modular):**
  - Builds a detailed 2D anime-inspired retro pixel-art portrait prompt from each character's age, personality, occupation, interests, appearance descriptors, and backdrop.
  - Supports **GENERATE IMAGE**, **REGENERATE IMAGE** (never alters character stats/personality), **UPLOAD IMAGE**, **RESTORE DEFAULT**, and **COPY PROMPT**.
- **Image Upload & Compression:** Compresses user-uploaded PNG/JPG/WebP portraits via HTML5 `<canvas>` (max `480px`, JPEG quality `0.78`) and stores up to 10 recent character images separately in `LocalStorage` to protect quota.
- **Backward Compatibility:** Preserves all v1.0.0 features — Landing Page, Profile Setup validation, 40/30/30 compatibility calculation (height/weight never used), generation history (up to 15 entries), CRT toggle, and reduced-motion accessibility.

---

## Free AI Image Generation Provider & Limitations

- **Default Provider:** [Pollinations.ai](https://pollinations.ai) Classic free tier (no API key, no account, no backend, no secret keys exposed in browser).
- **Endpoint Format:** `https://image.pollinations.ai/prompt/{encodedPrompt}?width=512&height=640&seed={seed}&nologo=true`
- **Free-Tier Limitations:**
  - Rate limit of roughly **1 image every 45 seconds per IP address** (enforced with a friendly cooldown message in the app).
  - Resolution capped within `768×768` (the app requests `512×640` portrait ratio).
  - Service availability can fluctuate on the free tier.
- **Graceful Fallback:** If the provider is busy, rate-limited, or offline, the app remains 100% functional — users can copy the generated pixel-art prompt, upload their own artwork, or restore the default placeholder at any time.
- **Modular Architecture:** Providers are registered inside [js/image-generator.js](file:///d:/projectRNG/js/image-generator.js) (`pollinations`, `prompt_only`) so future providers can be plugged in easily without rewriting the UI.

---

## Project Structure

```text
.
├── index.html
├── .nojekyll
├── README.md
├── assets/
│   └── placeholders/
│       ├── logo-placeholder.svg
│       └── character-placeholder.svg
├── css/
│   └── styles.css
├── js/
│   ├── storage.js          # LocalStorage wrapper (profile, history, capped images)
│   ├── compatibility.js    # 40/30/30 entertainment-only compatibility calculator
│   ├── rng.js              # Malaysian character RNG engine (ages 18–30)
│   ├── image-generator.js  # Modular AI pixel-art generator, prompt builder & compressor
│   └── app.js              # UI controller, animations & image controls
└── data/
    ├── config.json
    ├── names.json          # Malaysian female name database
    ├── occupations.json
    ├── personalities.json
    └── traits.json         # Interests, hobbies, favourites, appearance & backgrounds
```

---

## Local Development

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

---

## Known Limitations

- Pollinations.ai free tier rate-limits to ~1 image per 45 seconds per IP and may occasionally time out under heavy load.
- AI-generated remote URLs require an internet connection to reload; compressed uploaded portraits work completely offline.
- `LocalStorage` caps stored portrait entries at 10 recent characters to stay within browser storage limits.

---

## Disclaimer

HER RNG is built purely for entertainment and fictional character generation. Height and weight are profile fields only and are never used to judge physical attractiveness, personal worth, or compatibility. The compatibility percentage is fictional and not a scientific relationship prediction.
