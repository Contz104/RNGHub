/**
 * RELIC RNG — Collectible Relic Card Export (PNG via Canvas + Print/PDF)
 * Remote AI images: fetch as Blob (cache: "force-cache") -> ObjectURL -> Canvas -> revokeObjectURL.
 * Handles CORS errors cleanly: never silently exports a broken PNG; reports corsBlocked so UI offers fallback.
 */
(function (window, document) {
  "use strict";

  const PLACEHOLDER_SRC = "assets/placeholders/relic-placeholder.svg";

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
          if (i < words.length - 1 && !line.endsWith("...")) {
            line = `${line}...`;
          }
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

  async function exportCardPng(relic, artSrc, options) {
    if (!relic) return { ok: false, reason: "no_relic" };
    const allowFallback = Boolean(options && options.allowFallback);
    const fallbackSrc = (options && options.fallbackSrc) || PLACEHOLDER_SRC;

    const primaryResult = await loadImageViaBlob(artSrc || PLACEHOLDER_SRC);
    let artImg = primaryResult.img;
    let usedFallback = false;

    if (!artImg) {
      if (primaryResult.corsError && !allowFallback) {
        return {
          ok: false,
          corsBlocked: true,
          message:
            "The remote AI image provider blocked Canvas export (CORS). You can export using the default placeholder or an uploaded image instead.",
        };
      }
      const fb = await loadImageViaBlob(fallbackSrc);
      artImg = fb.img;
      usedFallback = true;
      if (!artImg) {
        return {
          ok: false,
          reason: "image_failed",
          message: "Could not load artwork for PNG export.",
        };
      }
    }

    const W = 900;
    const H = 1220;
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const rColor = (relic.rarity && relic.rarity.color) || "#D4AF37";
    const rBorder = (relic.rarity && relic.rarity.border) || rColor;
    const elColor = (relic.element && relic.element.color) || "#C084FC";

    // Outer Obsidian Canvas & Frame
    ctx.fillStyle = "#0B0B0B";
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = "#151518";
    ctx.fillRect(26, 26, W - 52, H - 52);

    ctx.strokeStyle = "#2E1A47";
    ctx.lineWidth = 8;
    ctx.strokeRect(22, 22, W - 44, H - 44);
    ctx.strokeStyle = rBorder;
    ctx.lineWidth = 4;
    ctx.strokeRect(30, 30, W - 60, H - 60);

    // Corner Pixel Accents (diamonds/brackets — zero cross symbols)
    ctx.fillStyle = rColor;
    [[38, 38], [W - 50, 38], [38, H - 50], [W - 50, H - 50]].forEach(([cx, cy]) => {
      ctx.fillRect(cx, cy, 12, 12);
    });

    // Header bar
    ctx.fillStyle = "#A78BFA";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`RELIC RNG // ${relic.id}`, 60, 74);

    const badgeText = `${(relic.rarity.name || "COMMON").toUpperCase()} RELIC`;
    ctx.font = 'bold 14px "Courier New", monospace';
    const bw = ctx.measureText(badgeText).width + 28;
    ctx.fillStyle = relic.rarity.badgeBg || "#1E1928";
    ctx.fillRect(W - 60 - bw, 50, bw, 32);
    ctx.strokeStyle = rBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(W - 60 - bw, 50, bw, 32);
    ctx.fillStyle = rColor;
    ctx.fillText(badgeText, W - 60 - bw + 14, 71);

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

    // Right-hand Identity Column
    const iX = 368;
    const iW = W - iX - 60;
    ctx.fillStyle = "#FFFFFF";
    ctx.font = 'bold 26px "Courier New", monospace';
    let curY = wrapText(ctx, relic.identity.name, iX, 134, iW, 32, 3);

    ctx.fillStyle = rColor;
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText(`${relic.identity.type.toUpperCase()}  ·  ${relic.identity.category.toUpperCase()}`, iX, curY + 12);

    // Element pill
    curY += 34;
    ctx.fillStyle = "#1E182B";
    ctx.fillRect(iX, curY, 210, 30);
    ctx.strokeStyle = elColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(iX, curY, 210, 30);
    ctx.fillStyle = elColor;
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText(`ELEMENT: ${relic.element.name.toUpperCase()}`, iX + 12, curY + 20);

    // Metadata details
    curY += 54;
    const metaRows = [
      ["ORIGIN", relic.identity.origin],
      ["AGE", relic.identity.age],
      ["STATUS", relic.identity.status],
      ["CLASS", relic.identity.classification],
    ];
    metaRows.forEach(([k, v]) => {
      ctx.fillStyle = "#9C96AD";
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillText(k, iX, curY);
      ctx.fillStyle = "#EFEAF7";
      ctx.font = '14px "Courier New", monospace';
      curY = wrapText(ctx, v, iX + 78, curY, iW - 78, 19, 2) + 4;
    });

    // Divider
    ctx.strokeStyle = "#2E1A47";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, 412);
    ctx.lineTo(W - 60, 412);
    ctx.stroke();

    // Main Attributes Panel (selected 6 main stats + Corruption)
    ctx.fillStyle = "#D4AF37";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText("ARTIFACT ATTRIBUTES", 60, 444);

    const attrDefs = (window.RelicGenerator && window.RelicGenerator.ATTRIBUTE_DEFS) || [
      { key: "magicalPower", label: "Magical Power" },
      { key: "durability", label: "Durability" },
      { key: "stability", label: "Stability" },
      { key: "energy", label: "Energy" },
      { key: "influence", label: "Influence" },
      { key: "corruption", label: "Corruption" },
      { key: "potential", label: "Potential" },
    ];

    const colW = 365;
    attrDefs.forEach((def, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = 60 + col * (colW + 50);
      const by = 468 + row * 48;
      const val = Number((relic.attributes && relic.attributes[def.key]) || 0);

      ctx.fillStyle = "#D4CFE0";
      ctx.font = 'bold 13px "Courier New", monospace';
      ctx.fillText(def.label.toUpperCase(), bx, by);
      ctx.fillStyle = def.key === "corruption" ? "#F43F5E" : rColor;
      ctx.fillText(`${val}/100`, bx + colW - 56, by);

      ctx.fillStyle = "#241E30";
      ctx.fillRect(bx, by + 9, colW, 14);
      ctx.fillStyle = def.key === "corruption" ? "#F43F5E" : elColor;
      ctx.fillRect(bx, by + 9, Math.round((colW * Math.min(100, Math.max(0, val))) / 100), 14);
      ctx.strokeStyle = "#3E2F59";
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by + 9, colW, 14);
    });

    // Signature Ability Box
    const abY = 678;
    ctx.fillStyle = "#1B1626";
    ctx.fillRect(60, abY, W - 120, 178);
    ctx.strokeStyle = rBorder;
    ctx.lineWidth = 2;
    ctx.strokeRect(60, abY, W - 120, 178);

    const sig = (relic.abilities && relic.abilities[0]) || {
      name: "Dormant Resonance",
      classification: "Passive",
      description: "Hums softly with forgotten power.",
      effect: "Awaits attunement.",
    };
    ctx.fillStyle = "#D4AF37";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`SIGNATURE ABILITY  //  ${(sig.classification || "MAGICAL").toUpperCase()}`, 82, abY + 32);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText(sig.name, 82, abY + 64);

    ctx.fillStyle = "#DCD6E8";
    ctx.font = '14px "Courier New", monospace';
    const nextY = wrapText(ctx, sig.description, 82, abY + 92, W - 164, 21, 2);
    ctx.fillStyle = elColor;
    ctx.font = 'bold 13px "Courier New", monospace';
    wrapText(ctx, `EFFECT: ${sig.effect}`, 82, nextY + 8, W - 164, 20, 2);

    // Short Lore & Hidden Secret Box
    const loreY = 880;
    ctx.fillStyle = "#14111C";
    ctx.fillRect(60, loreY, W - 120, 224);
    ctx.strokeStyle = "#3B2858";
    ctx.lineWidth = 2;
    ctx.strokeRect(60, loreY, W - 120, 224);

    ctx.fillStyle = "#D4AF37";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText("CHRONICLE & LORE", 82, loreY + 32);

    ctx.fillStyle = "#EAE4F4";
    ctx.font = '14px "Courier New", monospace';
    let ly = wrapText(ctx, relic.lore.shortLore, 82, loreY + 60, W - 164, 21, 3);
    ctx.fillStyle = "#A9A1BC";
    ctx.font = '13px "Courier New", monospace';
    ly = wrapText(ctx, `CREATOR: ${relic.lore.originalCreator} (${relic.lore.creationEra})`, 82, ly + 8, W - 164, 19, 2);
    ctx.fillStyle = "#C084FC";
    wrapText(ctx, `LEGEND: ${relic.lore.knownLegends}`, 82, ly + 8, W - 164, 19, 2);

    // Footer Branding
    ctx.fillStyle = "#8C84A0";
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText("RNGHUB · RELIC RNG v1.0.0", 60, H - 56);
    ctx.fillStyle = "#D4AF37";
    ctx.textAlign = "right";
    ctx.fillText("STARLESS STUDIO // CONTZ104", W - 60, H - 56);
    ctx.textAlign = "left";

    try {
      const dataUrl = canvas.toDataURL("image/png");
      const safeName = (relic.identity.name || "relic-card")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 42);
      const link = document.createElement("a");
      link.download = `${safeName || "relic"}-${relic.id.toLowerCase()}.png`;
      link.href = dataUrl;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      return { ok: true, usedFallback };
    } catch (_err) {
      return {
        ok: false,
        corsBlocked: true,
        message: "Canvas was tainted by a remote image. Use the fallback export with the default or uploaded image.",
      };
    }
  }

  function printCardPdf() {
    window.print();
  }

  window.RelicExport = {
    exportCardPng,
    printCardPdf,
  };
})(window, document);
