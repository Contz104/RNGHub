/**
 * CLASS RNG — AI Pixel Art Portrait Generator
 * Free Provider: Pollinations.ai Classic (no API key, no backend required)
 *   - Endpoint: https://image.pollinations.ai/prompt/{encoded}?width=512&height=640&seed={seed}&nologo=true
 *   - Free-tier limit: ~1 image every 45 seconds per IP.
 *
 * Includes prompt copy fallback, compressed local image upload, and restore default.
 * Never alters character stats, class, abilities, or rarity when regenerating artwork.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/portraits/class-placeholder.svg";
  const RATE_LIMIT_SECONDS = 45;
  const LAST_CALL_KEY = "class_rng_last_ai_img_ts";

  function buildPrompt(char) {
    if (!char) {
      return "2D retro pixel art dark fantasy RPG character portrait, muted gold and dark purple palette, crisp pixel silhouette, no text, no watermark";
    }

    const race = (char.race && char.race.name) || "Human";
    const cls = (char.classDef && char.classDef.name) || "Adventurer";
    const role = (char.classDef && char.classDef.role) || "";
    const spec = (char.classDef && char.classDef.combatSpecialization) || "";
    const origin = (char.origin && char.origin.name) || "Forgotten Kingdom";
    const elem = (char.element && char.element.name) || "Arcane";
    const rarity = (char.rarity && char.rarity.name) || "Common";

    return [
      "2D retro pixel art bust portrait",
      "dark fantasy RPG character sprite",
      `${rarity.toLowerCase()} rank ${race.toLowerCase()} ${cls.toLowerCase()}`,
      role ? `${role.toLowerCase()} vibe` : "",
      spec ? `equipment inspired by ${spec.toLowerCase()}` : "",
      `${elem.toLowerCase()} elemental aura and subtle magical effects`,
      `atmospheric background of ${origin.toLowerCase()}`,
      "muted gold and dark purple color palette",
      "crisp clean pixel silhouette, indie SNES/GBA tactical RPG portrait style, no text, no watermark",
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
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=512&height=640&seed=${seed}&nologo=true`;
  }

  function generateImage(char, forceNewSeed) {
    const prompt = buildPrompt(char);
    const seed = (!forceNewSeed && char && char.imageSeed) ? char.imageSeed : randomSeed();
    const remaining = getCooldownRemaining();

    if (remaining > 0) {
      return Promise.reject(
        new Error(`Free tier cooldown: please wait ${remaining}s before generating another AI portrait (or copy the prompt / upload an image).`)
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
        reject(new Error("Image generation timed out. Free tier may be busy—try again shortly or copy the prompt."));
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
        reject(new Error("Could not load generated image. Free tier limit (~1 per 45s) may apply—copy the prompt or upload an image."));
      };

      img.src = url;
    });
  }

  function compressImageFile(file, maxDim, quality) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Please select a valid image file (PNG, JPG, or WebP)."));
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
          const limit = maxDim || 480;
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
            reject(new Error("Browser failed to compress image."));
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.ClassRngImageGenerator = {
    DEFAULT_PLACEHOLDER,
    buildPrompt,
    buildUrl,
    generateImage,
    compressImageFile,
  };
})(window);
