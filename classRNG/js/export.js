/**
 * CLASS RNG — Character Card Export (PNG via Canvas + PDF via Print)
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

  function downloadCardPng(char) {
    if (!char) return false;

    const width = 900;
    const height = 1180;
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

    // Name & Class Title
    ctx.fillStyle = "#FFFFFF";
    ctx.font = 'bold 30px "Courier New", monospace';
    let y = wrapText(ctx, char.name, 62, 126, width - 124, 38, 2);

    ctx.fillStyle = "#C9A84C";
    ctx.font = 'bold 20px "Courier New", monospace';
    ctx.fillText(`${char.classTitle}  ◆  ${char.classDef.role}`, 62, y + 6);
    y += 32;

    // Divider
    ctx.strokeStyle = "#2D1847";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(62, y);
    ctx.lineTo(width - 62, y);
    ctx.stroke();
    y += 28;

    // Core Info Boxes (2x2)
    const infoItems = [
      { k: "RACE", v: `${char.race.name} (${char.race.trait})`, c: "#FFFFFF" },
      { k: "ORIGIN", v: char.origin.name, c: "#FFFFFF" },
      { k: "ELEMENT", v: char.element.name, c: elemColor },
      { k: "SPECIALIZATION", v: char.classDef.combatSpecialization, c: "#E2C46D" },
    ];
    const boxW = (width - 140) / 2;
    const boxH = 70;
    infoItems.forEach((item, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = 62 + col * (boxW + 16);
      const by = y + row * (boxH + 12);
      ctx.fillStyle = "#1B1B1B";
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = "#2D1847";
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, boxW, boxH);

      ctx.fillStyle = "#7C7C7C";
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.fillText(item.k, bx + 14, by + 24);
      ctx.fillStyle = item.c;
      ctx.font = 'bold 15px "Courier New", monospace';
      wrapText(ctx, item.v, bx + 14, by + 48, boxW - 28, 18, 1);
    });
    y += (boxH + 12) * 2 + 16;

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
    ctx.fillRect(62, y, width - 124, 240);
    ctx.strokeStyle = "#2D1847";
    ctx.strokeRect(62, y, width - 124, 240);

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
    y += 260;

    // Background Story Box
    const storyH = 148;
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
    const safeName = String(char.name || "character")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");
    const link = document.createElement("a");
    link.download = `class-rng-${safeName || "card"}.png`;
    link.href = canvas.toDataURL("image/png");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return true;
  }

  function printPdfCard() {
    window.print();
  }

  window.ClassRngExport = {
    downloadCardPng,
    printPdfCard,
  };
})(window, document);
