/**
 * WEAPON RNG — Balanced Side-by-Side Weapon Comparison
 * Compares two fictional RPG weapons across Rarity, Rank, Statistics, Abilities,
 * Elemental Affinity & Unique Traits without declaring either universally superior.
 */
(function (window) {
  "use strict";

  const STAT_DEFS = window.WeaponGenerator.STAT_DEFS;

  function compareWeapons(weaponA, weaponB) {
    if (!weaponA || !weaponB) return null;

    const statRows = STAT_DEFS.map((def) => {
      const a = Number((weaponA.stats && weaponA.stats[def.key]) || 0);
      const b = Number((weaponB.stats && weaponB.stats[def.key]) || 0);
      const diff = a - b;
      return {
        key: def.key,
        label: def.label,
        max: def.max,
        a,
        b,
        diff,
        lean: diff > 4 ? "A" : diff < -4 ? "B" : "Even",
      };
    });

    const aHighlights = statRows.filter((r) => r.lean === "A").map((r) => r.label);
    const bHighlights = statRows.filter((r) => r.lean === "B").map((r) => r.label);

    const summaryA = aHighlights.length
      ? `${weaponA.identity.name} leans stronger in ${aHighlights.slice(0, 3).join(", ")} with ${weaponA.element.label} synergy (${weaponA.identity.category}).`
      : `${weaponA.identity.name} offers balanced all-around ${weaponA.element.label} handling as a ${weaponA.identity.category}.`;

    const summaryB = bHighlights.length
      ? `${weaponB.identity.name} excels in ${bHighlights.slice(0, 3).join(", ")} with ${weaponB.element.label} resonance (${weaponB.identity.category}).`
      : `${weaponB.identity.name} provides steady, adaptable ${weaponB.element.label} performance as a ${weaponB.identity.category}.`;

    const tacticalNote =
      "Both weapons serve distinct fantasy RPG roles depending on your character class, preferred combat range, and elemental matchup—neither is universally superior in every scenario.";

    return {
      weaponA,
      weaponB,
      statRows,
      summaryA,
      summaryB,
      tacticalNote,
    };
  }

  window.WeaponComparison = {
    compareWeapons,
  };
})(window);
