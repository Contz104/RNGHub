/**
 * DRAGON RNG — Neutral Side-by-Side Dragon Comparison Engine
 * Compares Species, Age, Size, Rarity, Element, Abilities, all 9 Statistics, and Power Rank.
 */
(function (window) {
  "use strict";

  const STAT_DEFS = window.DragonStatistics.STAT_DEFS;

  function compareDragons(dragonA, dragonB) {
    if (!dragonA || !dragonB) return null;

    const statRows = STAT_DEFS.map((def) => {
      const a = Number((dragonA.stats && dragonA.stats[def.key]) || 0);
      const b = Number((dragonB.stats && dragonB.stats[def.key]) || 0);
      const diff = a - b;
      return {
        key: def.key,
        label: def.label,
        max: def.max,
        a,
        b,
        diff,
        lean: diff > 5 ? "A" : diff < -5 ? "B" : "Even",
      };
    });

    const aLeads = statRows.filter((r) => r.lean === "A").map((r) => r.label);
    const bLeads = statRows.filter((r) => r.lean === "B").map((r) => r.label);

    const summaryA = aLeads.length
      ? `${dragonA.identity.name} holds an edge in ${aLeads.slice(0, 3).join(", ")} as a ${dragonA.identity.ageCategory} ${dragonA.identity.species} (${dragonA.element.label}).`
      : `${dragonA.identity.name} offers balanced ${dragonA.element.label} capabilities across the board.`;

    const summaryB = bLeads.length
      ? `${dragonB.identity.name} shines in ${bLeads.slice(0, 3).join(", ")} as a ${dragonB.identity.ageCategory} ${dragonB.identity.species} (${dragonB.element.label}).`
      : `${dragonB.identity.name} maintains steady, adaptable ${dragonB.element.label} performance.`;

    const note =
      "Both dragons excel in distinct combat environments, elemental matchups, and fantasy narratives—neither is universally superior in every encounter.";

    return {
      dragonA,
      dragonB,
      statRows,
      summaryA,
      summaryB,
      note,
    };
  }

  window.DragonComparison = {
    compareDragons,
  };
})(window);
