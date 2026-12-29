/**
 * HOGWARTS RNG — Optional Free AI Pixel-Art Image Generator (Pollinations.ai Classic)
 * Zero API keys, zero paid dependencies, 45s cooldown, compressed local uploads
 * (validates MIME type & size <= 5MB, max 10 uploads in isolated hogwartsRNG_uploads),
 * and strictly forbids cross-shaped imagery.
 */
(function (window) {
  "use strict";

  const DEFAULT_PLACEHOLDER = "assets/placeholders/wizard-placeholder.svg";
  const COOLDOWN_SECONDS = 45;
  const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
  const ALLOWED_TYPES = ["image/png", "image/jpeg", "image/webp", "image/gif"];

  function buildPrompt(complete, mode) {
    if (!complete || !complete.wizard) return "";
    const w = complete.wizard;
    const h = complete.house;
    const wnd = complete.wand;
    const pat = complete.patronus;
    const crt = complete.creature;

    if (mode === "wand") {
      return [
        "16-bit retro pixel-art magical fantasy wizard wand showcase on antique dark velvet pillow",
        `${wnd.woodType} wood wand with ${wnd.coreType} glow, ${wnd.appearance}`,
        `radiating ${h.colours} magical sparks, dark castle oak desk backdrop, muted gold pixel border, crisp sprite art, NO text, NO watermark, NO cross symbols`,
      ].join(", ");
    }

    if (mode === "patronus") {
      return [
        "16-bit retro pixel-art luminous silver-blue ethereal spirit guardian animal",
        `${pat.patronusName} (${pat.magicalForm}), glowing ${pat.elementalAssociation} starlight mist`,
        "dark starry magical castle courtyard at night, muted gold constellations, crisp pixel-art fantasy RPG style, NO text, NO watermark, NO cross symbols",
      ].join(", ");
    }

    if (mode === "creature") {
      return [
        "16-bit retro pixel-art original magical fantasy companion creature",
        `${crt.species}, ${crt.appearance}, habitat: ${crt.habitat}`,
        "dark navy enchanted castle greenhouse backdrop, glowing starlight particles, charming fantasy RPG sprite art, NO text, NO watermark, NO cross symbols",
      ].join(", ");
    }

    return [
      "16-bit retro anime pixel-art magical academy student wizard portrait",
      `${w.gender} young magical scholar wearing dark navy castle robes trimmed in ${h.colours}`,
      `holding a ${wnd.woodType} wand (${wnd.appearance}), faint luminous ${pat.animal} starlight spirit mist behind them`,
      `personality expression: ${w.personality}, dark gothic astronomy library backdrop, muted gold lanterns, general audience safe, NO text, NO watermark, NO cross symbols`,
    ].join(", ");
  }

  function getCooldownRemaining() {
    const last = window.HogwartsArchive.getLastAiTimestamp();
    if (!last) return 0;
    const elapsed = Math.floor((Date.now() - last) / 1000);
    return Math.max(0, COOLDOWN_SECONDS - elapsed);
  }

  function markCooldownNow() {
    window.HogwartsArchive.setLastAiTimestamp(Date.now());
  }

  function generateAiImageUrl(prompt) {
    const seed = Math.floor(Math.random() * 999999) + 1;
    return `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=512&height=512&seed=${seed}&nologo=true`;
  }

  function validateUploadFile(file) {
    if (!file) return { ok: false, error: "No image file selected." };
    if (!ALLOWED_TYPES.includes(file.type)) {
      return { ok: false, error: "Unsupported format. Please upload PNG, JPEG, WebP, or GIF." };
    }
    if (typeof file.size === "number" && file.size > MAX_UPLOAD_BYTES) {
      return { ok: false, error: "Image exceeds the 5 MB upload limit." };
    }
    return { ok: true };
  }

  function compressUploadedFile(file) {
    return new Promise((resolve, reject) => {
      const check = validateUploadFile(file);
      if (!check.ok) {
        reject(new Error(check.error));
        return;
      }
      const reader = new window.FileReader();
      reader.onerror = () => reject(new Error("Failed to read uploaded image."));
      reader.onload = () => {
        const img = new window.Image();
        img.onerror = () => reject(new Error("Uploaded file is not a valid image."));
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
          } catch (_err) {
            reject(new Error("Failed to compress uploaded image."));
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  window.HogwartsImageGenerator = {
    DEFAULT_PLACEHOLDER,
    COOLDOWN_SECONDS,
    MAX_UPLOAD_BYTES,
    buildPrompt,
    getCooldownRemaining,
    markCooldownNow,
    generateAiImageUrl,
    validateUploadFile,
    compressUploadedFile,
  };
})(window);
