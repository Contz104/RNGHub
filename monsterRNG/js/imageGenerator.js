/**
 * MONSTER RNG — AI Pixel-Art Monster Illustration Generator
 * Free Provider: Pollinations.ai Classic (no API key, no backend, ~45s cooldown per IP)
 * Strictly NO cross symbols in prompts or placeholders.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/monster-placeholder.svg";
  const RATE_LIMIT_SECONDS = 45;
  const LAST_CALL_KEY = "monsterRNG_last_ai_ts";

  function buildPrompt(monster) {
    if (!monster) {
      return "detailed 2D retro pixel art fantasy RPG monster boss sprite on dark obsidian backdrop, muted gold and dark purple atmospheric lighting, crisp pixel clusters, NO cross symbols, NO humans, NO text, NO watermark";
    }
    const id = monster.identity || {};
    const ph = monster.physical || {};
    const el = monster.element || {};
    const rar = monster.rarity || {};
    const thr = monster.threatRank || {};

    return [
      "detailed 2D retro pixel art fantasy RPG monster illustration",
      `creature: ${id.name || "unknown monster"}, ${id.species || "beast"} (${id.classification || "fantasy creature"})`,
      `body: ${(ph.sizeCategory || "large").toLowerCase()} ${(ph.bodyStructure || "predator").toLowerCase()}, ${(ph.texture || "scales").toLowerCase()}, ${(ph.headStructure || "horned head").toLowerCase()}, ${(ph.eyes || "glowing eyes").toLowerCase()}`,
      `colours: ${(ph.mainColour || "obsidian black").toLowerCase()} primary and ${(ph.secondaryColour || "muted gold").toLowerCase()} secondary`,
      `elemental aura: ${(el.label || "arcane").toLowerCase()} — ${(el.primary && el.primary.aura) || "glowing sparks"}`,
      `distinctive feature: ${(ph.distinctiveFeatures || "glowing dorsal ridges").toLowerCase()}`,
      `atmosphere: ${(rar.name || "rare").toLowerCase()} rarity, ${(thr.name || "rank b").toLowerCase()} threat aura, obsidian charcoal cavern backdrop`,
      "distinct readable monster silhouette, crisp pixel clusters, full creature view, NO cross symbols, NO humans, NO text, NO watermark",
    ].filter(Boolean).join(", ");
  }

  function randomSeed() {
    return Math.floor(Math.random() * 999999) + 1;
  }

  function getCooldownRemaining() {
    try {
      const last = Number(window.localStorage.getItem(LAST_CALL_KEY) || 0);
      if (!last) return 0;
      return Math.max(0, Math.ceil(RATE_LIMIT_SECONDS - (Date.now() - last) / 1000));
    } catch (_err) {
      return 0;
    }
  }

  function recordCallTimestamp() {
    try {
      window.localStorage.setItem(LAST_CALL_KEY, String(Date.now()));
    } catch (_err) {
      /* ignore */
    }
  }

  function buildUrl(prompt, seed) {
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=512&height=512&seed=${seed}&nologo=true`;
  }

  function preloadImage(url, timeoutMs) {
    return new Promise((resolve, reject) => {
      const img = new window.Image();
      let settled = false;
      const timer = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        reject(new Error("AI monster illustration timed out (provider busy or rate-limited). Try again in ~45s or upload custom art."));
      }, timeoutMs || 38000);

      img.onload = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        if ((img.naturalWidth || 0) < 32 || (img.naturalHeight || 0) < 32) {
          reject(new Error("Provider returned an invalid image. Try again or upload custom art."));
          return;
        }
        resolve(url);
      };

      img.onerror = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        reject(new Error("Pollinations.ai Classic could not generate the monster right now (rate limit or network error)."));
      };

      img.src = url;
    });
  }

  async function generateArtwork(monster) {
    const remaining = getCooldownRemaining();
    if (remaining > 0) {
      throw new Error(`Free-tier cooldown active: please wait ${remaining}s before generating another AI monster illustration.`);
    }
    const prompt = buildPrompt(monster);
    const seed = randomSeed();
    const url = buildUrl(prompt, seed);
    recordCallTimestamp();
    await preloadImage(url, 38000);
    return { mode: "ai", src: url, seed, prompt };
  }

  function compressUploadedFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Please select a valid image file (PNG, JPG, WEBP, GIF)."));
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        reject(new Error("Image file is too large (max 8 MB before compression)."));
        return;
      }
      const reader = new window.FileReader();
      reader.onerror = () => reject(new Error("Could not read selected image file."));
      reader.onload = () => {
        const img = new window.Image();
        img.onerror = () => reject(new Error("Selected file could not be decoded as an image."));
        img.onload = () => {
          try {
            const maxDim = 420;
            const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
            const w = Math.max(1, Math.round(img.width * scale));
            const h = Math.max(1, Math.round(img.height * scale));
            const canvas = window.document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#0B0B0B";
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
            resolve({ mode: "uploaded", src: dataUrl });
          } catch (_err) {
            reject(new Error("Could not compress uploaded image."));
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.MonsterImageGenerator = {
    DEFAULT_PLACEHOLDER,
    RATE_LIMIT_SECONDS,
    buildPrompt,
    getCooldownRemaining,
    generateArtwork,
    compressUploadedFile,
  };
})(window);
