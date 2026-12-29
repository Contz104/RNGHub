/**
 * DUNGEON RNG — Procedural 2D Pixel-Art Dungeon Map Renderer
 * Renders floor-by-floor node & corridor dungeon layouts onto HTML5 Canvas.
 * Supports: floor switching, room hit-testing (click to inspect), toggle labels,
 * discover/hide hidden rooms & secret passages, and reset display.
 */
(function (window) {
  "use strict";

  const NODE_STYLES = {
    "Entrance Hall": { fill: "#133022", stroke: "#4ADE80", text: "#4ADE80", short: "ENT" },
    "Exit Chamber": { fill: "#13293D", stroke: "#38BDF8", text: "#7DD3FC", short: "EXT" },
    "Boss Arena": { fill: "#38121D", stroke: "#F43F5E", text: "#FDA4AF", short: "BOSS" },
    "Hidden Chamber": { fill: "#291638", stroke: "#C084FC", text: "#E9D5FF", short: "HID" },
    "Treasure Room": { fill: "#33260F", stroke: "#D4AF37", text: "#F5D76E", short: "TRS" },
    "Shrine": { fill: "#2C2612", stroke: "#FDE68A", text: "#FFF7D6", short: "SHR" },
    "Puzzle Room": { fill: "#24193A", stroke: "#A855F7", text: "#D8B4FE", short: "PZL" },
    "Trap Room": { fill: "#331A16", stroke: "#F97316", text: "#FDBA74", short: "TRP" },
    "Rest Area": { fill: "#142B28", stroke: "#2DD4BF", text: "#99F6E4", short: "RST" },
    "Library": { fill: "#1E223A", stroke: "#818CF8", text: "#C7D2FE", short: "LIB" },
    "Ancient Laboratory": { fill: "#1C2930", stroke: "#67E8F9", text: "#CFFAFE", short: "LAB" },
    "Combat Room": { fill: "#211B2E", stroke: "#9B6FD4", text: "#E9E4F4", short: "CMB" },
    "Prison": { fill: "#201E28", stroke: "#94A3B8", text: "#CBD5E1", short: "PRS" },
    "Storage Room": { fill: "#231E20", stroke: "#A8A29E", text: "#D6D3D1", short: "STR" },
  };

  function getRoomRect(room, canvasW, canvasH) {
    const padX = 76;
    const padY = 66;
    const cols = 4; // gx in 0..4
    const rows = 2; // gy in 0..2
    const usableW = canvasW - padX * 2;
    const usableH = canvasH - padY * 2;
    const cx = padX + (room.gx / cols) * usableW;
    const cy = padY + (room.gy / rows) * usableH;
    const w = room.type === "Boss Arena" ? 116 : 98;
    const h = room.type === "Boss Arena" ? 64 : 54;
    return { x: Math.round(cx - w / 2), y: Math.round(cy - h / 2), w, h, cx: Math.round(cx), cy: Math.round(cy) };
  }

  function renderFloorMap(canvas, floor, options) {
    if (!canvas || !floor) return [];
    const ctx = canvas.getContext("2d");
    const W = canvas.width;
    const H = canvas.height;
    const opts = options || {};
    const showLabels = opts.showLabels !== false;
    const revealHidden = Boolean(opts.revealHidden);
    const selectedRoomId = opts.selectedRoomId || null;

    // Background grid
    ctx.fillStyle = "#0B0B0D";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(155, 111, 212, 0.08)";
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += 24) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }

    // Outer map border
    ctx.strokeStyle = "#33254B";
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, W - 8, H - 8);

    // Title watermark
    ctx.fillStyle = "#8C84A0";
    ctx.font = 'bold 12px "Courier New", monospace';
    ctx.fillText(`${floor.name.toUpperCase()}  //  ${floor.depth.toUpperCase()}`, 18, 24);

    const visibleRooms = (floor.rooms || []).filter((r) => !r.isHidden || revealHidden);
    const rectById = new Map();
    visibleRooms.forEach((r) => rectById.set(r.id, getRoomRect(r, W, H)));

    // Draw Corridors / Connections first
    const drawnEdges = new Set();
    visibleRooms.forEach((room) => {
      const a = rectById.get(room.id);
      (room.connections || []).forEach((targetId) => {
        if (!rectById.has(targetId)) return;
        const key = [room.id, targetId].sort().join("--");
        if (drawnEdges.has(key)) return;
        drawnEdges.add(key);

        const targetRoom = visibleRooms.find((r) => r.id === targetId);
        const b = rectById.get(targetId);
        const isSecret = room.isHidden || (targetRoom && targetRoom.isHidden);

        ctx.save();
        ctx.beginPath();
        if (isSecret) {
          ctx.setLineDash([6, 6]);
          ctx.strokeStyle = "#C084FC";
          ctx.lineWidth = 3;
        } else {
          ctx.strokeStyle = "#5B4A7A";
          ctx.lineWidth = 5;
        }
        // Orthogonal stepped RPG corridor
        const midX = Math.round((a.cx + b.cx) / 2);
        ctx.moveTo(a.cx, a.cy);
        ctx.lineTo(midX, a.cy);
        ctx.lineTo(midX, b.cy);
        ctx.lineTo(b.cx, b.cy);
        ctx.stroke();
        ctx.restore();
      });
    });

    // Draw Room Nodes
    const hitboxes = [];
    visibleRooms.forEach((room) => {
      const rect = rectById.get(room.id);
      const st = NODE_STYLES[room.type] || NODE_STYLES["Combat Room"];
      const isSelected = room.id === selectedRoomId;

      // Selection Halo
      if (isSelected) {
        ctx.fillStyle = "rgba(212, 175, 55, 0.24)";
        ctx.fillRect(rect.x - 6, rect.y - 6, rect.w + 12, rect.h + 12);
      }

      // Room Box
      ctx.fillStyle = st.fill;
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);

      ctx.strokeStyle = isSelected ? "#FFF7D6" : st.stroke;
      ctx.lineWidth = isSelected ? 3 : 2;
      if (room.isHidden) {
        ctx.save();
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
        ctx.restore();
      } else {
        ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);
      }

      // Room Short Tag & ID
      ctx.fillStyle = st.text;
      ctx.font = 'bold 12px "Courier New", monospace';
      ctx.textAlign = "center";
      ctx.fillText(st.short, rect.cx, rect.y + 22);

      if (showLabels) {
        ctx.fillStyle = "#EAE4F4";
        ctx.font = '10px "Courier New", monospace';
        const shortName = room.type.length > 13 ? `${room.type.slice(0, 12)}.` : room.type;
        ctx.fillText(shortName, rect.cx, rect.y + 40);
      } else {
        ctx.fillStyle = "#A69FB8";
        ctx.font = '10px "Courier New", monospace';
        ctx.fillText(room.id, rect.cx, rect.y + 40);
      }
      ctx.textAlign = "left";

      hitboxes.push({ room, rect });
    });

    // Hidden indicator note if hidden rooms exist but aren't revealed yet
    if (!revealHidden && floor.hiddenRoomCount > 0) {
      ctx.fillStyle = "#C084FC";
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.fillText(`? ${floor.hiddenRoomCount} UNDISCOVERED HIDDEN CHAMBER(S) ON THIS FLOOR`, 18, H - 14);
    } else {
      ctx.fillStyle = "#7D7690";
      ctx.font = '11px "Courier New", monospace';
      ctx.fillText("CLICK ANY ROOM NODE TO INSPECT ENCOUNTER & REWARDS", 18, H - 14);
    }

    return hitboxes;
  }

  function findRoomAtPoint(hitboxes, x, y) {
    for (let i = hitboxes.length - 1; i >= 0; i -= 1) {
      const { room, rect } = hitboxes[i];
      if (x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h) {
        return room;
      }
    }
    return null;
  }

  window.DungeonMapGenerator = {
    renderFloorMap,
    findRoomAtPoint,
  };
})(window);
