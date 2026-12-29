/**
 * BOSS RNG — Free AI Pixel-Art Boss & Arena Image Generator
 * Provider: Pollinations.ai Classic free tier (no API key, 45s cooldown)
 * Supports separate artwork modes for Boss Form and Boss Arena.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/boss-placeholder.svg";
  const LAST_CALL_KEY = "bossRNG_last_ai_ts";
  const RATE_LIMIT_SECONDS = 45;

  function buildPrompt(boss, arena, artMode) {
    if (artMode === "arena" && arena) {
      return [
        `2D retro dark fantasy RPG pixel art boss battle arena "${arena.name}"`,
        `environment: ${arena.environment}, theme: ${arena.theme}`,
        `terrain: ${arena.terrainCharacteristics}`,
        `atmosphere: ${arena.visualAtmosphere}`,
        `interactive features: ${arena.interactiveObjects}`,
        "wide scenic 32-bit pixel art game background, black and dark purple shadows with muted gold highlights, NO cross symbols, NO humans, NO text, NO watermark.",
      ].join(", ");
    }

    if (!boss) return "";
    return [
      `2D retro dark fantasy RPG pixel art boss sprite "${boss.name}, ${boss.title}"`,
      `role: ${boss.bossType}, species: ${boss.species}, size: ${boss.sizeCategory}`,
      `appearance: ${boss.appearance}`,
      `elemental affinity: ${boss.element}, rarity aura: ${(boss.rarity && boss.rarity.aura) || "dark golden halo"}`,
      "dramatic 32-bit RPG boss encounter portrait centered on obsidian dark purple background with muted gold rim lighting, NO cross symbols, NO text, NO watermark.",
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
        reject(new Error("Please choose a valid image file (PNG, JPG, WebP, or GIF)."));
        return;
      }
      const reader = new window.FileReader();
      reader.onerror = () => reject(new Error("Could not read image file."));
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

  window.BossImageGenerator = {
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
