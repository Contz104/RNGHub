/**
 * HER RNG — Collectible Character Card PNG & Print/PDF Export
 * Remote AI images: fetch as Blob (cache: "force-cache") -> ObjectURL -> Canvas -> revokeObjectURL.
 * Refuses silent broken exports on CORS errors; reports corsBlocked so UI offers fallback.
 */
(function (window, document) {
  "use strict";

  const PLACEHOLDER_SRC = "assets/placeholders/character-placeholder.svg";

  function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const words = String(text || "").split(/\s+/);
    let line = "";
    let count = 0;
    for (let i = 0; i < words.length; i += 1) {
      const test = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, y);
        line = words[i];
        y += lineHeight;
        count += 1;
        if (maxLines && count >= maxLines - 1) {
          if (i < words.length - 1 && !line.endsWith("...")) line = `${line}...`;
          break;
        }
      } else {
        line = test;
      }
    }
    if (line) {
      ctx.fillText(line, x, y);
      y += lineHeight;
    }
    return y;
  }

  async function loadImageViaBlob(src) {
    if (!src) return { img: null, corsError: false };
    const isRemote = /^https?:\/\//i.test(src);

    if (isRemote) {
      let objUrl = null;
      try {
        const res = await fetch(src, { mode: "cors", cache: "force-cache" });
        if (!res.ok) return { img: null, corsError: true };
        const blob = await res.blob();
        objUrl = window.URL.createObjectURL(blob);
        const img = await new Promise((resolve) => {
          const el = new window.Image();
          const timer = window.setTimeout(() => resolve(null), 9000);
          el.onload = () => {
            window.clearTimeout(timer);
            resolve(el);
          };
          el.onerror = () => {
            window.clearTimeout(timer);
            resolve(null);
          };
          el.src = objUrl;
        });
        window.URL.revokeObjectURL(objUrl);
        objUrl = null;
        return img ? { img, corsError: false } : { img: null, corsError: true };
      } catch (_err) {
        if (objUrl) window.URL.revokeObjectURL(objUrl);
        return { img: null, corsError: true };
      }
    }

    const img = await new Promise((resolve) => {
      const el = new window.Image();
      const timer = window.setTimeout(() => resolve(null), 8000);
      el.onload = () => {
        window.clearTimeout(timer);
        resolve(el);
      };
      el.onerror = () => {
        window.clearTimeout(timer);
        resolve(null);
      };
      el.src = src;
    });
    return { img, corsError: false };
  }

  function drawCover(ctx, img, x, y, w, h) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    const scale = Math.max(w / iw, h / ih);
    const sw = w / scale;
    const sh = h / scale;
    ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, x, y, w, h);
  }

  async function exportCardPng(character, artSrc, options) {
    if (!character) return { ok: false, reason: "no_character" };
    const allowFallback = Boolean(options && options.allowFallback);
    const fallbackSrc = (options && options.fallbackSrc) || PLACEHOLDER_SRC;

    const primary = await loadImageViaBlob(artSrc || PLACEHOLDER_SRC);
    let artImg = primary.img;
    let usedFallback = false;

    if (!artImg) {
      if (primary.corsError && !allowFallback) {
        return {
          ok: false,
          corsBlocked: true,
          message:
            "The remote AI image provider blocked Canvas export (CORS). You can export using an uploaded portrait or the default placeholder instead.",
        };
      }
      const fb = await loadImageViaBlob(fallbackSrc);
      artImg = fb.img;
      usedFallback = true;
      if (!artImg) {
        return { ok: false, reason: "image_failed", message: "Could not load portrait for PNG export." };
      }
    }

    const W = 900;
    const H = 1200;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // Background & Frame
    ctx.fillStyle = "#0B0B0B";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#15131B";
    ctx.fillRect(26, 26, W - 52, H - 52);

    ctx.strokeStyle = "#2D1847";
    ctx.lineWidth = 8;
    ctx.strokeRect(22, 22, W - 44, H - 44);
    ctx.strokeStyle = "#C9A84C";
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, W - 60, H - 60);

    // Header
    ctx.fillStyle = "#9B6FD4";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`HER RNG // ${character.id || "HRNG"}`, 60, 72);

    const compatScore = (character.compatibility && character.compatibility.total) || 0;
    const compatTier = (character.compatibility && character.compatibility.tier) || "MATCH";
    const badge = `SYNC ${compatScore}% · ${compatTier}`;
    const bw = ctx.measureText(badge).width + 26;
    ctx.fillStyle = "#241538";
    ctx.fillRect(W - 60 - bw, 48, bw, 32);
    ctx.strokeStyle = "#C9A84C";
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 60 - bw, 48, bw, 32);
    ctx.fillStyle = "#E2C46D";
    ctx.fillText(badge, W - 60 - bw + 13, 69);

    // Portrait Frame
    const pX = 60;
    const pY = 102;
    const pW = 276;
    const pH = 276;
    ctx.fillStyle = "#0E0C14";
    ctx.fillRect(pX, pY, pW, pH);
    ctx.strokeStyle = "#C9A84C";
    ctx.lineWidth = 3;
    ctx.strokeRect(pX, pY, pW, pH);
    ctx.save();
    ctx.beginPath();
    ctx.rect(pX + 3, pY + 3, pW - 6, pH - 6);
    ctx.clip();
    drawCover(ctx, artImg, pX + 3, pY + 3, pW - 6, pH - 6);
    ctx.restore();

    // Right Identity Column
    const iX = 364;
    const iW = W - iX - 60;
    ctx.fillStyle = "#FFFFFF";
    ctx.font = 'bold 28px "Courier New", monospace';
    let curY = wrapText(ctx, character.name || "Unknown", iX, 134, iW, 34, 2);

    const pers = character.personality || { primary: "Cheerful", secondary: [] };
    ctx.fillStyle = "#E2C46D";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText(
      `${pers.primary.toUpperCase()}  ·  ${(pers.secondary || []).join(" · ").toUpperCase()}`,
      iX,
      curY + 8
    );

    curY += 36;
    const metaRows = [
      ["AGE / HT", `${character.age || "--"} yrs · ${character.height || "--"} cm`],
      ["OCCUPATION", character.occupation || "--"],
      ["LIFESTYLE", character.lifestyle || "Balanced"],
      ["INTERESTS", (character.interests || []).join(", ")],
      ["HOBBIES", (character.hobbies || []).join(", ")],
    ];
    metaRows.forEach(([k, v]) => {
      ctx.fillStyle = "#9B6FD4";
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillText(k, iX, curY);
      ctx.fillStyle = "#EFEAF7";
      ctx.font = '14px "Courier New", monospace';
      curY = wrapText(ctx, v, iX + 102, curY, iW - 102, 19, 2) + 6;
    });

    // Compatibility Bar
    const barY = 412;
    ctx.fillStyle = "#1C1726";
    ctx.fillRect(60, barY, W - 120, 92);
    ctx.strokeStyle = "#4D2C75";
    ctx.lineWidth = 2;
    ctx.strokeRect(60, barY, W - 120, 92);

    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`COMPATIBILITY SCORE: ${compatScore}% (${compatTier})`, 82, barY + 28);
    ctx.fillStyle = "#2A2238";
    ctx.fillRect(82, barY + 40, W - 164, 16);
    ctx.fillStyle = "#C9A84C";
    ctx.fillRect(82, barY + 40, Math.round(((W - 164) * Math.min(100, Math.max(0, compatScore))) / 100), 16);
    ctx.fillStyle = "#B5AFC4";
    ctx.font = '12px "Courier New", monospace';
    ctx.fillText("Fictional entertainment compatibility score only.", 82, barY + 76);

    // Background & Personality Box
    const bgY = 528;
    ctx.fillStyle = "#181422";
    ctx.fillRect(60, bgY, W - 120, 224);
    ctx.strokeStyle = "#3D2B59";
    ctx.lineWidth = 2;
    ctx.strokeRect(60, bgY, W - 120, 224);

    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText("CHARACTER BACKGROUND & PERSONALITY", 82, bgY + 30);

    ctx.fillStyle = "#EFEAF7";
    ctx.font = '14px "Courier New", monospace';
    let by = wrapText(ctx, character.background || "", 82, bgY + 58, W - 164, 21, 4);
    ctx.fillStyle = "#C7B8E4";
    ctx.font = '13px "Courier New", monospace';
    wrapText(ctx, pers.description || "", 82, by + 10, W - 164, 20, 3);

    // Why Looking For BF & Favourites Box
    const favY = 776;
    ctx.fillStyle = "#14111C";
    ctx.fillRect(60, favY, W - 120, 310);
    ctx.strokeStyle = "#C9A84C";
    ctx.lineWidth = 2;
    ctx.strokeRect(60, favY, W - 120, 310);

    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText("WHY SHE'S LOOKING FOR A BF", 82, favY + 32);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = '14px "Courier New", monospace';
    let fy = wrapText(
      ctx,
      character.bfReason || "Wants someone warm and genuine to share everyday moments with.",
      82,
      favY + 60,
      W - 164,
      21,
      3
    );

    ctx.fillStyle = "#9B6FD4";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText("FAVOURITE THINGS", 82, fy + 24);
    const favs = character.favourites || {};
    const favLines = [
      `Food: ${favs.food || "--"}`,
      `Activity: ${favs.activity || "--"}`,
      `Entertainment: ${favs.entertainment || "--"}`,
    ];
    ctx.fillStyle = "#E6E0F2";
    ctx.font = '13px "Courier New", monospace';
    let flY = fy + 48;
    favLines.forEach((line) => {
      flY = wrapText(ctx, line, 82, flY, W - 164, 20, 2) + 4;
    });

    // Footer Branding
    ctx.fillStyle = "#8C84A0";
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText("RNGHUB · HER RNG v1.2.2", 60, H - 52);
    ctx.fillStyle = "#C9A84C";
    ctx.textAlign = "right";
    ctx.fillText("STARLESS STUDIO // CONTZ104", W - 60, H - 52);
    ctx.textAlign = "left";

    try {
      const dataUrl = canvas.toDataURL("image/png");
      const slug = (character.name || "character")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 36);
      const link = document.createElement("a");
      link.download = `${slug || "her-rng"}-${(character.id || "card").toLowerCase()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return { ok: true, usedFallback };
    } catch (_err) {
      return {
        ok: false,
        corsBlocked: true,
        message: "Canvas was tainted by a remote portrait. Use fallback export with uploaded or default art.",
      };
    }
  }

  function printPdf() {
    window.print();
  }

  window.HerRngExport = {
    exportCardPng,
    printPdf,
  };
})(window, document);
