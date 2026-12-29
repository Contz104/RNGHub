/**
 * ASSASSIN'S CREED RNG — 7-Card HTML Canvas PNG & Print-to-PDF Export Module
 * Exports 900x1280 PNG cards for: Complete Assassin Profile, Assassin Identity,
 * Brotherhood, Hidden Blade, Creed, Mission, and Artifact — plus CORS-safe fallback.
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
    if (!/^https?:\/\//i.test(String(artSrc || ""))) {
      const img = await loadImageDirect(artSrc || window.AcImageGenerator.DEFAULT_PLACEHOLDER);
      return { img, cleanup: () => {} };
    }
    let blobUrl = null;
    try {
      const resp = await window.fetch(artSrc, { mode: "cors", cache: "force-cache" });
      if (!resp.ok) throw new Error("HTTP error");
      const blob = await resp.blob();
      blobUrl = window.URL.createObjectURL(blob);
      const img = await loadImageDirect(blobUrl);
      return { img, cleanup: () => { if (blobUrl) window.URL.revokeObjectURL(blobUrl); } };
    } catch (_err) {
      if (blobUrl) window.URL.revokeObjectURL(blobUrl);
      const e = new Error("CORS_BLOCKED");
      e.corsBlocked = true;
      throw e;
    }
  }

  function triggerDownload(canvas, filename) {
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  }

  function buildDescriptor(cardType, complete) {
    const idn = complete.identity;
    const brh = complete.brotherhood;
    const era = complete.era;
    const hb = complete.hiddenBlade;
    const crd = complete.creed;
    const msn = complete.mission;
    const art = complete.artifact;

    if (cardType === "hiddenBlade") {
      return {
        tag: `HIDDEN BLADE REGISTRY // ${hb.id}`,
        badge: hb.rarity.name.toUpperCase(),
        accent: hb.rarity.border || "#D4AF37",
        title: hb.bladeName,
        subtitle: `${hb.bladeType} · ${hb.materialTheme} · Cosmetic Design`,
        tiles: [
          ["BROTHERHOOD ORIGIN", hb.brotherhoodOrigin],
          ["HISTORICAL-INSPIRED ERA", hb.era],
          ["COLOUR SCHEME", hb.colourScheme],
          ["ENGRAVING & PATTERN", hb.engravingDecoration],
          ["EMBLEM & ORNAMENT", `${hb.cosmetics.emblem} · ${hb.cosmetics.ornament}`],
        ],
        summaryLabel: "FICTIONAL LORE & LEGENDARY STATUS (COSMETIC ONLY)",
        summaryText: `${hb.visualAppearance} ${hb.lore} Status: ${hb.legendaryStatus}`,
        slug: `hidden-blade-${hb.bladeName}`,
      };
    }
    if (cardType === "brotherhood") {
      return {
        tag: `BROTHERHOOD DOSSIER // ${brh.id}`,
        badge: brh.organizationType.toUpperCase(),
        accent: "#B91C1C",
        title: brh.brotherhoodName,
        subtitle: `${brh.colourScheme} · ${brh.leadershipStructure}`,
        tiles: [
          ["SYMBOL", brh.symbol],
          ["FOUNDER ARCHETYPE", brh.founderArchetype],
          ["PHILOSOPHY", brh.philosophy],
          ["TRADITIONS", brh.internalTraditions],
          ["RIVAL ORDER", brh.rivalOrganization],
        ],
        summaryLabel: "FICTIONAL ORGANIZATION LORE",
        summaryText: `${brh.lore} Notable Event: ${brh.notableEvent}`,
        slug: `brotherhood-${brh.brotherhoodName}`,
      };
    }
    if (cardType === "creed") {
      return {
        tag: `CREED ARCHIVE // ${crd.id}`,
        badge: crd.rarity.name.toUpperCase(),
        accent: "#D4AF37",
        title: crd.creedName,
        subtitle: crd.mainPrinciple,
        tiles: [
          ["CORE BELIEF", crd.coreBelief],
          ["MOTIVATION", crd.personalMotivation],
          ["MORAL CONFLICT", crd.moralConflict],
          ["SYMBOL", crd.symbolicRepresentation],
          ["ORIGIN", crd.historicalOrigin],
        ],
        summaryLabel: "ORIGINAL QUOTE & INTERPRETATION",
        summaryText: `${crd.originalQuote} — ${crd.philosophy} ${crd.personalInterpretation}`,
        slug: `creed-${crd.creedName}`,
      };
    }
    if (cardType === "mission") {
      return {
        tag: `MISSION BRIEF // ${msn.id}`,
        badge: msn.category.toUpperCase(),
        accent: "#DC2626",
        title: msn.missionName,
        subtitle: `${msn.location} · ${msn.era}`,
        tiles: [
          ["MISSION GIVER", msn.missionGiver],
          ["MAIN OBJECTIVE", msn.mainObjective],
          ["KEY CLUE", msn.investigationClue],
          ["COMPLICATION", msn.storyComplication],
          ["REWARD", msn.reward],
        ],
        summaryLabel: "NARRATIVE OUTCOMES & LORE",
        summaryText: `${msn.possibleOutcomes} ${msn.lore}`,
        slug: `mission-${msn.missionName}`,
      };
    }
    if (cardType === "artifact") {
      return {
        tag: `ARTIFACT RECORD // ${art.id}`,
        badge: art.rarity.name.toUpperCase(),
        accent: art.rarity.border || "#D4AF37",
        title: art.artifactName,
        subtitle: `${art.category} · ${art.era}`,
        tiles: [
          ["ORIGIN", art.origin],
          ["SYMBOL", art.symbol],
          ["PREVIOUS OWNER", art.previousOwner],
          ["PROPERTY (FICTIONAL)", art.fictionalProperties],
          ["STATUS", art.legendaryStatus],
        ],
        summaryLabel: "HISTORICAL MYSTERY & LORE",
        summaryText: `${art.appearance} ${art.lore} Mystery: ${art.historicalMystery}`,
        slug: `artifact-${art.artifactName}`,
      };
    }
    if (cardType === "assassin") {
      return {
        tag: `ASSASSIN IDENTITY // ${idn.id}`,
        badge: idn.rarity.name.toUpperCase(),
        accent: "#D4AF37",
        title: idn.fullName,
        subtitle: `"${idn.codename}" · ${idn.archetype} · ${idn.era}`,
        tiles: [
          ["RANK & AGE", `${idn.rank} · Age ${idn.age}`],
          ["OCCUPATION", idn.occupation],
          ["PERSONALITY", idn.personality],
          ["SKILLS", (idn.skills || []).join(" · ")],
          ["ORIGIN", idn.origin],
        ],
        summaryLabel: "ORIGINAL BACKSTORY & PHILOSOPHY",
        summaryText: `${idn.backstory} Philosophy: "${idn.personalPhilosophy}"`,
        slug: `assassin-${idn.fullName}`,
      };
    }
    return {
      tag: `COMPLETE ASSASSIN DOSSIER // ${complete.id}`,
      badge: idn.rarity.name.toUpperCase(),
      accent: "#DC2626",
      title: idn.fullName,
      subtitle: `"${idn.codename}" · ${idn.archetype} · ${era.eraName}`,
      tiles: [
        ["BROTHERHOOD", brh.brotherhoodName],
        ["HIDDEN BLADE", `${hb.bladeName} (${hb.bladeType})`],
        ["CREED", crd.creedName],
        ["ACTIVE MISSION", msn.missionName],
        ["LEGENDARY ARTIFACT", art.artifactName],
      ],
      summaryLabel: "ANIMUS ARCHIVE SUMMARY",
      summaryText: `${idn.backstory} Quote: ${crd.originalQuote}`,
      slug: `complete-${idn.fullName}`,
    };
  }

  async function exportCardPng(cardType, complete, artSrc, options) {
    if (!complete || !complete.identity) return { ok: false, message: "No profile to export." };
    const allowFallback = Boolean(options && options.allowPlaceholderFallback);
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
      loaded = await loadArtSafely(window.AcImageGenerator.DEFAULT_PLACEHOLDER);
    }

    try {
      const desc = buildDescriptor(cardType || "complete", complete);
      const W = 900, H = 1280;
      const canvas = document.createElement("canvas");
      canvas.width = W;
      canvas.height = H;
      const ctx = canvas.getContext("2d");

      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0, "#171418");
      bg.addColorStop(1, "#09080A");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = "rgba(212, 175, 55, 0.08)";
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
      for (let y = 0; y < H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

      ctx.strokeStyle = desc.accent || "#D4AF37";
      ctx.lineWidth = 6;
      ctx.strokeRect(20, 20, W - 40, H - 40);
      ctx.strokeStyle = "#7F1D1D";
      ctx.lineWidth = 2;
      ctx.strokeRect(32, 32, W - 64, H - 64);

      ctx.fillStyle = "#F87171";
      ctx.font = "bold 19px monospace";
      ctx.fillText(desc.tag, 54, 78);
      ctx.fillStyle = "#F5D76E";
      ctx.textAlign = "right";
      ctx.fillText(desc.badge, W - 54, 78);
      ctx.textAlign = "left";

      ctx.fillStyle = "#FFFFFF";
      ctx.font = "bold 36px sans-serif";
      ctx.fillText(wrapLines(ctx, desc.title, W - 108, 1)[0] || desc.title, 54, 134);
      ctx.fillStyle = "#F5D76E";
      ctx.font = "bold 19px monospace";
      ctx.fillText(wrapLines(ctx, desc.subtitle, W - 108, 1)[0] || desc.subtitle, 54, 170);

      const artX = 54, artY = 198, artSize = 370;
      ctx.fillStyle = "#0F0D11";
      ctx.fillRect(artX, artY, artSize, artSize);
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 3;
      ctx.strokeRect(artX, artY, artSize, artSize);

      const img = loaded.img;
      const scale = Math.min((artSize - 16) / (img.width || 1), (artSize - 16) / (img.height || 1));
      const dw = (img.width || artSize) * scale;
      const dh = (img.height || artSize) * scale;
      ctx.drawImage(img, artX + (artSize - dw) / 2, artY + (artSize - dh) / 2, dw, dh);

      const colX = 452, colW = W - colX - 54;
      let ty = artY;
      desc.tiles.forEach(([lbl, val]) => {
        ctx.fillStyle = "#1F1A1D";
        ctx.fillRect(colX, ty, colW, 66);
        ctx.strokeStyle = "#7F1D1D";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(colX, ty, colW, 66);
        ctx.fillStyle = "#F87171";
        ctx.font = "bold 12px monospace";
        ctx.fillText(lbl, colX + 12, ty + 21);
        ctx.fillStyle = "#F3F4F6";
        ctx.font = "16px sans-serif";
        ctx.fillText(wrapLines(ctx, val, colW - 24, 1)[0] || val, colX + 12, ty + 47);
        ty += 76;
      });

      const boxY = 600;
      ctx.fillStyle = "#181417";
      ctx.fillRect(54, boxY, W - 108, 540);
      ctx.strokeStyle = "#D4AF37";
      ctx.lineWidth = 2;
      ctx.strokeRect(54, boxY, W - 108, 540);

      ctx.fillStyle = "#F5D76E";
      ctx.font = "bold 16px monospace";
      ctx.fillText(desc.summaryLabel, 74, boxY + 38);
      ctx.fillStyle = "#E5E7EB";
      ctx.font = "19px sans-serif";
      wrapLines(ctx, desc.summaryText, W - 148, 12).forEach((ln, i) => ctx.fillText(ln, 74, boxY + 78 + i * 32));

      ctx.fillStyle = "#9CA3AF";
      ctx.font = "13px monospace";
      ctx.textAlign = "center";
      ctx.fillText("UNOFFICIAL FAN-MADE CONCEPT GENERATOR · NOT AFFILIATED WITH UBISOFT", W / 2, H - 82);
      ctx.fillStyle = "#D4AF37";
      ctx.font = "bold 17px monospace";
      ctx.fillText("ASSASSIN'S CREED RNG v1.0.0  ◆  RNGHUB  ◆  CONTZ104 · STARLESS STUDIO", W / 2, H - 48);
      ctx.textAlign = "left";

      const slug = desc.slug.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
      triggerDownload(canvas, `ac-rng-${slug || complete.id}.png`);
      return { ok: true };
    } finally {
      if (loaded && loaded.cleanup) loaded.cleanup();
    }
  }

  function printPdf() {
    if (typeof window.print === "function") window.print();
  }

  window.AcExport = { exportCardPng, printPdf };
})(window, document);
