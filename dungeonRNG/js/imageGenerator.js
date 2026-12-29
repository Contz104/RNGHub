/**
 * DUNGEON RNG — AI Pixel-Art Dungeon Illustration Generator
 * Free Provider: Pollinations.ai Classic (no API key, no backend, ~45s cooldown per IP)
 * Supports 4 scene modes: exterior, environment, boss_arena, special_room.
 * Strictly NO cross symbols in prompts or placeholders.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/dungeon-placeholder.svg";
  const RATE_LIMIT_SECONDS = 45;
  const LAST_CALL_KEY = "dungeonRNG_last_ai_ts";

  function buildPrompt(dungeon, sceneMode) {
    if (!dungeon) {
      return "detailed 2D retro pixel art dark fantasy RPG dungeon stone archway entrance with warm torchlight, obsidian stone and muted gold accents, crisp pixel clusters, NO cross symbols, NO text, NO watermark";
    }
    const mode = sceneMode || "exterior";
    const id = dungeon.identity || {};
    const env = dungeon.environment || {};
    const typeObj = dungeon._typeObj || {};
    const boss = dungeon.boss || {};
    const rar = dungeon.rarity || {};
    const arch = typeObj.arch || "ancient carved stone corridors and pillars";
    const palette = typeObj.palette || "obsidian charcoal, muted gold, and dark purple";

    let sceneFocus = `grand exterior entrance of ${id.name || "ancient dungeon"} (${id.type || "ancient ruins"}), ${(dungeon.structure && dungeon.structure.mainEntrance) || "carved stone archway"}`;
    if (mode === "environment") {
      sceneFocus = `atmospheric interior corridor of a ${(id.type || "dungeon").toLowerCase()} in ${(env.main || "ancient ruins").toLowerCase()}, ${arch}, ${(env.lighting || "flickering torches").toLowerCase()}`;
    } else if (mode === "boss_arena") {
      sceneFocus = `monumental fantasy RPG boss arena chamber inside a ${(id.type || "dungeon").toLowerCase()}, ${(boss.arena || "domed stone hall").toLowerCase()}, glowing ${(boss.element || "arcane").toLowerCase()} floor sigils, looming silhouette of ${(boss.species || "ancient guardian").toLowerCase()}`;
    } else if (mode === "special_room") {
      const spName = (dungeon.structure && dungeon.structure.specialRooms && dungeon.structure.specialRooms[0]) || "gilded ancient reliquary chamber";
      sceneFocus = `secret treasure and arcane shrine chamber (${spName.toLowerCase()}) inside a ${(id.type || "dungeon").toLowerCase()}, glowing crystal font, antique gilded chests, ${arch}`;
    }

    return [
      "detailed 2D retro pixel art dark fantasy RPG environment illustration",
      sceneFocus,
      `climate and lighting: ${(env.climate || "cold and damp").toLowerCase()}, ${(env.lighting || "dim torchlight").toLowerCase()}`,
      `colour palette: ${palette}, ${(rar.name || "rare").toLowerCase()} atmospheric majesty`,
      "crisp pixel clusters, rich depth and readable architecture, NO cross symbols, NO UI overlay, NO text, NO watermark",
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
    try {
      window.localStorage.setItem(LAST_CALL_KEY, String(Date.now()));
    } catch (_err) {
      /* ignore */
    }
  }

  function buildUrl(prompt, seed) {
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=512&height=512&seed=${seed}&nologo=true`;
  }

  function preloadImage(url, timeoutMs) {
    return new Promise((resolve, reject) => {
      const img = new window.Image();
      let settled = false;
      const timer = window.setTimeout(() => {
        if (settled) return;
        settled = true;
        reject(new Error("AI dungeon artwork timed out (provider busy or rate-limited). Try again in ~45s or upload custom art."));
      }, timeoutMs || 38000);

      img.onload = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        if ((img.naturalWidth || 0) < 32 || (img.naturalHeight || 0) < 32) {
          reject(new Error("Provider returned an invalid image. Try again or upload custom art."));
          return;
        }
        resolve(url);
      };

      img.onerror = () => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        reject(new Error("Pollinations.ai Classic could not generate the dungeon scene right now (rate limit or network error)."));
      };

      img.src = url;
    });
  }

  async function generateArtwork(dungeon, sceneMode) {
    const remaining = getCooldownRemaining();
    if (remaining > 0) {
      throw new Error(`Free-tier cooldown active: please wait ${remaining}s before generating another AI dungeon scene.`);
    }
    const prompt = buildPrompt(dungeon, sceneMode);
    const seed = randomSeed();
    const url = buildUrl(prompt, seed);
    recordCallTimestamp();
    await preloadImage(url, 38000);
    return { mode: "ai", sceneMode: sceneMode || "exterior", src: url, seed, prompt };
  }

  function compressUploadedFile(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type || !file.type.startsWith("image/")) {
        reject(new Error("Please choose a valid image file (PNG, JPG, WEBP, GIF)."));
        return;
      }
      if (file.size > 8 * 1024 * 1024) {
        reject(new Error("Image is too large (max 8 MB before compression)."));
        return;
      }
      const reader = new window.FileReader();
      reader.onerror = () => reject(new Error("Could not read selected image file."));
      reader.onload = () => {
        const img = new window.Image();
        img.onerror = () => reject(new Error("Selected file could not be decoded as an image."));
        img.onload = () => {
          try {
            const maxDim = 420;
            const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
            const w = Math.max(1, Math.round(img.width * scale));
            const h = Math.max(1, Math.round(img.height * scale));
            const canvas = window.document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#0B0B0B";
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            const dataUrl = canvas.toDataURL("image/jpeg", 0.82);
            resolve({ mode: "uploaded", src: dataUrl });
          } catch (_err) {
            reject(new Error("Could not compress uploaded image."));
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.DungeonImageGenerator = {
    DEFAULT_PLACEHOLDER,
    RATE_LIMIT_SECONDS,
    buildPrompt,
    getCooldownRemaining,
    generateArtwork,
    compressUploadedFile,
  };
})(window);
