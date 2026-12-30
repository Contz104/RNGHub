/**
 * ACADEMY RNG — Optional Free AI Pixel-Art Campus Illustration & Upload Manager
 * Provider: Pollinations.ai Classic free tier (no API key, ~45s cooldown per IP).
 * Always works offline with cross-free SVG placeholder, prompt copy, and compressed uploads.
 */
(function (window) {
  "use strict";

  const COOLDOWN_MS = 45000;
  const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
  const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];
  const DEFAULT_PLACEHOLDER = "assets/placeholders/academy-placeholder.svg";

  function buildPrompt(academy) {
    if (!academy) {
      return "2D retro pixel-art grand dark-academia campus castle at twilight, obsidian stone spires with muted gold lantern windows and deep purple night sky, crisp 16-bit pixel art, NO text, NO watermark, NO cross symbols";
    }
    const id = academy.identity;
    const em = academy.emblem;
    return [
      "2D retro pixel-art fictional academy campus illustration",
      `${id.academyType} (${id.genre}) set in ${id.location} within ${id.region}`,
      `architecture featuring ${em.architecture} decorated with ${em.mainColour}, ${em.secondaryColour}, and ${em.accentColour} banners`,
      `inspired by the ${em.emblemName} (${em.symbolicAnimal} and ${em.symbolicObject} motif)`,
      "atmospheric twilight dark academia palette, obsidian charcoal stone, muted gold lanterns, deep purple sky, crisp 16-bit pixel art, detailed RPG establishing view",
      "NO text, NO letters, NO watermark, NO logos, NO cross symbols",
    ].join(", ");
  }

  function getCooldownRemainingMs() {
    const col = window.AcademyCollection;
    if (!col) return 0;
    const last = col.getLastAiTimestamp();
    if (!last) return 0;
    return Math.max(0, COOLDOWN_MS - (Date.now() - last));
  }

  function buildPollinationsUrl(prompt, seed) {
    const encoded = encodeURIComponent(String(prompt || "").slice(0, 750));
    const s = Number.isFinite(seed) ? seed : Math.floor(Math.random() * 999999);
    return `https://image.pollinations.ai/prompt/${encoded}?width=512&height=512&seed=${s}&nologo=true&enhance=false`;
  }

  function generateAiImage(academy, options) {
    const opts = options || {};
    const rem = getCooldownRemainingMs();
    if (rem > 0 && !opts.bypassCooldown) {
      return Promise.resolve({
        ok: false,
        cooldown: true,
        remainingSec: Math.ceil(rem / 1000),
        message: `Pollinations.ai free-tier cooldown active (${Math.ceil(rem / 1000)}s left).`,
      });
    }

    const prompt = buildPrompt(academy);
    const seed = Math.floor(10000 + Math.random() * 980000);
    const url = buildPollinationsUrl(prompt, seed);

    if (window.AcademyCollection) window.AcademyCollection.setLastAiTimestamp(Date.now());

    return new Promise((resolve) => {
      if (typeof Image === "undefined") {
        resolve({ ok: true, url, prompt, seed, source: "ai" });
        return;
      }
      const img = new Image();
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        resolve({
          ok: false,
          prompt,
          message: "AI image request timed out. Copy the prompt or upload your own pixel-art academy image.",
        });
      }, 32000);

      img.crossOrigin = "anonymous";
      img.onload = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve({ ok: true, url, prompt, seed, source: "ai" });
      };
      img.onerror = () => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        resolve({
          ok: false,
          prompt,
          message: "Pollinations.ai free tier is currently busy or unreachable. Copy the prompt or upload an image instead.",
        });
      };
      img.src = url;
    });
  }

  function validateUploadFile(file) {
    if (!file) return { ok: false, error: "No file selected." };
    if (!ALLOWED_TYPES.includes(file.type)) {
      return { ok: false, error: "Unsupported format. Please select PNG, JPG, WebP, or GIF." };
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      return { ok: false, error: "Image exceeds the 5 MB upload limit." };
    }
    return { ok: true };
  }

  function compressUploadedFile(file) {
    const check = validateUploadFile(file);
    if (!check.ok) return Promise.resolve(check);

    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onerror = () => resolve({ ok: false, error: "Failed to read selected file." });
      reader.onload = () => {
        const rawUrl = reader.result;
        const img = new Image();
        img.onerror = () => resolve({ ok: false, error: "Could not decode image file." });
        img.onload = () => {
          const maxDim = 420;
          let w = img.naturalWidth || img.width || maxDim;
          let h = img.naturalHeight || img.height || maxDim;
          if (w > maxDim || h > maxDim) {
            const scale = maxDim / Math.max(w, h);
            w = Math.max(1, Math.round(w * scale));
            h = Math.max(1, Math.round(h * scale));
          }
          try {
            const canvas = document.createElement("canvas");
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext("2d");
            ctx.fillStyle = "#0b0a12";
            ctx.fillRect(0, 0, w, h);
            ctx.drawImage(img, 0, 0, w, h);
            resolve({ ok: true, src: canvas.toDataURL("image/jpeg", 0.82), width: w, height: h, source: "upload" });
          } catch (_err) {
            resolve({ ok: true, src: rawUrl, width: w, height: h, source: "upload" });
          }
        };
        img.src = rawUrl;
      };
      reader.readAsDataURL(file);
    });
  }

  window.AcademyImageGenerator = {
    COOLDOWN_MS,
    MAX_UPLOAD_BYTES,
    ALLOWED_TYPES,
    DEFAULT_PLACEHOLDER,
    buildPrompt,
    getCooldownRemainingMs,
    buildPollinationsUrl,
    generateAiImage,
    validateUploadFile,
    compressUploadedFile,
  };
})(window);
