/**
 * ACADEMY RNG — HTML5 Canvas PNG Export (3 Card Formats) & Print-to-PDF Helper
 * Supported PNG formats:
 *   1. "identity" -> Academy Identity Card
 *   2. "emblem"   -> Academy Emblem Card
 *   3. "profile"  -> Complete Academy Profile Card
 */
(function (window, document) {
  "use strict";

  const CARD_W = 900;
  const CARD_H = 1280;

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

  function drawFrame(ctx, academy, subtitle) {
    const rarColor = (academy.rarity && academy.rarity.color) || "#D4AF37";
    const rarBorder = (academy.rarity && academy.rarity.border) || "#D4AF37";

    ctx.fillStyle = "#0B0A12";
    ctx.fillRect(0, 0, CARD_W, CARD_H);

    // Subtle academic grid
    ctx.strokeStyle = "rgba(158, 140, 224, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 24; x < CARD_W; x += 32) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, CARD_H); ctx.stroke();
    }
    for (let y = 24; y < CARD_H; y += 32) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(CARD_W, y); ctx.stroke();
    }

    // Outer & inner pixel borders
    ctx.strokeStyle = rarBorder;
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, CARD_W - 40, CARD_H - 40);
    ctx.strokeStyle = "#412D72";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, CARD_W - 60, CARD_H - 60);

    // Header band
    ctx.fillStyle = "#151224";
    ctx.fillRect(42, 42, CARD_W - 84, 122);
    ctx.strokeStyle = "rgba(212, 175, 55, 0.4)";
    ctx.strokeRect(42, 42, CARD_W - 84, 122);

    ctx.fillStyle = "#B4A3E8";
    ctx.font = "bold 13px monospace";
    ctx.fillText(`ACADEMY RNG // ${subtitle.toUpperCase()} // ${academy.id}`, 62, 70);

    ctx.fillStyle = "#F5F2EB";
    ctx.font = "bold 28px monospace";
    ctx.fillText(String(academy.identity.name || "Fictional Academy").slice(0, 31), 62, 108);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 14px monospace";
    ctx.fillText(`"${String(academy.identity.motto || "").slice(0, 56)}"`, 62, 140);

    // Rank & Rarity badge
    ctx.fillStyle = "#1E1833";
    ctx.fillRect(CARD_W - 234, 58, 174, 88);
    ctx.strokeStyle = rarColor;
    ctx.lineWidth = 2;
    ctx.strokeRect(CARD_W - 234, 58, 174, 88);

    ctx.fillStyle = rarColor;
    ctx.font = "bold 24px monospace";
    ctx.fillText(`RANK ${academy.rank}`, CARD_W - 214, 94);
    ctx.font = "bold 14px monospace";
    ctx.fillText((academy.rarity.name || "COMMON").toUpperCase(), CARD_W - 214, 118);
    ctx.fillStyle = "#B8B5C4";
    ctx.font = "12px monospace";
    ctx.fillText(`SCORE ${academy.metrics.compositeScore}/100`, CARD_W - 214, 136);
  }

  function drawSectionBox(ctx, x, y, w, h, title) {
    ctx.fillStyle = "#13111F";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "#3A2B62";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 13px monospace";
    ctx.fillText(title, x + 16, y + 25);
  }

  function drawFooter(ctx, academy) {
    ctx.fillStyle = "#151224";
    ctx.fillRect(42, CARD_H - 102, CARD_W - 84, 58);
    ctx.strokeStyle = "rgba(212, 175, 55, 0.35)";
    ctx.strokeRect(42, CARD_H - 102, CARD_W - 84, 58);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 13px monospace";
    ctx.fillText(
      `STUDENTS: ${academy.students.totalPopulation.toLocaleString("en-US")}  |  REPUTATION: ${academy.metrics.academicReputation}/100  |  EST. ${academy.identity.foundingYear}`,
      62,
      CARD_H - 76
    );
    ctx.fillStyle = "#B4A3E8";
    ctx.font = "12px monospace";
    ctx.fillText("RNGHUB · ACADEMY RNG v1.0.0 · CONTZ104 · STARLESS STUDIO", 62, CARD_H - 55);
  }

  function drawIdentityCard(ctx, academy, artImg) {
    drawFrame(ctx, academy, "Academy Identity Card");

    // Left: Campus Artwork
    ctx.fillStyle = "#0F0E18";
    ctx.fillRect(42, 184, 340, 340);
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 2;
    ctx.strokeRect(42, 184, 340, 340);
    if (artImg) {
      ctx.drawImage(artImg, 50, 192, 324, 324);
    } else {
      ctx.fillStyle = "#9A96A8";
      ctx.font = "bold 15px monospace";
      ctx.fillText("PIXEL ACADEMY ARTWORK", 112, 356);
    }

    // Right: Core Identity Dossier
    drawSectionBox(ctx, 404, 184, 454, 340, "INSTITUTIONAL IDENTITY");
    const rows = [
      ["Full Name", academy.identity.fullName],
      ["Alias", academy.identity.alias],
      ["Type / Genre", `${academy.identity.academyType} (${academy.identity.genre})`],
      ["Size", `${academy.identity.size} (${academy.students.totalPopulation} students)`],
      ["Founded", `${academy.identity.foundingYear} (${academy.identity.age} years old)`],
      ["Location", `${academy.identity.location}, ${academy.identity.region}`],
      ["Language", academy.identity.language],
      ["Emblem", academy.emblem.emblemName],
    ];
    let y = 226;
    rows.forEach(([k, v]) => {
      ctx.fillStyle = "#9A96A8";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`${k.toUpperCase()}:`, 420, y);
      ctx.fillStyle = "#F5F2EB";
      ctx.font = "12px monospace";
      ctx.fillText(String(v || "").slice(0, 34), 550, y);
      y += 35;
    });

    // Colours & Metrics
    drawSectionBox(ctx, 42, 544, CARD_W - 84, 240, "HERALDRY, COLOURS & EVALUATION METRICS");
    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 13px monospace";
    ctx.fillText(
      `COLOURS: ${academy.emblem.mainColour} · ${academy.emblem.secondaryColour} · ${academy.emblem.accentColour}`,
      60,
      584
    );
    ctx.fillStyle = "#E6E2F0";
    ctx.font = "13px monospace";
    ctx.fillText(`UNIFORM: ${academy.emblem.uniformTheme}`, 60, 610);
    ctx.fillText(`ARCHITECTURE: ${academy.emblem.architecture}`, 60, 634);

    const metrics = [
      ["Academic Rep", academy.metrics.academicReputation],
      ["Teaching", academy.metrics.teachingQuality],
      ["Facilities", academy.metrics.facilitiesScore],
      ["Achievements", academy.metrics.studentAchievements],
      ["Prestige", academy.metrics.historicalPrestige],
      ["Curriculum", academy.metrics.curriculumDiversity],
    ];
    metrics.forEach((m, idx) => {
      const col = idx % 3;
      const row = Math.floor(idx / 3);
      const mx = 60 + col * 265;
      const my = 668 + row * 50;
      ctx.fillStyle = "#1B182C";
      ctx.fillRect(mx, my, 248, 40);
      ctx.strokeStyle = "#3A2B62";
      ctx.strokeRect(mx, my, 248, 40);
      ctx.fillStyle = "#B4A3E8";
      ctx.font = "bold 12px monospace";
      ctx.fillText(m[0].toUpperCase(), mx + 10, my + 24);
      ctx.fillStyle = "#4ADE80";
      ctx.font = "bold 14px monospace";
      ctx.fillText(`${m[1]}/100`, mx + 178, my + 24);
    });

    // Overview & Story
    drawSectionBox(ctx, 42, 804, CARD_W - 84, 352, "ACADEMY OVERVIEW & CHRONICLE");
    ctx.fillStyle = "#F5F2EB";
    ctx.font = "14px monospace";
    wrapLines(ctx, academy.lore.completeDescription, CARD_W - 124, 5).forEach((l, i) => ctx.fillText(l, 60, 846 + i * 24));

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 13px monospace";
    ctx.fillText("RANKING JUSTIFICATION:", 60, 990);
    ctx.fillStyle = "#B8B5C4";
    ctx.font = "12px monospace";
    wrapLines(ctx, academy.rankExplanation, CARD_W - 124, 3).forEach((l, i) => ctx.fillText(l, 60, 1016 + i * 20));

    ctx.fillStyle = "#B4A3E8";
    ctx.font = "bold 12px monospace";
    ctx.fillText(`CAMPUS MYSTERY: ${String(academy.lore.academyMystery || "").slice(0, 72)}`, 60, 1110);

    drawFooter(ctx, academy);
  }

  function drawEmblemCard(ctx, academy, artImg) {
    drawFrame(ctx, academy, "Academy Emblem Card");

    // Large Centered Heraldic Showcase
    drawSectionBox(ctx, 42, 184, CARD_W - 84, 520, "OFFICIAL ACADEMY CREST & VISUAL HERALDRY");
    // Pixel Shield Emblem Frame (Hollow Shield — zero cross shapes!)
    const cx = CARD_W / 2;
    ctx.fillStyle = "#1B162C";
    ctx.fillRect(cx - 190, 224, 380, 380);
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 4;
    ctx.strokeRect(cx - 190, 224, 380, 380);
    if (artImg) {
      ctx.drawImage(artImg, cx - 178, 236, 356, 356);
    } else {
      ctx.fillStyle = "#D4AF37";
      ctx.font = "bold 18px monospace";
      ctx.fillText(academy.emblem.emblemName.slice(0, 28), cx - 150, 418);
    }

    ctx.fillStyle = "#F5F2EB";
    ctx.font = "bold 18px monospace";
    ctx.fillText(academy.emblem.emblemName, 62, 642);
    ctx.fillStyle = "#C8C2DC";
    ctx.font = "13px monospace";
    wrapLines(ctx, academy.emblem.emblemDescription, CARD_W - 124, 2).forEach((l, i) => ctx.fillText(l, 62, 668 + i * 20));

    // Colour Palette & Motifs
    drawSectionBox(ctx, 42, 724, CARD_W - 84, 432, "COLOURS, SYMBOLS & CAMPUS IDENTITY");
    const items = [
      ["Main Colour", academy.emblem.mainColour],
      ["Secondary Colour", academy.emblem.secondaryColour],
      ["Accent Colour", academy.emblem.accentColour],
      ["Symbolic Animal", academy.emblem.symbolicAnimal],
      ["Symbolic Object", academy.emblem.symbolicObject],
      ["Uniform Theme", academy.emblem.uniformTheme],
      ["Architecture", academy.emblem.architecture],
      ["Core Values", (academy.history.coreValues || []).join(" · ")],
      ["Founding Motto", `"${academy.identity.motto}"`],
    ];
    items.forEach((it, idx) => {
      const ry = 766 + idx * 41;
      ctx.fillStyle = idx % 2 === 0 ? "#181526" : "#141120";
      ctx.fillRect(58, ry, CARD_W - 116, 34);
      ctx.fillStyle = "#D4AF37";
      ctx.font = "bold 12px monospace";
      ctx.fillText(it[0].toUpperCase(), 72, ry + 22);
      ctx.fillStyle = "#F5F2EB";
      ctx.font = "13px monospace";
      ctx.fillText(String(it[1] || "").slice(0, 56), 248, ry + 22);
    });

    drawFooter(ctx, academy);
  }

  function drawProfileCard(ctx, academy, artImg) {
    drawFrame(ctx, academy, "Complete Academy Profile Card");

    // Top Strip: Mini Art + Quick Stats
    drawSectionBox(ctx, 42, 184, CARD_W - 84, 150, "EXECUTIVE DOSSIER SUMMARY");
    if (artImg) {
      ctx.drawImage(artImg, 58, 214, 104, 104);
      ctx.strokeStyle = "#D4AF37";
      ctx.strokeRect(58, 214, 104, 104);
    }
    const ox = artImg ? 180 : 58;
    ctx.fillStyle = "#F5F2EB";
    ctx.font = "bold 14px monospace";
    ctx.fillText(`${academy.identity.academyType} · ${academy.identity.size} · ${academy.identity.location}`, ox, 234);
    ctx.fillStyle = "#D4AF37";
    ctx.font = "13px monospace";
    ctx.fillText(`Founder: ${academy.history.originalFounder} (Est. ${academy.identity.foundingYear})`, ox, 260);
    ctx.fillStyle = "#B8B5C4";
    ctx.font = "12px monospace";
    ctx.fillText(`Students: ${academy.students.totalPopulation.toLocaleString("en-US")} (${academy.students.ageRange}) · Staff: ${academy.staff.length} · Facilities: ${academy.facilities.length}`, ox, 286);
    ctx.fillText(`Academic System: ${academy.academicSystem.structure}`, ox, 310);

    // Curriculum & Facilities (2 columns)
    drawSectionBox(ctx, 42, 352, 400, 310, `CURRICULUM (${academy.curriculum.length} SUBJECTS)`);
    academy.curriculum.slice(0, 9).forEach((s, i) => {
      ctx.fillStyle = "#D4AF37";
      ctx.font = "bold 11px monospace";
      ctx.fillText(`[${s.category.slice(0, 4).toUpperCase()}]`, 58, 390 + i * 28);
      ctx.fillStyle = "#F5F2EB";
      ctx.font = "12px monospace";
      ctx.fillText(s.name.slice(0, 32), 124, 390 + i * 28);
    });

    drawSectionBox(ctx, 458, 352, 400, 310, `KEY FACILITIES (${academy.facilities.length})`);
    academy.facilities.slice(0, 8).forEach((f, i) => {
      ctx.fillStyle = "#4ADE80";
      ctx.font = "bold 11px monospace";
      ctx.fillText("▸", 474, 390 + i * 31);
      ctx.fillStyle = "#F5F2EB";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`${f.name.slice(0, 26)} (${f.condition})`, 490, 390 + i * 31);
    });

    // Leadership, Clubs, Factions & Events
    drawSectionBox(ctx, 42, 680, 400, 260, "KEY LEADERSHIP & STAFF");
    academy.staff.slice(0, 6).forEach((st, i) => {
      ctx.fillStyle = "#B4A3E8";
      ctx.font = "bold 11px monospace";
      ctx.fillText(st.role.slice(0, 18), 58, 718 + i * 35);
      ctx.fillStyle = "#F5F2EB";
      ctx.font = "12px monospace";
      ctx.fillText(`${st.name} (${st.reputation})`, 204, 718 + i * 35);
    });

    drawSectionBox(ctx, 458, 680, 400, 260, "CLUBS, FACTIONS & EVENTS");
    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 12px monospace";
    ctx.fillText("CLUBS:", 474, 716);
    ctx.fillStyle = "#F5F2EB";
    ctx.font = "11px monospace";
    wrapLines(ctx, academy.clubs.map((c) => c.name).join(", "), 368, 2).forEach((l, i) => ctx.fillText(l, 474, 738 + i * 18));

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 12px monospace";
    ctx.fillText("FACTIONS:", 474, 792);
    ctx.fillStyle = "#F5F2EB";
    ctx.font = "11px monospace";
    wrapLines(ctx, academy.factions.map((f) => f.name).join(", "), 368, 2).forEach((l, i) => ctx.fillText(l, 474, 814 + i * 18));

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 12px monospace";
    ctx.fillText("SIGNATURE EVENTS:", 474, 868);
    ctx.fillStyle = "#F5F2EB";
    ctx.font = "11px monospace";
    wrapLines(ctx, academy.events.map((e) => e.name).join(", "), 368, 2).forEach((l, i) => ctx.fillText(l, 474, 890 + i * 18));

    // Lore Footer Box
    drawSectionBox(ctx, 42, 958, CARD_W - 84, 198, "ACADEMY STORY & LEGACY");
    ctx.fillStyle = "#E6E2F0";
    ctx.font = "13px monospace";
    wrapLines(ctx, academy.lore.mainStory, CARD_W - 124, 4).forEach((l, i) => ctx.fillText(l, 60, 998 + i * 22));
    ctx.fillStyle = "#B4A3E8";
    ctx.font = "12px monospace";
    wrapLines(ctx, `Future: ${academy.lore.futurePossibilities}`, CARD_W - 124, 2).forEach((l, i) => ctx.fillText(l, 60, 1102 + i * 20));

    drawFooter(ctx, academy);
  }

  async function exportCardPng(cardType, academy, artSrc, options) {
    if (!academy) return { ok: false, message: "Generate an academy before exporting PNG." };
    const opts = options || {};
    const type = ["identity", "emblem", "profile"].includes(cardType) ? cardType : "identity";
    const loaded = await loadArtSafely(artSrc);
    if (!loaded.ok) return loaded;

    try {
      const canvas = document.createElement("canvas");
      canvas.width = CARD_W;
      canvas.height = CARD_H;
      const ctx = canvas.getContext("2d");

      if (type === "emblem") drawEmblemCard(ctx, academy, loaded.img);
      else if (type === "profile") drawProfileCard(ctx, academy, loaded.img);
      else drawIdentityCard(ctx, academy, loaded.img);

      const dataUrl = canvas.toDataURL("image/png");
      const filename = `ACADEMY-RNG-${academy.id}-${type}.png`;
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
        message: "PNG export blocked by browser canvas security. Upload a local image or restore the default pixel artwork and try again.",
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

  window.AcademyExport = {
    CARD_W,
    CARD_H,
    exportCardPng,
    printPdf,
  };
})(window, document);
