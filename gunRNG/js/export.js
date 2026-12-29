/**
 * GUN RNG — Equipment Card & Equipment Set Collection Card Export (PNG Canvas + Print PDF)
 * Includes CORS-safe Blob fetching and graceful fallback reporting.
 */
(function (window) {
  "use strict";

  const ATTR_DEFS = window.GunGenerator.ATTR_DEFS;

  function loadImageSafe(src) {
    return new Promise((resolve) => {
      if (!src) {
        resolve({ img: null, corsBlocked: false });
        return;
      }
      const isRemote = /^https?:\/\//i.test(src);
      if (isRemote) {
        if (typeof window.fetch !== "function" || typeof window.URL === "undefined") {
          resolve({ img: null, corsBlocked: true });
          return;
        }
        window
          .fetch(src, { mode: "cors", cache: "force-cache" })
          .then((res) => {
            if (!res.ok) throw new Error("HTTP " + res.status);
            return res.blob();
          })
          .then((blob) => {
            const objUrl = window.URL.createObjectURL(blob);
            const img = new window.Image();
            img.onload = () => {
              window.URL.revokeObjectURL(objUrl);
              resolve({ img, corsBlocked: false });
            };
            img.onerror = () => {
              window.URL.revokeObjectURL(objUrl);
              resolve({ img: null, corsBlocked: true });
            };
            img.src = objUrl;
          })
          .catch(() => {
            resolve({ img: null, corsBlocked: true });
          });
        return;
      }
      const img = new window.Image();
      img.onload = () => resolve({ img, corsBlocked: false });
      img.onerror = () => resolve({ img: null, corsBlocked: false });
      img.src = src;
    });
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let current = "";
    for (let i = 0; i < words.length; i += 1) {
      const test = current ? `${current} ${words[i]}` : words[i];
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = words[i];
        if (maxLines && lines.length >= maxLines - 1) break;
      } else {
        current = test;
      }
    }
    if (current) lines.push(current);
    if (maxLines && lines.length > maxLines) {
      lines.length = maxLines;
      lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "...");
    }
    return lines;
  }

  function triggerDownload(canvas, filename) {
    try {
      const url = canvas.toDataURL("image/png");
      const a = window.document.createElement("a");
      a.download = filename;
      a.href = url;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
      return { ok: true, corsBlocked: false };
    } catch (_err) {
      return {
        ok: false,
        corsBlocked: true,
        message: "Canvas PNG export blocked by browser security. Use PRINT / SAVE PDF instead.",
      };
    }
  }

  async function exportEquipmentCardPng(eq, artSrc, options) {
    if (!eq) return { ok: false, message: "No equipment generated yet." };
    const opts = options || {};
    const imgRes = await loadImageSafe(artSrc);
    if (imgRes.corsBlocked && !opts.allowPlaceholderFallback) {
      return {
        ok: false,
        corsBlocked: true,
        message:
          "Remote AI image blocked direct PNG canvas export (CORS). Use PRINT / SAVE PDF (includes AI artwork), upload a local image, or export PNG using the default placeholder.",
      };
    }

    const W = 900;
    const H = 1280;
    const canvas = window.document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const rarColor = (eq.rarity && eq.rarity.color) || "#D4AF37";
    const enColor = eq.energyColor || "#C084FC";

    ctx.fillStyle = "#09070F";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(192, 132, 252, 0.08)";
    for (let x = 0; x <= W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    ctx.strokeStyle = rarColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, W - 40, H - 40);
    ctx.strokeStyle = "#3E2A63";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, W - 60, H - 60);

    // Header
    ctx.fillStyle = "#C084FC";
    ctx.font = "bold 15px monospace";
    ctx.fillText(`GUN RNG // ${eq.id}  ·  ${eq.categoryGroup.toUpperCase()}`, 54, 70);

    const rTxt = String(eq.rarity.name || "COMMON").toUpperCase();
    const rkTxt = String(eq.rank.name || "C RANK").toUpperCase();
    ctx.font = "bold 14px monospace";
    const rW = ctx.measureText(rTxt).width + 24;
    const rkW = ctx.measureText(rkTxt).width + 24;

    ctx.fillStyle = "#1A1228";
    ctx.fillRect(W - 54 - rW, 48, rW, 30);
    ctx.strokeStyle = rarColor;
    ctx.strokeRect(W - 54 - rW, 48, rW, 30);
    ctx.fillStyle = rarColor;
    ctx.fillText(rTxt, W - 54 - rW + 12, 68);

    ctx.fillStyle = "#141022";
    ctx.fillRect(W - 64 - rW - rkW, 48, rkW, 30);
    ctx.strokeStyle = "#D4AF37";
    ctx.strokeRect(W - 64 - rW - rkW, 48, rkW, 30);
    ctx.fillStyle = "#F5D76E";
    ctx.fillText(rkTxt, W - 64 - rW - rkW + 12, 68);

    // Name & Subtitle
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 32px monospace";
    ctx.fillText(eq.name.slice(0, 36), 54, 122);
    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 17px monospace";
    ctx.fillText(`${eq.equipmentType}  ◆  ${eq.classification}  ◆  ${eq.energyType}`, 54, 154);

    // Art + Metadata
    const topY = 180;
    const artSize = 270;
    ctx.fillStyle = "#120D1D";
    ctx.fillRect(54, topY, artSize, artSize);
    ctx.strokeStyle = enColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(54, topY, artSize, artSize);

    if (imgRes.img) {
      const iw = imgRes.img.naturalWidth || imgRes.img.width || artSize;
      const ih = imgRes.img.naturalHeight || imgRes.img.height || artSize;
      const sc = Math.min((artSize - 16) / iw, (artSize - 16) / ih);
      const dw = iw * sc;
      const dh = ih * sc;
      ctx.drawImage(imgRes.img, 54 + (artSize - dw) / 2, topY + (artSize - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = "#D4AF37";
      ctx.font = "bold 16px monospace";
      ctx.fillText("EQUIPMENT ART", 118, topY + 140);
    }

    const rx = 54 + artSize + 24;
    const rw = W - 54 - rx;
    ctx.fillStyle = "#130E20";
    ctx.fillRect(rx, topY, rw, artSize);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(rx, topY, rw, artSize);

    const meta = [
      ["MANUFACTURER", eq.manufacturer],
      ["ENERGY TYPE", `${eq.energyType} (${eq.technologyLevel})`],
      ["DESIGN THEME", `${eq.designTheme} (${eq.mainColour} / ${eq.secondaryColour})`],
      ["RANGE CLASS", eq.attributes.rangeClass],
      ["STRENGTH", eq.strengths],
      ["WEAKNESS", eq.weaknesses],
    ];
    let sy = topY + 25;
    meta.forEach(([k, v]) => {
      ctx.fillStyle = "#C084FC";
      ctx.font = "bold 12px monospace";
      ctx.fillText(k, rx + 16, sy);
      ctx.fillStyle = k === "ENERGY TYPE" ? enColor : "#F3F0FA";
      ctx.font = "13px monospace";
      const ln = wrapLines(ctx, v, rw - 32, 1);
      ctx.fillText(ln[0] || "", rx + 16, sy + 18);
      sy += 42;
    });

    // Abstract RPG Attributes Box
    const attrY = topY + artSize + 22;
    const attrH = 196;
    ctx.fillStyle = "#130E20";
    ctx.fillRect(54, attrY, W - 108, attrH);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, attrY, W - 108, attrH);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText("FICTIONAL RPG ATTRIBUTES", 72, attrY + 30);

    const colW = (W - 108 - 54) / 2;
    ATTR_DEFS.forEach((def, idx) => {
      const col = idx < 3 ? 0 : 1;
      const row = idx < 3 ? idx : idx - 3;
      const sx = 72 + col * (colW + 18);
      const ry = attrY + 60 + row * 44;
      const v = Number(eq.attributes[def.key] || 0);
      const pct = Math.max(0, Math.min(1, v / def.max));
      ctx.fillStyle = "#DDD6EA";
      ctx.font = "13px monospace";
      ctx.fillText(def.label, sx, ry);
      ctx.fillStyle = "#F5D76E";
      ctx.font = "bold 13px monospace";
      ctx.fillText(String(v), sx + colW - 32, ry);
      ctx.fillStyle = "#221A36";
      ctx.fillRect(sx, ry + 8, colW, 10);
      ctx.fillStyle = enColor;
      ctx.fillRect(sx, ry + 8, Math.round(colW * pct), 10);
    });

    // Special Ability & Lore Box
    const botY = attrY + attrH + 22;
    const botH = 420;
    ctx.fillStyle = "#130E20";
    ctx.fillRect(54, botY, W - 108, botH);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, botY, W - 108, botH);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText("SPECIAL RPG ABILITY & EQUIPMENT LORE", 72, botY + 32);

    const blocks = [
      ["ABILITY", `${eq.ability.name} [${eq.ability.category} · ${eq.ability.cooldownCategory}] — ${eq.ability.rpgEffect}`],
      ["APPEARANCE", eq.appearanceDescription],
      ["ORIGIN STORY", eq.originStory],
      ["LORE", eq.loreDescription],
      ["LIMITATION", eq.limitations],
    ];
    let by = botY + 66;
    blocks.forEach(([k, v]) => {
      ctx.fillStyle = "#C084FC";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`▸ ${k}:`, 72, by);
      ctx.fillStyle = "#EFEAF8";
      ctx.font = "13px monospace";
      const lns = wrapLines(ctx, v, W - 246, 3);
      lns.forEach((l, i) => ctx.fillText(l, 192, by + i * 18));
      by += 66;
    });

    ctx.fillStyle = "#A78BFA";
    ctx.font = "bold 14px monospace";
    const foot = "RNGHUB  ◆  GUN RNG v1.0.0  ◆  CONTZ104 · STARLESS STUDIO";
    ctx.fillText(foot, (W - ctx.measureText(foot).width) / 2, H - 52);

    const slug = String(eq.name || "equipment").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 36);
    return triggerDownload(canvas, `${slug || "equipment"}-card.png`);
  }

  async function exportSetCardPng(setObj) {
    if (!setObj || !Array.isArray(setObj.items)) {
      return { ok: false, message: "Generate an Equipment Set first." };
    }
    const W = 900;
    const H = 1280;
    const canvas = window.document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#09070F";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, W - 40, H - 40);
    ctx.strokeStyle = "#3E2A63";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, W - 60, H - 60);

    ctx.fillStyle = "#F5D76E";
    ctx.font = "bold 16px monospace";
    ctx.fillText(`GUN RNG SET COLLECTION // ${setObj.id}  [${setObj.rarity.name.toUpperCase()}]`, 54, 72);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 32px monospace";
    ctx.fillText(setObj.name.slice(0, 38), 54, 120);

    ctx.fillStyle = "#C084FC";
    ctx.font = "bold 16px monospace";
    ctx.fillText(`${setObj.setTheme}  ◆  ${setObj.items.length} Pieces`, 54, 152);

    // Summary box
    ctx.fillStyle = "#130E20";
    ctx.fillRect(54, 178, W - 108, 170);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, 178, W - 108, 170);

    ctx.fillStyle = "#EFEAF8";
    ctx.font = "14px monospace";
    wrapLines(ctx, `Lore: ${setObj.setLore}`, W - 144, 2).forEach((l, i) => ctx.fillText(l, 72, 210 + i * 20));
    ctx.fillStyle = "#F5D76E";
    wrapLines(ctx, `Set Bonus: ${setObj.setBonus}`, W - 144, 2).forEach((l, i) => ctx.fillText(l, 72, 266 + i * 20));
    ctx.fillStyle = "#C084FC";
    wrapLines(ctx, `Visual Identity: ${setObj.sharedVisualIdentity}`, W - 144, 2).forEach((l, i) => ctx.fillText(l, 72, 314 + i * 20));

    // Items list
    let y = 374;
    setObj.items.slice(0, 6).forEach((it, idx) => {
      ctx.fillStyle = "#130E20";
      ctx.fillRect(54, y, W - 108, 122);
      ctx.strokeStyle = setObj.energyColor || "#C084FC";
      ctx.strokeRect(54, y, W - 108, 122);

      ctx.fillStyle = "#F5D76E";
      ctx.font = "bold 16px monospace";
      ctx.fillText(`#${idx + 1}  ${it.name}  [${it.equipmentType} · ${it.rank.name}]`, 72, y + 30);

      ctx.fillStyle = "#DDD6EA";
      ctx.font = "13px monospace";
      ctx.fillText(`Ability: ${it.ability.name} (${it.ability.category}) — ${it.ability.rpgEffect.slice(0, 66)}`, 72, y + 58);
      ctx.fillStyle = "#A78BFA";
      ctx.fillText(`Power ${it.attributes.energyPower} | Stability ${it.attributes.stability} | Control ${it.attributes.control} | Range: ${it.attributes.rangeClass}`, 72, y + 88);
      y += 136;
    });

    ctx.fillStyle = "#A78BFA";
    ctx.font = "bold 14px monospace";
    const foot = "RNGHUB  ◆  GUN RNG SET COLLECTION CARD  ◆  CONTZ104 · STARLESS STUDIO";
    ctx.fillText(foot, (W - ctx.measureText(foot).width) / 2, H - 48);

    const slug = String(setObj.name || "set").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 32);
    return triggerDownload(canvas, `${slug}-collection-card.png`);
  }

  function printPdf() {
    window.print();
  }

  window.GunExport = {
    exportEquipmentCardPng,
    exportSetCardPng,
    printPdf,
  };
})(window);
