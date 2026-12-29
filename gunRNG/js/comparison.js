/**
 * GUN RNG — Neutral Side-by-Side Fictional Equipment Comparison
 * Highlights similarities and differences without declaring a universal winner.
 */
(function (window) {
  "use strict";

  const ATTR_DEFS = window.GunGenerator.ATTR_DEFS;

  function compareEquipment(eqA, eqB) {
    if (!eqA || !eqB) return null;

    const attrSummary = (e) =>
      ATTR_DEFS.map((d) => `${d.label.split(" ")[0]} ${e.attributes[d.key]}`).join(" · ") +
      ` · Range: ${e.attributes.rangeClass}`;

    const rows = [
      { label: "Equipment Name", a: eqA.name, b: eqB.name },
      { label: "Category", a: `${eqA.equipmentType} (${eqA.categoryGroup})`, b: `${eqB.equipmentType} (${eqB.categoryGroup})` },
      { label: "Rarity", a: eqA.rarity.name, b: eqB.rarity.name },
      { label: "Power Rank", a: eqA.rank.name, b: eqB.rank.name },
      { label: "Energy Type", a: eqA.energyType, b: eqB.energyType },
      { label: "RPG Attributes", a: attrSummary(eqA), b: attrSummary(eqB) },
      { label: "Special Ability", a: `${eqA.ability.name} (${eqA.ability.category})`, b: `${eqB.ability.name} (${eqB.ability.category})` },
      { label: "Strengths", a: eqA.strengths, b: eqB.strengths },
      { label: "Weaknesses", a: eqA.weaknesses, b: eqB.weaknesses },
      { label: "Visual Theme", a: `${eqA.designTheme} (${eqA.mainColour} / ${eqA.secondaryColour})`, b: `${eqB.designTheme} (${eqB.mainColour} / ${eqB.secondaryColour})` },
    ];

    const similarities = [];
    const differences = [];

    if (eqA.categoryGroup === eqB.categoryGroup) similarities.push(`Both belong to the ${eqA.categoryGroup} class.`);
    else differences.push(`Different equipment classes: ${eqA.categoryGroup} vs ${eqB.categoryGroup}.`);

    if (eqA.energyType === eqB.energyType) similarities.push(`Both channel ${eqA.energyType} fictional energy.`);
    else differences.push(`Contrasting energy types: ${eqA.energyType} vs ${eqB.energyType}.`);

    if (eqA.rank.name === eqB.rank.name) similarities.push(`Equal RPG rank tier (${eqA.rank.name}).`);
    else differences.push(`Rank difference: ${eqA.rank.name} vs ${eqB.rank.name}.`);

    if (similarities.length === 0) {
      similarities.push("Both are imaginative RPG energy devices balanced by abstract cooldowns and thematic trade-offs.");
    }

    const note =
      "Neither piece of equipment is universally superior—each fills a distinct fantasy/sci-fi RPG role and visual aesthetic.";

    return {
      eqA,
      eqB,
      rows,
      similarities,
      differences,
      note,
    };
  }

  window.GunComparison = {
    compareEquipment,
  };
})(window);
