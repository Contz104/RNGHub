/**
 * HER RNG — Modular AI Pixel Art Image Generator (v1.1.0)
 *
 * Free Provider: Pollinations.ai Classic (no API key, no backend required)
 *   - Endpoint: https://image.pollinations.ai/prompt/{encoded}?width=512&height=640&seed={seed}&nologo=true
 *   - Free-tier limit: ~1 image every 45 seconds per IP; max scale fits within 768x768.
 *
 * Graceful Fallback:
 *   - Detailed pixel-art prompt generation & copy button always available.
 *   - Local image upload (compressed via Canvas to protect LocalStorage quota).
 *   - Restore default placeholder at any time.
 *   - Regenerating an image NEVER alters character attributes or personality.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/character-placeholder.svg";
  const RATE_LIMIT_SECONDS = 45;
  const LAST_CALL_KEY = "her_rng_last_ai_img_ts";

  function buildPrompt(character) {
    if (!character) {
      return "2D retro pixel art portrait of a friendly young Malaysian woman, anime-inspired pixel sprite, dark purple and muted gold palette, clean silhouette";
    }

    const app = character.appearance || {};
    const primary = (character.personality && character.personality.primary) || "Cheerful";
    const secondary = (character.personality && Array.isArray(character.personality.secondary))
      ? character.personality.secondary.join(", ")
      : "";
    const interests = Array.isArray(character.interests) ? character.interests.slice(0, 3).join(", ") : "";
    const age = character.age || 22;
    const occupation = character.occupation || "creative student";

    const parts = [
      "2D retro pixel art bust portrait",
      "anime-inspired pixel character sprite",
      `young Malaysian woman age ${age}`,
      `${primary.toLowerCase()} personality${secondary ? ` (${secondary.toLowerCase()})` : ""}`,
      `occupation vibe: ${occupation.toLowerCase()}`,
      app.hairStyle ? (app.hairStyle.includes("hijab") ? app.hairStyle : `${app.hairColor || "dark"} ${app.hairStyle}`) : "dark espresso layered hair",
      app.expression || "warm gentle smile",
      app.outfit || "cozy dark purple knit cardigan over a cream shirt",
      interests ? `subtle visual hints of ${interests.toLowerCase()}` : "",
      app.backdrop || "cozy starry night balcony with soft purple clouds",
      "muted gold and dark purple color palette",
      "clean crisp pixel silhouette, high-quality indie visual novel style, no text, no watermark",
    ].filter(Boolean);

    return parts.join(", ");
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

  const providers = {
    pollinations: {
      id: "pollinations",
      label: "Pollinations.ai (Free Classic Tier)",
      requiresKey: false,
      buildUrl(prompt, seed) {
        const encoded = encodeURIComponent(prompt);
        return `https://image.pollinations.ai/prompt/${encoded}?width=512&height=640&seed=${seed}&nologo=true`;
      },
      generate(prompt, seed, timeoutMs) {
        const url = this.buildUrl(prompt, seed);
        return new Promise((resolve, reject) => {
          const img = new window.Image();
          let settled = false;

          const timer = window.setTimeout(() => {
            if (settled) return;
            settled = true;
            img.src = "";
            reject(new Error("Image generation timed out. The free tier may be busy—try again shortly or copy the prompt."));
          }, timeoutMs || 30000);

          img.onload = () => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timer);
            resolve({ source: "ai", provider: "pollinations", url, seed, prompt });
          };

          img.onerror = () => {
            if (settled) return;
            settled = true;
            window.clearTimeout(timer);
            reject(new Error("Could not load generated image. Free tier limit (~1 per 45s) may apply—copy the prompt or upload an image."));
          };

          img.crossOrigin = "anonymous";
          img.src = url;
        });
      },
    },

    prompt_only: {
      id: "prompt_only",
      label: "Prompt-Only Fallback (Local)",
      requiresKey: false,
      generate(prompt, seed) {
        return Promise.resolve({
          source: "fallback",
          provider: "prompt_only",
          url: DEFAULT_PLACEHOLDER,
          seed,
          prompt,
        });
      },
    },
  };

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
            const dataUrl = canvas.toDataURL("image/jpeg", quality || 0.78);
            resolve(dataUrl);
          } catch (_err) {
            reject(new Error("Browser failed to compress image."));
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.HerRngImageGenerator = {
    DEFAULT_PLACEHOLDER,
    RATE_LIMIT_SECONDS,
    providers,
    activeProviderId: "pollinations",
    buildPrompt,
    randomSeed,
    getCooldownRemaining,
    compressImageFile,

    setProvider(providerId) {
      if (providers[providerId]) {
        this.activeProviderId = providerId;
      }
    },

    getActiveProvider() {
      return providers[this.activeProviderId] || providers.prompt_only;
    },

    async generateForCharacter(character, forceNewSeed) {
      const provider = this.getActiveProvider();
      const prompt = buildPrompt(character);
      const seed = (!forceNewSeed && character && character.imageSeed) ? character.imageSeed : randomSeed();

      if (provider.id === "pollinations") {
        const remaining = getCooldownRemaining();
        if (remaining > 0) {
          throw new Error(`Free tier cooldown: please wait ${remaining}s before generating another AI portrait (or copy the prompt / upload an image).`);
        }
        recordCallTimestamp();
      }

      return provider.generate(prompt, seed, 30000);
    },
  };
})(window);
