/**
 * MAGIC RNG — Free AI Pixel-Art Magic & Spell Image Generator
 * Provider: Pollinations.ai Classic free tier (no API key, 45s cooldown)
 * Supports Magic profiles, Spells, and Hybrid Magic without modifying result data.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/magic-placeholder.svg";
  const LAST_CALL_KEY = "magicRNG_last_ai_ts";
  const RATE_LIMIT_SECONDS = 45;

  function buildPrompt(entry, artSubjectLabel) {
    if (!entry) return "";
    const subject = artSubjectLabel || (entry.spellType ? "fantasy RPG spell effect" : "fantasy RPG magical discipline emblem");
    const vis = entry.visualAppearance || entry.visualEffect || "swirling luminous arcane runes";
    const rarName = (entry.rarity && entry.rarity.name) || "Rare";

    return [
      `2D retro dark fantasy RPG pixel art illustration of ${subject} "${entry.name || "Arcane Sigil"}"`,
      `category: ${entry.category || "Arcane Magic"}, element: ${entry.element || "Arcane"}`,
      `visual manifestation: ${vis}`,
      `${rarName} tier magical aura with glowing geometric rune rings and floating stardust`,
      "32-bit pixel art spell icon and arcane grimoire art aesthetic, black and dark purple background with muted gold accents, NO cross symbols, NO humans, NO text, NO watermark.",
    ].join(", ");
  }

  function getCooldownRemaining() {
    try {
      const raw = window.localStorage.getItem(LAST_CALL_KEY);
      if (!raw) return 0;
      const lastTs = Number(raw);
      if (!Number.isFinite(lastTs)) return 0;
      const elapsed = Math.floor((Date.now() - lastTs) / 1000);
      return Math.max(0, RATE_LIMIT_SECONDS - elapsed);
    } catch (_err) {
      return 0;
    }
  }

  function markCooldownNow() {
    try {
      window.localStorage.setItem(LAST_CALL_KEY, String(Date.now()));
    } catch (_err) {
      // ignore
    }
  }

  function generateAiImageUrl(prompt, seed) {
    const clean = String(prompt || "").trim().slice(0, 720);
    const chosenSeed = Number.isFinite(Number(seed))
      ? Number(seed)
      : Math.floor(Math.random() * 999999);
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(clean)}?width=512&height=512&seed=${chosenSeed}&nologo=true&enhance=false`;
  }

  function compressUploadedFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Please select a valid image file (PNG, JPG, WebP, or GIF)."));
        return;
      }
      const reader = new window.FileReader();
      reader.onerror = () => reject(new Error("Could not read selected file."));
      reader.onload = () => {
        const img = new window.Image();
        img.onerror = () => reject(new Error("Could not decode image file."));
        img.onload = () => {
          const maxSide = 420;
          let w = img.naturalWidth || img.width || maxSide;
          let h = img.naturalHeight || img.height || maxSide;
          if (w > maxSide || h > maxSide) {
            const scale = maxSide / Math.max(w, h);
            w = Math.max(1, Math.round(w * scale));
            h = Math.max(1, Math.round(h * scale));
          }
          const canvas = window.document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#09070F";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          try {
            resolve(canvas.toDataURL("image/jpeg", 0.82));
          } catch (_err) {
            reject(new Error("Could not compress image for local storage."));
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.MagicImageGenerator = {
    DEFAULT_PLACEHOLDER,
    LAST_CALL_KEY,
    RATE_LIMIT_SECONDS,
    buildPrompt,
    getCooldownRemaining,
    markCooldownNow,
    generateAiImageUrl,
    compressUploadedFile,
  };
})(window);
