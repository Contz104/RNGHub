/**
 * BOSS RNG — Collectible Boss Profile Card & Encounter Report Export (PNG Canvas + Print PDF)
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

  function triggerDownload(canvas, filename) {
    try {
      const dataUrl = canvas.toDataURL("image/png");
      const a = window.document.createElement("a");
      a.download = filename;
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

  async function exportBossCardPng(boss, artSrc, options) {
    if (!boss) return { ok: false, message: "No boss generated yet." };
    const opts = options || {};
    const imgRes = await loadImageSafe(artSrc);
    if (imgRes.corsBlocked && !opts.allowPlaceholderFallback) {
      return {
        ok: false,
        corsBlocked: true,
        message:
          "Remote AI image blocked direct PNG canvas export (CORS). Use PRINT / SAVE PDF (includes AI artwork), upload a local image, or export PNG with the default placeholder.",
      };
    }

    const W = 900;
    const H = 1280;
    const canvas = window.document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const rarColor = (boss.rarity && boss.rarity.color) || "#D4AF37";
    const elemColor = boss.elementColor || "#C084FC";

    ctx.fillStyle = "#09070F";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(192, 132, 252, 0.08)";
    for (let x = 0; x <= W; x += 30) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y <= H; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    ctx.strokeStyle = rarColor;
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, W - 40, H - 40);
    ctx.strokeStyle = "#3E2A63";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, W - 60, H - 60);

    // Top bar
    ctx.fillStyle = "#C084FC";
    ctx.font = "bold 15px monospace";
    ctx.fillText(`BOSS RNG // ${boss.id}  ·  LV. ${boss.level}`, 54, 70);

    const rTxt = String(boss.rarity.name || "COMMON").toUpperCase();
    const rkTxt = String(boss.rank.name || "RANK C").toUpperCase();
    ctx.font = "bold 14px monospace";
    const rW = ctx.measureText(rTxt).width + 24;
    const rkW = ctx.measureText(rkTxt).width + 24;

    ctx.fillStyle = "#1A1228";
    ctx.fillRect(W - 54 - rW, 48, rW, 30);
    ctx.strokeStyle = rarColor;
    ctx.strokeRect(W - 54 - rW, 48, rW, 30);
    ctx.fillStyle = rarColor;
    ctx.fillText(rTxt, W - 54 - rW + 12, 68);

    ctx.fillStyle = "#141022";
    ctx.fillRect(W - 64 - rW - rkW, 48, rkW, 30);
    ctx.strokeStyle = "#D4AF37";
    ctx.strokeRect(W - 64 - rW - rkW, 48, rkW, 30);
    ctx.fillStyle = "#F5D76E";
    ctx.fillText(rkTxt, W - 64 - rW - rkW + 12, 68);

    // Name & Title
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 34px monospace";
    ctx.fillText(boss.name, 54, 122);
    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 17px monospace";
    ctx.fillText(`${boss.title}  ◆  ${boss.bossType}  ◆  ${boss.element}`, 54, 154);

    // Art + Core Stats
    const topY = 180;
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
      ctx.fillText("BOSS ARTWORK", 122, topY + 140);
    }

    const rx = 54 + artSize + 24;
    const rw = W - 54 - rx;
    ctx.fillStyle = "#130E20";
    ctx.fillRect(rx, topY, rw, artSize);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(rx, topY, rw, artSize);

    const meta = [
      ["SPECIES & SIZE", `${boss.species} (${boss.sizeCategory})`],
      ["RPG STATS", `HP ${boss.stats.hp}  |  DEF ${boss.stats.defense}  |  SPD ${boss.stats.speed}  |  PWR ${boss.stats.power}`],
      ["WEAKNESSES", boss.weaknesses],
      ["RESISTANCES", boss.resistances],
      ["HABITAT", boss.habitat],
      ["PHASES", `${(boss.phases || []).length} Battle Phase(s)`],
    ];
    let sy = topY + 25;
    meta.forEach(([k, v]) => {
      ctx.fillStyle = "#C084FC";
      ctx.font = "bold 12px monospace";
      ctx.fillText(k, rx + 16, sy);
      ctx.fillStyle = "#F3F0FA";
      ctx.font = "13px monospace";
      const ln = wrapLines(ctx, v, rw - 32, 1);
      ctx.fillText(ln[0] || "", rx + 16, sy + 18);
      sy += 42;
    });

    // Signature Abilities Box
    const abY = topY + artSize + 22;
    const abH = 260;
    ctx.fillStyle = "#130E20";
    ctx.fillRect(54, abY, W - 108, abH);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, abY, W - 108, abH);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText("SIGNATURE ABILITIES & COUNTERPLAY", 72, abY + 30);

    let ay = abY + 60;
    (boss.abilities || []).slice(0, 4).forEach((ab) => {
      ctx.fillStyle = "#F5D76E";
      ctx.font = "bold 13px monospace";
      ctx.fillText(`▸ ${ab.name} [${ab.category} · ${ab.cooldownCategory}]`, 72, ay);
      ctx.fillStyle = "#DDD6EA";
      ctx.font = "12px monospace";
      const lns = wrapLines(ctx, `${ab.rpgEffect} Hint: ${ab.counterplayHint}`, W - 156, 2);
      lns.forEach((l, i) => ctx.fillText(l, 86, ay + 16 + i * 15));
      ay += 48;
    });

    // Lore & Loot Box
    const loreY = abY + abH + 22;
    const loreH = 340;
    ctx.fillStyle = "#130E20";
    ctx.fillRect(54, loreY, W - 108, loreH);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, loreY, W - 108, loreH);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText("BACKSTORY, TRAITS & LOOT REWARDS", 72, loreY + 30);

    const blocks = [
      ["BACKSTORY", `${boss.backstory} ${boss.origin}`],
      ["MOTIVATION", boss.motivation],
      ["TRAITS", (boss.specialTraits || []).join(" · ")],
      ["LOOT REWARDS", boss.lootRewards],
    ];
    let ly = loreY + 60;
    blocks.forEach(([k, v]) => {
      ctx.fillStyle = "#C084FC";
      ctx.font = "bold 12px monospace";
      ctx.fillText(`▸ ${k}:`, 72, ly);
      ctx.fillStyle = "#EFEAF8";
      ctx.font = "13px monospace";
      const lns = wrapLines(ctx, v, W - 246, 3);
      lns.forEach((l, i) => ctx.fillText(l, 192, ly + i * 18));
      ly += 66;
    });

    ctx.fillStyle = "#A78BFA";
    ctx.font = "bold 14px monospace";
    const foot = "RNGHUB  ◆  BOSS RNG v1.0.0  ◆  CONTZ104 · STARLESS STUDIO";
    ctx.fillText(foot, (W - ctx.measureText(foot).width) / 2, H - 52);

    const slug = String(boss.name || "boss").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 36);
    return triggerDownload(canvas, `${slug || "boss"}-profile-card.png`);
  }

  async function exportEncounterReportPng(encounter) {
    if (!encounter || !encounter.boss || !encounter.arena) {
      return { ok: false, message: "Generate a Boss Encounter first." };
    }

    const W = 900;
    const H = 1280;
    const canvas = window.document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    ctx.fillStyle = "#09070F";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "#D4AF37";
    ctx.lineWidth = 4;
    ctx.strokeRect(20, 20, W - 40, H - 40);
    ctx.strokeStyle = "#3E2A63";
    ctx.lineWidth = 2;
    ctx.strokeRect(30, 30, W - 60, H - 60);

    ctx.fillStyle = "#F5D76E";
    ctx.font = "bold 16px monospace";
    ctx.fillText(`BOSS ENCOUNTER REPORT // ${encounter.id}  [${encounter.difficultyPreset.toUpperCase()}]`, 54, 72);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 30px monospace";
    ctx.fillText(encounter.name.slice(0, 42), 54, 118);

    ctx.fillStyle = "#C084FC";
    ctx.font = "bold 16px monospace";
    ctx.fillText(`${encounter.difficultyRating}  ◆  Arena: ${encounter.arena.name}`, 54, 148);

    const sections = [
      ["ENCOUNTER INTRODUCTION", encounter.encounterIntro],
      ["BOSS TELEMETRY", `${encounter.boss.name} (${encounter.boss.bossType} · ${encounter.boss.element}) — HP ${encounter.boss.stats.hp} | DEF ${encounter.boss.stats.defense} | SPD ${encounter.boss.stats.speed} | PWR ${encounter.boss.stats.power}`],
      ["BATTLE CONDITIONS", encounter.battleConditions],
      ["ARENA MECHANIC", `${encounter.arena.terrainCharacteristics}. ${encounter.arena.specialMechanic}`],
      ["PHASES", encounter.boss.phases.map((p) => `${p.phaseName} (${p.difficultyModifier})`).join("  |  ")],
      ["VICTORY CONDITIONS", encounter.victoryConditions],
      ["DEFEAT OUTCOME", encounter.defeatOutcome],
      ["REWARDS", encounter.rewards],
      ["POST-BATTLE STORY EVENT", encounter.postBattleStory],
    ];

    let y = 196;
    sections.forEach(([title, body]) => {
      ctx.fillStyle = "#130E20";
      ctx.fillRect(54, y, W - 108, 96);
      ctx.strokeStyle = "#3E2A63";
      ctx.strokeRect(54, y, W - 108, 96);
      ctx.fillStyle = "#D4AF37";
      ctx.font = "bold 13px monospace";
      ctx.fillText(title, 70, y + 24);
      ctx.fillStyle = "#EFEAF8";
      ctx.font = "13px monospace";
      const lns = wrapLines(ctx, body, W - 140, 3);
      lns.forEach((l, i) => ctx.fillText(l, 70, y + 46 + i * 18));
      y += 108;
    });

    ctx.fillStyle = "#A78BFA";
    ctx.font = "bold 14px monospace";
    const foot = "RNGHUB  ◆  BOSS RNG ENCOUNTER REPORT  ◆  CONTZ104 · STARLESS STUDIO";
    ctx.fillText(foot, (W - ctx.measureText(foot).width) / 2, H - 52);

    const slug = String(encounter.boss.name || "encounter").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 32);
    return triggerDownload(canvas, `${slug}-encounter-report.png`);
  }

  function printPdf() {
    window.print();
  }

  window.BossExport = {
    exportBossCardPng,
    exportEncounterReportPng,
    printPdf,
  };
})(window);
