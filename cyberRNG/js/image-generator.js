/**
 * CYBER RNG — AI Pixel Art Portrait Generator
 * Free Provider: Pollinations.ai Classic (no API key, no backend required)
 * Includes prompt copy fallback, compressed upload, and restore default.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/cyber-emblem.svg";
  const RATE_LIMIT_SECONDS = 45;
  const LAST_CALL_KEY = "rnghub_cyber_last_ai_img_ts";

  function buildPrompt(c) {
    if (!c) {
      return "2D retro pixel art cyberpunk character bust portrait, obsidian and dark purple palette with subtle cyan and muted gold accents, crisp silhouette, no text, no watermark";
    }
    const id = c.identity || {};
    const bg = c.background || {};
    const tech = c.technology || {};
    const spec = (c.specialization && c.specialization.name) || "Cybernetic Specialist";
    const rarity = (c.rarity && c.rarity.name) || "Common";
    return [
      "2D retro pixel art bust portrait",
      "cyberpunk anime-inspired character sprite",
      `${rarity.toLowerCase()} rank ${(id.gender || "androgynous").toLowerCase()} ${spec.toLowerCase()}`,
      `age ${id.age || 28}, ${id.origin || "futuristic"} heritage`,
      id.archetype ? `${id.archetype.toLowerCase()} vibe` : "",
      tech.visualAug ? `wearing ${tech.visualAug.toLowerCase()}` : "",
      tech.neuralInterface ? `subtle ${tech.neuralInterface.toLowerCase()}` : "",
      bg.district ? `neon rainy backdrop of ${bg.district.toLowerCase()}` : "rainy cyberpunk skyline",
      "dark charcoal and purple palette with muted gold and subtle cyan glow",
      "crisp pixel silhouette, indie game portrait style, NO cross symbols, NO text, NO watermark",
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

  function generateImage(char, forceNewSeed) {
    const prompt = buildPrompt(char);
    const seed = (!forceNewSeed && char && char.imageSeed) ? char.imageSeed : randomSeed();
    const remaining = getCooldownRemaining();
    if (remaining > 0) {
      return Promise.reject(new Error(`Free tier cooldown: wait ${remaining}s before regenerating (or copy prompt / upload image).`));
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
        reject(new Error("Could not load image. Free tier limit (~1 / 45s) may apply — copy prompt or upload image."));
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
          catch (_err) { reject(new Error("Compression failed.")); }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.CyberImageGenerator = {
    DEFAULT_PLACEHOLDER,
    buildPrompt,
    buildUrl,
    generateImage,
    compressImageFile,
  };
})(window);
