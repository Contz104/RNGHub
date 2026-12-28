/**
 * KINGDOM RNG — AI Pixel Art Fantasy Map Generator
 * Free Provider: Pollinations.ai Classic (no API key, no backend required)
 * Strictly generates top-down fantasy cartography MAPS (NO characters).
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/maps/kingdom-emblem.svg";
  const RATE_LIMIT_SECONDS = 45;
  const LAST_CALL_KEY = "kingdom_rng_last_ai_map_ts";

  function buildPrompt(kingdom) {
    if (!kingdom) {
      return "top-down retro 2D pixel art fantasy kingdom map, parchment and dark purple-gold cartography style, mountains, rivers, castles, no characters, no text";
    }

    const typeName = (kingdom.kingdomType && kingdom.kingdomType.name) || "Human Kingdom";
    const geoPrimary = (kingdom.geography && kingdom.geography.primary) || "Vast plains";
    const geoSecondary = (kingdom.geography && Array.isArray(kingdom.geography.secondary))
      ? kingdom.geography.secondary.join(" and ")
      : "";
    const climate = (kingdom.climate && kingdom.climate.name) || "Temperate";
    const capital = (kingdom.capital && kingdom.capital.type) || "Royal Capital";
    const popTier = (kingdom.population && kingdom.population.tier) || "Established Kingdom";
    const trait = Array.isArray(kingdom.characteristics) && kingdom.characteristics[0]
      ? kingdom.characteristics[0]
      : "";

    return [
      "top-down 2D retro pixel art fantasy world map",
      "classic SNES/GBA RPG overworld cartography",
      `map of a ${typeName.toLowerCase()} (${popTier.toLowerCase()})`,
      `dominant terrain: ${geoPrimary.toLowerCase()}${geoSecondary ? `, bordered by ${geoSecondary.toLowerCase()}` : ""}`,
      `${climate.toLowerCase()} climate atmosphere and seasonal colors`,
      `central ${capital.toLowerCase()} marked with tiny pixel citadel, winding roads, rivers, harbors or mountain passes`,
      trait ? `subtle landmark inspired by ${trait.toLowerCase()}` : "",
      "dark fantasy palette with muted gold borders, deep obsidian seas, dark purple shadows",
      "detailed map compass rose, ornate pixel frame, strictly landscape map only, NO characters, NO people, NO text labels, NO watermark",
    ].filter(Boolean).join(", ");
  }

  function randomSeed() {
    return Math.floor(Math.random() * 999999) + 1;
  }

  function getCooldownRemaining() {
    try {
      const last = Number(window.localStorage.getItem(LAST_CALL_KEY) || 0);
      if (!last) return 0;
      const elapsedSec = (Date.now() - last) / 1000;
      return Math.max(0, Math.ceil(RATE_LIMIT_SECONDS - elapsedSec));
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
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=640&height=480&seed=${seed}&nologo=true`;
  }

  function generateMap(kingdom, forceNewSeed) {
    const prompt = buildPrompt(kingdom);
    const seed = (!forceNewSeed && kingdom && kingdom.mapSeed) ? kingdom.mapSeed : randomSeed();
    const remaining = getCooldownRemaining();

    if (remaining > 0) {
      return Promise.reject(
        new Error(`Free tier cooldown: please wait ${remaining}s before generating another AI map (or copy the prompt / upload a map).`)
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
        reject(new Error("Map generation timed out. Free tier may be busy—try again shortly or copy the prompt."));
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
        reject(new Error("Could not load generated map. Free tier limit (~1 per 45s) may apply—copy the prompt or upload a map."));
      };

      img.src = url;
    });
  }

  function compressImageFile(file, maxDim, quality) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Please choose a valid image file (PNG, JPG, or WebP)."));
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        reject(new Error("Image file is too large (max 10 MB before compression)."));
        return;
      }

      const reader = new window.FileReader();
      reader.onerror = () => reject(new Error("Failed to read image file."));
      reader.onload = () => {
        const img = new window.Image();
        img.onerror = () => reject(new Error("Could not decode the selected image."));
        img.onload = () => {
          const limit = maxDim || 640;
          let width = img.naturalWidth || img.width;
          let height = img.naturalHeight || img.height;

          if (width > limit || height > limit) {
            if (width >= height) {
              height = Math.round((height * limit) / width);
              width = limit;
            } else {
              width = Math.round((width * limit) / height);
              height = limit;
            }
          }

          const canvas = window.document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, width, height);

          try {
            resolve(canvas.toDataURL("image/jpeg", quality || 0.78));
          } catch (_err) {
            reject(new Error("Browser failed to compress map image."));
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.KingdomMapGenerator = {
    DEFAULT_PLACEHOLDER,
    buildPrompt,
    buildUrl,
    generateMap,
    compressImageFile,
  };
})(window);
