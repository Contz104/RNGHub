/**
 * HOGWARTS RNG — 5-Type HTML Canvas PNG Card Export & Print-to-PDF Module
 * Exports: Wizard Identity Card, House Card, Wand Card, Patronus Card,
 * and Complete Wizard Profile Card (all 900x1280) with CORS-safe remote handling.
 */
(function (window, document) {
  "use strict";

  function wrapLines(ctx, text, maxWidth, maxLines) {
    const words = String(text || "").split(/\s+/).filter(Boolean);
    const lines = [];
    let current = "";
    for (let i = 0; i < words.length; i++) {
      const test = current ? `${current} ${words[i]}` : words[i];
      if (ctx.measureText(test).width > maxWidth && current) {
        lines.push(current);
        current = words[i];
        if (maxLines && lines.length >= maxLines) break;
      } else {
        current = test;
      }
    }
    if (current && (!maxLines || lines.length < maxLines)) lines.push(current);
    return lines;
  }

  function loadImageDirect(src) {
    return new Promise((resolve, reject) => {
      const img = new window.Image();
      if (/^https?:\/\//i.test(src)) img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("Image load failed"));
      img.src = src;
    });
  }

  async function loadArtSafely(artSrc) {
    const isRemote = /^https?:\/\//i.test(String(artSrc || ""));
    if (!isRemote) {
      const img = await loadImageDirect(artSrc || window.HogwartsImageGenerator.DEFAULT_PLACEHOLDER);
      return { img, cleanup: () => {} };
    }
    let blobUrl = null;
    try {
      const resp = await window.fetch(artSrc, { mode: "cors", cache: "force-cache" });
      if (!resp.ok) throw new Error("Remote image fetch failed");
      const blob = await resp.blob();
      blobUrl = window.URL.createObjectURL(blob);
      const img = await loadImageDirect(blobUrl);
      return {
        img,
        cleanup: () => {
          if (blobUrl) window.URL.revokeObjectURL(blobUrl);
        },
      };
    } catch (_err) {
      if (blobUrl) window.URL.revokeObjectURL(blobUrl);
      const corsErr = new Error("CORS_BLOCKED");
      corsErr.corsBlocked = true;
      throw corsErr;
    }
  }

  function triggerDownload(canvas, filename) {
    const url = canvas.toDataURL("image/png");
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function buildCardDescriptor(cardType, complete) {
    const w = complete.wizard;
    const h = complete.house;
    const wnd = complete.wand;
    const pat = complete.patronus;
    const spl = complete.spell;
    const crt = complete.creature;
    const sch = complete.schoolLife;

    if (cardType === "house") {
      return {
        tag: `HOUSE SORTING CARD // ${h.id}`,
        badge: h.assignedHouse.toUpperCase(),
        accent: h.primaryHex || "#D4AF37",
        title: h.assignedHouse,
        subtitle: `${h.colours} · ${h.emblemShape}`,
        tiles: [
          ["DOMINANT TRAIT", h.dominantTrait],
          ["SECONDARY TRAIT", h.secondaryTrait],
          ["STRENGTH", h.strength],
          ["WEAKNESS", h.weakness],
          ["REPUTATION", h.houseReputation],
        ],
        summaryLabel: "ORIGINAL HOUSE PORTRAIT & PERSONALITY",
        summaryText: `${h.housePersonality} ${h.description}`,
        slug: `house-${h.assignedHouse}`,
      };
    }

    if (cardType === "wand") {
      return {
        tag: `WAND REGISTRY CARD // ${wnd.id}`,
        badge: wnd.rarity.name.toUpperCase(),
        accent: wnd.rarity.border || "#D4AF37",
        title: wnd.wandName,
        subtitle: `${wnd.length} · ${wnd.flexibility} · Strength ${wnd.magicalStrength}/100`,
        tiles: [
          ["WOOD TYPE", wnd.woodType],
          ["CORE TYPE", wnd.coreType],
          ["MAGICAL AFFINITY", wnd.magicalAffinity],
          ["APPEARANCE", wnd.appearance],
          ["COMPATIBILITY", wnd.personalityCompatibility],
        ],
        summaryLabel: "WANDLORE & CRAFT DESCRIPTION",
        summaryText: `${wnd.description} ${wnd.wandLore}`,
        slug: `wand-${wnd.woodType}-${wnd.coreType}`,
      };
    }

    if (cardType === "patronus") {
      return {
        tag: `PATRONUS CARD // ${pat.id}`,
        badge: pat.rarity.name.toUpperCase(),
        accent: "#38BDF8",
        title: pat.patronusName,
        subtitle: `${pat.magicalForm} · ${pat.elementalAssociation} · Strength ${pat.magicalStrength}/100`,
        tiles: [
          ["GUARDIAN ANIMAL", pat.animal],
          ["ELEMENTAL LINK", pat.elementalAssociation],
          ["SYMBOLIC MEANING", pat.symbolicMeaning],
          ["PERSONALITY LINK", pat.personalityConnection],
          ["MAGICAL RARITY", pat.rarity.name],
        ],
        summaryLabel: "ORIGINAL PATRONUS LORE",
        summaryText: pat.lore,
        slug: `patronus-${pat.animal}`,
      };
    }

    if (cardType === "wizard") {
      return {
        tag: `WIZARD IDENTITY CARD // ${w.id}`,
        badge: w.studentRank.toUpperCase(),
        accent: "#D4AF37",
        title: w.fullName,
        subtitle: `"${w.alias}" · Age ${w.age} · ${w.heritage}`,
        tiles: [
          ["PERSONALITY", w.personality],
          ["FAVOURITE SUBJECT", w.favouriteSubject],
          ["MAGICAL TALENT", w.magicalTalent],
          ["SPECIAL SKILL", w.specialSkill],
          ["BLOODLINE CLASS", w.bloodlineClassification],
        ],
        summaryLabel: "STUDENT BACKSTORY & REPUTATION",
        summaryText: `${w.backstory} Reputation: ${w.reputation}`,
        slug: `wizard-${w.fullName}`,
      };
    }

    // Default: Complete Wizard Profile Card
    return {
      tag: `COMPLETE WIZARD CARD // ${complete.id}`,
      badge: `${h.assignedHouse.toUpperCase()} · ${w.rarity.name.toUpperCase()}`,
      accent: h.primaryHex || "#D4AF37",
      title: w.fullName,
      subtitle: `${h.assignedHouse} · ${w.studentRank} · "${w.alias}"`,
      tiles: [
        ["WAND", `${wnd.woodType} & ${wnd.coreType} (${wnd.length})`],
        ["PATRONUS", `${pat.patronusName} (${pat.elementalAssociation})`],
        ["FAVOURITE SPELL", `${spl.spellName}`],
        ["COMPANION", `${crt.creatureName}`],
        ["SCHOOL LIFE", `${sch.academicYear} · ${sch.schoolClub}`],
      ],
      summaryLabel: "COMPLETE WIZARD DOSSIER",
      summaryText: `${w.backstory} School Year: ${sch.yearSummary}`,
      slug: `complete-${w.fullName}`,
    };
  }

  async function exportCardPng(cardType, complete, artSrc, options) {
    if (!complete || !complete.wizard) return { ok: false, message: "No wizard profile available to export." };
    const opts = options || {};
    const allowFallback = Boolean(opts.allowPlaceholderFallback);

    let loaded;
    try {
      loaded = await loadArtSafely(artSrc);
    } catch (err) {
      if (err && err.corsBlocked && !allowFallback) {
        return {
          ok: false,
          corsBlocked: true,
          message: "Remote AI image blocked direct PNG export (CORS). Use Print / Save PDF or export PNG with default/uploaded artwork.",
        };
      }
      loaded = await loadArtSafely(window.HogwartsImageGenerator.DEFAULT_PLACEHOLDER);
    }

    try {
      const desc = buildCardDescriptor(cardType || "complete", complete);
      const W = 900;
      const H = 1280;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");

      // Dark Castle Navy & Midnight Background
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#101326");
      bg.addColorStop(1, "#08070F");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      // Subtle starlight pixel grid
      ctx.strokeStyle = "rgba(212, 175, 55, 0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 30) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }
      for (let y = 0; y < H; y += 30) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }

      // Outer Frame
      ctx.strokeStyle = desc.accent || "#D4AF37";
      ctx.lineWidth = 6;
      ctx.strokeRect(20, 20, W - 40, H - 40);
      ctx.strokeStyle = "#4A3473";
      ctx.lineWidth = 2;
      ctx.strokeRect(32, 32, W - 64, H - 64);

      // Header Row
      ctx.fillStyle = "#C084FC";
      ctx.font = "bold 19px monospace";
      ctx.fillText(desc.tag, 54, 78);

      ctx.fillStyle = "#F5D76E";
      ctx.textAlign = "right";
      ctx.fillText(desc.badge, W - 54, 78);
      ctx.textAlign = "left";

      // Title & Subtitle
      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 38px sans-serif";
      const titleLine = wrapLines(ctx, desc.title, W - 108, 1)[0] || desc.title;
      ctx.fillText(titleLine, 54, 134);

      ctx.fillStyle = "#F5D76E";
      ctx.font = "bold 20px monospace";
      const subLine = wrapLines(ctx, desc.subtitle, W - 108, 1)[0] || desc.subtitle;
      ctx.fillText(subLine, 54, 170);

      // Artwork Box
      const artX = 54;
      const artY = 198;
      const artSize = 370;
      ctx.fillStyle = "#0B0A18";
      ctx.fillRect(artX, artY, artSize, artSize);
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 3;
      ctx.strokeRect(artX, artY, artSize, artSize);

      const img = loaded.img;
      const scale = Math.min((artSize - 16) / (img.width || 1), (artSize - 16) / (img.height || 1));
      const dw = (img.width || artSize) * scale;
      const dh = (img.height || artSize) * scale;
      ctx.drawImage(img, artX + (artSize - dw) / 2, artY + (artSize - dh) / 2, dw, dh);

      // 5 Right-Side Info Tiles
      const colX = 452;
      const colW = W - colX - 54;
      let ty = artY;
      desc.tiles.forEach(([lbl, val]) => {
        ctx.fillStyle = "#17132A";
        ctx.fillRect(colX, ty, colW, 66);
        ctx.strokeStyle = "#4A3473";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(colX, ty, colW, 66);

        ctx.fillStyle = "#C084FC";
        ctx.font = "bold 13px monospace";
        ctx.fillText(lbl, colX + 12, ty + 21);

        ctx.fillStyle = "#F4EFE6";
        ctx.font = "16px sans-serif";
        const line = wrapLines(ctx, val, colW - 24, 1)[0] || val;
        ctx.fillText(line, colX + 12, ty + 47);
        ty += 76;
      });

      // Parchment-Style Lore & Summary Box
      const boxY = 600;
      ctx.fillStyle = "#1C172B";
      ctx.fillRect(54, boxY, W - 108, 540);
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 2;
      ctx.strokeRect(54, boxY, W - 108, 540);

      ctx.fillStyle = "#F5D76E";
      ctx.font = "bold 17px monospace";
      ctx.fillText(desc.summaryLabel, 74, boxY + 38);

      ctx.fillStyle = "#F4EFE6";
      ctx.font = "19px sans-serif";
      const lines = wrapLines(ctx, desc.summaryText, W - 148, 12);
      lines.forEach((ln, idx) => ctx.fillText(ln, 74, boxY + 78 + idx * 32));

      // Unofficial Fan-Made & Branding Footer
      ctx.fillStyle = "#B8AFCF";
      ctx.font = "14px monospace";
      ctx.textAlign = "center";
      ctx.fillText("UNOFFICIAL FAN-MADE MAGICAL CHARACTER GENERATOR · NO OFFICIAL AFFILIATION", W / 2, H - 82);

      ctx.fillStyle = "#D4AF37";
      ctx.font = "bold 18px monospace";
      ctx.fillText("HOGWARTS RNG v1.0.0  ◆  RNGHUB  ◆  CONTZ104 · STARLESS STUDIO", W / 2, H - 48);
      ctx.textAlign = "left";

      const cleanSlug = desc.slug.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      triggerDownload(canvas, `hogwarts-rng-${cleanSlug || complete.id}.png`);
      return { ok: true };
    } finally {
      if (loaded && loaded.cleanup) loaded.cleanup();
    }
  }

  function printPdf() {
    if (typeof window.print === "function") window.print();
  }

  window.HogwartsExport = {
    exportCardPng,
    printPdf,
  };
})(window, document);
