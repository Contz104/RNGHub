/**
 * MONSTER RNG — Collectible Monster Profile Card PNG & Print/PDF Export
 * Remote AI images: fetch as Blob (cache: "force-cache") -> ObjectURL -> Canvas -> revokeObjectURL.
 * Refuses silent broken exports on CORS errors; reports corsBlocked so UI offers clean fallback.
 */
(function (window, document) {
  "use strict";

  const PLACEHOLDER_SRC = "assets/placeholders/monster-placeholder.svg";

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

  async function exportCardPng(monster, artSrc, options) {
    if (!monster) return { ok: false, reason: "no_monster" };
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
            "The remote AI provider blocked Canvas export (CORS). You can export using an uploaded monster image or the default pixel placeholder instead.",
        };
      }
      const fb = await loadImageViaBlob(fallbackSrc);
      artImg = fb.img;
      usedFallback = true;
      if (!artImg) {
        return { ok: false, reason: "image_failed", message: "Could not load artwork for PNG export." };
      }
    }

    const W = 900;
    const H = 1240;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const rColor = (monster.rarity && monster.rarity.color) || "#D4AF37";
    const rBorder = (monster.rarity && monster.rarity.border) || rColor;
    const tColor = (monster.threatRank && monster.threatRank.color) || "#F43F5E";
    const eColor = (monster.element && monster.element.primary && monster.element.primary.color) || "#C084FC";

    // Frame
    ctx.fillStyle = "#0B0B0B";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#15131B";
    ctx.fillRect(26, 26, W - 52, H - 52);

    ctx.strokeStyle = "#2E1A47";
    ctx.lineWidth = 8;
    ctx.strokeRect(22, 22, W - 44, H - 44);
    ctx.strokeStyle = rBorder;
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, W - 60, H - 60);

    // Corner pixel studs
    ctx.fillStyle = rColor;
    [[38, 38], [W - 50, 38], [38, H - 50], [W - 50, H - 50]].forEach(([x, y]) => {
      ctx.fillRect(x, y, 12, 12);
    });

    // Header
    ctx.fillStyle = "#A78BFA";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`MONSTER RNG // ${monster.id}`, 60, 74);

    // Threat + Rarity Badges
    const tBadge = `${monster.threatRank.name.toUpperCase()}`;
    const rBadge = `${monster.rarity.name.toUpperCase()}`;
    ctx.font = 'bold 14px "Courier New", monospace';
    const rW = ctx.measureText(rBadge).width + 26;
    const tW = ctx.measureText(tBadge).width + 26;

    ctx.fillStyle = monster.rarity.badgeBg || "#1E1928";
    ctx.fillRect(W - 60 - rW, 50, rW, 32);
    ctx.strokeStyle = rBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 60 - rW, 50, rW, 32);
    ctx.fillStyle = rColor;
    ctx.fillText(rBadge, W - 60 - rW + 13, 71);

    ctx.fillStyle = "#1E1420";
    ctx.fillRect(W - 72 - rW - tW, 50, tW, 32);
    ctx.strokeStyle = tColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 72 - rW - tW, 50, tW, 32);
    ctx.fillStyle = tColor;
    ctx.fillText(tBadge, W - 72 - rW - tW + 13, 71);

    // Artwork Box
    const pX = 60;
    const pY = 104;
    const pW = 280;
    const pH = 280;
    ctx.fillStyle = "#0E0C14";
    ctx.fillRect(pX, pY, pW, pH);
    ctx.strokeStyle = rBorder;
    ctx.lineWidth = 3;
    ctx.strokeRect(pX, pY, pW, pH);
    ctx.save();
    ctx.beginPath();
    ctx.rect(pX + 3, pY + 3, pW - 6, pH - 6);
    ctx.clip();
    drawCover(ctx, artImg, pX + 3, pY + 3, pW - 6, pH - 6);
    ctx.restore();

    // Right Identity Column
    const iX = 368;
    const iW = W - iX - 60;
    ctx.fillStyle = "#FFFFFF";
    ctx.font = 'bold 28px "Courier New", monospace';
    let curY = wrapText(ctx, monster.identity.name, iX, 134, iW, 33, 2);

    ctx.fillStyle = rColor;
    ctx.font = 'italic bold 14px "Courier New", monospace';
    curY = wrapText(ctx, `"${monster.identity.title}"`, iX, curY + 4, iW, 20, 2);

    curY += 12;
    const metaRows = [
      ["SPECIES", `${monster.identity.species} (${monster.identity.classification})`],
      ["ELEMENT", monster.element.label],
      ["SIZE", `${monster.physical.sizeCategory} · ${monster.physical.bodyStructure}`],
      ["HABITAT", monster.habitat.primary],
      ["THREAT", `${monster.threatRank.name} — ${monster.threatRank.label}`],
      ["STATUS", monster.identity.discoveryStatus],
    ];
    metaRows.forEach(([k, v]) => {
      ctx.fillStyle = "#9C96AD";
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillText(k, iX, curY);
      ctx.fillStyle = k === "ELEMENT" ? eColor : "#EFEAF7";
      ctx.font = '13px "Courier New", monospace';
      curY = wrapText(ctx, v, iX + 86, curY, iW - 86, 18, 2) + 4;
    });

    // Divider
    ctx.strokeStyle = "#2E1A47";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, 412);
    ctx.lineTo(W - 60, 412);
    ctx.stroke();

    // RPG Statistics
    ctx.fillStyle = "#D4AF37";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText("MONSTER STATISTICS", 60, 444);

    const statDefs = (window.MonsterGenerator && window.MonsterGenerator.STAT_DEFS) || [];
    const colW = 365;
    statDefs.forEach((def, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = 60 + col * (colW + 50);
      const by = 470 + row * 48;
      const val = Number((monster.stats && monster.stats[def.key]) || 0);
      const pct = Math.min(100, Math.max(2, Math.round((val / def.max) * 100)));

      ctx.fillStyle = "#D8D2E6";
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.fillText(def.label.toUpperCase(), bx, by);
      ctx.fillStyle = def.isHp ? "#4ADE80" : rColor;
      const valTxt = def.isHp ? `${val.toLocaleString()}` : `${val}/${def.max}`;
      ctx.fillText(valTxt, bx + colW - ctx.measureText(valTxt).width, by);

      ctx.fillStyle = "#241E30";
      ctx.fillRect(bx, by + 9, colW, 13);
      ctx.fillStyle = def.isHp ? "#4ADE80" : eColor;
      ctx.fillRect(bx, by + 9, Math.round((colW * pct) / 100), 13);
      ctx.strokeStyle = "#3E2F59";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by + 9, colW, 13);
    });

    // Main & Ultimate Ability Box
    const abY = 678;
    ctx.fillStyle = "#191524";
    ctx.fillRect(60, abY, W - 120, 186);
    ctx.strokeStyle = rBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(60, abY, W - 120, 186);

    ctx.fillStyle = "#D4AF37";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText("SIGNATURE ABILITIES", 82, abY + 30);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = 'bold 17px "Courier New", monospace';
    ctx.fillText(`MAIN: ${monster.abilities.main.name}`, 82, abY + 58);
    ctx.fillStyle = "#DCD6E8";
    ctx.font = '13px "Courier New", monospace';
    let ay = wrapText(ctx, monster.abilities.main.desc, 82, abY + 80, W - 164, 19, 2);

    ctx.fillStyle = tColor;
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText(`ULTIMATE: ${monster.abilities.ultimate.name}`, 82, ay + 12);
    ctx.fillStyle = "#CFC8DF";
    ctx.font = '13px "Courier New", monospace';
    wrapText(ctx, monster.abilities.ultimate.desc, 82, ay + 34, W - 164, 19, 2);

    // Lore & Habitat Box
    const loreY = 888;
    ctx.fillStyle = "#14111C";
    ctx.fillRect(60, loreY, W - 120, 240);
    ctx.strokeStyle = "#3B2858";
    ctx.lineWidth = 2;
    ctx.strokeRect(60, loreY, W - 120, 240);

    ctx.fillStyle = "#D4AF37";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText("FIELD RESEARCH & LORE", 82, loreY + 30);

    ctx.fillStyle = "#EFEAF7";
    ctx.font = '14px "Courier New", monospace';
    let ly = wrapText(ctx, monster.lore.shortLore, 82, loreY + 58, W - 164, 21, 3);
    ctx.fillStyle = "#B6AFC7";
    ctx.font = '13px "Courier New", monospace';
    ly = wrapText(ctx, `HABITAT: ${monster.habitat.description}`, 82, ly + 8, W - 164, 19, 2);
    ctx.fillStyle = "#C084FC";
    wrapText(ctx, `WEAKNESS: ${monster.abilities.weakness}  |  RESISTANCE: ${monster.abilities.resistance}`, 82, ly + 10, W - 164, 19, 2);

    // Footer Credit
    ctx.fillStyle = "#8C84A0";
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText("RNGHUB · MONSTER RNG v1.0.0", 60, H - 54);
    ctx.fillStyle = "#D4AF37";
    ctx.textAlign = "right";
    ctx.fillText("STARLESS STUDIO // CONTZ104", W - 60, H - 54);
    ctx.textAlign = "left";

    try {
      const dataUrl = canvas.toDataURL("image/png");
      const slug = (monster.identity.name || "monster")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 38);
      const link = document.createElement("a");
      link.download = `${slug || "monster"}-${monster.id.toLowerCase()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return { ok: true, usedFallback };
    } catch (_err) {
      return {
        ok: false,
        corsBlocked: true,
        message: "Canvas was tainted by a remote image. Use fallback export with uploaded or default art.",
      };
    }
  }

  function printPdf() {
    window.print();
  }

  window.MonsterExport = {
    exportCardPng,
    printPdf,
  };
})(window, document);
