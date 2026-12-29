/**
 * GUN RNG — Free AI Pixel-Art Imaginary Energy Equipment Generator
 * Provider: Pollinations.ai Classic free tier (no API key, 45s cooldown)
 * Supports Equipment, Alternate Cosmetic Skin, and Equipment Set artwork modes.
 * Strictly imaginative fantasy/sci-fi energy gear; no realistic firearm diagrams or cross symbols.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/gun-placeholder.svg";
  const LAST_CALL_KEY = "gunRNG_last_ai_ts";
  const RATE_LIMIT_SECONDS = 45;

  function buildPrompt(equipment, customSkin, equipSet, artMode) {
    if (artMode === "custom" && customSkin) {
      return [
        `2D retro sci-fi fantasy RPG pixel art imaginary crystal energy caster "${customSkin.baseEquipmentName}"`,
        `alternate cosmetic skin: ${customSkin.bodyDesign}, ${customSkin.surfaceMaterial}, ${customSkin.colourScheme}`,
        `glowing ${customSkin.energyCoreAppearance}, ${customSkin.decorativePattern}, ${customSkin.lightEffect}, ${customSkin.energyAura}`,
        "colorful stylized game inventory icon art on dark purple-black background with muted gold rim light, purely imaginary glowing sci-fi fantasy prop, NO realistic firearm blueprint, NO cross symbols, NO humans, NO text, NO watermark.",
      ].join(", ");
    }

    if (artMode === "set" && equipSet) {
      return [
        `2D retro sci-fi fantasy RPG pixel art showcase of themed imaginary energy equipment collection "${equipSet.name}"`,
        `unified style: ${equipSet.sharedVisualIdentity}`,
        `shared ${equipSet.energyType} crystal core glow displayed on an obsidian museum pedestal`,
        "32-bit RPG item collection display, black and dark purple backdrop with muted gold accents, purely imaginary glowing energy relics, NO realistic firearm blueprint, NO cross symbols, NO text, NO watermark.",
      ].join(", ");
    }

    if (!equipment) return "";
    return [
      `2D retro sci-fi fantasy RPG pixel art imaginary energy ${equipment.equipmentType} "${equipment.name}"`,
      `design theme: ${equipment.designTheme}, colours: ${equipment.mainColour} and ${equipment.secondaryColour}`,
      `appearance: ${equipment.appearanceDescription}`,
      `glowing ${equipment.energyType} crystal core aura, ${equipment.rarity.name} tier stylized game sprite`,
      "32-bit RPG inventory showcase on black and dark purple background with muted gold accents, purely imaginary fantasy energy projector, NO realistic firearm blueprint, NO cross symbols, NO humans, NO text, NO watermark.",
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

  window.GunImageGenerator = {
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
