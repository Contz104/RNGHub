/**
 * QUEST RNG — AI Pixel-Art Quest Illustration Generator
 * Free Provider: Pollinations.ai Classic (no API key, no backend, ~45s cooldown per IP)
 * Supports 5 image types: scene, location, npc, objective, boss.
 * Strictly NO cross symbols in prompts or placeholders.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/quest-placeholder.svg";
  const RATE_LIMIT_SECONDS = 45;
  const LAST_CALL_KEY = "questRNG_last_ai_ts";

  function buildPrompt(quest, imageType) {
    if (!quest) {
      return "detailed 2D retro pixel art dark fantasy RPG adventure tavern quest notice board with glowing golden parchment scroll and warm lantern light, crisp pixel clusters, NO cross symbols, NO text, NO watermark";
    }
    const mode = imageType || "scene";
    const id = quest.identity || {};
    const loc = quest.location || {};
    const giver = quest.giver || {};
    const obj = quest.objectives || {};
    const rar = quest.rarity || {};

    let subject = `dramatic fantasy RPG adventure scene for "${id.name || "ancient quest"}" (${id.category || "quest"}) at ${loc.locationName || "misty highlands"}, ${loc.landmark || "ancient archway"}, warm lantern light`;
    if (mode === "location") {
      subject = `scenic fantasy RPG landscape of ${loc.locationName || "ancient valley"} in ${loc.regionName || "highlands"}, ${loc.environment || "misty cliffs"}, ${loc.features || "stone bridges"}, featuring ${loc.landmark || "ancient monument"}`;
    } else if (mode === "npc") {
      subject = `expressive fantasy RPG character portrait of ${giver.name || "guild steward"}, ${(giver.species || "human").toLowerCase()} ${(giver.occupation || "archivist").toLowerCase()} (${(giver.title || "steward").toLowerCase()}), ${(giver.personality || "earnest").toLowerCase()} expression, tavern lantern backdrop`;
    } else if (mode === "objective") {
      subject = `mystical fantasy RPG quest item and shrine showcase: ${(obj.keyRelic || "glowing ancient astrolabe").toLowerCase()} resting at ${(loc.landmark || "ancient pedestal").toLowerCase()}, luminous golden runic sparks`;
    } else if (mode === "boss") {
      subject = `menacing fantasy RPG monster boss encounter: ${(obj.keyFoe || "obsidian wyvern").toLowerCase()} looming over ${(loc.locationName || "ruined canyon").toLowerCase()}, glowing elemental aura, dramatic twilight storm`;
    }

    return [
      "detailed 2D retro pixel art dark fantasy RPG illustration",
      subject,
      `climate and atmosphere: ${(loc.climate || "crisp twilight").toLowerCase()}, ${(rar.name || "rare").toLowerCase()} epic mood`,
      "obsidian charcoal shadows, muted gold highlights, deep royal purple twilight accents",
      "crisp readable pixel clusters, strong silhouette, NO cross symbols, NO UI overlay, NO text, NO watermark",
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
        reject(new Error("AI quest illustration timed out (provider busy or rate-limited). Try again in ~45s or upload custom art."));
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
        reject(new Error("Pollinations.ai Classic could not generate the quest scene right now (rate limit or network error)."));
      };

      img.src = url;
    });
  }

  async function generateArtwork(quest, imageType) {
    const remaining = getCooldownRemaining();
    if (remaining > 0) {
      throw new Error(`Free-tier cooldown active: please wait ${remaining}s before generating another AI quest illustration.`);
    }
    const prompt = buildPrompt(quest, imageType);
    const seed = randomSeed();
    const url = buildUrl(prompt, seed);
    recordCallTimestamp();
    await preloadImage(url, 38000);
    return { mode: "ai", imageType: imageType || "scene", src: url, seed, prompt };
  }

  function compressUploadedFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Please choose a valid image file (PNG, JPG, WEBP, GIF)."));
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        reject(new Error("Image is too large (max 8 MB before compression)."));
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

  window.QuestImageGenerator = {
    DEFAULT_PLACEHOLDER,
    RATE_LIMIT_SECONDS,
    buildPrompt,
    getCooldownRemaining,
    generateArtwork,
    compressUploadedFile,
  };
})(window);
