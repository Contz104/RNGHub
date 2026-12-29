/**
 * BACKSTORY RNG — Free AI Pixel-Art Character Portrait Generator
 * Provider: Pollinations.ai Classic free tier (no API key, 45s cooldown)
 * Adapts visual aesthetic to the character's selected World Setting & Origin.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/backstory-placeholder.svg";
  const LAST_CALL_KEY = "backstoryRNG_last_ai_ts";
  const RATE_LIMIT_SECONDS = 45;

  function buildPrompt(character) {
    if (!character || !character.identity) return "";
    const idn = character.identity;
    const o = character.origin || {};
    const p = character.personality || {};
    const sCue = (character._settingObj && character._settingObj.visualCue) || "detailed RPG cloak and keepsake lantern";
    const genderTxt = idn.gender && idn.gender !== "Unspecified" ? `${idn.gender.toLowerCase()} ` : "";

    return [
      `2D retro RPG pixel art character portrait of a ${idn.ageCategory || "adult"} ${genderTxt}${idn.species || "Human"} ${idn.occupation || "wanderer"}`,
      `world setting: ${idn.worldSetting || "Fantasy RPG"}`,
      `origin background: ${o.preset || "Wanderer"} from ${o.homeland || "distant frontier"}`,
      `expression reflecting a ${p.mainPersonality || "thoughtful"} personality driven by ${p.primaryMotivation || "discovery"}`,
      `attire and mood: ${sCue}`,
      "32-bit expressive anime-inspired retro RPG portrait sprite, dark obsidian and muted gold atmospheric backdrop, NO cross symbols, NO text, NO watermark.",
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
      reader.onerror = () => reject(new Error("Could not read selected file."));
      reader.onload = () => {
        const img = new window.Image();
        img.onerror = () => reject(new Error("Could not decode image."));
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

  window.BackstoryImageGenerator = {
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
