/**
 * CLASS RNG — Balanced Character Statistics System
 * Range: 1–100 across Strength, Agility, Intelligence, Vitality, Wisdom, Luck.
 * Influenced by class bias, race bonus, and a modest rarity bonus (never unbeatable).
 */
(function (window) {
  "use strict";

  const STAT_KEYS = [
    { key: "strength", label: "Strength", short: "STR" },
    { key: "agility", label: "Agility", short: "AGI" },
    { key: "intelligence", label: "Intelligence", short: "INT" },
    { key: "vitality", label: "Vitality", short: "VIT" },
    { key: "wisdom", label: "Wisdom", short: "WIS" },
    { key: "luck", label: "Luck", short: "LCK" },
  ];

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, Math.round(val)));
  }

  function randRange(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function generateStats(classDef, raceDef, rarityDef) {
    const bias = (classDef && classDef.statBias) || {};
    const raceBonus = (raceDef && raceDef.statBonus) || {};
    const rarityBonus = rarityDef && typeof rarityDef.bonus === "number" ? rarityDef.bonus : 0;

    const result = {};
    let total = 0;

    STAT_KEYS.forEach(({ key }) => {
      const base = 36;
      const clsVal = Number(bias[key]) || 8;
      const rcVal = Number(raceBonus[key]) || 0;
      const variance = randRange(-6, 10);
      // Modest rarity lift (+0 to +12) so Divine characters feel special without being broken
      const rareBoost = Math.round(rarityBonus * (0.6 + Math.random() * 0.4));
      const finalVal = clamp(base + clsVal + rcVal + variance + rareBoost, 1, 100);
      result[key] = finalVal;
      total += finalVal;
    });

    return {
      values: result,
      total,
      average: Math.round(total / STAT_KEYS.length),
      meta: STAT_KEYS,
    };
  }

  window.ClassRngStats = {
    keys: STAT_KEYS,
    generate: generateStats,
  };
})(window);
