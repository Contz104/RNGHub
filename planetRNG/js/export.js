/**
 * PLANET RNG — Collectible Planet Profile Card Export (PNG via Canvas + PDF via Print)
 * Includes CORS-safe Blob fetching for remote AI artwork and explicit fallback reporting.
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

  async function exportCardPng(planet, artSrc, options) {
    if (!planet) return { ok: false, message: "No planet generated yet." };
    const opts = options || {};
    const imgRes = await loadImageSafe(artSrc);
    if (imgRes.corsBlocked && !opts.allowPlaceholderFallback) {
      return {
        ok: false,
        corsBlocked: true,
        message:
          "Remote AI image blocked direct PNG canvas export (CORS). Use PRINT / SAVE PDF (renders AI art), upload a local image, or export PNG using the default placeholder.",
      };
    }

    const W = 900;
    const H = 1280;
    const canvas = window.document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const rarColor = (planet.rarity && planet.rarity.color) || "#22D3EE";

    // Deep space background & retro telemetry grid
    ctx.fillStyle = "#060812";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(34, 211, 238, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 30) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
    }
    for (let y = 0; y <= H; y += 30) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
    }

    // Outer frame
    ctx.strokeStyle = rarColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, W - 40, H - 40);
    ctx.strokeStyle = "#3E2A63";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, W - 60, H - 60);

    // Header bar
    ctx.fillStyle = "#22D3EE";
    ctx.font = "bold 15px monospace";
    ctx.fillText(`PLANET RNG // ${planet.identity.designation} (${planet.id})`, 54, 70);

    // Rarity + Rank pills
    const rTxt = String(planet.rarity.name || "COMMON").toUpperCase();
    const rkTxt = String(planet.rank.name || "RANK C").toUpperCase();
    ctx.font = "bold 14px monospace";
    const rW = ctx.measureText(rTxt).width + 24;
    const rkW = ctx.measureText(rkTxt).width + 24;

    ctx.fillStyle = "#161224";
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

    // Planet Name & Classification
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 34px monospace";
    ctx.fillText(planet.identity.name, 54, 122);
    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 17px monospace";
    ctx.fillText(`${planet.identity.classification}  ◆  "${planet.identity.nickname}"`, 54, 154);

    // Artwork + Key Telemetry Grid
    const topY = 182;
    const artSize = 290;
    ctx.fillStyle = "#0B0D1A";
    ctx.fillRect(54, topY, artSize, artSize);
    ctx.strokeStyle = "#22D3EE";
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
      ctx.fillStyle = "#22D3EE";
      ctx.font = "bold 16px monospace";
      ctx.fillText("PLANET ARTWORK", 122, topY + 148);
    }

    const rx = 54 + artSize + 24;
    const rw = W - 54 - rx;
    ctx.fillStyle = "#101222";
    ctx.fillRect(rx, topY, rw, artSize);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(rx, topY, rw, artSize);

    const tele = [
      ["HOST STAR & SYSTEM", `${planet.astronomy.starSystemName} (${planet.astronomy.hostStarType})`],
      ["MAIN ENVIRONMENT", `${planet.environment.mainEnvironment} / ${planet.environment.secondaryEnvironment}`],
      ["CLIMATE & TEMP", `${planet.environment.climateClassification} (${planet.environment.averageTemperature})`],
      ["GRAVITY & MOONS", `${planet.astronomy.gravityLevel} · ${planet.astronomy.numberOfMoons} Moons`],
      ["DOMINANT SPECIES", planet.ecosystem.dominantSpecies],
      ["CIVILIZATION STATUS", `${planet.civilization.category} — ${planet.civilization.currentStatus}`],
    ];
    let ty = topY + 26;
    tele.forEach(([k, v]) => {
      ctx.fillStyle = "#22D3EE";
      ctx.font = "bold 12px monospace";
      ctx.fillText(k, rx + 16, ty);
      ctx.fillStyle = "#F3F0FA";
      ctx.font = "14px monospace";
      const ln = wrapLines(ctx, v, rw - 32, 1);
      ctx.fillText(ln[0] || "", rx + 16, ty + 18);
      ty += 45;
    });

    // Geography & Resources Panel
    const midY = topY + artSize + 24;
    const midH = 260;
    ctx.fillStyle = "#101222";
    ctx.fillRect(54, midY, W - 108, midH);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, midY, W - 108, midH);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText("GEOGRAPHY, RESOURCES & BIOSPHERE", 72, midY + 32);

    const rows = [
      ["SURFACE OVERVIEW", planet.geography.overview],
      ["LANDMARKS", (planet.geography.majorLandmarks || []).join(" · ")],
      ["UNIQUE MATERIAL", `${planet.resources.uniquePlanetaryMaterials} (${planet.resources.resourceAbundance})`],
      ["ENERGY & MINERALS", `${planet.resources.energySources} · ${planet.resources.rareMinerals}`],
      ["APEX & BIO-TRAIT", `${planet.ecosystem.apexSpecies} — ${planet.ecosystem.uniqueBiologicalFeatures}`],
    ];
    let my = midY + 60;
    rows.forEach(([k, v]) => {
      ctx.fillStyle = "#C084FC";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`▸ ${k}:`, 72, my);
      ctx.fillStyle = "#E6E2F5";
      ctx.font = "13px monospace";
      const lns = wrapLines(ctx, v, W - 270, 2);
      lns.forEach((l, li) => ctx.fillText(l, 224, my + li * 17));
      my += 39;
    });

    // Civilization & History Panel
    const botY = midY + midH + 22;
    const botH = 380;
    ctx.fillStyle = "#101222";
    ctx.fillRect(54, botY, W - 108, botH);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, botY, W - 108, botH);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText("CIVILIZATION, PLANETARY LORE & MYSTERY", 72, botY + 32);

    const loreRows = [
      ["CIVILIZATION", `${planet.civilization.name} (${planet.civilization.technologyLevel})`],
      ["SETTLEMENTS", (planet.civilization.mainSettlements || []).join(" · ")],
      ["SHORT LORE", planet.history.shortLore],
      ["ANCIENT RUINS", planet.history.ancientRuins],
      ["PLANETARY MYSTERY", planet.history.uniquePlanetaryMystery],
      ["HIDDEN SECRET", planet.history.hiddenSecrets],
    ];
    let by = botY + 62;
    loreRows.forEach(([k, v]) => {
      ctx.fillStyle = "#22D3EE";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`▸ ${k}:`, 72, by);
      ctx.fillStyle = "#E6E2F5";
      ctx.font = "13px monospace";
      const lns = wrapLines(ctx, v, W - 260, 2);
      lns.forEach((l, li) => ctx.fillText(l, 224, by + li * 18));
      by += 51;
    });

    // Footer Credit
    ctx.fillStyle = "#94A3B8";
    ctx.font = "bold 14px monospace";
    const foot = "RNGHUB  ◆  PLANET RNG v1.0.0  ◆  CONTZ104 · STARLESS STUDIO";
    ctx.fillText(foot, (W - ctx.measureText(foot).width) / 2, H - 52);

    try {
      const dataUrl = canvas.toDataURL("image/png");
      const slug = String(planet.identity.name || "planet")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "")
        .slice(0, 36);
      const a = window.document.createElement("a");
      a.download = `${slug || "planet"}-profile-card.png`;
      a.href = dataUrl;
      window.document.body.appendChild(a);
      a.click();
      window.document.body.removeChild(a);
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

  window.PlanetExport = {
    exportCardPng,
    printPdf,
  };
})(window);
