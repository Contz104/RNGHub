/**
 * BACKSTORY RNG — Character Profile Card (PNG Canvas) & Backstory Document (Print PDF)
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

  async function exportProfileCardPng(character, artSrc, options) {
    if (!character) return { ok: false, message: "No character generated yet." };
    const opts = options || {};
    const imgRes = await loadImageSafe(artSrc);
    if (imgRes.corsBlocked && !opts.allowPlaceholderFallback) {
      return {
        ok: false,
        corsBlocked: true,
        message:
          "Remote AI portrait blocked direct PNG canvas export (CORS). Use PRINT / SAVE PDF (includes AI portrait), upload a local image, or export PNG using the default placeholder.",
      };
    }

    const W = 900;
    const H = 1280;
    const canvas = window.document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    const rarColor = (character.rarity && character.rarity.color) || "#D4AF37";
    const idn = character.identity;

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

    // Header
    ctx.fillStyle = "#C084FC";
    ctx.font = "bold 15px monospace";
    ctx.fillText(`BACKSTORY RNG // ${character.id}  ·  ${idn.worldSetting.toUpperCase()}`, 54, 70);

    const rTxt = String(character.rarity.name || "COMMON").toUpperCase();
    ctx.font = "bold 14px monospace";
    const rW = ctx.measureText(rTxt).width + 24;
    ctx.fillStyle = "#1A1228";
    ctx.fillRect(W - 54 - rW, 48, rW, 30);
    ctx.strokeStyle = rarColor;
    ctx.strokeRect(W - 54 - rW, 48, rW, 30);
    ctx.fillStyle = rarColor;
    ctx.fillText(rTxt, W - 54 - rW + 12, 68);

    // Name, Nickname & Title
    ctx.fillStyle = "#FFFFFF";
    ctx.font = "bold 34px monospace";
    ctx.fillText(idn.name, 54, 122);
    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 17px monospace";
    ctx.fillText(`"${idn.nickname}"  ◆  ${idn.title}`, 54, 154);

    // Portrait + Core Profile
    const topY = 180;
    const artSize = 270;
    ctx.fillStyle = "#120D1D";
    ctx.fillRect(54, topY, artSize, artSize);
    ctx.strokeStyle = rarColor;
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
      ctx.fillText("CHARACTER PORTRAIT", 96, topY + 140);
    }

    const rx = 54 + artSize + 24;
    const rw = W - 54 - rx;
    ctx.fillStyle = "#130E20";
    ctx.fillRect(rx, topY, rw, artSize);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(rx, topY, rw, artSize);

    const meta = [
      ["SPECIES & AGE", `${idn.species} · ${idn.ageCategory}`],
      ["ORIGIN", `${character.origin.preset} (${character.origin.birthplace}, ${character.origin.homeland})`],
      ["OCCUPATION", `${idn.occupation} (${idn.alignment})`],
      ["PERSONALITY", character.personality.mainPersonality],
      ["MAIN MOTIVATION", character.personality.primaryMotivation],
      ["CHARACTER ARC", `${character.arc.preset} → ${character.arc.endingType}`],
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

    // Biography Excerpt Box
    const bioY = topY + artSize + 22;
    const bioH = 320;
    ctx.fillStyle = "#130E20";
    ctx.fillRect(54, bioY, W - 108, bioH);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, bioY, W - 108, bioH);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText(`CHARACTER CHRONICLE (${character.writingStyle.toUpperCase()})`, 72, bioY + 32);

    ctx.fillStyle = "#EFEAF8";
    ctx.font = "14px monospace";
    const bioLns = wrapLines(ctx, String(character.narrative || "").replace(/\n+/g, " "), W - 144, 12);
    bioLns.forEach((l, i) => ctx.fillText(l, 72, bioY + 62 + i * 21));

    // Conflict, Secret & Ending Box
    const botY = bioY + bioH + 22;
    const botH = 290;
    ctx.fillStyle = "#130E20";
    ctx.fillRect(54, botY, W - 108, botH);
    ctx.strokeStyle = "#3E2A63";
    ctx.strokeRect(54, botY, W - 108, botH);

    ctx.fillStyle = "#D4AF37";
    ctx.font = "bold 16px monospace";
    ctx.fillText("CONFLICT, SECRET & POSSIBLE ENDING", 72, botY + 32);

    const blocks = [
      ["CONFLICT", `${character.conflict.conflictName}: ${character.conflict.mainCause}`],
      ["SECRET", `${character.secret.secretCategory} — ${character.secret.hiddenSecret}`],
      ["ENDING", `${character.arc.endingType}: ${character.arc.finalOutcome}`],
    ];
    let by = botY + 64;
    blocks.forEach(([k, v]) => {
      ctx.fillStyle = "#C084FC";
      ctx.font = "bold 13px monospace";
      ctx.fillText(`▸ ${k}:`, 72, by);
      ctx.fillStyle = "#EFEAF8";
      ctx.font = "13px monospace";
      const lns = wrapLines(ctx, v, W - 236, 3);
      lns.forEach((l, i) => ctx.fillText(l, 184, by + i * 19));
      by += 72;
    });

    // Footer Credit
    ctx.fillStyle = "#A78BFA";
    ctx.font = "bold 14px monospace";
    const foot = "RNGHUB  ◆  BACKSTORY RNG v1.0.0  ◆  CONTZ104 · STARLESS STUDIO";
    ctx.fillText(foot, (W - ctx.measureText(foot).width) / 2, H - 52);

    try {
      const dataUrl = canvas.toDataURL("image/png");
      const slug = String(idn.name || "character").toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 36);
      const a = window.document.createElement("a");
      a.download = `${slug || "character"}-profile-card.png`;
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

  function printBackstoryPdf() {
    window.print();
  }

  window.BackstoryExport = {
    exportProfileCardPng,
    printBackstoryPdf,
  };
})(window);
