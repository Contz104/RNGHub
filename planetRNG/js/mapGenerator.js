/**
 * PLANET RNG — Procedural 2D Pixel-Art Planet Map & Exploration View
 * Supports 4 switchable modes:
 *   - overview     (Planet Overview: pixel globe, bands, rings & orbiting moons)
 *   - surface      (Surface Exploration: continents, oceans, landmarks & unexplored frontier)
 *   - civilization (Civilization Map: settlements, transit arcs & capital spire)
 *   - resource     (Resource Map: mineral, precious, energy & unique deposit beacons)
 * Purely procedural worldbuilding art — not scientifically accurate cartography.
 */
(function (window) {
  "use strict";

  function makeRng(seed) {
    let s = (Number(seed) || 12345) >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }

  function getPalette(planet) {
    return (
      (planet && planet._typeObj && planet._typeObj.palette) || {
        space: "#070913",
        ocean: "#164E63",
        land: "#2F6F4E",
        high: "#D4AF37",
        accent: "#22D3EE",
        atmo: "#38BDF8",
      }
    );
  }

  function drawStarfield(ctx, W, H, rng) {
    ctx.fillStyle = "#060812";
    ctx.fillRect(0, 0, W, H);
    for (let i = 0; i < 90; i += 1) {
      const x = Math.floor(rng() * W);
      const y = Math.floor(rng() * H);
      const sz = rng() > 0.82 ? 3 : 2;
      ctx.fillStyle = rng() > 0.7 ? "#67E8F9" : rng() > 0.4 ? "#F5D76E" : "#CBD5E1";
      ctx.globalAlpha = 0.35 + rng() * 0.65;
      ctx.fillRect(x, y, sz, sz);
    }
    ctx.globalAlpha = 1;
  }

  function drawPixelTerrainGrid(ctx, W, H, planet, rng) {
    const pal = getPalette(planet);
    const isGas = planet._typeObj && planet._typeObj.group === "gas";
    const cell = 10;
    const cols = Math.ceil(W / cell);
    const rows = Math.ceil(H / cell);

    // Seed terrain blobs
    const centers = [];
    for (let i = 0; i < 7; i += 1) {
      centers.push({
        x: rng() * cols,
        y: rng() * rows,
        r: 5 + rng() * 10,
      });
    }

    for (let gy = 0; gy < rows; gy += 1) {
      for (let gx = 0; gx < cols; gx += 1) {
        if (isGas) {
          const band = Math.sin(gy * 0.48 + Math.sin(gx * 0.14) * 0.9);
          ctx.fillStyle = band > 0.45 ? pal.high : band > -0.15 ? pal.land : pal.ocean;
        } else {
          let elev = 0;
          for (let c = 0; c < centers.length; c += 1) {
            const dx = gx - centers[c].x;
            const dy = gy - centers[c].y;
            const dist = Math.sqrt(dx * dx + dy * dy);
            elev += Math.max(0, 1 - dist / centers[c].r);
          }
          elev += (rng() - 0.5) * 0.22;
          if (gy <= 2 || gy >= rows - 3) {
            ctx.fillStyle = "#CBD5E1"; // polar frost / cap tint
          } else if (elev > 1.25) {
            ctx.fillStyle = pal.high;
          } else if (elev > 0.62) {
            ctx.fillStyle = pal.land;
          } else {
            ctx.fillStyle = pal.ocean;
          }
        }
        ctx.fillRect(gx * cell, gy * cell, cell, cell);
      }
    }

    // Subtle sci-fi lat/lon scan grid
    ctx.strokeStyle = "rgba(34, 211, 238, 0.14)";
    ctx.lineWidth = 1;
    for (let x = 0; x <= W; x += 80) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y <= H; y += 60) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
  }

  function drawDiamondMarker(ctx, x, y, size, fill, stroke) {
    ctx.fillStyle = fill;
    ctx.strokeStyle = stroke || "#060812";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - size);
    ctx.lineTo(x + size, y);
    ctx.lineTo(x, y + size);
    ctx.lineTo(x - size, y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  function drawTag(ctx, x, y, text, borderColor) {
    ctx.font = "bold 11px monospace";
    const tw = ctx.measureText(text).width + 12;
    const rx = Math.max(8, Math.min(640 - tw - 8, x - tw / 2));
    const ry = Math.max(8, Math.min(360 - 24, y));
    ctx.fillStyle = "rgba(7, 9, 19, 0.88)";
    ctx.fillRect(rx, ry, tw, 18);
    ctx.strokeStyle = borderColor || "#22D3EE";
    ctx.lineWidth = 1;
    ctx.strokeRect(rx, ry, tw, 18);
    ctx.fillStyle = "#F3F0FA";
    ctx.fillText(text, rx + 6, ry + 13);
  }

  function renderPlanetMap(canvas, planet, mode) {
    if (!canvas || !planet) return [];
    const ctx = canvas.getContext("2d");
    const W = canvas.width || 640;
    const H = canvas.height || 360;
    const activeMode = mode || "overview";
    const pal = getPalette(planet);
    const rng = makeRng(planet.mapSeed || 4242);
    const legend = [];

    if (activeMode === "overview") {
      drawStarfield(ctx, W, H, rng);

      const cx = W / 2;
      const cy = H / 2;
      const R = 104;
      const hasRings =
        planet.astronomy &&
        planet.astronomy.ringSystem &&
        planet.astronomy.ringSystem !== "None Detected";

      // Back ring arc
      if (hasRings) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.24);
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 9;
        ctx.globalAlpha = 0.45;
        ctx.beginPath();
        ctx.ellipse(0, 0, R + 68, 28, 0, Math.PI, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      // Atmosphere glow
      ctx.beginPath();
      ctx.arc(cx, cy, R + 12, 0, Math.PI * 2);
      ctx.fillStyle = pal.atmo;
      ctx.globalAlpha = 0.18;
      ctx.fill();
      ctx.globalAlpha = 1;

      // Pixelated planet disc
      const pix = 6;
      const isGas = planet._typeObj && planet._typeObj.group === "gas";
      for (let py = -R; py <= R; py += pix) {
        for (let px = -R; px <= R; px += pix) {
          if (px * px + py * py <= R * R) {
            const nx = px / R;
            const ny = py / R;
            const n = Math.sin(nx * 5 + ny * 3 + (planet.mapSeed % 17)) + Math.cos(ny * 6 - nx * 2);
            let col = pal.ocean;
            if (isGas) {
              col = Math.sin(ny * 9 + nx * 1.2) > 0.25 ? pal.high : Math.sin(ny * 9) > -0.35 ? pal.land : pal.ocean;
            } else {
              col = n > 0.72 ? pal.high : n > -0.08 ? pal.land : pal.ocean;
            }
            // Night-side terminator shading on right edge
            ctx.fillStyle = col;
            ctx.fillRect(cx + px, cy + py, pix, pix);
            if (nx > 0.35) {
              ctx.fillStyle = "rgba(5, 6, 14, 0.42)";
              ctx.fillRect(cx + px, cy + py, pix, pix);
            }
          }
        }
      }

      // Crisp planet outline
      ctx.strokeStyle = pal.atmo;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.stroke();

      // Front ring arc
      if (hasRings) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(-0.24);
        ctx.strokeStyle = pal.accent;
        ctx.lineWidth = 9;
        ctx.globalAlpha = 0.78;
        ctx.beginPath();
        ctx.ellipse(0, 0, R + 68, 28, 0, 0, Math.PI);
        ctx.stroke();
        ctx.restore();
        ctx.globalAlpha = 1;
      }

      // Moons
      const moons = (planet.moons || []).slice(0, 4);
      moons.forEach((m, idx) => {
        const ang = -0.8 + idx * 1.45;
        const dist = R + 58 + idx * 20;
        const mx = Math.max(46, Math.min(W - 46, cx + Math.cos(ang) * dist));
        const my = Math.max(36, Math.min(H - 36, cy + Math.sin(ang) * (dist * 0.56)));
        ctx.fillStyle = "#E2E8F0";
        ctx.fillRect(mx - 6, my - 6, 12, 12);
        ctx.strokeStyle = "#22D3EE";
        ctx.strokeRect(mx - 6, my - 6, 12, 12);
        drawTag(ctx, mx, my + 10, m.name, "#38BDF8");
      });

      drawTag(ctx, cx, 14, `${planet.identity.name.toUpperCase()} — ORBITAL OVERVIEW`, "#D4AF37");
      legend.push(
        { color: pal.land, label: `Primary Surface: ${planet.environment.mainEnvironment}` },
        { color: pal.ocean, label: `Basin / Band: ${planet.environment.secondaryEnvironment}` },
        { color: pal.atmo, label: `Atmosphere: ${planet.astronomy.atmosphericComposition}` },
        { color: "#E2E8F0", label: `Moons Tracked: ${planet.astronomy.numberOfMoons} (${planet.astronomy.ringSystem})` }
      );
    } else if (activeMode === "surface") {
      drawPixelTerrainGrid(ctx, W, H, planet, rng);

      // Unexplored region box
      ctx.fillStyle = "rgba(38, 20, 68, 0.72)";
      ctx.fillRect(W - 190, H - 108, 174, 92);
      ctx.strokeStyle = "#C084FC";
      ctx.setLineDash([6, 4]);
      ctx.lineWidth = 2;
      ctx.strokeRect(W - 190, H - 108, 174, 92);
      ctx.setLineDash([]);
      drawTag(ctx, W - 103, H - 72, "UNEXPLORED SECTOR", "#C084FC");

      // Landmarks
      const landmarks = (planet.geography && planet.geography.majorLandmarks) || ["Prime Spire", "Horizon Crater"];
      const spots = [
        [150, 110],
        [340, 185],
        [470, 95],
      ];
      landmarks.slice(0, 3).forEach((lm, i) => {
        const [lx, ly] = spots[i];
        drawDiamondMarker(ctx, lx, ly, 8, "#F5D76E", "#09070F");
        drawTag(ctx, lx, ly + 12, lm, "#D4AF37");
      });

      drawTag(ctx, 130, 12, "CONTINENT / BASIN SURVEY", "#22D3EE");
      legend.push(
        { color: pal.land, label: `Continents: ${planet.geography.continents}` },
        { color: pal.ocean, label: `Oceans: ${planet.geography.oceans}` },
        { color: "#F5D76E", label: `Landmarks: ${landmarks.join(" · ")}` },
        { color: "#C084FC", label: `Unexplored: ${planet.geography.unexploredTerritories}` }
      );
    } else if (activeMode === "civilization") {
      drawPixelTerrainGrid(ctx, W, H, planet, rng);
      ctx.fillStyle = "rgba(6, 8, 18, 0.36)";
      ctx.fillRect(0, 0, W, H);

      const settlements = (planet.civilization && planet.civilization.mainSettlements) || ["Survey Beacon Alpha"];
      const coords = [
        [160, 120],
        [340, 210],
        [490, 125],
      ];

      // Transit arcs connecting settlements
      if (settlements.length > 1) {
        ctx.strokeStyle = "#22D3EE";
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(coords[0][0], coords[0][1]);
        for (let i = 1; i < Math.min(settlements.length, coords.length); i += 1) {
          ctx.lineTo(coords[i][0], coords[i][1]);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      }

      settlements.slice(0, 3).forEach((s, i) => {
        const [sx, sy] = coords[i];
        ctx.fillStyle = i === 0 ? "#F5D76E" : "#22D3EE";
        ctx.fillRect(sx - 8, sy - 8, 16, 16);
        ctx.strokeStyle = "#060812";
        ctx.lineWidth = 2;
        ctx.strokeRect(sx - 8, sy - 8, 16, 16);
        drawTag(ctx, sx, sy + 12, s, i === 0 ? "#D4AF37" : "#22D3EE");
      });

      drawTag(ctx, W / 2, 12, `CIVILIZATION: ${planet.civilization.name.toUpperCase()}`, "#D4AF37");
      legend.push(
        { color: "#F5D76E", label: `Capital / Primary Hub: ${settlements[0]}` },
        { color: "#22D3EE", label: `Tech Level: ${planet.civilization.technologyLevel}` },
        { color: "#C084FC", label: `Population: ${planet.civilization.populationCategory}` }
      );
    } else if (activeMode === "resource") {
      drawPixelTerrainGrid(ctx, W, H, planet, rng);
      ctx.fillStyle = "rgba(6, 8, 18, 0.4)";
      ctx.fillRect(0, 0, W, H);

      const resNodes = [
        { x: 130, y: 105, col: "#94A3B8", label: `Common: ${planet.resources.commonMinerals.split(",")[0]}` },
        { x: 460, y: 100, col: "#38BDF8", label: `Rare: ${planet.resources.rareMinerals.split(",")[0]}` },
        { x: 240, y: 240, col: "#F5D76E", label: `Precious: ${planet.resources.preciousMaterials.split(",")[0]}` },
        { x: 495, y: 245, col: "#34D399", label: `Energy: ${planet.resources.energySources}` },
        { x: 320, y: 155, col: "#C084FC", label: `Unique: ${planet.resources.uniquePlanetaryMaterials}` },
      ];

      resNodes.forEach((n) => {
        drawDiamondMarker(ctx, n.x, n.y, 9, n.col, "#060812");
        drawTag(ctx, n.x, n.y + 12, n.label, n.col);
        legend.push({ color: n.col, label: n.label });
      });

      drawTag(ctx, W / 2, 12, `RESOURCE SCAN — ${planet.resources.resourceAbundance.toUpperCase()}`, "#34D399");
    }

    return legend;
  }

  window.PlanetMapGenerator = {
    renderPlanetMap,
  };
})(window);
