/**
 * DRAGON RNG — Dragon Lineage & Bloodline Generator
 * Generates ancestral dragon families, bloodline traits, generational chronicles,
 * inherited abilities, legendary ancestors, and hidden lineage secrets.
 */
(function (window) {
  "use strict";

  const DATA = window.DragonData;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  const BLOODLINE_TYPES = [
    "First-Sky Primordial Bloodline",
    "Astral Crown Imperial Lineage",
    "Crystalline Vault-Keeper Bloodline",
    "Storm-Weaver Migratory Flight",
    "Obsidian Ridge Sovereign House",
    "Abyssal Tide-Monarch Clan",
  ];

  const FAMILY_TRAITS = [
    "Unmistakable twin-crescent horn crown inherited across every generation",
    "Natural resistance to planar fog and disorienting high-altitude storms",
    "Photographic sky-memory capable of recalling ancient coastlines millennia later",
    "Luminous throat-scale resonance that strengthens allied flight-kin",
  ];

  const LINEAGE_SECRETS = [
    "Maintains an unmapped high-altitude archive housing centuries of shed sovereign scales.",
    "Once forged a silent century-long truce with the founders of an ancient sky-republic.",
    "Every seventh generation hatches with dual-element mastery from a forgotten primordial pact.",
    "Guards the dormant key-monolith of a sunken floating island chain.",
  ];

  function generateLineage(seedDragon) {
    const baseElem =
      (seedDragon && seedDragon.element && seedDragon.element.primary) || pick(DATA.ELEMENTS);
    const famRoot = `${pick(DATA.NAMES.prefixes)}${pick(DATA.NAMES.suffixes)}`;
    const ancName = `${pick(DATA.NAMES.prefixes)}${pick(DATA.NAMES.suffixes)}, ${pick(DATA.NAMES.titles)}`;
    const legAnc = `${pick(DATA.NAMES.prefixes)}${pick(DATA.NAMES.suffixes)} the ${pick(["Unbroken", "Star-Crowned", "First-Winged", "Horizon-Bearer"])}`;

    return {
      id: `LIN-${Date.now().toString(36).toUpperCase().slice(-4)}-${Math.floor(Math.random() * 900 + 100)}`,
      familyName: `House of ${famRoot} (${baseElem.name} Flight)`,
      ancestralDragon: ancName,
      bloodlineType: pick(BLOODLINE_TYPES),
      generationalHistory: [
        `First Epoch: ${ancName} claimed ${baseElem.habitat} and etched the bloodline's sky-boundaries.`,
        `Middle Age: ${legAnc} guided the flight through a century of volcanic winters without losing a single sanctuary.`,
        `Modern Era: Descendants roam the upper frontier, guarding ${baseElem.name.toLowerCase()}-rich ridges and passing wisdom to hatchlings.`,
      ],
      inheritedAbilities: [
        `${baseElem.breath} (Bloodline Resonance)`,
        `Ancestral Sky-Sense (${baseElem.name} Affinity)`,
      ],
      familyTraits: pick(FAMILY_TRAITS),
      legendaryAncestor: legAnc,
      lineageSecret: pick(LINEAGE_SECRETS),
    };
  }

  window.DragonLineageGenerator = {
    generateLineage,
  };
})(window);
