/**
 * CYBER RNG — Character Card Export (PNG with Portrait Blob + Print PDF)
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

  async function downloadCardPng(c, portraitSrc) {
    if (!c) return { ok: false, tainted: false };
    const W = 900;
    const H = 1220;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    const rColor = (c.rarity && c.rarity.color) || "#4AD8E6";

    ctx.fillStyle = "#0A0B0F";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#13141C";
    ctx.fillRect(28, 28, W - 56, H - 56);
    ctx.strokeStyle = "#1F6E78";
    ctx.lineWidth = 6;
    ctx.strokeRect(24, 24, W - 48, H - 48);
    ctx.strokeStyle = rColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 32, W - 64, H - 64);

    // Header
    ctx.fillStyle = "#4AD8E6";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`CYBER RNG // ${c.id}`, 62, 72);

    const rLabel = (c.rarity ? c.rarity.name : "COMMON").toUpperCase();
    ctx.font = 'bold 15px "Courier New", monospace';
    const bw = ctx.measureText(rLabel).width + 28;
    ctx.fillStyle = "#0D0E14";
    ctx.fillRect(W - 62 - bw, 50, bw, 32);
    ctx.strokeStyle = rColor;
    ctx.strokeRect(W - 62 - bw, 50, bw, 32);
    ctx.fillStyle = rColor;
    ctx.fillText(rLabel, W - 62 - bw + 14, 71);

    // Portrait frame
    const pX = 62, pY = 102, pW = 220, pH = 264;
    ctx.fillStyle = "#0D0E14";
    ctx.fillRect(pX, pY, pW, pH);
    ctx.strokeStyle = rColor;
    ctx.strokeRect(pX, pY, pW, pH);
    const img = (await loadImageForCanvas(portraitSrc)) || (await loadImageForCanvas("assets/cyber-emblem.svg"));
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
    const rW = W - 62 - rX;
    ctx.fillStyle = "#FFFFFF";
    ctx.font = 'bold 26px "Courier New", monospace';
    let ry = wrapText(ctx, c.identity.name, rX, pY + 28, rW, 32, 2);
    ctx.fillStyle = "#4AD8E6";
    ctx.font = 'bold 18px "Courier New", monospace';
    ctx.fillText(`"${c.identity.codename}"  ◆  ${c.specialization.name}`, rX, ry + 6);

    const infos = [
      { k: "AGE / ORIGIN", v: `${c.identity.age} · ${c.identity.origin}` },
      { k: "OCCUPATION", v: c.identity.occupation },
      { k: "CITY / DISTRICT", v: `${c.background.city} · ${c.background.district}` },
      { k: "FACTION", v: `${c.faction.name} (${c.faction.type})` },
    ];
    const boxW = (rW - 12) / 2;
    infos.forEach((it, idx) => {
      const bx = rX + (idx % 2) * (boxW + 12);
      const by = pY + pH - 144 + Math.floor(idx / 2) * 74;
      ctx.fillStyle = "#1A1B26";
      ctx.fillRect(bx, by, boxW, 64);
      ctx.strokeStyle = "#2D1847";
      ctx.strokeRect(bx, by, boxW, 64);
      ctx.fillStyle = "#70788A";
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText(it.k, bx + 10, by + 20);
      ctx.fillStyle = "#E2C46D";
      ctx.font = 'bold 12.5px "Courier New", monospace';
      wrapText(ctx, it.v, bx + 10, by + 42, boxW - 20, 15, 1);
    });

    // Stats Box
    let y = pY + pH + 26;
    ctx.fillStyle = "#1A1B26";
    ctx.fillRect(62, y, W - 124, 210);
    ctx.strokeStyle = "#2D1847";
    ctx.strokeRect(62, y, W - 124, 210);
    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText(`ATTRIBUTES (AVG ${c.stats.average}/100)`, 80, y + 28);

    (c.stats.meta || []).forEach((st, idx) => {
      const sx = 80 + (idx % 2) * 380;
      const sy = y + 58 + Math.floor(idx / 2) * 38;
      const val = c.stats.values[st.key] || 0;
      ctx.fillStyle = "#A6ADBC";
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.fillText(`${st.short} · ${st.label}`, sx, sy);
      ctx.fillStyle = "#4AD8E6";
      ctx.fillText(String(val), sx + 320, sy);
      ctx.fillStyle = "#0D0E14";
      ctx.fillRect(sx, sy + 7, 348, 10);
      ctx.fillStyle = "#4AD8E6";
      ctx.fillRect(sx, sy + 7, Math.round((348 * val) / 100), 10);
    });
    y += 230;

    // Tech & Abilities Box
    ctx.fillStyle = "#1A1B26";
    ctx.fillRect(62, y, W - 124, 260);
    ctx.strokeStyle = "#2D1847";
    ctx.strokeRect(62, y, W - 124, 260);
    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText("SIGNATURE TECH & ABILITIES", 80, y + 28);
    ctx.fillStyle = "#4AD8E6";
    ctx.font = 'bold 13px "Courier New", monospace';
    let ty = wrapText(ctx, `Tech: ${c.technology.signatureTech} | AI: ${c.technology.aiCompanion}`, 80, y + 54, W - 160, 18, 2) + 8;

    (c.abilities || []).slice(0, 4).forEach((ab) => {
      ctx.fillStyle = "#E2C46D";
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.fillText(`▸ ${ab.name} (${ab.category} · ${ab.rarity})`, 80, ty);
      ctx.fillStyle = "#A6ADBC";
      ctx.font = '12px "Courier New", monospace';
      ty = wrapText(ctx, ab.description, 98, ty + 16, W - 190, 15, 1) + 6;
    });
    y += 280;

    // Background Box
    ctx.fillStyle = "#1A1B26";
    ctx.fillRect(62, y, W - 124, 150);
    ctx.strokeStyle = "#2D1847";
    ctx.strokeRect(62, y, W - 124, 150);
    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText("BACKGROUND & MOTIVATION", 80, y + 28);
    ctx.fillStyle = "#F2F4F8";
    ctx.font = '13px "Courier New", monospace';
    const hy = wrapText(ctx, c.background.history, 80, y + 54, W - 160, 20, 2);
    ctx.fillStyle = "#4AD8E6";
    wrapText(ctx, `Goal: ${c.background.motivation}`, 80, hy + 8, W - 160, 18, 2);

    ctx.fillStyle = "#70788A";
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.textAlign = "center";
    ctx.fillText("RNGHUB  ◆  CYBER RNG v1.1.0  ◆  CONTZ104 · STARLESS STUDIO", W / 2, H - 54);
    ctx.textAlign = "left";

    let dataUrl;
    try { dataUrl = canvas.toDataURL("image/png"); }
    catch (_err) { return { ok: false, tainted: true }; }

    const safe = String(c.identity.codename || "cyber").toLowerCase().replace(/[^a-z0-9]+/g, "-");
    const link = document.createElement("a");
    link.download = `cyber-rng-${safe}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return { ok: true, tainted: false };
  }

  window.CyberExport = {
    downloadCardPng,
    printPdfCard: () => window.print(),
  };
})(window, document);
