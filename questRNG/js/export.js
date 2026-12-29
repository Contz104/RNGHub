/**
 * QUEST RNG — Collectible Quest Card PNG & Print/PDF Export
 * Remote AI images: fetch as Blob (cache: "force-cache") -> ObjectURL -> Canvas -> revokeObjectURL.
 * Refuses silent broken exports on CORS errors; reports corsBlocked so UI offers clean fallback.
 */
(function (window, document) {
  "use strict";

  const PLACEHOLDER_SRC = "assets/placeholders/quest-placeholder.svg";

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

  async function exportCardPng(quest, artSrc, options) {
    if (!quest) return { ok: false, reason: "no_quest" };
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
            "The remote AI image provider blocked Canvas export (CORS). You can export using an uploaded quest illustration or the default placeholder instead.",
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

    const rColor = (quest.rarity && quest.rarity.color) || "#D4AF37";
    const rBorder = (quest.rarity && quest.rarity.border) || rColor;
    const dColor = (quest.difficulty && quest.difficulty.color) || "#38BDF8";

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
    ctx.fillText(`QUEST RNG // ${quest.id} · ${(quest.identity.status || "AVAILABLE").toUpperCase()}`, 60, 74);

    const dBadge = quest.difficulty.name.toUpperCase();
    const rBadge = quest.rarity.name.toUpperCase();
    const rW = ctx.measureText(rBadge).width + 26;
    const dW = ctx.measureText(dBadge).width + 26;

    ctx.fillStyle = quest.rarity.badgeBg || "#1E1928";
    ctx.fillRect(W - 60 - rW, 50, rW, 32);
    ctx.strokeStyle = rBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 60 - rW, 50, rW, 32);
    ctx.fillStyle = rColor;
    ctx.fillText(rBadge, W - 60 - rW + 13, 71);

    ctx.fillStyle = "#141D2A";
    ctx.fillRect(W - 72 - rW - dW, 50, dW, 32);
    ctx.strokeStyle = dColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 72 - rW - dW, 50, dW, 32);
    ctx.fillStyle = dColor;
    ctx.fillText(dBadge, W - 72 - rW - dW + 13, 71);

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
    ctx.font = 'bold 25px "Courier New", monospace';
    let curY = wrapText(ctx, quest.identity.name, iX, 134, iW, 31, 2);

    ctx.fillStyle = rColor;
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(quest.identity.category.toUpperCase(), iX, curY + 8);

    curY += 34;
    const metaRows = [
      ["QUEST GIVER", `${quest.giver.name} (${quest.giver.title})`],
      ["LOCATION", `${quest.location.locationName}, ${quest.location.regionName}`],
      ["REC. LEVEL", `${quest.identity.recommendedLevel} · Est. ${quest.identity.estimatedTime}`],
      ["QUEST CHAIN", quest.connections.questChainName],
      ["BOUNTY", `${quest.rewards.gold.toLocaleString()} Gold · ${quest.rewards.xp.toLocaleString()} XP`],
      ["ITEM LOOT", `${quest.rewards.item} / ${quest.rewards.equipment}`],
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

    // Primary & Secondary Objectives Box
    const objY = 440;
    ctx.fillStyle = "#191524";
    ctx.fillRect(60, objY, W - 120, 214);
    ctx.strokeStyle = rBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(60, objY, W - 120, 214);

    ctx.fillStyle = "#D4AF37";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`QUEST OBJECTIVES  //  ${quest.objectives.styleLabel.toUpperCase()}`, 82, objY + 30);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = 'bold 15px "Courier New", monospace';
    let oy = wrapText(ctx, `PRIMARY: ${quest.objectives.primary}`, 82, objY + 58, W - 164, 21, 3);
    ctx.fillStyle = "#D6CEE8";
    ctx.font = '13px "Courier New", monospace';
    oy = wrapText(ctx, `SECONDARY: ${quest.objectives.secondary}`, 82, oy + 8, W - 164, 19, 2);
    ctx.fillStyle = "#C084FC";
    wrapText(ctx, `OPTIONAL: ${quest.objectives.optional}`, 82, oy + 6, W - 164, 19, 2);

    // Rewards Strip
    const rewY = 678;
    ctx.fillStyle = "#1B1626";
    ctx.fillRect(60, rewY, W - 120, 188);
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 2;
    ctx.strokeRect(60, rewY, W - 120, 188);

    ctx.fillStyle = "#D4AF37";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText("COMPLETION REWARDS", 82, rewY + 30);

    const rewLines = [
      `EXPERIENCE & GOLD: ${quest.rewards.xp.toLocaleString()} XP  |  ${quest.rewards.gold.toLocaleString()} Gold  |  +${quest.rewards.reputation} Rep`,
      `ITEM & GEAR: ${quest.rewards.item}  ·  ${quest.rewards.equipment}`,
      `SPECIAL UNLOCK: ${quest.rewards.specialUnlock}`,
      `BONUS REWARD: ${quest.rewards.bonusReward}`,
    ];
    ctx.fillStyle = "#EFEAF7";
    ctx.font = '13px "Courier New", monospace';
    let ry = rewY + 58;
    rewLines.forEach((line) => {
      ry = wrapText(ctx, line, 82, ry, W - 164, 19, 2) + 6;
    });

    // Storyline & Twist Box
    const stY = 890;
    ctx.fillStyle = "#14111C";
    ctx.fillRect(60, stY, W - 120, 250);
    ctx.strokeStyle = "#3B2858";
    ctx.lineWidth = 2;
    ctx.strokeRect(60, stY, W - 120, 250);

    ctx.fillStyle = "#D4AF37";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText("QUEST CHRONICLE & STORY", 82, stY + 30);

    ctx.fillStyle = "#EFEAF7";
    ctx.font = '14px "Courier New", monospace';
    let sy = wrapText(ctx, quest.storyline.shortStory, 82, stY + 58, W - 164, 21, 4);
    ctx.fillStyle = "#C084FC";
    ctx.font = '13px "Courier New", monospace';
    sy = wrapText(ctx, `TWIST: ${quest.storyline.unexpectedTwist}`, 82, sy + 10, W - 164, 19, 2);
    ctx.fillStyle = "#A9A1BC";
    wrapText(ctx, `SUCCESS: ${quest.outcomes.completeSuccess}`, 82, sy + 8, W - 164, 19, 2);

    // Footer Branding
    ctx.fillStyle = "#8C84A0";
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText("RNGHUB · QUEST RNG v1.0.0", 60, H - 54);
    ctx.fillStyle = "#D4AF37";
    ctx.textAlign = "right";
    ctx.fillText("STARLESS STUDIO // CONTZ104", W - 60, H - 54);
    ctx.textAlign = "left";

    try {
      const dataUrl = canvas.toDataURL("image/png");
      const slug = (quest.identity.name || "quest")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 38);
      const link = document.createElement("a");
      link.download = `${slug || "quest"}-${quest.id.toLowerCase()}.png`;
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

  window.QuestExport = {
    exportCardPng,
    printPdf,
  };
})(window, document);
