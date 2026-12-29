/**
 * WEAPON RNG — Collectible Weapon Profile Card Export (PNG via Canvas + PDF via Print)
 * Includes explicit CORS-safe Blob fetching and graceful fallback reporting.
 */
(function (window) {
  "use strict";

  const STAT_DEFS = window.WeaponGenerator.STAT_DEFS;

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

  function drawCornerBrackets(ctx, x, y, w, h, len, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    // TL
    ctx.moveTo(x, y + len);
    ctx.lineTo(x, y);
    ctx.lineTo(x + len, y);
    // TR
    ctx.moveTo(x + w - len, y);
    ctx.lineTo(x + w, y);
    ctx.lineTo(x + w, y + len);
    // BL
    ctx.moveTo(x, y + h - len);
    ctx.lineTo(x, y + h);
    ctx.lineTo(x + len, y + h);
    // BR
    ctx.moveTo(x + w - len, y + h);
    ctx.lineTo(x + w, y + h);
    ctx.lineTo(x + w, y + h - len);
    ctx.stroke();
  }

  async function exportCardPng(weapon, artSrc, options) {
    if (!weapon) return { ok: false, message: "No weapon generated yet." };

    const opts = options || {};
    const imgRes = await loadImageSafe(artSrc);
    if (imgRes.corsBlocked && !opts.allowPlaceholderFallback) {
      return {
        ok: false,
        corsBlocked: true,
        message:
          "Remote AI artwork blocked direct PNG canvas export (CORS). Use PRINT / SAVE PDF (includes AI art), upload a local image, or restore the default placeholder before exporting PNG.",
      };
    }

    const W = 900;
    const H = 1280;
    const canvas = window.document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const rarColor = (weapon.rarity && weapon.rarity.color) || "#D4AF37";
    const elemColor = (weapon.element && weapon.element.primary && weapon.element.primary.color) || "#C084FC";

    // Background & subtle retro pixel grid
    ctx.fillStyle = "#0B0912";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(139, 92, 246, 0.08)";
    ctx.lineWidth = 1;
    for (let gx = 0; gx <= W; gx += 30) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, H);
      ctx.stroke();
    }
    for (let gy = 0; gy <= H; gy += 30) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(W, gy);
      ctx.stroke();
    }

    // Outer double border
    ctx.strokeStyle = rarColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, W - 40, H - 40);
    ctx.strokeStyle = "#3E2A63";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, W - 60, H - 60);
    drawCornerBrackets(ctx, 36, 36, W - 72, H - 72, 20, "#D4AF37");

    // Top bar
    ctx.fillStyle = "#A78BFA";
    ctx.font = "bold 16px monospace";
    ctx.fillText(`WEAPON RNG // ${weapon.id}`, 54, 72);

    // Rarity & Rank pills
    const rText = String((weapon.rarity && weapon.rarity.name) || "COMMON").toUpperCase();
    const rkText = String((weapon.rank && weapon.rank.name) || "RANK C").toUpperCase();
    ctx.font = "bold 15px monospace";
    const rW = ctx.measureText(rText).width + 26;
    const rkW = ctx.measureText(rkText).width + 24;

    ctx.fillStyle = "#1E1630";
    ctx.fillRect(W - 54 - rW, 48, rW, 32);
    ctx.strokeStyle = rarColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 54 - rW, 48, rW, 32);
    ctx.fillStyle = rarColor;
    ctx.fillText(rText, W - 54 - rW + 13, 69);

    ctx.fillStyle = "#161224";
    ctx.fillRect(W - 66 - rW - rkW, 48, rkW, 32);
    ctx.strokeStyle = "#D4AF37";
    ctx.strokeRect(W - 66 - rW - rkW, 48, rkW, 32);
    ctx.fillStyle = "#F5D76E";
    ctx.fillText(rkText, W - 66 - rW - rkW + 12, 69);

    // Weapon Name & Title
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 32px monospace";
    const nameLines = wrapLines(ctx, weapon.identity.name, W - 108, 2);
    nameLines.forEach((line, idx) => {
      ctx.fillText(line, 54, 120 + idx * 36);
    });

    const subY = 126 + (nameLines.length - 1) * 36 + 24;
    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 18px monospace";
    ctx.fillText(
      `${weapon.identity.category}  ◆  ${weapon.identity.weaponType}  ◆  ${weapon.element.label}`,
      54,
      subY
    );

    // Divider
    ctx.strokeStyle = "#3E2A63";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(54, subY + 18);
    ctx.lineTo(W - 54, subY + 18);
    ctx.stroke();

    // Artwork box (left) + Specs box (right)
    const boxY = subY + 36;
    const artSize = 270;
    ctx.fillStyle = "#13101D";
    ctx.fillRect(54, boxY, artSize, artSize);
    ctx.strokeStyle = rarColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(54, boxY, artSize, artSize);

    if (imgRes.img) {
      const iw = imgRes.img.naturalWidth || imgRes.img.width || artSize;
      const ih = imgRes.img.naturalHeight || imgRes.img.height || artSize;
      const scale = Math.min((artSize - 16) / iw, (artSize - 16) / ih);
      const dw = iw * scale;
      const dh = ih * scale;
      ctx.drawImage(imgRes.img, 54 + (artSize - dw) / 2, boxY + (artSize - dh) / 2, dw, dh);
    } else {
      ctx.fillStyle = "#A78BFA";
      ctx.font = "bold 16px monospace";
      ctx.fillText("WEAPON ARTWORK", 118, boxY + 140);
    }

    // Right info panel
    const infoX = 54 + artSize + 24;
    const infoW = W - 54 - infoX;
    ctx.fillStyle = "#14111F";
    ctx.fillRect(infoX, boxY, infoW, artSize);
    ctx.strokeStyle = "#3E2A63";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(infoX, boxY, infoW, artSize);

    const specs = [
      ["TITLE", weapon.identity.title],
      ["ELEMENT", weapon.element.label],
      ["MATERIALS", `${weapon.appearance.mainMaterial} / ${weapon.appearance.secondaryMaterial}`],
      ["STYLE", weapon.appearance.designStyle],
      ["CREATOR", weapon.lore.creator],
      ["REQ. LEVEL", `${weapon.requirements.recommendedLevel} (${weapon.requirements.classCompatibility})`],
    ];
    let sy = boxY + 26;
    specs.forEach(([lbl, val]) => {
      ctx.fillStyle = "#9F8AC2";
      ctx.font = "bold 12px monospace";
      ctx.fillText(lbl, infoX + 16, sy);
      ctx.fillStyle = lbl === "ELEMENT" ? elemColor : "#F3F0FA";
      ctx.font = "14px monospace";
      const valLines = wrapLines(ctx, val, infoW - 32, 1);
      ctx.fillText(valLines[0] || "", infoX + 16, sy + 18);
      sy += 42;
    });

    // Stats Box (7 stats in 2 columns)
    const statsY = boxY + artSize + 24;
    const statsH = 228;
    ctx.fillStyle = "#14111F";
    ctx.fillRect(54, statsY, W - 108, statsH);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, statsY, W - 108, statsH);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText("WEAPON STATISTICS", 72, statsY + 30);

    const colW = (W - 108 - 54) / 2;
    STAT_DEFS.forEach((def, idx) => {
      const col = idx < 4 ? 0 : 1;
      const row = idx < 4 ? idx : idx - 4;
      const sx = 72 + col * (colW + 18);
      const ry = statsY + 58 + row * 42;
      const val = Number((weapon.stats && weapon.stats[def.key]) || 0);
      const pct = Math.max(0, Math.min(1, val / def.max));

      ctx.fillStyle = "#D8D1E8";
      ctx.font = "14px monospace";
      ctx.fillText(def.label, sx, ry);
      ctx.fillStyle = "#F5D76E";
      ctx.font = "bold 14px monospace";
      ctx.fillText(String(val), sx + colW - 34, ry);

      ctx.fillStyle = "#221B35";
      ctx.fillRect(sx, ry + 8, colW, 12);
      ctx.fillStyle = rarColor;
      ctx.fillRect(sx, ry + 8, Math.round(colW * pct), 12);
    });

    // Abilities Box
    const abY = statsY + statsH + 22;
    const abH = 228;
    ctx.fillStyle = "#14111F";
    ctx.fillRect(54, abY, W - 108, abH);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, abY, W - 108, abH);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText("SIGNATURE & ELEMENTAL ABILITIES", 72, abY + 30);

    const abEntries = [
      ["PRIMARY", `${weapon.abilities.primary.name} — ${weapon.abilities.primary.desc}`],
      ["ULTIMATE", `${weapon.abilities.ultimate.name} — ${weapon.abilities.ultimate.desc}`],
      ["PASSIVE", `${weapon.abilities.passive.name} — ${weapon.abilities.passive.desc}`],
      ["ELEMENTAL", weapon.abilities.elementalEffect],
    ];
    let ay = abY + 58;
    abEntries.forEach(([tag, txt]) => {
      ctx.fillStyle = "#C084FC";
      ctx.font = "bold 13px monospace";
      ctx.fillText(`▸ ${tag}:`, 72, ay);
      ctx.fillStyle = "#ECE7F6";
      ctx.font = "13px monospace";
      const lines = wrapLines(ctx, txt, W - 230, 2);
      lines.forEach((ln, li) => {
        ctx.fillText(ln, 178, ay + li * 17);
      });
      ay += 42;
    });

    // Lore & Origin Box
    const loreY = abY + abH + 22;
    const loreH = 148;
    ctx.fillStyle = "#14111F";
    ctx.fillRect(54, loreY, W - 108, loreH);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, loreY, W - 108, loreH);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText(`ORIGIN & LEGEND  (${weapon.lore.civilization})`, 72, loreY + 30);

    ctx.fillStyle = "#DDD6EA";
    ctx.font = "14px monospace";
    const loreLines = wrapLines(
      ctx,
      `${weapon.lore.shortLore} ${weapon.lore.weaponLegend}`,
      W - 144,
      4
    );
    loreLines.forEach((ln, idx) => {
      ctx.fillText(ln, 72, loreY + 58 + idx * 21);
    });

    // Footer
    ctx.fillStyle = "#9F8AC2";
    ctx.font = "bold 14px monospace";
    const footerTxt = "RNGHUB  ◆  WEAPON RNG v1.0.0  ◆  CONTZ104 · STARLESS STUDIO";
    const fw = ctx.measureText(footerTxt).width;
    ctx.fillText(footerTxt, (W - fw) / 2, H - 52);

    try {
      const dataUrl = canvas.toDataURL("image/png");
      const slug = String(weapon.identity.name || "weapon")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 36);
      const link = window.document.createElement("a");
      link.download = `${slug || "weapon"}-profile-card.png`;
      link.href = dataUrl;
      window.document.body.appendChild(link);
      link.click();
      window.document.body.removeChild(link);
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

  window.WeaponExport = {
    exportCardPng,
    printPdf,
  };
})(window);
