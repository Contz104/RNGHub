/**
 * DUNGEON RNG — Dungeon Report Card PNG & Print/PDF Export
 * Remote AI images: fetch as Blob (cache: "force-cache") -> ObjectURL -> Canvas -> revokeObjectURL.
 * Refuses silent broken exports on CORS errors; reports corsBlocked so UI offers clean fallback.
 */
(function (window, document) {
  "use strict";

  const PLACEHOLDER_SRC = "assets/placeholders/dungeon-placeholder.svg";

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

  async function exportReportPng(dungeon, artSrc, options) {
    if (!dungeon) return { ok: false, reason: "no_dungeon" };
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
            "The remote AI image provider blocked Canvas export (CORS). You can export using an uploaded dungeon illustration or the default placeholder instead.",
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
    const H = 1260;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const rColor = (dungeon.rarity && dungeon.rarity.color) || "#D4AF37";
    const rBorder = (dungeon.rarity && dungeon.rarity.border) || rColor;
    const tColor = (dungeon.threatRank && dungeon.threatRank.color) || "#F43F5E";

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
    ctx.fillText(`DUNGEON RNG // ${dungeon.id}`, 60, 74);

    const tBadge = dungeon.threatRank.name.toUpperCase();
    const rBadge = dungeon.rarity.name.toUpperCase();
    const rW = ctx.measureText(rBadge).width + 26;
    const tW = ctx.measureText(tBadge).width + 26;

    ctx.fillStyle = dungeon.rarity.badgeBg || "#1E1928";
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
    ctx.font = 'bold 24px "Courier New", monospace';
    let curY = wrapText(ctx, dungeon.identity.name, iX, 134, iW, 30, 3);

    ctx.fillStyle = rColor;
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`${dungeon.identity.type.toUpperCase()}  ·  ${dungeon.identity.classification.toUpperCase()}`, iX, curY + 8);

    curY += 34;
    const metaRows = [
      ["ENVIRONMENT", `${dungeon.environment.main} (${dungeon.environment.climate})`],
      ["FLOORS", `${dungeon.structure.totalFloors} Floors · ${dungeon.structure.roomCount} Total Rooms`],
      ["DEPTH / AGE", `${dungeon.structure.dungeonDepth} · ${dungeon.identity.age}`],
      ["BOSS", `${dungeon.boss.name} — ${dungeon.boss.title}`],
      ["MAIN LOOT", `${dungeon.treasures.completion.name} (${dungeon.treasures.completion.rarity})`],
      ["STATUS", dungeon.identity.discoveryStatus],
    ];
    metaRows.forEach(([k, v]) => {
      ctx.fillStyle = "#9C96AD";
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText(k, iX, curY);
      ctx.fillStyle = "#EFEAF7";
      ctx.font = '13px "Courier New", monospace';
      curY = wrapText(ctx, v, iX + 100, curY, iW - 100, 18, 2) + 4;
    });

    // Divider
    ctx.strokeStyle = "#2E1A47";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, 416);
    ctx.lineTo(W - 60, 416);
    ctx.stroke();

    // Floor Summary Strip
    ctx.fillStyle = "#D4AF37";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText("EXPEDITION FLOOR OVERVIEW", 60, 448);

    const floorSlice = (dungeon.floors || []).slice(0, 6);
    floorSlice.forEach((f, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = 60 + col * 400;
      const by = 468 + row * 68;
      ctx.fillStyle = "#191524";
      ctx.fillRect(bx, by, 380, 58);
      ctx.strokeStyle = "#3B2858";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(bx, by, 380, 58);

      ctx.fillStyle = rColor;
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.fillText(f.name, bx + 12, by + 22);
      ctx.fillStyle = "#C8C0DA";
      ctx.font = '12px "Courier New", monospace';
      ctx.fillText(`${f.roomCount} Rooms · ${f.depth} · Hidden: ${f.hiddenRoomCount}`, bx + 12, by + 44);
    });

    // Boss & Main Treasure Box
    const bossY = 696;
    ctx.fillStyle = "#1C1424";
    ctx.fillRect(60, bossY, W - 120, 198);
    ctx.strokeStyle = tColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(60, bossY, W - 120, 198);

    ctx.fillStyle = tColor;
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`APEX BOSS  //  ${dungeon.boss.species.toUpperCase()} (${dungeon.boss.element.toUpperCase()})`, 82, bossY + 30);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = 'bold 19px "Courier New", monospace';
    ctx.fillText(`${dungeon.boss.name}, ${dungeon.boss.title}`, 82, bossY + 60);

    ctx.fillStyle = "#DCD6E8";
    ctx.font = '13px "Courier New", monospace';
    let by = wrapText(ctx, dungeon.boss.lore, 82, bossY + 86, W - 164, 19, 2);
    ctx.fillStyle = "#D4AF37";
    ctx.font = 'bold 13px "Courier New", monospace';
    wrapText(ctx, `COMPLETION REWARD: ${dungeon.treasures.completion.name} — ${dungeon.treasures.completion.desc}`, 82, by + 12, W - 164, 19, 2);

    // Dungeon Lore & Secret Box
    const loreY = 918;
    ctx.fillStyle = "#14111C";
    ctx.fillRect(60, loreY, W - 120, 224);
    ctx.strokeStyle = "#3B2858";
    ctx.lineWidth = 2;
    ctx.strokeRect(60, loreY, W - 120, 224);

    ctx.fillStyle = "#D4AF37";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText("EXPEDITION CHRONICLE & LORE", 82, loreY + 30);

    ctx.fillStyle = "#EFEAF7";
    ctx.font = '14px "Courier New", monospace';
    let ly = wrapText(ctx, dungeon.lore.shortLore, 82, loreY + 58, W - 164, 21, 3);
    ctx.fillStyle = "#B6AFC7";
    ctx.font = '13px "Courier New", monospace';
    ly = wrapText(ctx, `ATMOSPHERE: ${dungeon.environment.atmosphere}`, 82, ly + 8, W - 164, 19, 2);
    ctx.fillStyle = "#C084FC";
    wrapText(ctx, `HIDDEN SECRET: ${dungeon.lore.hiddenSecrets}`, 82, ly + 10, W - 164, 19, 2);

    // Footer Branding
    ctx.fillStyle = "#8C84A0";
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText("RNGHUB · DUNGEON RNG v1.0.0", 60, H - 54);
    ctx.fillStyle = "#D4AF37";
    ctx.textAlign = "right";
    ctx.fillText("STARLESS STUDIO // CONTZ104", W - 60, H - 54);
    ctx.textAlign = "left";

    try {
      const dataUrl = canvas.toDataURL("image/png");
      const slug = (dungeon.identity.name || "dungeon")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 38);
      const link = document.createElement("a");
      link.download = `${slug || "dungeon"}-${dungeon.id.toLowerCase()}.png`;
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

  window.DungeonExport = {
    exportReportPng,
    printPdf,
  };
})(window, document);
