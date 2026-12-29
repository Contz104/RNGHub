/**
 * GUILD RNG — Collectible Guild Card PNG, Wide Guild Banner PNG & Print/PDF Export
 * Remote AI images: fetch as Blob (cache: "force-cache") -> ObjectURL -> Canvas -> revokeObjectURL.
 * Refuses silent broken exports on CORS errors; reports corsBlocked so UI offers clean fallback.
 */
(function (window, document) {
  "use strict";

  const PLACEHOLDER_SRC = "assets/placeholders/guild-placeholder.svg";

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

  function triggerDownload(canvas, filename) {
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const link = document.createElement("a");
      link.download = filename;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return true;
    } catch (_err) {
      return false;
    }
  }

  async function resolveArtwork(artSrc, options) {
    const allowFallback = Boolean(options && options.allowFallback);
    const fallbackSrc = (options && options.fallbackSrc) || PLACEHOLDER_SRC;

    const primary = await loadImageViaBlob(artSrc || PLACEHOLDER_SRC);
    if (primary.img) return { ok: true, img: primary.img, usedFallback: false };

    if (primary.corsError && !allowFallback) {
      return {
        ok: false,
        corsBlocked: true,
        message:
          "The remote AI image provider blocked Canvas export (CORS). You can export using your uploaded emblem or the default pixel placeholder instead.",
      };
    }

    const fb = await loadImageViaBlob(fallbackSrc);
    if (!fb.img) {
      return { ok: false, reason: "image_failed", message: "Could not load artwork for PNG export." };
    }
    return { ok: true, img: fb.img, usedFallback: true };
  }

  function safeSlug(name) {
    return String(name || "guild")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 40) || "guild";
  }

  // A. Collectible Guild Card PNG (900x1260)
  async function exportGuildCardPng(guild, artSrc, options) {
    if (!guild) return { ok: false, reason: "no_guild" };
    const artRes = await resolveArtwork(artSrc, options);
    if (!artRes.ok) return artRes;

    const W = 900;
    const H = 1260;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const rColor = (guild.rarity && guild.rarity.color) || "#D4AF37";
    const rBorder = (guild.rarity && guild.rarity.border) || rColor;

    // Background & Double Pixel Frame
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

    // Corner Gold Pixel Studs (zero cross shapes)
    ctx.fillStyle = rColor;
    [[38, 38], [W - 50, 38], [38, H - 50], [W - 50, H - 50]].forEach(([x, y]) => {
      ctx.fillRect(x, y, 12, 12);
    });

    // Header
    ctx.fillStyle = "#A78BFA";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`GUILD RNG // ${guild.id}`, 60, 74);

    const badge = `${(guild.rarity.name || "COMMON").toUpperCase()} GUILD`;
    const bw = ctx.measureText(badge).width + 28;
    ctx.fillStyle = guild.rarity.badgeBg || "#1E1928";
    ctx.fillRect(W - 60 - bw, 50, bw, 32);
    ctx.strokeStyle = rBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 60 - bw, 50, bw, 32);
    ctx.fillStyle = rColor;
    ctx.fillText(badge, W - 60 - bw + 14, 71);

    // Emblem Box
    const pX = 60;
    const pY = 104;
    const pW = 276;
    const pH = 276;
    ctx.fillStyle = "#0E0C14";
    ctx.fillRect(pX, pY, pW, pH);
    ctx.strokeStyle = rBorder;
    ctx.lineWidth = 3;
    ctx.strokeRect(pX, pY, pW, pH);
    ctx.save();
    ctx.beginPath();
    ctx.rect(pX + 3, pY + 3, pW - 6, pH - 6);
    ctx.clip();
    drawCover(ctx, artRes.img, pX + 3, pY + 3, pW - 6, pH - 6);
    ctx.restore();

    // Right Identity Column
    const iX = 362;
    const iW = W - iX - 60;
    ctx.fillStyle = "#FFFFFF";
    ctx.font = 'bold 25px "Courier New", monospace';
    let curY = wrapText(ctx, guild.identity.name, iX, 134, iW, 31, 2);

    ctx.fillStyle = rColor;
    ctx.font = 'italic bold 15px "Courier New", monospace';
    curY = wrapText(ctx, `"${guild.identity.title}"`, iX, curY + 4, iW, 21, 2);

    curY += 12;
    const metaRows = [
      ["TYPE", guild.identity.type],
      ["SPECIALTY", guild.specialization.all.join(" · ")],
      ["HQ", `${guild.identity.hqName} (${guild.identity.hqLocation})`],
      ["MEMBERS", `${guild.membership.activeMembers.toLocaleString()} active / ${guild.membership.totalMembers.toLocaleString()} total`],
      ["FOUNDED", `${guild.identity.foundingDate} (${guild.identity.age})`],
      ["STATUS", guild.identity.status],
    ];
    metaRows.forEach(([k, v]) => {
      ctx.fillStyle = "#9C96AD";
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillText(k, iX, curY);
      ctx.fillStyle = "#EFEAF7";
      ctx.font = '13px "Courier New", monospace';
      curY = wrapText(ctx, v, iX + 90, curY, iW - 90, 18, 2) + 4;
    });

    // Divider
    ctx.strokeStyle = "#2E1A47";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, 412);
    ctx.lineTo(W - 60, 412);
    ctx.stroke();

    // 8 Main Guild Attributes
    ctx.fillStyle = "#D4AF37";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText("ORGANIZATION ATTRIBUTES (1–100)", 60, 444);

    const defs = (window.GuildGenerator && window.GuildGenerator.ATTRIBUTE_DEFS) || [];
    const colW = 365;
    defs.forEach((def, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = 60 + col * (colW + 50);
      const by = 470 + row * 50;
      const val = Number((guild.attributes && guild.attributes[def.key]) || 0);

      ctx.fillStyle = "#D8D2E6";
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.fillText(def.label.toUpperCase(), bx, by);
      ctx.fillStyle = rColor;
      ctx.fillText(`${val}/100`, bx + colW - 56, by);

      ctx.fillStyle = "#241E30";
      ctx.fillRect(bx, by + 9, colW, 14);
      ctx.fillStyle = rColor;
      ctx.fillRect(bx, by + 9, Math.round((colW * Math.min(100, Math.max(0, val))) / 100), 14);
      ctx.strokeStyle = "#3E2F59";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by + 9, colW, 14);
    });

    // Leadership & Rank Structure Box
    const leadY = 696;
    ctx.fillStyle = "#191524";
    ctx.fillRect(60, leadY, W - 120, 166);
    ctx.strokeStyle = "#3B2858";
    ctx.lineWidth = 2;
    ctx.strokeRect(60, leadY, W - 120, 166);

    ctx.fillStyle = "#D4AF37";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`LEADERSHIP & RANKS  //  ${guild.rankSystem.structureName.toUpperCase()}`, 82, leadY + 30);

    const leaders = (guild.membership.leadershipTeam || []).slice(0, 4);
    leaders.forEach((l, idx) => {
      const lx = 82 + (idx % 2) * 370;
      const ly = leadY + 62 + Math.floor(idx / 2) * 44;
      ctx.fillStyle = "#A78BFA";
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillText(l.rank.toUpperCase(), lx, ly);
      ctx.fillStyle = "#FFFFFF";
      ctx.font = '14px "Courier New", monospace';
      ctx.fillText(l.name, lx, ly + 18);
    });

    // Signature Achievement & Lore Box
    const achY = 886;
    ctx.fillStyle = "#14111C";
    ctx.fillRect(60, achY, W - 120, 260);
    ctx.strokeStyle = rBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(60, achY, W - 120, 260);

    ctx.fillStyle = "#D4AF37";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText("SIGNATURE ACHIEVEMENT & CHARTER", 82, achY + 32);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = 'bold 15px "Courier New", monospace';
    let ay = wrapText(ctx, guild.lore.greatestAchievement, 82, achY + 62, W - 164, 22, 3);

    ctx.fillStyle = "#C9C1DA";
    ctx.font = '13px "Courier New", monospace';
    ay = wrapText(ctx, `FOUNDING: ${guild.lore.foundingStory}`, 82, ay + 10, W - 164, 20, 3);

    ctx.fillStyle = rColor;
    ctx.font = 'bold 13px "Courier New", monospace';
    wrapText(ctx, `CURRENT OBJECTIVE: ${(guild.lore.currentObjectives && guild.lore.currentObjectives[0]) || ""}`, 82, ay + 10, W - 164, 20, 2);

    // Footer Branding
    ctx.fillStyle = "#8C84A0";
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText("RNGHUB · GUILD RNG v1.0.0", 60, H - 54);
    ctx.fillStyle = "#D4AF37";
    ctx.textAlign = "right";
    ctx.fillText("STARLESS STUDIO // CONTZ104", W - 60, H - 54);
    ctx.textAlign = "left";

    const ok = triggerDownload(canvas, `${safeSlug(guild.identity.name)}-card-${guild.id.toLowerCase()}.png`);
    if (!ok) {
      return {
        ok: false,
        corsBlocked: true,
        message: "Canvas was tainted by a remote image. Use fallback export with uploaded or default emblem.",
      };
    }
    return { ok: true, usedFallback: artRes.usedFallback };
  }

  // B. Wide Guild Banner PNG (1280x420)
  async function exportBannerPng(guild, artSrc, options) {
    if (!guild) return { ok: false, reason: "no_guild" };
    const artRes = await resolveArtwork(artSrc, options);
    if (!artRes.ok) return artRes;

    const W = 1280;
    const H = 420;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const rColor = (guild.rarity && guild.rarity.color) || "#D4AF37";
    const rBorder = (guild.rarity && guild.rarity.border) || rColor;

    // Wide Dark Fantasy Gradient Backdrop
    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#120D1D");
    grad.addColorStop(0.55, "#1A1328");
    grad.addColorStop(1, "#0B0B0B");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Subtle Pixel Grid Lines
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    ctx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 32) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, H);
      ctx.stroke();
    }
    for (let gy = 0; gy < H; gy += 32) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(W, gy);
      ctx.stroke();
    }

    // Double Ornamental Border
    ctx.strokeStyle = "#2E1A47";
    ctx.lineWidth = 10;
    ctx.strokeRect(16, 16, W - 32, H - 32);
    ctx.strokeStyle = rBorder;
    ctx.lineWidth = 4;
    ctx.strokeRect(26, 26, W - 52, H - 52);

    // Top & Bottom Accent Bars
    ctx.fillStyle = rColor;
    ctx.fillRect(42, 34, 180, 4);
    ctx.fillRect(W - 222, H - 38, 180, 4);

    // Emblem Frame on Left
    const eX = 64;
    const eY = 66;
    const eSize = 288;
    ctx.fillStyle = "#0E0C14";
    ctx.fillRect(eX, eY, eSize, eSize);
    ctx.strokeStyle = rBorder;
    ctx.lineWidth = 4;
    ctx.strokeRect(eX, eY, eSize, eSize);

    ctx.save();
    ctx.beginPath();
    ctx.rect(eX + 4, eY + 4, eSize - 8, eSize - 8);
    ctx.clip();
    drawCover(ctx, artRes.img, eX + 4, eY + 4, eSize - 8, eSize - 8);
    ctx.restore();

    // Right Wide Composition
    const tX = 396;
    const tW = W - tX - 64;

    // Rarity & Type Eyebrow
    const rTag = `${(guild.rarity.name || "COMMON").toUpperCase()}  ·  ${guild.identity.type.toUpperCase()}`;
    ctx.fillStyle = guild.rarity.badgeBg || "#1E1928";
    ctx.font = 'bold 14px "Courier New", monospace';
    const tagW = Math.min(tW, ctx.measureText(rTag).width + 28);
    ctx.fillRect(tX, 66, tagW, 32);
    ctx.strokeStyle = rBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(tX, 66, tagW, 32);
    ctx.fillStyle = rColor;
    ctx.fillText(rTag, tX + 14, 87);

    // Guild Name
    ctx.fillStyle = "#FFFFFF";
    ctx.font = 'bold 38px "Courier New", monospace';
    let y = wrapText(ctx, guild.identity.name, tX, 148, tW, 44, 2);

    // Guild Title
    ctx.fillStyle = rColor;
    ctx.font = 'italic bold 20px "Courier New", monospace';
    y = wrapText(ctx, `"${guild.identity.title}"`, tX, y + 6, tW, 26, 2);

    // Specialty & HQ Strip
    y += 14;
    ctx.fillStyle = "#191426";
    ctx.fillRect(tX, y, tW, 64);
    ctx.strokeStyle = "#3A2857";
    ctx.lineWidth = 2;
    ctx.strokeRect(tX, y, tW, 64);

    ctx.fillStyle = "#D4AF37";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`SPECIALTIES: ${guild.specialization.all.join("  ·  ").toUpperCase()}`, tX + 16, y + 26);
    ctx.fillStyle = "#D6CFE6";
    ctx.font = '14px "Courier New", monospace';
    ctx.fillText(
      `HQ: ${guild.identity.hqName}, ${guild.identity.hqLocation}  |  MEMBERS: ${guild.membership.totalMembers.toLocaleString()}`,
      tX + 16,
      y + 49
    );

    // Bottom Branding
    ctx.fillStyle = "#9C96AD";
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText(`RNGHUB · GUILD RNG  //  ${guild.id}`, tX, H - 52);
    ctx.fillStyle = "#D4AF37";
    ctx.textAlign = "right";
    ctx.fillText("STARLESS STUDIO // CONTZ104", W - 64, H - 52);
    ctx.textAlign = "left";

    const ok = triggerDownload(canvas, `${safeSlug(guild.identity.name)}-banner-${guild.id.toLowerCase()}.png`);
    if (!ok) {
      return {
        ok: false,
        corsBlocked: true,
        message: "Canvas was tainted by a remote image. Use fallback export with uploaded or default emblem.",
      };
    }
    return { ok: true, usedFallback: artRes.usedFallback };
  }

  function printPdf() {
    window.print();
  }

  window.GuildExport = {
    exportGuildCardPng,
    exportBannerPng,
    printPdf,
  };
})(window, document);
