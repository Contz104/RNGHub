/**
 * PLANET RNG — Free AI Pixel-Art Planetary Image Generator
 * Provider: Pollinations.ai Classic free tier (no API key, 45s client cooldown)
 * Supports 6 image types, prompt copy, compressed local uploads (10 max),
 * remove upload, and default pixel-art placeholder.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/planet-placeholder.svg";
  const LAST_CALL_KEY = "planetRNG_last_ai_ts";
  const RATE_LIMIT_SECONDS = 45;

  const IMAGE_TYPES = {
    overview: {
      key: "overview",
      label: "Planet Overview",
      suffix: "orbital space view of a full pixel-art planet globe floating in deep starlight with glowing atmospheric rim and subtle orbital moons",
    },
    surface: {
      key: "surface",
      label: "Planet Surface",
      suffix: "wide panoramic 32-bit pixel art planetary surface vista showing dramatic terrain horizons, weather fronts, and alien sky",
    },
    landscape: {
      key: "landscape",
      label: "Alien Landscape",
      suffix: "vivid retro sci-fi 2D pixel art alien landscape featuring exotic native flora, towering landmarks, and luminous atmosphere",
    },
    civilization: {
      key: "civilization",
      label: "Civilization / City",
      suffix: "scenic 32-bit pixel art futuristic or fantasy alien settlement skyline blending local architecture with dramatic planetary skies",
    },
    moon: {
      key: "moon",
      label: "Planetary Moon",
      suffix: "atmospheric 2D pixel art view from a rocky or icy lunar ridge with the giant parent planet glowing majestically on the horizon",
    },
    ruins: {
      key: "ruins",
      label: "Ancient Ruins",
      suffix: "mysterious 32-bit pixel art ancient precursor ruins and carved monoliths half-reclaimed by alien terrain beneath glowing stars",
    },
  };

  function getImageType(key) {
    return IMAGE_TYPES[key] || IMAGE_TYPES.overview;
  }

  function buildPrompt(planet, typeKey) {
    if (!planet) return "";
    const spec = getImageType(typeKey);
    const idn = planet.identity || {};
    const env = planet.environment || {};
    const astro = planet.astronomy || {};
    const geo = planet.geography || {};
    const civ = planet.civilization || {};
    const pal = (planet._typeObj && planet._typeObj.palette) || {};
    const landmark = (geo.majorLandmarks && geo.majorLandmarks[0]) || "towering monolith ridge";

    const focusExtra =
      spec.key === "civilization"
        ? `featuring ${civ.architectureStyle || "sci-fi beacon structures"} of ${civ.name || "frontier settlement"}`
        : spec.key === "moon"
        ? `featuring moon ${(planet.moons && planet.moons[0] && planet.moons[0].type) || "cratered icy moon"} with ${astro.ringSystem || "stellar horizon"}`
        : spec.key === "ruins"
        ? `featuring ${(planet.history && planet.history.ancientRuins) || "ancient hexagonal observatory ruins"}`
        : `featuring ${landmark} and ${(planet._typeObj && planet._typeObj.surfaceDesc) || "dramatic planetary strata"}`;

    const parts = [
      `2D retro sci-fi pixel art illustration of fictional ${idn.classification || "exoplanet"} "${idn.name || "Unknown World"}"`,
      `environment: ${env.mainEnvironment || "frontier terrain"} and ${env.secondaryEnvironment || "highlands"}`,
      `climate: ${env.climateClassification || "Temperate"}, atmosphere: ${astro.atmosphericComposition || "luminous mist"}`,
      astro.ringSystem && astro.ringSystem !== "None Detected" ? `ring system: ${astro.ringSystem}` : "",
      focusExtra,
      `colour palette inspired by deep space black, muted gold, dark purple, cyan ${pal.accent || "#22D3EE"}, and ${pal.land || "planetary tones"}`,
      spec.suffix,
      "crisp 16-bit and 32-bit pixel art aesthetic, space exploration database style, NO cross symbols, NO text, NO watermark.",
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
        reject(new Error("Please select a valid image file (PNG, JPG, WebP, or GIF)."));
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
          ctx.fillStyle = "#060812";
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

  window.PlanetImageGenerator = {
    DEFAULT_PLACEHOLDER,
    LAST_CALL_KEY,
    RATE_LIMIT_SECONDS,
    IMAGE_TYPES,
    getImageType,
    buildPrompt,
    getCooldownRemaining,
    markCooldownNow,
    generateAiImageUrl,
    compressUploadedFile,
  };
})(window);
