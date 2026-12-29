/**
 * LIFE RNG — AI Pixel-Art Life Scene / Portrait Generator
 * Free Provider: Pollinations.ai Classic (no API key, no backend, ~45s cooldown per IP)
 * Dynamically chooses the most fitting subject (portrait, career scene, childhood setting,
 * milestone, achievement, or life-story illustration). Strictly NO cross symbols.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/life-placeholder.svg";
  const RATE_LIMIT_SECONDS = 45;
  const LAST_CALL_KEY = "rnghub_life_last_ai_img_ts";

  function chooseSubject(life) {
    const hint = (life && life.outcome && life.outcome.imageSubject) || "portrait";
    const id = (life && life.identity) || {};
    const career = (life && life.career) || {};
    const ch = (life && life.childhood) || {};
    const ach = (life && life.achievements) || {};

    switch (hint) {
      case "career":
        return {
          label: "Career Scene",
          desc: `cozy atmospheric scene of an adult ${(id.gender || "person").toLowerCase()} age ${id.age || 32} working as a ${(career.currentOccupation || "specialist").toLowerCase()} in ${(career.industry || "technology").toLowerCase()}, tools and warm desk lamp light`,
        };
      case "childhood":
        return {
          label: "Hometown Memory Scene",
          desc: `nostalgic sunlit pixel-art street view of ${(ch.environment || "quiet tree-lined avenue").toLowerCase()} in ${(id.birthplace || "a coastal town").toLowerCase()}, warm evening lanterns, peaceful life-story illustration`,
        };
      case "milestone":
        return {
          label: "Life Milestone Illustration",
          desc: `scenic pixel-art illustration of a memorable travel or life milestone set in ${(id.birthplace || "a harbor city").toLowerCase()}, train station twilight, warm gold and deep purple sky`,
        };
      case "achievement":
        return {
          label: "Achievement Showcase",
          desc: `inspiring pixel-art scene celebrating "${(ach.lifetime || "a lifelong craft").toLowerCase()}", warm community lantern glow, studio notebooks and award keepsake`,
        };
      case "scene":
        return {
          label: "Peaceful Life-Story Scene",
          desc: `tranquil pixel-art slice-of-life illustration inspired by ${(id.birthplace || "a coastal town").toLowerCase()}, garden window, warm mug of tea, open journal and soft twilight clouds`,
        };
      default:
        return {
          label: "Character Portrait",
          desc: `expressive bust portrait of a ${(id.nationality || "modern").toLowerCase()} ${(id.gender || "person").toLowerCase()} adult age ${id.age || 30}, ${(career.currentOccupation || "creative professional").toLowerCase()} attire, warm approachable expression, backdrop of ${(id.birthplace || "city lights").toLowerCase()}`,
        };
    }
  }

  function buildPrompt(life) {
    if (!life) {
      return "detailed 2D retro pixel art slice-of-life RPG illustration, warm muted gold and dark purple twilight palette, crisp pixels, no text, no watermark";
    }
    const subj = chooseSubject(life);
    const rarity = (life.rarity && life.rarity.name) || "Common";
    return [
      "detailed 2D retro pixel art",
      "cozy indie RPG life-simulation aesthetic",
      subj.desc,
      `mood: ${((life.outcome && life.outcome.name) || "meaningful life").toLowerCase()}, ${rarity.toLowerCase()} story atmosphere`,
      "obsidian charcoal shadows, muted gold warm lighting, subtle dark purple twilight accents",
      "clear readable pixel composition, NO cross symbols, NO text, NO watermark",
    ].filter(Boolean).join(", ");
  }

  function randomSeed() {
    return Math.floor(Math.random() * 999999) + 1;
  }

  function getCooldownRemaining() {
    try {
      const last = Number(window.localStorage.getItem(LAST_CALL_KEY) || 0);
      if (!last) return 0;
      return Math.max(0, Math.ceil(RATE_LIMIT_SECONDS - (Date.now() - last) / 1000));
    } catch (_err) {
      return 0;
    }
  }

  function recordCallTimestamp() {
    try { window.localStorage.setItem(LAST_CALL_KEY, String(Date.now())); } catch (_err) { /* ignore */ }
  }

  function buildUrl(prompt, seed) {
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=512&height=512&seed=${seed}&nologo=true`;
  }

  function generateImage(life, forceNewSeed) {
    const prompt = buildPrompt(life);
    const subject = chooseSubject(life);
    const seed = (!forceNewSeed && life && life.imageSeed) ? life.imageSeed : randomSeed();
    const remaining = getCooldownRemaining();
    if (remaining > 0) {
      return Promise.reject(
        new Error(`Free tier cooldown: please wait ${remaining}s before generating another image (or copy prompt / upload art).`)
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
        reject(new Error("Image generation timed out. Free tier may be busy — copy prompt or try again."));
      }, 30000);
      img.onload = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        resolve({ source: "ai", url, seed, prompt, subjectLabel: subject.label });
      };
      img.onerror = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        reject(new Error("Could not load generated image. Free tier limit (~1 / 45s) may apply — copy prompt or upload art."));
      };
      img.src = url;
    });
  }

  function compressImageFile(file, maxDim, quality) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Please choose a valid PNG, JPG, or WebP image."));
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        reject(new Error("Image exceeds 10 MB before compression."));
        return;
      }
      const reader = new window.FileReader();
      reader.onerror = () => reject(new Error("Failed to read file."));
      reader.onload = () => {
        const img = new window.Image();
        img.onerror = () => reject(new Error("Could not decode image."));
        img.onload = () => {
          const limit = maxDim || 480;
          let w = img.naturalWidth || img.width;
          let h = img.naturalHeight || img.height;
          if (w > limit || h > limit) {
            if (w >= h) { h = Math.round((h * limit) / w); w = limit; }
            else { w = Math.round((w * limit) / h); h = limit; }
          }
          const canvas = window.document.createElement("canvas");
          canvas.width = w;
          canvas.height = h;
          canvas.getContext("2d").drawImage(img, 0, 0, w, h);
          try { resolve(canvas.toDataURL("image/jpeg", quality || 0.78)); }
          catch (_err) { reject(new Error("Browser failed to compress image.")); }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.LifeImageGenerator = {
    DEFAULT_PLACEHOLDER,
    chooseSubject,
    getCooldownRemaining,
    buildPrompt,
    buildUrl,
    generateImage,
    compressImageFile,
  };
})(window);
