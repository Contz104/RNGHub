/**
 * VTUBER RNG — Pixel-Art Profile Card PNG (900x1280) & Creator Profile Sheet PDF Export
 * Uses CORS-safe Blob fetch for remote AI images and gracefully reports CORS blocks
 * so users can print PDF or export PNG with default/uploaded artwork.
 */
(function (window, document) {
  "use strict";

  function wrapLines(ctx, text, maxWidth, maxLines) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let current = "";
    for (let i = 0; i < words.length; i++) {
      const test = current ? `${current} ${words[i]}` : words[i];
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = words[i];
        if (maxLines && lines.length >= maxLines) break;
      } else {
        current = test;
      }
    }
    if (current && (!maxLines || lines.length < maxLines)) lines.push(current);
    return lines;
  }

  function loadImageDirect(src) {
    return new Promise((resolve, reject) => {
      const img = new window.Image();
      if (/^https?:\/\//i.test(src)) img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Image load failed"));
      img.src = src;
    });
  }

  async function loadArtSafely(artSrc) {
    const isRemote = /^https?:\/\//i.test(String(artSrc || ""));
    if (!isRemote) {
      const img = await loadImageDirect(artSrc || window.VtuberImageGenerator.DEFAULT_PLACEHOLDER);
      return { img, cleanup: () => {} };
    }
    let blobUrl = null;
    try {
      const resp = await window.fetch(artSrc, { mode: "cors", cache: "force-cache" });
      if (!resp.ok) throw new Error("Remote HTTP error");
      const blob = await resp.blob();
      blobUrl = window.URL.createObjectURL(blob);
      const img = await loadImageDirect(blobUrl);
      return {
        img,
        cleanup: () => {
          if (blobUrl) window.URL.revokeObjectURL(blobUrl);
        },
      };
    } catch (_err) {
      if (blobUrl) window.URL.revokeObjectURL(blobUrl);
      const corsErr = new Error("CORS_BLOCKED");
      corsErr.corsBlocked = true;
      throw corsErr;
    }
  }

  function triggerDownload(canvas, filename) {
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  async function exportProfileCardPng(profile, artSrc, options) {
    if (!profile || !profile.identity) return { ok: false, message: "No VTuber profile to export." };
    const opts = options || {};
    const allowFallback = Boolean(opts.allowPlaceholderFallback);

    let loaded;
    try {
      loaded = await loadArtSafely(artSrc);
    } catch (err) {
      if (err && err.corsBlocked && !allowFallback) {
        return {
          ok: false,
          corsBlocked: true,
          message: "Remote AI image blocked direct PNG export (CORS). Use Print / Save PDF or export PNG with default/uploaded artwork.",
        };
      }
      loaded = await loadArtSafely(window.VtuberImageGenerator.DEFAULT_PLACEHOLDER);
    }

    try {
      const W = 900;
      const H = 1280;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");

      const idn = profile.identity;
      const avt = profile.avatar;
      const pers = profile.personality;
      const str = profile.streaming;
      const brd = profile.branding;
      const pal = avt.colourPalette || { main: "#D4AF37", secondary: "#6D28D9", accent: "#F5D76E", desc: "Gold & Purple" };

      // Background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#150E26");
      bg.addColorStop(1, "#09070F");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle grid
      ctx.strokeStyle = "rgba(192, 132, 252, 0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 30) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 0; y < H; y += 30) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      // Outer Frame
      ctx.strokeStyle = idn.rarity.border || "#D4AF37";
      ctx.lineWidth = 6;
      ctx.strokeRect(20, 20, W - 40, H - 40);
      ctx.strokeStyle = "#3E2A63";
      ctx.lineWidth = 2;
      ctx.strokeRect(32, 32, W - 64, H - 64);

      // Header Row
      ctx.fillStyle = "#C084FC";
      ctx.font = "bold 20px monospace";
      ctx.fillText(`VTUBER RNG // ${idn.id}`, 54, 78);

      ctx.fillStyle = idn.rarity.color || "#F5D76E";
      ctx.textAlign = "right";
      ctx.fillText(idn.rarity.name.toUpperCase(), W - 54, 78);
      ctx.textAlign = "left";

      // Title & Stage Name
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 40px sans-serif";
      ctx.fillText(idn.vtuberName, 54, 134);

      ctx.fillStyle = "#F5D76E";
      ctx.font = "bold 22px monospace";
      ctx.fillText(`${idn.stageName}  ·  ${idn.archetype}  ·  ${str.mainCategory}`, 54, 170);

      // Artwork Box
      const artX = 54;
      const artY = 196;
      const artSize = 370;
      ctx.fillStyle = "#0B0814";
      ctx.fillRect(artX, artY, artSize, artSize);
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 3;
      ctx.strokeRect(artX, artY, artSize, artSize);

      const img = loaded.img;
      const scale = Math.min((artSize - 16) / (img.width || 1), (artSize - 16) / (img.height || 1));
      const dw = (img.width || artSize) * scale;
      const dh = (img.height || artSize) * scale;
      ctx.drawImage(img, artX + (artSize - dw) / 2, artY + (artSize - dh) / 2, dw, dh);

      // Right Info Column
      const colX = 452;
      const colW = W - colX - 54;
      const tiles = [
        ["PERSONALITY", `${pers.mainPersonality} · ${pers.energyLevel}`],
        ["MAIN CONTENT", `${str.mainCategory} / ${str.secondaryCategory}`],
        ["COMMUNITY", brd.communityName],
        ["OUTFIT THEME", `${avt.outfitTheme} (${avt.colourPalette.name})`],
        ["ORIGIN WORLD", idn.originWorld],
      ];
      let ty = artY;
      tiles.forEach(([lbl, val]) => {
        ctx.fillStyle = "#191228";
        ctx.fillRect(colX, ty, colW, 66);
        ctx.strokeStyle = "#3E2A63";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(colX, ty, colW, 66);

        ctx.fillStyle = "#C084FC";
        ctx.font = "bold 14px monospace";
        ctx.fillText(lbl, colX + 12, ty + 22);

        ctx.fillStyle = "#F3F0FA";
        ctx.font = "17px sans-serif";
        const line = wrapLines(ctx, val, colW - 24, 1)[0] || val;
        ctx.fillText(line, colX + 12, ty + 48);
        ty += 76;
      });

      // Colour Palette Swatch Bar
      let y = 594;
      ctx.fillStyle = "#191228";
      ctx.fillRect(54, y, W - 108, 92);
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 2;
      ctx.strokeRect(54, y, W - 108, 92);

      ctx.fillStyle = "#F5D76E";
      ctx.font = "bold 16px monospace";
      ctx.fillText(`BRAND COLOUR PALETTE — ${pal.name.toUpperCase()} (${pal.desc})`, 72, y + 30);

      const swatches = [
        ["MAIN", pal.main],
        ["SECONDARY", pal.secondary],
        ["ACCENT", pal.accent],
      ];
      swatches.forEach(([label, hex], i) => {
        const sx = 72 + i * 255;
        ctx.fillStyle = hex;
        ctx.fillRect(sx, y + 44, 46, 32);
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 1;
        ctx.strokeRect(sx, y + 44, 46, 32);
        ctx.fillStyle = "#F3F0FA";
        ctx.font = "bold 15px monospace";
        ctx.fillText(`${label}: ${hex}`, sx + 58, y + 66);
      });

      // Catchphrase Box
      y = 710;
      ctx.fillStyle = "#1D1333";
      ctx.fillRect(54, y, W - 108, 118);
      ctx.strokeStyle = "#C084FC";
      ctx.lineWidth = 2;
      ctx.strokeRect(54, y, W - 108, 118);

      ctx.fillStyle = "#C084FC";
      ctx.font = "bold 15px monospace";
      ctx.fillText("SIGNATURE CATCHPHRASE", 72, y + 30);
      ctx.fillStyle = "#FFF7D6";
      ctx.font = "italic 23px sans-serif";
      const cpLines = wrapLines(ctx, `"${pers.catchphrase}"`, W - 144, 2);
      cpLines.forEach((ln, idx) => ctx.fillText(ln, 72, y + 66 + idx * 32));

      // Lore & Channel Summary Box
      y = 852;
      ctx.fillStyle = "#161026";
      ctx.fillRect(54, y, W - 108, 316);
      ctx.strokeStyle = "#3E2A63";
      ctx.lineWidth = 2;
      ctx.strokeRect(54, y, W - 108, 316);

      ctx.fillStyle = "#F5D76E";
      ctx.font = "bold 16px monospace";
      ctx.fillText("CHANNEL BRANDING & LORE SNAPSHOT", 72, y + 32);

      ctx.fillStyle = "#F3F0FA";
      ctx.font = "18px sans-serif";
      const loreLines = wrapLines(
        ctx,
        `${brd.channelName}: ${profile.lore.loreNarrative} Visual Motif: ${avt.visualMotif}. Growth Stage: ${profile.debut.growthMilestone.name}.`,
        W - 144,
        8
      );
      loreLines.forEach((ln, idx) => ctx.fillText(ln, 72, y + 68 + idx * 28));

      // Footer
      ctx.fillStyle = "#D4AF37";
      ctx.font = "bold 18px monospace";
      ctx.textAlign = "center";
      ctx.fillText("RNGHUB  ◆  VTUBER RNG v1.0.0  ◆  CONTZ104 · STARLESS STUDIO", W / 2, H - 52);
      ctx.textAlign = "left";

      const slug = idn.vtuberName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      triggerDownload(canvas, `vtuber-card-${slug || idn.id}.png`);
      return { ok: true };
    } finally {
      if (loaded && loaded.cleanup) loaded.cleanup();
    }
  }

  function printCreatorSheet() {
    if (typeof window.print === "function") window.print();
  }

  window.VtuberExport = {
    exportProfileCardPng,
    printCreatorSheet,
  };
})(window, document);
