/**
 * CLASS RNG — Character Card Export (PNG via Canvas WITH Portrait + PDF via Print)
 * Zero external libraries — 100% browser-native & GitHub Pages compatible.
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
        if (maxLines && lines >= maxLines - 1) {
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

  async function loadImageForCanvas(src) {
    if (!src) return null;

    // For remote AI URLs, prefer fetch -> blob -> objectURL so canvas export isn't tainted
    if (/^https?:\/\//i.test(src)) {
      try {
        const res = await fetch(src, { mode: "cors", cache: "force-cache" });
        if (res.ok) {
          const blob = await res.blob();
          const objUrl = URL.createObjectURL(blob);
          const blobImg = await new Promise((resolve) => {
            const img = new window.Image();
            const timer = window.setTimeout(() => {
              URL.revokeObjectURL(objUrl);
              resolve(null);
            }, 8000);
            img.onload = () => {
              window.clearTimeout(timer);
              URL.revokeObjectURL(objUrl);
              resolve(img);
            };
            img.onerror = () => {
              window.clearTimeout(timer);
              URL.revokeObjectURL(objUrl);
              resolve(null);
            };
            img.src = objUrl;
          });
          if (blobImg) return blobImg;
        }
      } catch (_err) {
        /* fallback to Image element below */
      }
    }

    return new Promise((resolve) => {
      const img = new window.Image();
      if (!src.startsWith("data:") && !src.startsWith("assets/")) {
        img.crossOrigin = "anonymous";
      }
      const timer = window.setTimeout(() => resolve(null), 8000);
      img.onload = () => {
        window.clearTimeout(timer);
        resolve(img);
      };
      img.onerror = () => {
        window.clearTimeout(timer);
        resolve(null);
      };
      img.src = src;
    });
  }

  function drawCoverImage(ctx, img, x, y, w, h) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) return;
    const scale = Math.max(w / iw, h / ih);
    const sw = w / scale;
    const sh = h / scale;
    const sx = (iw - sw) / 2;
    const sy = (ih - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  async function downloadCardPng(char, portraitSrc) {
    if (!char) return { ok: false, tainted: false };

    const width = 900;
    const height = 1220;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");

    const rarityColor = (char.rarity && char.rarity.color) || "#C9A84C";
    const elemColor = (char.element && char.element.color) || "#C9A84C";

    // Background
    ctx.fillStyle = "#0B0B0B";
    ctx.fillRect(0, 0, width, height);

    // Subtle pixel grid
    ctx.strokeStyle = "rgba(255,255,255,0.03)";
    ctx.lineWidth = 1;
    for (let gx = 0; gx < width; gx += 28) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, height);
      ctx.stroke();
    }
    for (let gy = 0; gy < height; gy += 28) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(width, gy);
      ctx.stroke();
    }

    // Outer double frame
    ctx.fillStyle = "#151515";
    ctx.fillRect(28, 28, width - 56, height - 56);
    ctx.strokeStyle = "#2D1847";
    ctx.lineWidth = 8;
    ctx.strokeRect(24, 24, width - 48, height - 48);
    ctx.strokeStyle = rarityColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(32, 32, width - 64, height - 64);

    // Top Header
    ctx.fillStyle = "#9B6FD4";
    ctx.font = 'bold 14px "Courier New", monospace';
    ctx.fillText(`CLASS RNG // ${char.id}`, 62, 74);

    // Rarity badge
    const rarityLabel = (char.rarity ? char.rarity.name : "COMMON").toUpperCase();
    ctx.font = 'bold 16px "Courier New", monospace';
    const badgeW = ctx.measureText(rarityLabel).width + 32;
    ctx.fillStyle = "#0B0B0B";
    ctx.fillRect(width - 62 - badgeW, 52, badgeW, 34);
    ctx.strokeStyle = rarityColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(width - 62 - badgeW, 52, badgeW, 34);
    ctx.fillStyle = rarityColor;
    ctx.fillText(rarityLabel, width - 62 - badgeW + 16, 75);

    // Top Hero Row: Portrait on Left + Name/Meta on Right
    const pX = 62;
    const pY = 104;
    const pW = 220;
    const pH = 264;

    ctx.fillStyle = "#0E0C14";
    ctx.fillRect(pX, pY, pW, pH);
    ctx.strokeStyle = rarityColor;
    ctx.lineWidth = 3;
    ctx.strokeRect(pX, pY, pW, pH);

    let portraitDrawn = false;
    let img = await loadImageForCanvas(portraitSrc);
    if (!img) {
      img = await loadImageForCanvas("assets/portraits/class-placeholder.svg");
    }
    if (img) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(pX + 3, pY + 3, pW - 6, pH - 6);
      ctx.clip();
      ctx.imageSmoothingEnabled = false;
      drawCoverImage(ctx, img, pX + 3, pY + 3, pW - 6, pH - 6);
      ctx.restore();
      portraitDrawn = true;
    }

    // Right column beside portrait
    const rX = pX + pW + 28;
    const rW = width - 62 - rX;
    let ry = pY + 26;

    ctx.fillStyle = "#FFFFFF";
    ctx.font = 'bold 26px "Courier New", monospace';
    ry = wrapText(ctx, char.name, rX, ry, rW, 32, 2);

    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 18px "Courier New", monospace';
    ry = wrapText(ctx, `${char.classTitle}  ◆  ${char.classDef.role}`, rX, ry + 4, rW, 24, 2);
    ry += 12;

    const infoItems = [
      { k: "RACE", v: `${char.race.name} (${char.race.trait})`, c: "#FFFFFF" },
      { k: "ORIGIN", v: char.origin.name, c: "#FFFFFF" },
      { k: "ELEMENT", v: char.element.name, c: elemColor },
      { k: "SPECIALIZATION", v: char.classDef.combatSpecialization, c: "#E2C46D" },
    ];
    const boxW = (rW - 12) / 2;
    const boxH = 66;
    infoItems.forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = rX + col * (boxW + 12);
      const by = Math.max(ry, pY + pH - 144) + row * (boxH + 10);
      ctx.fillStyle = "#1B1B1B";
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = "#2D1847";
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, boxW, boxH);

      ctx.fillStyle = "#7C7C7C";
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText(item.k, bx + 12, by + 22);
      ctx.fillStyle = item.c;
      ctx.font = 'bold 13.5px "Courier New", monospace';
      wrapText(ctx, item.v, bx + 12, by + 44, boxW - 24, 16, 1);
    });

    let y = pY + pH + 26;

    // Statistics Box
    ctx.fillStyle = "#1B1B1B";
    ctx.fillRect(62, y, width - 124, 188);
    ctx.strokeStyle = "#2D1847";
    ctx.strokeRect(62, y, width - 124, 188);

    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText("CHARACTER STATISTICS", 80, y + 28);
    ctx.fillStyle = "#AAAAAA";
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.fillText(`AVG ${char.stats.average}/100  (TOTAL ${char.stats.total})`, width - 290, y + 28);

    const statKeys = char.stats.meta || [
      { key: "strength", short: "STR", label: "Strength" },
      { key: "agility", short: "AGI", label: "Agility" },
      { key: "intelligence", short: "INT", label: "Intelligence" },
      { key: "vitality", short: "VIT", label: "Vitality" },
      { key: "wisdom", short: "WIS", label: "Wisdom" },
      { key: "luck", short: "LCK", label: "Luck" },
    ];
    statKeys.forEach((st, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const sx = 80 + col * 380;
      const sy = y + 58 + row * 42;
      const val = char.stats.values[st.key] || 0;

      ctx.fillStyle = "#AAAAAA";
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.fillText(`${st.short} · ${st.label}`, sx, sy);
      ctx.fillStyle = "#E2C46D";
      ctx.fillText(String(val), sx + 320, sy);

      ctx.fillStyle = "#101010";
      ctx.fillRect(sx, sy + 8, 348, 12);
      ctx.fillStyle = elemColor;
      ctx.fillRect(sx, sy + 8, Math.round((348 * val) / 100), 12);
    });
    y += 210;

    // Abilities Box
    ctx.fillStyle = "#1B1B1B";
    ctx.fillRect(62, y, width - 124, 248);
    ctx.strokeStyle = "#2D1847";
    ctx.strokeRect(62, y, width - 124, 248);

    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText("MAIN & PASSIVE ABILITIES", 80, y + 28);

    let ay = y + 56;
    (char.abilities.main || []).slice(0, 3).forEach((ab) => {
      ctx.fillStyle = "#E2C46D";
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.fillText(`▸ ${ab.name} (${ab.type} · ${ab.source})`, 80, ay);
      ctx.fillStyle = "#AAAAAA";
      ctx.font = '13px "Courier New", monospace';
      ay = wrapText(ctx, ab.description, 98, ay + 18, width - 190, 17, 2) + 6;
    });

    (char.abilities.passive || []).slice(0, 2).forEach((ab) => {
      ctx.fillStyle = "#9B6FD4";
      ctx.font = 'bold 14px "Courier New", monospace';
      ctx.fillText(`◆ ${ab.name} (Passive)`, 80, ay);
      ctx.fillStyle = "#AAAAAA";
      ctx.font = '13px "Courier New", monospace';
      ay = wrapText(ctx, ab.description, 98, ay + 18, width - 190, 17, 1) + 6;
    });
    y += 268;

    // Background Story Box
    const storyH = 152;
    ctx.fillStyle = "#1B1B1B";
    ctx.fillRect(62, y, width - 124, storyH);
    ctx.strokeStyle = "#2D1847";
    ctx.strokeRect(62, y, width - 124, storyH);

    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 15px "Courier New", monospace';
    ctx.fillText("BACKGROUND STORY", 80, y + 28);
    ctx.fillStyle = "#EEEEEE";
    ctx.font = '14px "Courier New", monospace';
    wrapText(ctx, char.story, 80, y + 56, width - 160, 22, 4);

    // Footer
    ctx.fillStyle = "#7C7C7C";
    ctx.font = 'bold 13px "Courier New", monospace';
    ctx.textAlign = "center";
    ctx.fillText("RNGHUB  ◆  CLASS RNG v1.0.0  ◆  CONTZ104 · STARLESS STUDIO", width / 2, height - 56);
    ctx.textAlign = "left";

    // Trigger download
    let dataUrl;
    let tainted = false;
    try {
      dataUrl = canvas.toDataURL("image/png");
    } catch (_err) {
      tainted = true;
      return { ok: false, tainted };
    }

    const safeName = String(char.name || "character")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const link = document.createElement("a");
    link.download = `class-rng-${safeName || "card"}.png`;
    link.href = dataUrl;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return { ok: true, portraitDrawn, tainted };
  }

  function printPdfCard() {
    window.print();
  }

  window.ClassRngExport = {
    downloadCardPng,
    printPdfCard,
  };
})(window, document);
