/**
 * ADVENTURER RNG — AI Pixel-Art Character Portrait Generator
 * Free Provider: Pollinations.ai Classic (no API key, no backend, ~45s cooldown per IP)
 * Strictly NO cross symbols, NO text, NO watermark.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/adventurer-placeholder.svg";
  const RATE_LIMIT_SECONDS = 45;
  const LAST_CALL_KEY = "rnghub_adventurer_last_ai_img_ts";

  function buildPrompt(a) {
    if (!a) {
      return "2D retro pixel art full-body fantasy RPG adventurer portrait, dark fantasy obsidian and muted gold palette, crisp silhouette, no text, no watermark";
    }
    const id = a.identity || {};
    const cls = a.classDef || {};
    const race = a.race || {};
    const eq = a.equipment || {};
    const elem = (cls.elements && cls.elements[0]) || "Arcane";

    return [
      "detailed 2D retro pixel art",
      "classic fantasy RPG full-body adventurer character sprite",
      `${(a.rarity && a.rarity.name) || "common"} rarity ${(id.gender || "androgynous").toLowerCase()} ${(race.name || "human").toLowerCase()} ${(cls.name || "knight").toLowerCase()}`,
      `adult age ${id.age || 25}`,
      eq.weapon ? `holding ${eq.weapon.name.toLowerCase()}` : "",
      eq.armour ? `wearing ${eq.armour.name.toLowerCase()}` : "",
      `subtle ${elem.toLowerCase()} aura effects`,
      `atmosphere of ${(id.origin || "fantasy kingdom").toLowerCase()}`,
      "dark obsidian, muted gold and dark purple palette",
      "clear pixel silhouette, indie tactical RPG character collection style, NO cross symbols, NO text, NO watermark",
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
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=512&height=640&seed=${seed}&nologo=true`;
  }

  function generateImage(a, forceNewSeed) {
    const prompt = buildPrompt(a);
    const seed = (!forceNewSeed && a && a.imageSeed) ? a.imageSeed : randomSeed();
    const remaining = getCooldownRemaining();
    if (remaining > 0) {
      return Promise.reject(
        new Error(`Free tier cooldown: please wait ${remaining}s before generating another portrait (or copy prompt / upload art).`)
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
        reject(new Error("Could not load portrait. Free tier limit (~1 / 45s) may apply — copy prompt or upload art."));
      };
      img.src = url;
    });
  }

  function compressImageFile(file, maxDim, quality) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Please choose a valid PNG, JPG, or WebP image."));
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        reject(new Error("Image exceeds 10 MB before compression."));
        return;
      }
      const reader = new window.FileReader();
      reader.onerror = () => reject(new Error("Failed to read image."));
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
          catch (_err) { reject(new Error("Compression failed.")); }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.AdventurerImageGenerator = {
    DEFAULT_PLACEHOLDER,
    getCooldownRemaining,
    buildPrompt,
    buildUrl,
    generateImage,
    compressImageFile,
  };
})(window);
