/**
 * DRAGON RNG — Balanced 9-Stat RPG Dragon Statistics Engine
 * Influenced by species, age, size, rarity, and independent power rank.
 */
(function (window) {
  "use strict";

  const STAT_DEFS = [
    { key: "hp", label: "HP", max: 140 },
    { key: "attack", label: "Attack", max: 140 },
    { key: "defence", label: "Defence", max: 140 },
    { key: "speed", label: "Speed", max: 140 },
    { key: "intelligence", label: "Intelligence", max: 140 },
    { key: "magic", label: "Magic", max: 140 },
    { key: "elementalPower", label: "Elemental Power", max: 140 },
    { key: "resistance", label: "Resistance", max: 140 },
    { key: "stamina", label: "Stamina", max: 140 },
  ];

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, Math.round(v)));
  }

  function generateStats(speciesObj, ageObj, sizeObj, rarityObj, rankObj) {
    const sBias = (speciesObj && speciesObj.bias) || {};
    const base = (rankObj && rankObj.statBase) || 55;
    const mult = (rarityObj && rarityObj.statMult) || 1.0;
    const ageMod = (ageObj && ageObj.statMod) || 0;
    const stats = {};

    STAT_DEFS.forEach(({ key, max }) => {
      let sizeMod = 0;
      if (key === "hp") sizeMod = (sizeObj && sizeObj.hpMod) || 0;
      if (key === "speed") sizeMod = (sizeObj && sizeObj.speedMod) || 0;
      if (key === "defence") sizeMod = (sizeObj && sizeObj.defMod) || 0;

      const jitter = randInt(-10, 10);
      const raw = (base + jitter) * (0.76 + mult * 0.24) + (sBias[key] || 0) + ageMod * 0.55 + sizeMod * 0.65;
      stats[key] = clamp(raw, 10, max);
    });

    return stats;
  }

  window.DragonStatistics = {
    STAT_DEFS,
    generateStats,
  };
})(window);
