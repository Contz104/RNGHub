/**
 * DRAGON RNG — Dragon Pair Worldbuilding Generator
 * Generates two dragons with matching or contrasting elements, relationship type,
 * shared history, tactical/elemental compatibility, and combined lore.
 * Purely fictional fantasy worldbuilding (allies, rivals, kin, co-guardians).
 */
(function (window) {
  "use strict";

  const GEN = window.DragonGenerator;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  const RELATIONSHIPS = [
    { type: "Sanctuary Co-Guardians", desc: "Share stewardship over a vast mountain or oceanic ley-line sanctuary.", score: 88 },
    { type: "Bloodline Kin (Elder & Scion)", desc: "Bound by shared ancestral flight-paths and generational training.", score: 84 },
    { type: "Sky-Territory Allies", desc: "Maintain neighboring peaks and rally together against frontier threats.", score: 81 },
    { type: "Ancient Honorable Rivals", desc: "Test each other's skill in sky-duels once every decade without malice.", score: 66 },
    { type: "Elemental Counterparts", desc: "Opposing affinities that balance local weather across a shared border.", score: 74 },
    { type: "Relic Pact Sworn Companions", desc: "Swore an ancient vow to protect twin dormant monoliths across continents.", score: 91 },
  ];

  function generatePair() {
    const d1 = GEN.generateDragon();
    const matchElem = Math.random() < 0.4;
    const d2 = GEN.generateDragon(
      matchElem ? { elementFilter: d1.element.primary.name } : {}
    );
    const rel = pick(RELATIONSHIPS);
    const sameElem = d1.element.primary.name === d2.element.primary.name;
    const compat = Math.min(99, rel.score + (sameElem ? 6 : Math.floor(Math.random() * 8)));

    const sharedHistory = `First crossed wings above ${d1.habitat.primaryHabitat} during an eclipse storm, forging a lasting reputation as ${rel.type.toLowerCase()}.`;
    const combinedLore = `${d1.identity.name} (${d1.element.label}) and ${d2.identity.name} (${d2.element.label}) represent ${
      sameElem ? "harmonized twin forces of the same element" : "contrasting elemental forces balancing the frontier skies"
    }. ${rel.desc}`;

    return {
      id: `PAIR-${Date.now().toString(36).toUpperCase().slice(-5)}`,
      dragonA: d1,
      dragonB: d2,
      relationshipType: rel.type,
      elementDynamic: sameElem ? `Matching (${d1.element.primary.name})` : `Contrasting (${d1.element.primary.name} & ${d2.element.primary.name})`,
      compatibility: `${compat}% Worldbuilding Synergy`,
      sharedHistory,
      combinedLore,
    };
  }

  window.DragonPairGenerator = {
    generatePair,
  };
})(window);
