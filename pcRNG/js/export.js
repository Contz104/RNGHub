/**
 * PC RNG — HTML5 Canvas PNG Export (3 Card Formats) & PDF Print Helper
 * Supported PNG formats:
 *   1. "build" -> PC Build Card (portrait art, hero specs, compatibility, rank, RM cost)
 *   2. "spec"  -> PC Specification Card (complete 8-part hardware spec sheet + cost breakdown)
 *   3. "setup" -> Complete PC Setup Card (core hardware + peripherals + theme + strengths)
 */
(function (window, document) {
  "use strict";

  const CARD_W = 900;
  const CARD_H = 1280;

  function fmtRM(v) {
    return window.PcGenerator ? window.PcGenerator.formatRM(v) : `RM${Math.round(Number(v) || 0)}`;
  }

  function wrapLines(ctx, text, maxWidth, maxLines) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let current = "";
    for (let i = 0; i < words.length; i++) {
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
      lines[maxLines - 1] = lines[maxLines - 1].replace(/\.*$/, "") + "...";
    }
    return lines;
  }

  async function loadArtSafely(src) {
    if (!src) return { ok: true, img: null };
    const isRemote = /^https?:\/\//i.test(src) && (!window.location || !src.startsWith(window.location.origin));
    let objectUrl = null;
    try {
      let loadSrc = src;
      if (isRemote && typeof window.fetch === "function") {
        const res = await window.fetch(src, { mode: "cors" });
        if (!res.ok) throw new Error("CORS_FETCH_FAILED");
        const blob = await res.blob();
        objectUrl = URL.createObjectURL(blob);
        loadSrc = objectUrl;
      }
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.crossOrigin = "anonymous";
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("IMAGE_LOAD_FAILED"));
        el.src = loadSrc;
      });
      return { ok: true, img, objectUrl };
    } catch (_err) {
      if (objectUrl) {
        try { URL.revokeObjectURL(objectUrl); } catch (_e) { /* ignore */ }
      }
      if (isRemote) {
        return {
          ok: false,
          corsBlocked: true,
          message: "Remote AI image blocked PNG export due to browser CORS policy. Upload a local image or restore the default pixel artwork to export PNG.",
        };
      }
      return { ok: true, img: null };
    }
  }

  function drawFrame(ctx, build, subtitle) {
    const rarColor = (build.rarity && build.rarity.color) || "#D4AF37";
    const rarBorder = (build.rarity && build.rarity.border) || "#D4AF37";

    // Dark obsidian background
    ctx.fillStyle = "#0B0B10";
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Subtle tech grid
    ctx.strokeStyle = "rgba(124, 92, 191, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 24; x < CARD_W; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CARD_H); ctx.stroke();
    }
    for (let y = 24; y < CARD_H; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CARD_W, y); ctx.stroke();
    }

    // Double pixel border
    ctx.strokeStyle = rarBorder;
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, CARD_W - 40, CARD_H - 40);
    ctx.strokeStyle = "#3E2A6E";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, CARD_W - 60, CARD_H - 60);

    // Header band
    ctx.fillStyle = "#141220";
    ctx.fillRect(42, 42, CARD_W - 84, 118);
    ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
    ctx.strokeRect(42, 42, CARD_W - 84, 118);

    ctx.fillStyle = "#9E8CE0";
    ctx.font = "bold 14px monospace";
    ctx.fillText(`PC RNG // ${subtitle.toUpperCase()} // ${build.id}`, 62, 72);

    ctx.fillStyle = "#F4F1EA";
    ctx.font = "bold 30px monospace";
    ctx.fillText(String(build.name || "Custom PC Build").slice(0, 30), 62, 112);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText(`${build.intendedUsage} · ${build.budgetTier.name} (${build.budgetTier.label})`, 62, 142);

    // Rank & Rarity pill (top-right)
    ctx.fillStyle = "#1C162E";
    ctx.fillRect(CARD_W - 235, 56, 175, 86);
    ctx.strokeStyle = rarColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(CARD_W - 235, 56, 175, 86);

    ctx.fillStyle = rarColor;
    ctx.font = "bold 24px monospace";
    ctx.fillText(`RANK ${build.rank}`, CARD_W - 216, 92);
    ctx.font = "bold 14px monospace";
    ctx.fillText(`${(build.rarity && build.rarity.name || "COMMON").toUpperCase()}`, CARD_W - 216, 116);
    ctx.fillStyle = "#B8B5C4";
    ctx.font = "12px monospace";
    ctx.fillText(`SCORE ${build.rankScore}/100`, CARD_W - 216, 134);
  }

  function drawFooter(ctx, build) {
    ctx.fillStyle = "#141220";
    ctx.fillRect(42, CARD_H - 118, CARD_W - 84, 74);
    ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
    ctx.lineWidth = 1;
    ctx.strokeRect(42, CARD_H - 118, CARD_W - 84, 74);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 15px monospace";
    ctx.fillText(`ESTIMATED TOTAL: ${fmtRM(build.estimatedCostRM)}   |   COMPATIBILITY: ${build.compatibility.status}`, 62, CARD_H - 88);

    ctx.fillStyle = "#9A96A8";
    ctx.font = "11px monospace";
    ctx.fillText("Curated reference prices & specs—verify compatibility and market pricing before purchasing.", 62, CARD_H - 68);
    ctx.fillStyle = "#B4A3E8";
    ctx.fillText("RNGHUB · PC RNG v1.0.0 · CONTZ104 · STARLESS STUDIO", 62, CARD_H - 50);
  }

  function drawSectionBox(ctx, x, y, w, h, title) {
    ctx.fillStyle = "#12111B";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#36285C";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 14px monospace";
    ctx.fillText(title, x + 16, y + 26);
  }

  function drawBuildCard(ctx, build, artImg) {
    drawFrame(ctx, build, "PC Build Card");

    // Left: Artwork frame
    const artX = 42, artY = 180, artW = 340, artH = 340;
    ctx.fillStyle = "#0F0E17";
    ctx.fillRect(artX, artY, artW, artH);
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 2;
    ctx.strokeRect(artX, artY, artW, artH);
    if (artImg) {
      ctx.drawImage(artImg, artX + 8, artY + 8, artW - 16, artH - 16);
    } else {
      ctx.fillStyle = "#8C87A0";
      ctx.font = "bold 16px monospace";
      ctx.fillText("PIXEL PC BUILD VISUAL", artX + 64, artY + 174);
    }

    // Right: Summary & Theme panel
    drawSectionBox(ctx, 404, 180, 454, 340, "BUILD IDENTITY & AESTHETIC");
    const meta = [
      ["Codename", build.codename],
      ["Form Factor", build.buildType],
      ["Performance Tier", build.performanceTier],
      ["Colour Theme", build.colourTheme],
      ["RGB Theme", build.rgbTheme],
      ["Design Style", build.designStyle],
      ["Est. Power Draw", `~${build.compatibility.estimatedWatts}W (Rec. ${build.compatibility.recommendedMinPsu}W PSU)`],
      ["Estimated Cost", `${fmtRM(build.estimatedCostRM)} (Reference)`],
    ];
    let cy = 224;
    meta.forEach(([k, v]) => {
      ctx.fillStyle = "#9A96A8";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`${k.toUpperCase()}:`, 420, cy);
      ctx.fillStyle = "#F4F1EA";
      ctx.font = "13px monospace";
      ctx.fillText(String(v || "").slice(0, 34), 566, cy);
      cy += 34;
    });

    // Core Components Grid (8 parts)
    drawSectionBox(ctx, 42, 540, CARD_W - 84, 390, "CORE HARDWARE CONFIGURATION");
    const parts = [
      ["CPU", `${build.cpu.brand} ${build.cpu.model}`, `${build.cpu.cores}C/${build.cpu.threads}T · ${build.cpu.socket}`, build.cpu.priceRM],
      ["GPU", `${build.gpu.model}`, `${build.gpu.vram} · ${build.gpu.lengthMm ? build.gpu.lengthMm + "mm" : "Integrated"}`, build.gpu.priceRM],
      ["MOTHERBOARD", `${build.motherboard.brand} ${build.motherboard.model}`, `${build.motherboard.chipset} · ${build.motherboard.formFactor} · ${build.motherboard.ramGen}`, build.motherboard.priceRM],
      ["RAM", `${build.ram.brand} ${build.ram.model}`, `${build.ram.config} · ${build.ram.speedClass}`, build.ram.priceRM],
      ["STORAGE", `${build.storage.primary}`, build.storage.secondary !== "None" ? `+ ${build.storage.secondary}` : build.storage.storageType, build.storage.priceRM],
      ["POWER SUPPLY", `${build.psu.brand} ${build.psu.model}`, `${build.psu.wattage}W · ${build.psu.efficiency}`, build.psu.priceRM],
      ["PC CASE", `${build.pcCase.brand} ${build.pcCase.model}`, `${build.pcCase.formFactor} · Max GPU ${build.pcCase.maxGpuMm}mm`, build.pcCase.priceRM],
      ["CPU COOLING", `${build.cooler.brand} ${build.cooler.model}`, `${build.cooler.coolerType}`, build.cooler.priceRM],
    ];
    parts.forEach((p, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = 58 + col * 398;
      const by = 580 + row * 84;
      ctx.fillStyle = "#191726";
      ctx.fillRect(bx, by, 384, 72);
      ctx.strokeStyle = "rgba(158, 140, 224, 0.25)";
      ctx.strokeRect(bx, by, 384, 72);

      ctx.fillStyle = "#D4AF37";
      ctx.font = "bold 12px monospace";
      ctx.fillText(p[0], bx + 12, by + 20);
      ctx.fillStyle = "#4ADE80";
      ctx.fillText(fmtRM(p[3]), bx + 298, by + 20);

      ctx.fillStyle = "#F4F1EA";
      ctx.font = "bold 13px monospace";
      ctx.fillText(String(p[1]).slice(0, 38), bx + 12, by + 42);

      ctx.fillStyle = "#A4A0B5";
      ctx.font = "11px monospace";
      ctx.fillText(String(p[2]).slice(0, 44), bx + 12, by + 60);
    });

    // Overview & Compatibility Note
    drawSectionBox(ctx, 42, 948, CARD_W - 84, 194, "BUILD SUMMARY & COMPATIBILITY");
    ctx.fillStyle = "#E6E2F0";
    ctx.font = "14px monospace";
    const descLines = wrapLines(ctx, build.description, CARD_W - 124, 3);
    descLines.forEach((line, i) => ctx.fillText(line, 58, 992 + i * 22));

    ctx.fillStyle = "#9E8CE0";
    ctx.font = "13px monospace";
    const rankLines = wrapLines(ctx, build.rankExplanation, CARD_W - 124, 2);
    rankLines.forEach((line, i) => ctx.fillText(line, 58, 1066 + i * 20));

    const compatColor = build.compatibility.status === "COMPATIBLE" ? "#4ADE80" : build.compatibility.status === "WARNING" ? "#FBBF24" : "#FB7185";
    ctx.fillStyle = compatColor;
    ctx.font = "bold 13px monospace";
    ctx.fillText(`COMPATIBILITY: ${build.compatibility.status} — ${build.compatibility.summary}`, 58, 1122);

    drawFooter(ctx, build);
  }

  function drawSpecCard(ctx, build, artImg) {
    drawFrame(ctx, build, "PC Specification Card");

    // Top-right mini thumbnail + spec overview
    drawSectionBox(ctx, 42, 180, CARD_W - 84, 150, "SYSTEM OVERVIEW & COST TARGET");
    if (artImg) {
      ctx.drawImage(artImg, 58, 212, 102, 102);
      ctx.strokeStyle = "#D4AF37";
      ctx.strokeRect(58, 212, 102, 102);
    }
    const ox = artImg ? 180 : 58;
    ctx.fillStyle = "#F4F1EA";
    ctx.font = "bold 15px monospace";
    ctx.fillText(`Intended Usage: ${build.intendedUsage}  |  Tier: ${build.performanceTier}`, ox, 232);
    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 15px monospace";
    ctx.fillText(`Total Estimate: ${fmtRM(build.estimatedCostRM)}  (${build.budgetDiffText})`, ox, 260);
    ctx.fillStyle = "#B8B5C4";
    ctx.font = "13px monospace";
    ctx.fillText(`Theme: ${build.colourTheme} · ${build.rgbTheme} · ${build.designStyle}`, ox, 286);
    ctx.fillText(`Estimated Power: ~${build.compatibility.estimatedWatts}W · Recommended PSU: ${build.compatibility.recommendedMinPsu}W+`, ox, 310);

    // Full 8-part Technical Table
    drawSectionBox(ctx, 42, 348, CARD_W - 84, 520, "COMPLETE HARDWARE SPECIFICATION SHEET");
    const rows = [
      ["CPU", `${build.cpu.brand} ${build.cpu.model}`, `${build.cpu.cores}C/${build.cpu.threads}T · ${build.cpu.socket} · ${build.cpu.tdp}W TDP`, fmtRM(build.cpu.priceRM)],
      ["GPU", `${build.gpu.brand} ${build.gpu.model}`, `${build.gpu.vram} · ${build.gpu.tdp}W · ${build.gpu.lengthMm}mm`, fmtRM(build.gpu.priceRM)],
      ["Motherboard", `${build.motherboard.brand} ${build.motherboard.model}`, `${build.motherboard.chipset} · ${build.motherboard.socket} · ${build.motherboard.ramGen} · ${build.motherboard.formFactor}`, fmtRM(build.motherboard.priceRM)],
      ["RAM", `${build.ram.brand} ${build.ram.model}`, `${build.ram.capacityGB}GB ${build.ram.gen} (${build.ram.config}) · ${build.ram.speedClass}`, fmtRM(build.ram.priceRM)],
      ["Storage", `${build.storage.primary}`, `Secondary: ${build.storage.secondary} · Total ${build.storage.totalGB}GB`, fmtRM(build.storage.priceRM)],
      ["PSU", `${build.psu.brand} ${build.psu.model}`, `${build.psu.wattage}W · ${build.psu.efficiency} · ${build.psu.category}`, fmtRM(build.psu.priceRM)],
      ["Case", `${build.pcCase.brand} ${build.pcCase.model}`, `${build.pcCase.formFactor} · Max GPU ${build.pcCase.maxGpuMm}mm`, fmtRM(build.pcCase.priceRM)],
      ["Cooling", `${build.cooler.brand} ${build.cooler.model}`, `${build.cooler.coolerType} · Rated ${build.cooler.maxTdp}W`, fmtRM(build.cooler.priceRM)],
    ];
    rows.forEach((r, idx) => {
      const ry = 388 + idx * 58;
      ctx.fillStyle = idx % 2 === 0 ? "#181624" : "#14121E";
      ctx.fillRect(58, ry, CARD_W - 116, 52);
      ctx.fillStyle = "#D4AF37";
      ctx.font = "bold 12px monospace";
      ctx.fillText(r[0].toUpperCase(), 70, ry + 21);
      ctx.fillStyle = "#F4F1EA";
      ctx.font = "bold 13px monospace";
      ctx.fillText(r[1].slice(0, 44), 192, ry + 21);
      ctx.fillStyle = "#4ADE80";
      ctx.font = "bold 13px monospace";
      ctx.fillText(r[3], CARD_W - 155, ry + 21);
      ctx.fillStyle = "#A4A0B5";
      ctx.font = "11px monospace";
      ctx.fillText(r[2].slice(0, 74), 192, ry + 41);
    });

    // 7-Point Compatibility Matrix
    drawSectionBox(ctx, 42, 886, CARD_W - 84, 256, "7-POINT HARDWARE COMPATIBILITY REPORT");
    build.compatibility.checks.slice(0, 7).forEach((chk, idx) => {
      const cy = 924 + idx * 30;
      const color = chk.status === "COMPATIBLE" ? "#4ADE80" : chk.status === "WARNING" ? "#FBBF24" : "#FB7185";
      ctx.fillStyle = color;
      ctx.font = "bold 12px monospace";
      ctx.fillText(`[${chk.status}]`, 58, cy);
      ctx.fillStyle = "#D4AF37";
      ctx.fillText(`${chk.area}:`, 176, cy);
      ctx.fillStyle = "#E6E2F0";
      ctx.font = "11px monospace";
      ctx.fillText(String(chk.detail || "").slice(0, 62), 348, cy);
    });

    drawFooter(ctx, build);
  }

  function drawSetupCard(ctx, build, artImg) {
    drawFrame(ctx, build, "Complete PC Setup Card");

    // Top row: Art + Highlights
    if (artImg) {
      ctx.drawImage(artImg, 42, 180, 260, 260);
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 2;
      ctx.strokeRect(42, 180, 260, 260);
    } else {
      drawSectionBox(ctx, 42, 180, 260, 260, "SETUP VISUAL");
    }

    drawSectionBox(ctx, 320, 180, 538, 260, "CORE RIG & STRENGTHS");
    ctx.fillStyle = "#F4F1EA";
    ctx.font = "bold 13px monospace";
    ctx.fillText(`CPU: ${build.cpu.brand} ${build.cpu.model} (${build.cpu.cores}C/${build.cpu.threads}T)`, 336, 222);
    ctx.fillText(`GPU: ${build.gpu.model} (${build.gpu.vram})`, 336, 246);
    ctx.fillText(`RAM/STO: ${build.ram.capacityGB}GB ${build.ram.gen} · ${build.storage.totalGB}GB`, 336, 270);
    ctx.fillText(`CASE/COOL: ${build.pcCase.model} · ${build.cooler.coolingKind}`, 336, 294);
    ctx.fillStyle = "#D4AF37";
    ctx.fillText("KEY STRENGTHS:", 336, 330);
    ctx.fillStyle = "#B8F0CB";
    ctx.font = "12px monospace";
    (build.strengths || []).slice(0, 3).forEach((s, i) => {
      ctx.fillText(`▸ ${s.slice(0, 58)}`, 336, 354 + i * 24);
    });

    // Complete Desk Peripherals
    drawSectionBox(ctx, 42, 460, CARD_W - 84, 412, "COMPLETE DESK & PERIPHERALS SETUP");
    const p = build.peripherals || {};
    const pRows = [
      ["Case Fans", p.caseFans],
      ["Monitor", p.monitor],
      ["Keyboard", p.keyboard],
      ["Mouse", p.mouse],
      ["Headset / Audio", p.headset],
      ["Mousepad", p.mousepad],
      ["Speakers", p.speakers],
      ["Controller", p.controller],
      ["Webcam", p.webcam],
    ];
    pRows.forEach((pr, idx) => {
      const py = 498 + idx * 40;
      ctx.fillStyle = idx % 2 === 0 ? "#181624" : "#14121E";
      ctx.fillRect(58, py, CARD_W - 116, 34);
      ctx.fillStyle = "#9E8CE0";
      ctx.font = "bold 12px monospace";
      ctx.fillText(pr[0].toUpperCase(), 72, py + 22);
      ctx.fillStyle = "#F4F1EA";
      ctx.font = "13px monospace";
      ctx.fillText(String(pr[1] || "Standard").slice(0, 62), 232, py + 22);
    });

    // Aesthetic & Limitations
    drawSectionBox(ctx, 42, 892, CARD_W - 84, 250, "AESTHETIC DIRECTION & PRACTICAL NOTES");
    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 13px monospace";
    ctx.fillText(`Palette: ${build.colourTheme}   |   Lighting: ${build.rgbTheme}   |   Style: ${build.designStyle}`, 58, 932);
    ctx.fillStyle = "#E6E2F0";
    ctx.font = "13px monospace";
    wrapLines(ctx, build.usageSummary, CARD_W - 124, 2).forEach((l, i) => ctx.fillText(l, 58, 964 + i * 20));
    ctx.fillStyle = "#FBBF24";
    ctx.font = "bold 12px monospace";
    ctx.fillText("THINGS TO NOTE / LIMITATIONS:", 58, 1024);
    ctx.fillStyle = "#DCD8E8";
    ctx.font = "12px monospace";
    (build.limitations || []).slice(0, 3).forEach((l, i) => {
      ctx.fillText(`• ${l.slice(0, 82)}`, 58, 1050 + i * 24);
    });

    drawFooter(ctx, build);
  }

  async function exportCardPng(cardType, build, artSrc, options) {
    if (!build) return { ok: false, message: "Generate a PC build before exporting." };
    const opts = options || {};
    const type = ["build", "spec", "setup"].includes(cardType) ? cardType : "build";
    const loaded = await loadArtSafely(artSrc);
    if (!loaded.ok) return loaded;

    try {
      const canvas = document.createElement("canvas");
      canvas.width = CARD_W;
      canvas.height = CARD_H;
      const ctx = canvas.getContext("2d");

      if (type === "spec") drawSpecCard(ctx, build, loaded.img);
      else if (type === "setup") drawSetupCard(ctx, build, loaded.img);
      else drawBuildCard(ctx, build, loaded.img);

      const dataUrl = canvas.toDataURL("image/png");
      const filename = `PC-RNG-${build.id}-${type}.png`;
      if (!opts.skipDownload) {
        const a = document.createElement("a");
        a.href = dataUrl;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        a.remove();
      }
      return { ok: true, filename, dataUrl, cardType: type };
    } catch (_err) {
      return {
        ok: false,
        corsBlocked: true,
        message: "PNG export blocked by browser canvas security. Upload a local image or restore the default SVG artwork and try again.",
      };
    } finally {
      if (loaded.objectUrl) {
        try { URL.revokeObjectURL(loaded.objectUrl); } catch (_e) { /* ignore */ }
      }
    }
  }

  function printPdf() {
    if (typeof window.print === "function") {
      window.print();
      return true;
    }
    return false;
  }

  window.PcExport = {
    CARD_W,
    CARD_H,
    exportCardPng,
    printPdf,
  };
})(window, document);
