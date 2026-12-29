/**
 * MAGIC RNG — Collectible Magic Card & Grimoire Page Export (PNG Canvas + Print PDF)
 * Includes CORS-safe Blob fetching and graceful fallback reporting.
 */
(function (window) {
  "use strict";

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

  async function exportCardPng(magic, artSrc, options) {
    if (!magic) return { ok: false, message: "No magic profile generated yet." };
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

    const rarColor = (magic.rarity && magic.rarity.color) || "#D4AF37";
    const elemColor = magic.elementColor || "#C084FC";

    // Dark Grimoire Background & Grid
    ctx.fillStyle = "#09070F";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(192, 132, 252, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 30) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += 30) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Double Frame
    ctx.strokeStyle = rarColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, W - 40, H - 40);
    ctx.strokeStyle = "#3E2A63";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, W - 60, H - 60);

    // Header
    ctx.fillStyle = "#C084FC";
    ctx.font = "bold 15px monospace";
    ctx.fillText(`MAGIC RNG GRIMOIRE // ${magic.id}`, 54, 70);

    const rTxt = String((magic.rarity && magic.rarity.name) || "COMMON").toUpperCase();
    const rkTxt = String((magic.rank && magic.rank.name) || "RANK C").toUpperCase();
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

    // Magic Name & Category
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 32px monospace";
    const nameLns = wrapLines(ctx, magic.name, W - 108, 2);
    nameLns.forEach((l, i) => ctx.fillText(l, 54, 120 + i * 36));
    const subY = 128 + (nameLns.length - 1) * 36 + 24;
    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 17px monospace";
    ctx.fillText(`${magic.category}  ◆  ${magic.element}  ◆  ${magic.masteryLevel || "Adept"}`, 54, subY);

    // Artwork + Key Metadata
    const topY = subY + 28;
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
      ctx.fillText("GRIMOIRE ARTWORK", 108, topY + 140);
    }

    const rx = 54 + artSize + 24;
    const rw = W - 54 - rx;
    ctx.fillStyle = "#130E20";
    ctx.fillRect(rx, topY, rw, artSize);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(rx, topY, rw, artSize);

    const meta = [
      ["MAGIC SCHOOL", magic.school || "High Arcana"],
      ["ELEMENTAL AFFINITY", magic.element || "Arcane"],
      ["MASTERY LEVEL", `${magic.masteryLevel || "Adept"} (${rkTxt})`],
      ["ADVANCED EVOLUTION", magic.advancedEvolution || "Ascendant Form"],
      ["ORIGIN", magic.origin || "Ancient Observatory"],
    ];
    let my = topY + 26;
    meta.forEach(([k, v]) => {
      ctx.fillStyle = "#C084FC";
      ctx.font = "bold 12px monospace";
      ctx.fillText(k, rx + 16, my);
      ctx.fillStyle = k === "ELEMENTAL AFFINITY" ? elemColor : "#F3F0FA";
      ctx.font = "13px monospace";
      const lns = wrapLines(ctx, v, rw - 32, 2);
      lns.forEach((l, li) => ctx.fillText(l, rx + 16, my + 18 + li * 16));
      my += 51;
    });

    // Description & Visuals Box
    const descY = topY + artSize + 22;
    const descH = 188;
    ctx.fillStyle = "#130E20";
    ctx.fillRect(54, descY, W - 108, descH);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, descY, W - 108, descH);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText("ARCANE DESCRIPTION & MANIFESTATION", 72, descY + 30);

    ctx.fillStyle = "#EFEAF8";
    ctx.font = "14px monospace";
    const dLns = wrapLines(ctx, magic.description || magic.fictionalEffect || "", W - 144, 3);
    dLns.forEach((l, i) => ctx.fillText(l, 72, descY + 58 + i * 21));

    ctx.fillStyle = "#C084FC";
    ctx.font = "13px monospace";
    const vLns = wrapLines(ctx, `Visuals: ${magic.visualAppearance || magic.visualEffect || ""}`, W - 144, 2);
    vLns.forEach((l, i) => ctx.fillText(l, 72, descY + 130 + i * 19));

    // Special Properties, Strengths & Weaknesses Box
    const swY = descY + descH + 22;
    const swH = 340;
    ctx.fillStyle = "#130E20";
    ctx.fillRect(54, swY, W - 108, swH);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, swY, W - 108, swH);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText("SPECIAL PROPERTIES, STRENGTHS & WEAKNESSES", 72, swY + 30);

    const blocks = [
      ["PROPERTIES", Array.isArray(magic.specialProperties) ? magic.specialProperties.join(" · ") : magic.specialAbility || "Balanced arcane weave"],
      ["STRENGTHS", Array.isArray(magic.strengths) ? magic.strengths.join(" · ") : magic.strengths || ""],
      ["WEAKNESSES", Array.isArray(magic.weaknesses) ? magic.weaknesses.join(" · ") : magic.weaknesses || ""],
      ["LIMITATION", magic.limitations || "Bound by caster stamina and focus."],
    ];
    let by = swY + 62;
    blocks.forEach(([k, v]) => {
      ctx.fillStyle = "#C084FC";
      ctx.font = "bold 13px monospace";
      ctx.fillText(`▸ ${k}:`, 72, by);
      ctx.fillStyle = "#EFEAF8";
      ctx.font = "13px monospace";
      const lns = wrapLines(ctx, v, W - 246, 3);
      lns.forEach((l, li) => ctx.fillText(l, 192, by + li * 18));
      by += 68;
    });

    // Footer Credit
    ctx.fillStyle = "#A78BFA";
    ctx.font = "bold 14px monospace";
    const foot = "RNGHUB  ◆  MAGIC RNG v1.0.0  ◆  CONTZ104 · STARLESS STUDIO";
    ctx.fillText(foot, (W - ctx.measureText(foot).width) / 2, H - 52);

    try {
      const dataUrl = canvas.toDataURL("image/png");
      const slug = String(magic.name || "magic")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 36);
      const a = window.document.createElement("a");
      a.download = `${slug || "magic"}-grimoire-card.png`;
      a.href = dataUrl;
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

  function printPdf() {
    window.print();
  }

  window.MagicExport = {
    exportCardPng,
    printPdf,
  };
})(window);
