/**
 * WEAPON RNG — Free AI Pixel-Art Weapon Image Generator
 * Provider: Pollinations.ai Classic free tier (zero API key, ~1 image / 45s client cooldown)
 * Supports 4 image styles + prompt copy + compressed local upload + default SVG placeholder.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/weapon-placeholder.svg";
  const LAST_CALL_KEY = "weaponRNG_last_ai_ts";
  const RATE_LIMIT_SECONDS = 45;

  const IMAGE_STYLES = {
    icon: {
      key: "icon",
      label: "RPG Item Icon",
      promptSuffix:
        "crisp 16-bit retro RPG inventory item icon centered in square dark frame, bold pixel outline, clean silhouette, readable game sprite",
    },
    showcase: {
      key: "showcase",
      label: "Weapon Showcase",
      promptSuffix:
        "dramatic dark fantasy 32-bit pixel art weapon showcase resting diagonally over an obsidian forge pedestal with floating embers and gold rim light",
    },
    legendary: {
      key: "legendary",
      label: "Legendary Weapon Artwork",
      promptSuffix:
        "epic ornate 32-bit pixel art splash illustration of a mythical legendary fantasy weapon radiating luminous arcane aura against a starless dark sky",
    },
    relic: {
      key: "relic",
      label: "Ancient Relic Illustration",
      promptSuffix:
        "mystical ancient RPG relic pixel art illustration resting upon a weathered rune-carved stone altar with subtle golden dust motes",
    },
  };

  function getStyle(styleKey) {
    return IMAGE_STYLES[styleKey] || IMAGE_STYLES.showcase;
  }

  function buildPrompt(weapon, styleKey) {
    if (!weapon) return "";
    const style = getStyle(styleKey);
    const idn = weapon.identity || {};
    const app = weapon.appearance || {};
    const elem = weapon.element || {};
    const rar = weapon.rarity || {};

    const parts = [
      `Fictional fantasy RPG ${idn.category || "weapon"} (${idn.weaponType || "armament"})`,
      app.shape ? `shaped as a ${app.shape}` : "",
      `forged from ${app.mainMaterial || "starforged metal"} with ${app.secondaryMaterial || "dark alloy"} accents`,
      `colours ${app.mainColour || "obsidian black"} and ${app.secondaryColour || "muted gold"}`,
      `${app.designStyle || "dark fantasy"} style`,
      app.decorativeDetails ? `featuring ${app.decorativeDetails}` : "",
      app.handleDesign ? `grip with ${app.handleDesign}` : "",
      `${elem.label || "Arcane"} elemental affinity showing ${(elem.primary && elem.primary.aura) || "subtle glowing aura"}`,
      rar.aura ? `${rar.name || "Rare"} tier finish with ${rar.aura}` : "",
      style.promptSuffix,
      "dark purple and black background, muted gold accents, NO cross symbols, NO humans, NO hands, NO text, NO watermark.",
    ].filter(Boolean);

    return parts.join(", ");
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
      // ignore storage failure
    }
  }

  function generateAiImageUrl(prompt, seed) {
    const cleanPrompt = String(prompt || "").trim().slice(0, 720);
    const chosenSeed = Number.isFinite(Number(seed))
      ? Number(seed)
      : Math.floor(Math.random() * 999999);
    const encoded = encodeURIComponent(cleanPrompt);
    return `https://image.pollinations.ai/prompt/${encoded}?width=512&height=512&seed=${chosenSeed}&nologo=true&enhance=false`;
  }

  function compressUploadedFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Please choose a valid image file (PNG, JPG, WebP, or GIF)."));
        return;
      }
      const reader = new window.FileReader();
      reader.onerror = () => reject(new Error("Could not read the selected image file."));
      reader.onload = () => {
        const img = new window.Image();
        img.onerror = () => reject(new Error("The selected image could not be decoded."));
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
          ctx.fillStyle = "#0D0B14";
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          try {
            const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
            resolve(dataUrl);
          } catch (_err) {
            reject(new Error("Could not compress image for local storage."));
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.WeaponImageGenerator = {
    DEFAULT_PLACEHOLDER,
    LAST_CALL_KEY,
    RATE_LIMIT_SECONDS,
    IMAGE_STYLES,
    getStyle,
    buildPrompt,
    getCooldownRemaining,
    markCooldownNow,
    generateAiImageUrl,
    compressUploadedFile,
  };
})(window);
