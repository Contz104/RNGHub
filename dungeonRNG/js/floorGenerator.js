/**
 * DUNGEON RNG — Multi-Floor Structure Generator
 * Builds 2–6 coherent floors with distinct themes, depth measurements, and room lists.
 */
(function (window) {
  "use strict";

  const DATA = window.DungeonData;
  const ROOM_GEN = window.DungeonRoomGenerator;

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function generateFloors(totalFloors, context) {
    const count = Math.max(2, Math.min(6, Number(totalFloors) || 3));
    const themes = DATA.STRUCTURE.floorThemes;
    const floors = [];

    for (let i = 0; i < count; i += 1) {
      const themeIdx = i === count - 1
        ? themes.length - 1
        : Math.min(i, themes.length - 2);
      const theme = themes[themeIdx];
      const depthMeters = (i + 1) * randInt(18, 32);
      const rooms = ROOM_GEN.generateFloorRooms(i, count, context);
      const hiddenCount = rooms.filter((r) => r.isHidden).length;

      floors.push({
        floorNumber: i + 1,
        name: `Floor ${i + 1}: ${theme.name}`,
        theme: theme.name,
        depth: `${depthMeters}m below surface`,
        description: `${theme.desc} (${context.environment.lighting}).`,
        connectionToNext: i < count - 1 ? pick(DATA.STRUCTURE.connections) : "Terminus — Leads to Exit Plinth",
        roomCount: rooms.length,
        hiddenRoomCount: hiddenCount,
        rooms,
      });
    }

    return floors;
  }

  window.DungeonFloorGenerator = {
    generateFloors,
  };
})(window);
