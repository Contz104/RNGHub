/**
 * BOSS RNG — Conceptual 2D Pixel-Art Boss Arena Preview (HTML5 Canvas)
 * Artistic game-environment concept visualization only.
 */
(function (window) {
  "use strict";

  function makeRng(seed) {
    let s = (Number(seed) || 98765) >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function renderArenaPreview(canvas, arena) {
    if (!canvas || !arena) return;
    const ctx = canvas.getContext("2d");
    const W = canvas.width || 640;
    const H = canvas.height || 320;
    const pal = arena.palette || { bg: "#110C1A", floor: "#221933", accent: "#D4AF37", hazard: "#F97316", obj: "#60A5FA" };
    const rng = makeRng(arena.seed || 4422);

    // Outer chamber background
    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, W, H);

    // Pixel tile floor (octagonal / stepped platform)
    const tile = 16;
    for (let y = 32; y < H - 32; y += tile) {
      for (let x = 48; x < W - 48; x += tile) {
        const dx = (x + tile / 2 - W / 2) / (W / 2 - 40);
        const dy = (y + tile / 2 - H / 2) / (H / 2 - 28);
        if (dx * dx + dy * dy <= 1.08) {
          ctx.fillStyle = (Math.floor(x / tile) + Math.floor(y / tile)) % 2 === 0 ? pal.floor : "#181128";
          ctx.fillRect(x, y, tile - 1, tile - 1);
        }
      }
    }

    // Glowing arena boundary ring
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(W / 2, H / 2, W / 2 - 52, H / 2 - 34, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Environmental hazard patches (fictional RPG floor zones)
    for (let i = 0; i < 4; i += 1) {
      const hx = 130 + Math.floor(rng() * (W - 260));
      const hy = 72 + Math.floor(rng() * (H - 144));
      ctx.fillStyle = pal.hazard;
      ctx.globalAlpha = 0.28;
      ctx.fillRect(hx - 24, hy - 16, 48, 32);
      ctx.globalAlpha = 1;
      ctx.strokeStyle = pal.hazard;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(hx - 24, hy - 16, 48, 32);
    }

    // Interactive arena objects (4 symmetric pillars / obelisks)
    const pillars = [
      [150, 96],
      [W - 150, 96],
      [150, H - 96],
      [W - 150, H - 96],
    ];
    pillars.forEach(([px, py]) => {
      ctx.fillStyle = pal.obj;
      ctx.fillRect(px - 10, py - 10, 20, 20);
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(px - 10, py - 10, 20, 20);
    });

    // Boss Sovereign Dais (center-north)
    ctx.fillStyle = "#2E1A47";
    ctx.fillRect(W / 2 - 28, 76, 56, 36);
    ctx.strokeStyle = "#F5D76E";
    ctx.lineWidth = 2;
    ctx.strokeRect(W / 2 - 28, 76, 56, 36);
    ctx.fillStyle = "#F5D76E";
    ctx.font = "bold 11px monospace";
    ctx.fillText("BOSS", W / 2 - 14, 98);

    // Challenger Entry Gate (south)
    ctx.fillStyle = "#0F3628";
    ctx.fillRect(W / 2 - 36, H - 54, 72, 22);
    ctx.strokeStyle = "#34D399";
    ctx.strokeRect(W / 2 - 36, H - 54, 72, 22);
    ctx.fillStyle = "#A7F3D0";
    ctx.fillText("ENTRY", W / 2 - 18, H - 39);

    // Title Banner
    ctx.fillStyle = "rgba(9, 7, 15, 0.88)";
    ctx.fillRect(14, 10, W - 28, 22);
    ctx.fillStyle = "#F5D76E";
    ctx.font = "bold 12px monospace";
    ctx.fillText(`ARENA CONCEPT: ${String(arena.name || "BOSS SANCTUM").toUpperCase()}  (${arena.environment})`, 24, 25);
  }

  window.BossArenaPreview = {
    renderArenaPreview,
  };
})(window);
