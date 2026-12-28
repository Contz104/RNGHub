/**
 * CREATURE RNG — AI Pixel-Art Creature Image Generator
 * Free Provider: Pollinations.ai Classic (no API key, no backend, ~45s cooldown per IP)
 * Generates fantasy CREATURE art only (no human portraits, no cross symbols).
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/creature-placeholder.svg";
  const RATE_LIMIT_SECONDS = 45;
  const LAST_CALL_KEY = "rnghub_creature_last_ai_img_ts";

  function buildPrompt(c) {
    if (!c) {
      return "2D retro pixel art fantasy creature sprite, dark obsidian and muted gold palette, crisp silhouette, no humans, no text, no watermark";
    }
    const app = c.appearance || {};
    const elems = Array.isArray(c.elements) ? c.elements : [];
    const elemDesc = elems.map((e) => `${e.name.toLowerCase()} (${e.effect || "aura"})`).join(" and ");

    return [
      "detailed 2D retro pixel art",
      "classic fantasy RPG creature sprite",
      `${c.artStyle || "full-body fantasy creature"}`,
      `${(c.rarity && c.rarity.name) || "common"} rarity ${c.species} (${c.type})`,
      `${app.size || "medium"}, ${app.structure || "quadruped"}, ${app.limbs || "4 limbs"}`,
      `${app.covering || "scales"}, primary color ${(app.primaryColor || "obsidian").toLowerCase()}, secondary ${(app.secondaryColor || "muted gold").toLowerCase()}`,
      `${app.eyeType || "glowing golden eyes"}`,
      app.specialFeature || "",
      elemDesc ? `surrounded by ${elemDesc}` : "",
      c.habitat ? `habitat backdrop of ${c.habitat.name.toLowerCase()}` : "",
      "clear pixel clusters, distinct silhouette, readable collectible card composition, NO humans, NO human portraits, NO cross symbols, NO text, NO watermark",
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
    try { window.localStorage.setItem(LAST_CALL_KEY, String(Date.now())); } catch (_err) { /* ignore */ }
  }

  function buildUrl(prompt, seed) {
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=512&height=512&seed=${seed}&nologo=true`;
  }

  function generateImage(c, forceNewSeed) {
    const prompt = buildPrompt(c);
    const seed = (!forceNewSeed && c && c.imageSeed) ? c.imageSeed : randomSeed();
    const remaining = getCooldownRemaining();
    if (remaining > 0) {
      return Promise.reject(
        new Error(`Free tier cooldown: please wait ${remaining}s before generating another AI image (or copy prompt / upload art).`)
      );
    }
    recordCallTimestamp();
    const url = buildUrl(prompt, seed);

    return new Promise((resolve, reject) => {
      const img = new window.Image();
      let settled = false;
      const timer = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        img.src = "";
        reject(new Error("Image generation timed out. Free tier may be busy — copy prompt or try again."));
      }, 30000);
      img.onload = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        resolve({ source: "ai", url, seed, prompt });
      };
      img.onerror = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        reject(new Error("Could not load creature image. Free tier rate limit (~1 / 45s) may apply — copy prompt or upload art."));
      };
      img.src = url;
    });
  }

  function compressImageFile(file, maxDim, quality) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Please select a valid PNG, JPG, or WebP image."));
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        reject(new Error("Image exceeds 10 MB before compression."));
        return;
      }
      const reader = new window.FileReader();
      reader.onerror = () => reject(new Error("Failed to read file."));
      reader.onload = () => {
        const img = new window.Image();
        img.onerror = () => reject(new Error("Could not decode image."));
        img.onload = () => {
          const limit = maxDim || 480;
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > limit || h > limit) {
            if (w >= h) { h = Math.round((h * limit) / w); w = limit; }
            else { w = Math.round((w * limit) / h); h = limit; }
          }
          const canvas = window.document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          canvas.getContext("2d").drawImage(img, 0, 0, w, h);
          try { resolve(canvas.toDataURL("image/jpeg", quality || 0.78)); }
          catch (_err) { reject(new Error("Browser failed to compress image.")); }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.CreatureImageGenerator = {
    DEFAULT_PLACEHOLDER,
    getCooldownRemaining,
    buildPrompt,
    buildUrl,
    generateImage,
    compressImageFile,
  };
})(window);
