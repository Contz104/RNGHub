/**
 * DRAGON RNG — Dragon Egg Generator
 * Generates a cohesive dragon egg whose appearance, shell, elemental signature,
 * and incubation environment correspond directly to its predicted species & element.
 */
(function (window) {
  "use strict";

  const DATA = window.DragonData;
  const GEN = window.DragonGenerator;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  const SHELL_TEXTURES = [
    "Overlapping Obsidian Scale-Plates with Warm Inner Pulse",
    "Faceted Translucent Quartz-Crystal Shell",
    "Burnished Metallic Filigree Ridge-Shell",
    "Smooth Iridescent Pearl-Stone with Glowing Veins",
    "Weathered Volcanic Basalt Shell Cracked with Luminous Seams",
  ];

  const HATCH_PERIODS = [
    "3–6 Lunar Cycles",
    "1 Full Solar Year",
    "3–7 Years (Elemental Alignment Required)",
    "12–25 Years (Elder Clutch)",
    "Unknown — Awaits a Celestial Equinox",
  ];

  const HIDDEN_TRAITS = [
    "Emits a gentle rhythmic heartbeat audible only at twilight",
    "Subtly shifts temperature to match approaching storms miles away",
    "Faint ancestral wing-glyphs appear along the shell under moonlight",
    "Hums softly whenever resonant music or elemental magic is nearby",
    "Levitate-trembles an inch above its stone cradle during eclipses",
  ];

  function generateEgg() {
    const sp = pick(DATA.SPECIES);
    const elem = pick(DATA.ELEMENTS);
    const rar = GEN.rollRarity();
    const eggName = `${elem.name}-Touched ${pick(["Crest", "Star", "Ember", "Crown", "Prism", "Sovereign"])} Egg`;

    return {
      id: `EGG-${Date.now().toString(36).toUpperCase().slice(-4)}-${Math.floor(Math.random() * 900 + 100)}`,
      eggName,
      appearance: `A ${rar.name.toLowerCase()}-grade draconic egg pulsing softly with ${elem.aura}`,
      colour: `${elem.scales} patterned with ${elem.wings} veins`,
      shellTexture: pick(SHELL_TEXTURES),
      elementalSignature: elem.name,
      elementColor: elem.color,
      rarity: rar,
      incubationEnvironment: `${elem.habitat} (${elem.climate})`,
      hatchingPeriod: rar.tier >= 5 ? pick(HATCH_PERIODS.slice(2)) : pick(HATCH_PERIODS.slice(0, 3)),
      hiddenCharacteristics: pick(HIDDEN_TRAITS),
      speciesPrediction: sp.name,
      _predictedSpecies: sp.name,
      _predictedElement: elem.name,
    };
  }

  window.DragonEggGenerator = {
    generateEgg,
  };
})(window);
