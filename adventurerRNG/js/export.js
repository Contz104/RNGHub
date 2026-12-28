/**
 * ADVENTURER RNG — Collectible Character Card Export (PNG + Print PDF)
 * Fetches remote AI art as Blob (cache: "force-cache") and revokes objectURLs cleanly.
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

  async function downloadCardPng(a, artSrc) {
    if (!a) return { ok: false, tainted: false, usedFallback: false };
    const W = 900;
    const H = 1240;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const rColor = (a.rarity && a.rarity.color) || "#C9A84C";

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
    ctx.fillText(`ADVENTURER RNG // ${a.id}`, 60, 72);

    const badge = `${a.rank.name.toUpperCase()} · ${a.rarity.name.toUpperCase()}`;
    ctx.font = 'bold 14px "Courier New", monospace';
    const bw = ctx.measureText(badge).width + 28;
    ctx.fillStyle = "#0B0B0B";
    ctx.fillRect(W - 60 - bw, 50, bw, 32);
    ctx.strokeStyle = rColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 60 - bw, 50, bw, 32);
    ctx.fillStyle = rColor;
    ctx.fillText(badge, W - 60 - bw + 14, 71);

    // Portrait
    const pX = 60, pY = 102, pW = 240, pH = 290;
    ctx.fillStyle = "#0E0C14";
    ctx.fillRect(pX, pY, pW, pH);
    ctx.strokeStyle = rColor;
    ctx.strokeRect(pX, pY, pW, pH);

    let usedFallback = false;
    let img = await loadImageForCanvas(artSrc);
    if (!img) {
      usedFallback = Boolean(artSrc && !artSrc.startsWith("assets/"));
      img = await loadImageForCanvas("assets/placeholders/adventurer-placeholder.svg");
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

    // Identity summary
    const rX = pX + pW + 26;
    const rW = W - 60 - rX;
    ctx.fillStyle = "#FFFFFF";
    ctx.font = 'bold 28px "Courier New", monospace';
    let ry = wrapText(ctx, a.identity.name, rX, pY + 30, rW, 34, 1);
    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 16px "Courier New", monospace';
    ry = wrapText(ctx, `${a.identity.title}`, rX, ry + 4, rW, 22, 1);
    ctx.fillStyle = "#9B6FD4";
    ctx.font = 'bold 15px "Courier New", monospace';
    wrapText(ctx, `${a.race.name} · ${a.classDef.name} (${a.classDef.specialization})`, rX, ry + 4, rW, 20, 2);

    const infos = [
      { k: "GUILD", v: `${a.guild.name} (${a.guild.rank})` },
      { k: "SIGNATURE ABILITY", v: a.classDef.signature },
      { k: "WEAPON / ARMOUR", v: `${a.equipment.weapon.name} · ${a.equipment.armour.name}` },
      { k: "ACCESSORY", v: a.equipment.accessory.name },
    ];
    infos.forEach((it, idx) => {
      const by = pY + 104 + idx * 46;
      ctx.fillStyle = "#1B1B1B";
      ctx.fillRect(rX, by, rW, 40);
      ctx.strokeStyle = "#2D1847";
      ctx.strokeRect(rX, by, rW, 40);
      ctx.fillStyle = "#7C7C7C";
      ctx.font = 'bold 10px "Courier New", monospace';
      ctx.fillText(it.k, rX + 10, by + 15);
      ctx.fillStyle = "#E2C46D";
      ctx.font = 'bold 12.5px "Courier New", monospace';
      wrapText(ctx, it.v, rX + 10, by + 32, rW - 20, 14, 1);
    });

    // 9 Stats Grid
    let y = pY + pH + 26;
    ctx.fillStyle = "#1B1B1B";
    ctx.fillRect(60, y, W - 120, 240);
    ctx.strokeStyle = "#2D1847";
    ctx.strokeRect(60, y, W - 120, 240);
    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText(`ATTRIBUTES (AVG ${a.stats.average}/100)`, 78, y + 28);

    a.stats.meta.forEach((st, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const sx = 78 + col * 252;
      const sy = y + 60 + row * 58;
      const val = a.stats.values[st.key] || 0;
      ctx.fillStyle = "#AAAAAA";
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.fillText(`${st.short}`, sx, sy);
      ctx.fillStyle = "#E2C46D";
      ctx.fillText(String(val), sx + 195, sy);
      ctx.fillStyle = "#101010";
      ctx.fillRect(sx, sy + 8, 224, 12);
      ctx.fillStyle = "#9B6FD4";
      ctx.fillRect(sx, sy + 8, Math.round((224 * val) / 100), 12);
    });
    y += 260;

    // Background & Current Quest
    ctx.fillStyle = "#1B1B1B";
    ctx.fillRect(60, y, W - 120, 220);
    ctx.strokeStyle = "#2D1847";
    ctx.strokeRect(60, y, W - 120, 220);
    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText("BACKGROUND & CURRENT QUEST", 78, y + 28);
    ctx.fillStyle = "#EEEEEE";
    ctx.font = '13.5px "Courier New", monospace';
    let ty = wrapText(ctx, `${a.background.archetype}: ${a.background.family} ${a.background.reason}`, 78, y + 54, W - 156, 20, 3);
    ctx.fillStyle = "#9B6FD4";
    ctx.font = 'bold 13px "Courier New", monospace';
    wrapText(ctx, `Quest: ${a.adventure.currentQuest}`, 78, ty + 14, W - 156, 19, 2);
    y += 240;

    // Footer
    ctx.fillStyle = "#7C7C7C";
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.textAlign = "center";
    ctx.fillText("RNGHUB  ◆  ADVENTURER RNG v1.0.0  ◆  CONTZ104 · STARLESS STUDIO", W / 2, H - 54);
    ctx.textAlign = "left";

    let dataUrl;
    try { dataUrl = canvas.toDataURL("image/png"); }
    catch (_err) { return { ok: false, tainted: true, usedFallback }; }

    const safe = String(a.identity.name || "adventurer").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const link = document.createElement("a");
    link.download = `adventurer-rng-${safe}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return { ok: true, tainted: false, usedFallback };
  }

  window.AdventurerExport = {
    downloadCardPng,
    printPdfCard: () => window.print(),
  };
})(window, document);
