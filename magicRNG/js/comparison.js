/**
 * MAGIC RNG — Neutral Side-by-Side Magic Comparison
 * Compares two Magic profiles across Name, Category, Element, Rank, Rarity,
 * Strengths, Weaknesses, Special Properties, and Mastery Level.
 * Highlights Similarities & Differences without declaring a universal winner.
 */
(function (window) {
  "use strict";

  function compareMagic(magicA, magicB) {
    if (!magicA || !magicB) return null;

    const rows = [
      { label: "Magic Name", a: magicA.name, b: magicB.name },
      { label: "Category", a: magicA.category, b: magicB.category },
      { label: "Element", a: magicA.element, b: magicB.element },
      { label: "Rank", a: magicA.rank.name, b: magicB.rank.name },
      { label: "Rarity", a: magicA.rarity.name, b: magicB.rarity.name },
      { label: "Mastery Level", a: magicA.masteryLevel, b: magicB.masteryLevel },
      { label: "Special Properties", a: (magicA.specialProperties || []).join(" · "), b: (magicB.specialProperties || []).join(" · ") },
      { label: "Strengths", a: (magicA.strengths || []).join(" · "), b: (magicB.strengths || []).join(" · ") },
      { label: "Weaknesses", a: (magicA.weaknesses || []).join(" · "), b: (magicB.weaknesses || []).join(" · ") },
    ];

    const similarities = [];
    const differences = [];

    if (magicA.category === magicB.category) {
      similarities.push(`Both belong to the ${magicA.category} discipline.`);
    } else {
      differences.push(`Different categories: ${magicA.category} vs ${magicB.category}.`);
    }

    if (magicA.element === magicB.element) {
      similarities.push(`Both draw upon ${magicA.element} elemental resonance.`);
    } else {
      differences.push(`Contrasting elemental affinities: ${magicA.element} vs ${magicB.element}.`);
    }

    if (magicA.rank.name === magicB.rank.name) {
      similarities.push(`Both operate at the same mastery tier (${magicA.rank.name} — ${magicA.masteryLevel}).`);
    } else {
      differences.push(`Different rank tiers: ${magicA.rank.name} (${magicA.masteryLevel}) vs ${magicB.rank.name} (${magicB.masteryLevel}).`);
    }

    if (magicA.rarity.name === magicB.rarity.name) {
      similarities.push(`Equal archive rarity (${magicA.rarity.name}).`);
    } else {
      differences.push(`Rarity contrast: ${magicA.rarity.name} vs ${magicB.rarity.name}.`);
    }

    if (similarities.length === 0) {
      similarities.push("Both are structured fictional magical arts governed by clear RPG trade-offs and limitations.");
    }

    const note =
      "Neither magic discipline is universally superior—each shines in distinct fantasy RPG roles, environments, and narrative encounters.";

    return {
      magicA,
      magicB,
      rows,
      similarities,
      differences,
      note,
    };
  }

  window.MagicComparison = {
    compareMagic,
  };
})(window);
