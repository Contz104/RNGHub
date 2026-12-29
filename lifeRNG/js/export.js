/**
 * LIFE RNG — Collectible Life Story Card Export (PNG via Canvas + Print PDF)
 * Uses Blob fetch with cache: "force-cache", clean objectURL revocation, and CORS fallback notice.
 */
(function (window, document) {
  "use strict";

  function wrapText(ctx, text, x, y, maxWidth, lineHeight, maxLines) {
    const words = String(text || "").split(/\s+/);
    let line = "";
    let lines = 0;
    for (let i = 0; i < words.length; i += 1) {
      const test = line ? `${line} ${words[i]}` : words[i];
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, y);
        line = words[i];
        y += lineHeight;
        lines += 1;
        if (maxLines && lines >= maxLines - 1) break;
      } else {
        line = test;
      }
    }
    if (line) { ctx.fillText(line, x, y); y += lineHeight; }
    return y;
  }

  async function loadImageForCanvas(src) {
    if (!src) return null;
    if (/^https?:\/\//i.test(src)) {
      try {
        const res = await fetch(src, { mode: "cors", cache: "force-cache" });
        if (res.ok) {
          const blob = await res.blob();
          const objUrl = URL.createObjectURL(blob);
          const img = await new Promise((resolve) => {
            const el = new window.Image();
            const timer = window.setTimeout(() => { URL.revokeObjectURL(objUrl); resolve(null); }, 8000);
            el.onload = () => { window.clearTimeout(timer); URL.revokeObjectURL(objUrl); resolve(el); };
            el.onerror = () => { window.clearTimeout(timer); URL.revokeObjectURL(objUrl); resolve(null); };
            el.src = objUrl;
          });
          if (img) return img;
        }
      } catch (_err) { /* fallback */ }
    }
    return new Promise((resolve) => {
      const el = new window.Image();
      if (!src.startsWith("data:") && !src.startsWith("assets/")) el.crossOrigin = "anonymous";
      const timer = window.setTimeout(() => resolve(null), 8000);
      el.onload = () => { window.clearTimeout(timer); resolve(el); };
      el.onerror = () => { window.clearTimeout(timer); resolve(null); };
      el.src = src;
    });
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

  async function downloadCardPng(life, artSrc) {
    if (!life) return { ok: false, tainted: false, usedFallback: false };
    const W = 900;
    const H = 1220;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const rColor = (life.rarity && life.rarity.color) || "#C9A84C";

    ctx.fillStyle = "#0B0B0B";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#151515";
    ctx.fillRect(26, 26, W - 52, H - 52);
    ctx.strokeStyle = "#2D1847";
    ctx.lineWidth = 8;
    ctx.strokeRect(22, 22, W - 44, H - 44);
    ctx.strokeStyle = rColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, W - 60, H - 60);

    // Header
    ctx.fillStyle = "#9B6FD4";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`LIFE RNG // ${life.id}`, 60, 72);

    const badge = `${life.rarity.name.toUpperCase()} LIFE`;
    ctx.font = 'bold 14px "Courier New", monospace';
    const bw = ctx.measureText(badge).width + 28;
    ctx.fillStyle = "#0B0B0B";
    ctx.fillRect(W - 60 - bw, 50, bw, 32);
    ctx.strokeStyle = rColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 60 - bw, 50, bw, 32);
    ctx.fillStyle = rColor;
    ctx.fillText(badge, W - 60 - bw + 14, 71);

    // Artwork Box
    const pX = 60, pY = 102, pW = 270, pH = 270;
    ctx.fillStyle = "#0E0C14";
    ctx.fillRect(pX, pY, pW, pH);
    ctx.strokeStyle = rColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(pX, pY, pW, pH);

    let usedFallback = false;
    let img = await loadImageForCanvas(artSrc);
    if (!img) {
      usedFallback = Boolean(artSrc && !artSrc.startsWith("assets/"));
      img = await loadImageForCanvas("assets/placeholders/life-placeholder.svg");
    }
    if (img) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(pX + 3, pY + 3, pW - 6, pH - 6);
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      drawCover(ctx, img, pX + 3, pY + 3, pW - 6, pH - 6);
      ctx.restore();
    }

    // Identity column
    const rX = pX + pW + 26;
    const rW = W - 60 - rX;
    ctx.fillStyle = "#FFFFFF";
    ctx.font = 'bold 26px "Courier New", monospace';
    let ry = wrapText(ctx, life.identity.fullName, rX, pY + 28, rW, 32, 1);
    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 16px "Courier New", monospace';
    ry = wrapText(ctx, `"${life.identity.nickname}"  ◆  ${life.identity.archetype}`, rX, ry + 4, rW, 22, 1);

    const infos = [
      { k: "AGE / BIRTHPLACE", v: `Age ${life.identity.age} · ${life.identity.birthplace}` },
      { k: "CAREER", v: `${life.career.currentOccupation} (${life.career.industry})` },
      { k: "EDUCATION / FAMILY", v: `${life.education.field} · ${life.family.name}` },
      { k: "LIFE OUTCOME", v: life.outcome.name },
    ];
    infos.forEach((it, idx) => {
      const by = pY + 84 + idx * 48;
      ctx.fillStyle = "#1B1B1B";
      ctx.fillRect(rX, by, rW, 42);
      ctx.strokeStyle = "#2D1847";
      ctx.lineWidth = 2;
      ctx.strokeRect(rX, by, rW, 42);
      ctx.fillStyle = "#7C7C7C";
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.fillText(it.k, rX + 10, by + 15);
      ctx.fillStyle = idx === 3 ? "#E2C46D" : "#FFFFFF";
      ctx.font = 'bold 12.5px "Courier New", monospace';
      wrapText(ctx, it.v, rX + 10, by + 33, rW - 20, 14, 1);
    });

    // Major Achievement & Philosophy
    let y = pY + pH + 26;
    ctx.fillStyle = "#1B1B1B";
    ctx.fillRect(60, y, W - 120, 164);
    ctx.strokeStyle = "#2D1847";
    ctx.strokeRect(60, y, W - 120, 164);
    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText("LIFETIME ACHIEVEMENT & OUTCOME", 78, y + 28);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = 'bold 14px "Courier New", monospace';
    let ay = wrapText(ctx, `★ ${life.achievements.lifetime}`, 78, y + 56, W - 156, 20, 2);
    ctx.fillStyle = "#AAAAAA";
    ctx.font = '13.5px "Courier New", monospace';
    ay = wrapText(ctx, life.outcome.summary, 78, ay + 6, W - 156, 20, 2);
    ctx.fillStyle = "#9B6FD4";
    ctx.font = 'italic 13px "Courier New", monospace';
    wrapText(ctx, `"${life.personality.philosophy}"`, 78, ay + 8, W - 156, 18, 1);
    y += 184;

    // Key Chronological Timeline Highlights
    ctx.fillStyle = "#1B1B1B";
    ctx.fillRect(60, y, W - 120, 390);
    ctx.strokeStyle = "#2D1847";
    ctx.strokeRect(60, y, W - 120, 390);
    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText("KEY LIFE TIMELINE MILESTONES", 78, y + 28);

    const tl = life.timeline || [];
    const pickIdx = tl.length <= 6
      ? tl.map((_, i) => i)
      : [0, Math.floor(tl.length * 0.2), Math.floor(tl.length * 0.4), Math.floor(tl.length * 0.6), Math.floor(tl.length * 0.8), tl.length - 1];
    const shown = Array.from(new Set(pickIdx)).map((i) => tl[i]).filter(Boolean);

    let ty = y + 58;
    shown.forEach((ev) => {
      ctx.fillStyle = "#E2C46D";
      ctx.font = 'bold 13.5px "Courier New", monospace';
      ctx.fillText(`Age ${ev.age} (${ev.year}) · ${ev.event}`, 78, ty);
      ctx.fillStyle = "#AAAAAA";
      ctx.font = '12.5px "Courier New", monospace';
      ty = wrapText(ctx, ev.description, 94, ty + 18, W - 180, 17, 2) + 12;
    });

    // Footer
    ctx.fillStyle = "#7C7C7C";
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.textAlign = "center";
    ctx.fillText("RNGHUB  ◆  LIFE RNG v1.0.0  ◆  CONTZ104 · STARLESS STUDIO", W / 2, H - 52);
    ctx.textAlign = "left";

    let dataUrl;
    try { dataUrl = canvas.toDataURL("image/png"); }
    catch (_err) { return { ok: false, tainted: true, usedFallback }; }

    const safe = String(life.identity.fullName || "life").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const link = document.createElement("a");
    link.download = `life-rng-${safe}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return { ok: true, tainted: false, usedFallback };
  }

  window.LifeExport = {
    downloadCardPng,
    printPdfCard: () => window.print(),
  };
})(window, document);
