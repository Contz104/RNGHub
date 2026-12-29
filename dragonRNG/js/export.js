/**
 * DRAGON RNG — Collectible Dragon Profile Card Export (PNG via Canvas + PDF via Print)
 * Includes CORS-safe Blob fetching and graceful fallback reporting.
 */
(function (window) {
  "use strict";

  const STAT_DEFS = window.DragonStatistics.STAT_DEFS;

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

  async function exportCardPng(dragon, artSrc, options) {
    if (!dragon) return { ok: false, message: "No dragon generated yet." };
    const opts = options || {};
    const imgRes = await loadImageSafe(artSrc);
    if (imgRes.corsBlocked && !opts.allowPlaceholderFallback) {
      return {
        ok: false,
        corsBlocked: true,
        message:
          "Remote AI image blocked direct PNG canvas export (CORS). Use PRINT / SAVE PDF (renders AI art), upload a local image, or export PNG with the default placeholder.",
      };
    }

    const W = 900;
    const H = 1280;
    const canvas = window.document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const rarColor = (dragon.rarity && dragon.rarity.color) || "#D4AF37";
    const elemColor = (dragon.element && dragon.element.primary && dragon.element.primary.color) || "#C084FC";

    // Background & grid
    ctx.fillStyle = "#09070F";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(192, 132, 252, 0.07)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 30) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += 30) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Borders
    ctx.strokeStyle = rarColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, W - 40, H - 40);
    ctx.strokeStyle = "#3E2A63";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, W - 60, H - 60);

    // Header
    ctx.fillStyle = "#C084FC";
    ctx.font = "bold 15px monospace";
    ctx.fillText(`DRAGON RNG // ${dragon.id}`, 54, 70);

    const rTxt = String(dragon.rarity.name || "COMMON").toUpperCase();
    const rkTxt = String(dragon.rank.name || "RANK C").toUpperCase();
    ctx.font = "bold 14px monospace";
    const rW = ctx.measureText(rTxt).width + 24;
    const rkW = ctx.measureText(rkTxt).width + 24;

    ctx.fillStyle = "#1A1228";
    ctx.fillRect(W - 54 - rW, 48, rW, 30);
    ctx.strokeStyle = rarColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 54 - rW, 48, rW, 30);
    ctx.fillStyle = rarColor;
    ctx.fillText(rTxt, W - 54 - rW + 12, 68);

    ctx.fillStyle = "#141022";
    ctx.fillRect(W - 64 - rW - rkW, 48, rkW, 30);
    ctx.strokeStyle = "#D4AF37";
    ctx.strokeRect(W - 64 - rW - rkW, 48, rkW, 30);
    ctx.fillStyle = "#F5D76E";
    ctx.fillText(rkTxt, W - 64 - rW - rkW + 12, 68);

    // Name & Title
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 34px monospace";
    ctx.fillText(dragon.identity.name, 54, 122);
    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 17px monospace";
    ctx.fillText(`${dragon.identity.title}  ◆  ${dragon.identity.species}`, 54, 154);

    // Artwork + Key Specs
    const topY = 180;
    const artSize = 270;
    ctx.fillStyle = "#120D1D";
    ctx.fillRect(54, topY, artSize, artSize);
    ctx.strokeStyle = elemColor;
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
      ctx.fillText("DRAGON ARTWORK", 118, topY + 140);
    }

    const rx = 54 + artSize + 24;
    const rw = W - 54 - rx;
    ctx.fillStyle = "#130E20";
    ctx.fillRect(rx, topY, rw, artSize);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(rx, topY, rw, artSize);

    const specs = [
      ["SPECIES", dragon.identity.hybridDetail || dragon.identity.species],
      ["AGE & SIZE", `${dragon.identity.ageCategory} (${dragon.identity.ageSpan}) · ${dragon.identity.sizeCategory}`],
      ["ELEMENT", dragon.element.label],
      ["HABITAT", `${dragon.habitat.primaryHabitat} (${dragon.habitat.territoryName})`],
      ["MAIN ABILITY", dragon.abilities.primary.name],
      ["BREATH ABILITY", dragon.abilities.breath.name],
    ];
    let sy = topY + 25;
    specs.forEach(([k, v]) => {
      ctx.fillStyle = "#C084FC";
      ctx.font = "bold 12px monospace";
      ctx.fillText(k, rx + 16, sy);
      ctx.fillStyle = k === "ELEMENT" ? elemColor : "#F3F0FA";
      ctx.font = "14px monospace";
      const ln = wrapLines(ctx, v, rw - 32, 1);
      ctx.fillText(ln[0] || "", rx + 16, sy + 18);
      sy += 42;
    });

    // 9 Statistics Box (3x3 grid)
    const statsY = topY + artSize + 22;
    const statsH = 212;
    ctx.fillStyle = "#130E20";
    ctx.fillRect(54, statsY, W - 108, statsH);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, statsY, W - 108, statsH);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText("DRAGON STATISTICS (9 RPG ATTRIBUTES)", 72, statsY + 30);

    const colW = (W - 108 - 72) / 3;
    STAT_DEFS.forEach((def, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const sx = 72 + col * (colW + 18);
      const ry = statsY + 62 + row * 48;
      const val = Number((dragon.stats && dragon.stats[def.key]) || 0);
      const pct = Math.max(0, Math.min(1, val / def.max));

      ctx.fillStyle = "#DDD6EA";
      ctx.font = "13px monospace";
      ctx.fillText(def.label, sx, ry);
      ctx.fillStyle = "#F5D76E";
      ctx.font = "bold 13px monospace";
      ctx.fillText(String(val), sx + colW - 32, ry);

      ctx.fillStyle = "#221A36";
      ctx.fillRect(sx, ry + 8, colW, 10);
      ctx.fillStyle = elemColor;
      ctx.fillRect(sx, ry + 8, Math.round(colW * pct), 10);
    });

    // Abilities & Weaknesses Box
    const abY = statsY + statsH + 20;
    const abH = 216;
    ctx.fillStyle = "#130E20";
    ctx.fillRect(54, abY, W - 108, abH);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, abY, W - 108, abH);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText("SIGNATURE DRACONIC ABILITIES", 72, abY + 30);

    const abRows = [
      ["BREATH", `${dragon.abilities.breath.name} — ${dragon.abilities.breath.desc}`],
      ["ULTIMATE", `${dragon.abilities.ultimate.name} — ${dragon.abilities.ultimate.desc}`],
      ["EVOLUTION", dragon.abilities.uniqueEvolutionTrait],
      ["WEAKNESS", dragon.abilities.weakness],
    ];
    let ay = abY + 58;
    abRows.forEach(([k, v]) => {
      ctx.fillStyle = "#C084FC";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`▸ ${k}:`, 72, ay);
      ctx.fillStyle = "#EFEAF8";
      ctx.font = "13px monospace";
      const lns = wrapLines(ctx, v, W - 236, 2);
      lns.forEach((l, li) => ctx.fillText(l, 184, ay + li * 17));
      ay += 39;
    });

    // Short Dragon Lore & Prophecy Box
    const loreY = abY + abH + 20;
    const loreH = 192;
    ctx.fillStyle = "#130E20";
    ctx.fillRect(54, loreY, W - 108, loreH);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, loreY, W - 108, loreH);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText("DRACONIC CHRONICLE & PROPHECY", 72, loreY + 30);

    ctx.fillStyle = "#E5DFF2";
    ctx.font = "14px monospace";
    const loreLns = wrapLines(ctx, `${dragon.lore.shortLore} ${dragon.lore.legendaryAchievements}`, W - 144, 3);
    loreLns.forEach((l, i) => ctx.fillText(l, 72, loreY + 58 + i * 21));

    ctx.fillStyle = "#F5D76E";
    ctx.font = "13px monospace";
    const propLns = wrapLines(ctx, `Prophecy: ${dragon.lore.prophecy}`, W - 144, 2);
    propLns.forEach((l, i) => ctx.fillText(l, 72, loreY + 132 + i * 19));

    // Footer Credit
    ctx.fillStyle = "#A78BFA";
    ctx.font = "bold 14px monospace";
    const foot = "RNGHUB  ◆  DRAGON RNG v1.0.0  ◆  CONTZ104 · STARLESS STUDIO";
    ctx.fillText(foot, (W - ctx.measureText(foot).width) / 2, H - 52);

    try {
      const dataUrl = canvas.toDataURL("image/png");
      const slug = String(dragon.identity.name || "dragon")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 36);
      const a = window.document.createElement("a");
      a.download = `${slug || "dragon"}-profile-card.png`;
      a.href = dataUrl;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
      return { ok: true, corsBlocked: false };
    } catch (_err) {
      return {
        ok: false,
        corsBlocked: true,
        message: "Canvas PNG export was blocked by browser security. Use PRINT / SAVE PDF instead.",
      };
    }
  }

  function printPdf() {
    window.print();
  }

  window.DragonExport = {
    exportCardPng,
    printPdf,
  };
})(window);
