/**
 * DRAGON RNG — Free AI Pixel-Art Dragon Image Generator
 * Provider: Pollinations.ai Classic free tier (no API key, 45s client cooldown)
 * Supports 5 styles: Dragon Portrait, Full Body Dragon Sprite, Dragon Battle Artwork,
 * Legendary Dragon Illustration, Dragon Egg Illustration.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/dragon-placeholder.svg";
  const LAST_CALL_KEY = "dragonRNG_last_ai_ts";
  const RATE_LIMIT_SECONDS = 45;

  const IMAGE_STYLES = {
    portrait: {
      key: "portrait",
      label: "Dragon Portrait",
      suffix: "dramatic 32-bit retro RPG pixel art close-up dragon portrait showing sculpted head, glowing eyes, and ornate horns against a dark starry sky",
    },
    sprite: {
      key: "sprite",
      label: "Full Body Dragon Sprite",
      suffix: "crisp 16-bit fantasy RPG full-body dragon battle sprite centered cleanly on dark obsidian background, readable winged silhouette, bold pixel edges",
    },
    battle: {
      key: "battle",
      label: "Dragon Battle Artwork",
      suffix: "dynamic 32-bit dark fantasy pixel art dragon soaring in action mid-flight channeling elemental breath energy over dramatic peaks",
    },
    legendary: {
      key: "legendary",
      label: "Legendary Dragon Illustration",
      suffix: "epic high-detail 32-bit pixel art splash illustration of a mythical sovereign dragon glowing with gold and elemental aura over an ancient sanctuary",
    },
    egg: {
      key: "egg",
      label: "Dragon Egg Illustration",
      suffix: "detailed 32-bit pixel art mystical dragon egg resting inside a glowing rune-carved stone nest surrounded by elemental sparks",
    },
  };

  function getStyle(key) {
    return IMAGE_STYLES[key] || IMAGE_STYLES.portrait;
  }

  function buildPrompt(dragon, styleKey) {
    if (!dragon) return "";
    const style = getStyle(styleKey);
    const idn = dragon.identity || {};
    const app = dragon.appearance || {};
    const elem = dragon.element || {};
    const rar = dragon.rarity || {};

    if (style.key === "egg") {
      return [
        `2D dark fantasy pixel art dragon egg of a ${idn.species || "Western Dragon"}`,
        `shell coloured ${app.scaleColour || "obsidian and gold"} veined with ${app.wingColour || "amber"} glow`,
        `elemental signature: ${elem.label || "Fire"} showing ${(elem.primary && elem.primary.aura) || "glowing embers"}`,
        `${rar.name || "Rare"} tier draconic clutch resting in ${(dragon.habitat && dragon.habitat.primaryHabitat) || "mountain sanctuary"}`,
        style.suffix,
        "black and dark purple palette with muted gold accents, NO cross symbols, NO humans, NO text, NO watermark.",
      ].join(", ");
    }

    const spDesc = idn.hybridDetail || idn.species || "Western Dragon";
    return [
      `2D dark fantasy RPG pixel art ${spDesc} dragon (${idn.ageCategory || "Adult"}, ${idn.sizeCategory || "Large"})`,
      `body: ${app.bodyStructure || "winged dragon frame"}`,
      `scales: ${app.scaleColour || "obsidian-crimson"} (${app.scaleTexture || "overlapping scales"})`,
      `wings: ${app.wingsType || "broad wings"} in ${app.wingColour || "molten amber"}`,
      `horns: ${app.hornDesign || "sweeping horns"}, eyes: ${app.eyeColour || "blazing gold"}`,
      `distinctive feature: ${app.distinctiveFeatures || "glowing dorsal spine"}`,
      `elemental aura: ${elem.label || "Fire"} — ${(elem.primary && elem.primary.aura) || "rising embers"}`,
      style.suffix,
      "black and dark purple background with muted gold rim lighting, NO cross symbols, NO text, NO watermark.",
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
      reader.onerror = () => reject(new Error("Could not read selected image file."));
      reader.onload = () => {
        const img = new window.Image();
        img.onerror = () => reject(new Error("Selected image could not be decoded."));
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

  window.DragonImageGenerator = {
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
