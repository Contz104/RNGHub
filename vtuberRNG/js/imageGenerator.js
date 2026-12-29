/**
 * VTUBER RNG — Optional Free AI Pixel-Art Image Generator (Pollinations.ai Classic)
 * Supports 4 prompt modes: Primary VTuber Portrait, Alternate Outfit Avatar,
 * Channel Branding Banner/Emblem, and Stream Asset Concept.
 * Zero API keys, 45s cooldown, compressed local uploads (10-slot FIFO), no cross symbols.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/vtuber-placeholder.svg";
  const COOLDOWN_SECONDS = 45;

  function buildPrompt(profile, altAvatar, mode) {
    if (!profile || !profile.identity) return "";
    const idn = profile.identity;
    const avt = mode === "altOutfit" && altAvatar ? altAvatar : profile.avatar;
    const brd = profile.branding;
    const pal = (avt && avt.colourPalette && avt.colourPalette.desc) || "deep black, muted gold, dark purple";

    if (mode === "branding") {
      return [
        "16-bit retro pixel-art virtual streamer channel logo and starry banner illustration",
        `theme: ${brd.brandTheme}, palette: ${pal}`,
        `visual motif: ${avt.visualMotif}`,
        `world backdrop: ${idn.originWorld}`,
        "dark fantasy retro gaming UI style, glowing muted gold frame, clean centered icon composition, NO text, NO watermark, NO cross symbols",
      ].join(", ");
    }

    if (mode === "asset") {
      return [
        "16-bit pixel-art cozy virtual streamer starting-soon desk room diorama",
        `inspired by ${idn.originWorld} and ${avt.outfitTheme} aesthetic`,
        `colour palette: ${pal}, featuring ${avt.visualMotif}`,
        "glowing retro CRT monitor, starry dark purple window, muted gold pixel accents, crisp pixel sprite art, NO text, NO watermark, NO cross symbols",
      ].join(", ");
    }

    return [
      "16-bit retro anime pixel-art original VTuber character bust portrait",
      `${idn.archetype} virtual creator (${idn.genderPresentation}), ${avt.hairStyle} in ${avt.hairColour}, ${avt.eyeColour}`,
      `wearing ${avt.outfitTheme} ${avt.outfit}, ${avt.headwear}, ${avt.accessories}`,
      `distinctive traits: ${avt.distinctiveFeatures}, motif: ${avt.visualMotif}`,
      `colour palette: ${pal}, dark starry midnight studio backdrop, crisp pixel shading, friendly expressive smile, general audience safe, NO text, NO watermark, NO cross symbols`,
    ].join(", ");
  }

  function getCooldownRemaining() {
    const last = window.VtuberStorage.getLastAiTimestamp();
    if (!last) return 0;
    const elapsed = Math.floor((Date.now() - last) / 1000);
    return Math.max(0, COOLDOWN_SECONDS - elapsed);
  }

  function markCooldownNow() {
    window.VtuberStorage.setLastAiTimestamp(Date.now());
  }

  function generateAiImageUrl(prompt) {
    const seed = Math.floor(Math.random() * 999999) + 1;
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=512&height=512&seed=${seed}&nologo=true`;
  }

  function compressUploadedFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Please select a valid image file (PNG, JPG, WebP, GIF)."));
        return;
      }
      const reader = new window.FileReader();
      reader.onerror = () => reject(new Error("Failed to read image file."));
      reader.onload = () => {
        const img = new window.Image();
        img.onerror = () => reject(new Error("Invalid image data."));
        img.onload = () => {
          const maxDim = 420;
          let w = img.width || maxDim;
          let h = img.height || maxDim;
          if (w > maxDim || h > maxDim) {
            if (w >= h) {
              h = Math.round((h * maxDim) / w);
              w = maxDim;
            } else {
              w = Math.round((w * maxDim) / h);
              h = maxDim;
            }
          }
          const canvas = window.document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0, w, h);
          try {
            resolve(canvas.toDataURL("image/jpeg", 0.82));
          } catch (_e) {
            reject(new Error("Could not compress uploaded image."));
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.VtuberImageGenerator = {
    DEFAULT_PLACEHOLDER,
    COOLDOWN_SECONDS,
    buildPrompt,
    getCooldownRemaining,
    markCooldownNow,
    generateAiImageUrl,
    compressUploadedFile,
  };
})(window);
