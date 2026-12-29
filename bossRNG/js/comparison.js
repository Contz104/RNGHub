/**
 * BOSS RNG — Neutral Side-by-Side Boss Comparison Engine
 * Compares two Boss profiles across identity, stats, abilities, phases,
 * strengths, weaknesses, and resistances without declaring a universal winner.
 */
(function (window) {
  "use strict";

  function compareBosses(bossA, bossB) {
    if (!bossA || !bossB) return null;

    const pA = Array.isArray(bossA.phases) ? bossA.phases.length : 1;
    const pB = Array.isArray(bossB.phases) ? bossB.phases.length : 1;
    const abA = Array.isArray(bossA.abilities) ? bossA.abilities.length : 0;
    const abB = Array.isArray(bossB.abilities) ? bossB.abilities.length : 0;

    const rows = [
      { label: "Name & Title", a: `${bossA.name} — ${bossA.title}`, b: `${bossB.name} — ${bossB.title}` },
      { label: "Boss Type", a: `${bossA.bossType} (${bossA.species})`, b: `${bossB.bossType} (${bossB.species})` },
      { label: "Rarity", a: bossA.rarity.name, b: bossB.rarity.name },
      { label: "Threat Rank", a: `${bossA.rank.name} (Lv. ${bossA.level})`, b: `${bossB.rank.name} (Lv. ${bossB.level})` },
      { label: "Element", a: bossA.element, b: bossB.element },
      { label: "RPG Stats", a: `HP ${bossA.stats.hp} · DEF ${bossA.stats.defense} · SPD ${bossA.stats.speed} · PWR ${bossA.stats.power}`, b: `HP ${bossB.stats.hp} · DEF ${bossB.stats.defense} · SPD ${bossB.stats.speed} · PWR ${bossB.stats.power}` },
      { label: "Abilities", a: `${abA} Abilities (Sig: ${bossA.signatureAbility})`, b: `${abB} Abilities (Sig: ${bossB.signatureAbility})` },
      { label: "Phase Count", a: `${pA} Battle Phase(s)`, b: `${pB} Battle Phase(s)` },
      { label: "Strengths / Traits", a: (bossA.specialTraits || []).join(" · "), b: (bossB.specialTraits || []).join(" · ") },
      { label: "Weaknesses", a: bossA.weaknesses, b: bossB.weaknesses },
      { label: "Resistances", a: bossA.resistances, b: bossB.resistances },
    ];

    const similarities = [];
    const differences = [];

    if (bossA.bossType === bossB.bossType) similarities.push(`Both serve as ${bossA.bossType} encounters.`);
    else differences.push(`Distinct encounter roles: ${bossA.bossType} vs ${bossB.bossType}.`);

    if (bossA.element === bossB.element) similarities.push(`Both wield ${bossA.element} elemental resonance.`);
    else differences.push(`Contrasting elemental affinities: ${bossA.element} vs ${bossB.element}.`);

    if (bossA.rank.name === bossB.rank.name) similarities.push(`Equal Threat Rank classification (${bossA.rank.name}).`);
    else differences.push(`Threat Rank contrast: ${bossA.rank.name} vs ${bossB.rank.name}.`);

    if (pA === pB) similarities.push(`Both encounters unfold across ${pA} phase(s).`);
    else differences.push(`Encounter pacing differs: ${pA} phase(s) vs ${pB} phase(s).`);

    if (similarities.length === 0) {
      similarities.push("Both are designed as structured RPG encounters with clear counterplay and telegraphed phases.");
    }

    const note =
      "Neither boss is universally superior—each delivers a distinct fantasy RPG challenge depending on party composition, arena mechanics, and campaign pacing.";

    return {
      bossA,
      bossB,
      rows,
      similarities,
      differences,
      note,
    };
  }

  window.BossComparison = {
    compareBosses,
  };
})(window);
