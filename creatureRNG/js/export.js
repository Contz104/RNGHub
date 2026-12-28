/**
 * CREATURE RNG — Collectible Card Export (PNG via Canvas + Print PDF)
 * Fetches remote AI images as Blob (cache: "force-cache") and revokes objectURLs cleanly.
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

  async function downloadCardPng(c, artSrc) {
    if (!c) return { ok: false, tainted: false, usedFallback: false };
    const W = 900;
    const H = 1240;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const rColor = (c.rarity && c.rarity.color) || "#C9A84C";
    const eColor = (c.elements && c.elements[0] && c.elements[0].color) || "#C9A84C";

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
    ctx.fillStyle = eColor;
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`CREATURE RNG // ${c.id}`, 60, 72);

    const rLabel = (c.rarity ? c.rarity.name : "COMMON").toUpperCase();
    ctx.font = 'bold 15px "Courier New", monospace';
    const bw = ctx.measureText(rLabel).width + 30;
    ctx.fillStyle = "#0B0B0B";
    ctx.fillRect(W - 60 - bw, 50, bw, 32);
    ctx.strokeStyle = rColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 60 - bw, 50, bw, 32);
    ctx.fillStyle = rColor;
    ctx.fillText(rLabel, W - 60 - bw + 15, 71);

    // Artwork box
    const pX = 60, pY = 100, pW = 280, pH = 280;
    ctx.fillStyle = "#0D0C12";
    ctx.fillRect(pX, pY, pW, pH);
    ctx.strokeStyle = rColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(pX, pY, pW, pH);

    let usedFallback = false;
    let img = await loadImageForCanvas(artSrc);
    if (!img) {
      usedFallback = Boolean(artSrc && !artSrc.startsWith("assets/"));
      img = await loadImageForCanvas("assets/placeholders/creature-placeholder.svg");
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
    ctx.font = 'bold 28px "Courier New", monospace';
    let ry = wrapText(ctx, c.name, rX, pY + 30, rW, 34, 1);
    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 18px "Courier New", monospace';
    ry = wrapText(ctx, `${c.species}  ◆  ${c.type}`, rX, ry + 6, rW, 24, 2);

    const elemText = (c.elements || []).map((e) => e.name).join(" / ");
    const infos = [
      { k: "ELEMENT", v: elemText, col: eColor },
      { k: "ALIGNMENT", v: c.alignment, col: "#FFFFFF" },
      { k: "HABITAT", v: `${c.habitat.name} (${c.habitat.region})`, col: "#FFFFFF" },
      { k: "SIZE / DIET", v: `${c.appearance.size}`, col: "#E2C46D" },
    ];
    const boxW = rW;
    infos.forEach((it, idx) => {
      const by = pY + 88 + idx * 48;
      ctx.fillStyle = "#1B1B1B";
      ctx.fillRect(rX, by, boxW, 42);
      ctx.strokeStyle = "#2D1847";
      ctx.lineWidth = 2;
      ctx.strokeRect(rX, by, boxW, 42);
      ctx.fillStyle = "#7C7C7C";
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.fillText(it.k, rX + 10, by + 15);
      ctx.fillStyle = it.col;
      ctx.font = 'bold 13px "Courier New", monospace';
      wrapText(ctx, it.v, rX + 10, by + 33, boxW - 20, 14, 1);
    });

    // Stats Box (8 stats, 2 cols x 4 rows)
    let y = pY + pH + 26;
    ctx.fillStyle = "#1B1B1B";
    ctx.fillRect(60, y, W - 120, 224);
    ctx.strokeStyle = "#2D1847";
    ctx.strokeRect(60, y, W - 120, 224);
    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText(`CREATURE ATTRIBUTES  (AVG ${c.stats.average}/100)`, 78, y + 28);

    (c.stats.meta || []).forEach((st, idx) => {
      const sx = 78 + (idx % 2) * 380;
      const sy = y + 58 + Math.floor(idx / 2) * 40;
      const val = c.stats.values[st.key] || 0;
      ctx.fillStyle = "#AAAAAA";
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.fillText(`${st.short} · ${st.label}`, sx, sy);
      ctx.fillStyle = "#E2C46D";
      ctx.fillText(String(val), sx + 320, sy);
      ctx.fillStyle = "#101010";
      ctx.fillRect(sx, sy + 7, 348, 10);
      ctx.fillStyle = eColor;
      ctx.fillRect(sx, sy + 7, Math.round((348 * val) / 100), 10);
    });
    y += 244;

    // Abilities Box
    ctx.fillStyle = "#1B1B1B";
    ctx.fillRect(60, y, W - 120, 240);
    ctx.strokeStyle = "#2D1847";
    ctx.strokeRect(60, y, W - 120, 240);
    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText("ABILITIES", 78, y + 28);
    let ay = y + 56;
    (c.abilities || []).slice(0, 4).forEach((ab) => {
      ctx.fillStyle = "#E2C46D";
      ctx.font = 'bold 13.5px "Courier New", monospace';
      ctx.fillText(`▸ ${ab.name} (${ab.category} · ${ab.rarity})`, 78, ay);
      ctx.fillStyle = "#AAAAAA";
      ctx.font = '12.5px "Courier New", monospace';
      ay = wrapText(ctx, ab.description, 96, ay + 17, W - 186, 16, 1) + 8;
    });
    y += 260;

    // Lore Box
    ctx.fillStyle = "#1B1B1B";
    ctx.fillRect(60, y, W - 120, 150);
    ctx.strokeStyle = "#2D1847";
    ctx.strokeRect(60, y, W - 120, 150);
    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText("LORE", 78, y + 28);
    ctx.fillStyle = "#EEEEEE";
    ctx.font = '13.5px "Courier New", monospace';
    wrapText(ctx, c.lore.summary, 78, y + 54, W - 156, 20, 4);

    ctx.fillStyle = "#7C7C7C";
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.textAlign = "center";
    ctx.fillText("RNGHUB  ◆  CREATURE RNG v1.0.0  ◆  CONTZ104 · STARLESS STUDIO", W / 2, H - 52);
    ctx.textAlign = "left";

    let dataUrl;
    try { dataUrl = canvas.toDataURL("image/png"); }
    catch (_err) { return { ok: false, tainted: true, usedFallback }; }

    const safe = String(c.name || "creature").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const link = document.createElement("a");
    link.download = `creature-rng-${safe}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return { ok: true, tainted: false, usedFallback };
  }

  window.CreatureExport = {
    downloadCardPng,
    printPdfCard: () => window.print(),
  };
})(window, document);
