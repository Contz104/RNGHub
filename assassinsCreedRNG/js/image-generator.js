/**
 * ASSASSIN'S CREED RNG — Optional Free AI Pixel-Art Image Generator (Pollinations.ai Classic)
 * 6 Prompt Modes: Complete Assassin Portrait, Brotherhood Emblem, Hidden Blade Cosmetic
 * Illustration, Historical-Inspired Environment, Legendary Artifact, and Mission Scene.
 * Zero API keys, 45s cooldown, compressed uploads (<=5MB, max 10 FIFO), no cross symbols.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/assassin-placeholder.svg";
  const COOLDOWN_SECONDS = 45;
  const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
  const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

  function buildPrompt(complete, mode) {
    if (!complete || !complete.identity) return "";
    const idn = complete.identity;
    const brh = complete.brotherhood;
    const era = complete.era;
    const hb = complete.hiddenBlade;
    const art = complete.artifact;

    if (mode === "brotherhood") {
      return [
        "16-bit retro pixel-art stealth guild emblem heraldry on obsidian stone backdrop",
        `${brh.symbol}, colours: ${brh.colourScheme}`,
        `fictional organization theme: ${brh.organizationType}, subtle Animus digital scanlines`,
        "muted gold frame, deep red accents, crisp centered icon, NO text, NO watermark, NO cross symbols",
      ].join(", ");
    }
    if (mode === "hiddenBlade") {
      return [
        "16-bit retro pixel-art fantasy ornamental wrist cuff heirloom showcase on dark velvet",
        `${hb.bladeType} purely fictional cosmetic concept, material aesthetic: ${hb.materialTheme}`,
        `colours: ${hb.colourScheme}, engraving: ${hb.engravingDecoration}, emblem: ${hb.cosmetics.emblem}`,
        "museum display box lighting, muted gold border, non-operational RPG art prop, NO blueprint, NO schematics, NO text, NO watermark, NO cross symbols",
      ].join(", ");
    }
    if (mode === "era") {
      return [
        "16-bit retro pixel-art historical-inspired fantasy cityscape panorama at dusk",
        `${era.eraName} inspired setting: ${era.region}, architecture: ${era.architectureTheme}`,
        "dramatic moody sky, glowing lanterns, subtle Animus grid glow, dark charcoal and muted gold palette, NO text, NO watermark, NO cross symbols",
      ].join(", ");
    }
    if (mode === "artifact") {
      return [
        "16-bit retro pixel-art mysterious ancient RPG relic floating above a stone pedestal",
        `${art.artifactName} (${art.category}), ${art.appearance}`,
        "muted gold glow, deep crimson mist, dark archival vault backdrop, NO text, NO watermark, NO cross symbols",
      ].join(", ");
    }
    return [
      "16-bit retro pixel-art hooded historical-fiction fantasy scholar-assassin portrait",
      `${idn.gender} character in ${idn.appearance}`,
      `inspired by ${era.eraName} (${era.clothingTheme}), ${idn.personality} expression`,
      "dark charcoal Animus-inspired background with subtle gold geometric grid and deep crimson edge light, NO violence, NO blood, NO text, NO watermark, NO cross symbols",
    ].join(", ");
  }

  function getCooldownRemaining() {
    const last = window.AcArchive.getLastAiTimestamp();
    if (!last) return 0;
    return Math.max(0, COOLDOWN_SECONDS - Math.floor((Date.now() - last) / 1000));
  }

  function markCooldownNow() {
    window.AcArchive.setLastAiTimestamp(Date.now());
  }

  function generateAiImageUrl(prompt) {
    const seed = Math.floor(Math.random() * 999999) + 1;
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=512&height=512&seed=${seed}&nologo=true`;
  }

  function validateUploadFile(file) {
    if (!file) return { ok: false, error: "No image file selected." };
    if (!ALLOWED_TYPES.includes(file.type)) return { ok: false, error: "Unsupported format. Use PNG, JPEG, WebP, or GIF." };
    if (typeof file.size === "number" && file.size > MAX_UPLOAD_BYTES) return { ok: false, error: "Image exceeds 5 MB limit." };
    return { ok: true };
  }

  function compressUploadedFile(file) {
    return new Promise((resolve, reject) => {
      const check = validateUploadFile(file);
      if (!check.ok) return reject(new Error(check.error));
      const reader = new window.FileReader();
      reader.onerror = () => reject(new Error("Failed to read uploaded image."));
      reader.onload = () => {
        const img = new window.Image();
        img.onerror = () => reject(new Error("Invalid image data."));
        img.onload = () => {
          const maxDim = 420;
          let w = img.width || maxDim;
          let h = img.height || maxDim;
          if (w > maxDim || h > maxDim) {
            if (w >= h) { h = Math.round((h * maxDim) / w); w = maxDim; }
            else { w = Math.round((w * maxDim) / h); h = maxDim; }
          }
          const canvas = window.document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          canvas.getContext("2d").drawImage(img, 0, 0, w, h);
          try { resolve(canvas.toDataURL("image/jpeg", 0.82)); }
          catch (_err) { reject(new Error("Could not compress image.")); }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.AcImageGenerator = {
    DEFAULT_PLACEHOLDER,
    COOLDOWN_SECONDS,
    MAX_UPLOAD_BYTES,
    buildPrompt,
    getCooldownRemaining,
    markCooldownNow,
    generateAiImageUrl,
    validateUploadFile,
    compressUploadedFile,
  };
})(window);
