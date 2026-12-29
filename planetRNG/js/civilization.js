/**
 * PLANET RNG — Civilization & Standalone Alien Civilization Engine
 * Generates coherent planetary societies consistent with habitability, plus
 * a dedicated Alien Civilization Generator with language & physiology concepts.
 */
(function (window) {
  "use strict";

  const DATA = window.PlanetData;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickUnique(arr, count) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy.slice(0, Math.min(count, copy.length));
  }

  const CIV_PREFIXES = ["Aurelian", "Starless", "Caelum", "Sovereign", "Luminous", "Velari", "Horizon", "Obsidian", "Astral", "Prism"];
  const CIV_SUFFIXES = ["Concord", "Dominion", "Archivists", "Collective", "Wardens", "Assembly", "Navigator League", "Sanctuary", "Covenant"];
  const CULTURES = [
    "Star-Charting Navigators who celebrate astronomical alignments",
    "Artisan Guilds devoted to acoustic architecture and crystal craft",
    "Ecological Stewards balancing city growth with sacred wild basins",
    "Philosopher-Explorers recording oral and digital chronicles of the cosmos",
    "Maritime Wayfarers bound by hospitality pacts across distant settlements",
    "Silent Archivists preserving ancient geometric knowledge in mountain vaults",
  ];
  const SOCIAL_STRUCTURES = [
    "Merit-based guild tiers overseen by rotating civic councils",
    "Egalitarian cooperative communes linked by planetary transit networks",
    "Scholar-led assembly with regional autonomy for frontier settlements",
    "Matrilineal clan houses sharing stewardship over trade corridors",
    "Synchronized nodal consensus balancing organic and synthetic voices",
  ];
  const COMMS = [
    "Harmonic tonal speech paired with luminous gesture ribbons",
    "Encrypted quantum-mesh telemetry and crisp spoken dialects",
    "Melodic whistle-languages echoing cleanly across canyons and seas",
    "Bioluminescent skin-patterns complemented by carved glyph script",
    "Polyphonic vocal chords capable of speaking two sentences simultaneously",
  ];
  const ACHIEVEMENTS = [
    "Constructed a planet-wide clean geothermal energy grid",
    "Mapped every moon and orbital debris ring with zero-waste observatories",
    "Forged a centuries-long planetary peace accord uniting rival continents",
    "Engineered living botanical domes capable of thriving in harsh polar air",
    "Decoded fragments of precursor star-charts pointing toward neighboring sectors",
  ];
  const STATUSES = [
    "Thriving Golden Age",
    "Cautious Expansion Era",
    "Peaceful Isolationist Equilibrium",
    "Recovering from Historical Cataclysm",
    "Preparing First Deep-Space Expedition",
    "Dormant — Preserved Only in Monuments",
  ];

  const ALIEN_PHYSIOLOGY = [
    "Tall bipedal frame with iridescent translucent crest-fins and four-fingered artisan hands",
    "Graceful hexapedal silhouette featuring luminous ocular rings and velvety silver skin",
    "Crystalline-plated amphibious physiology capable of filtering both mist and deep water",
    "Avian-descended lightweight frame with feathered acoustic frills and golden eyes",
    "Compact subterranean build with bioluminescent freckles and wide starlight-adapted pupils",
  ];
  const LANGUAGES = [
    "Tri-Harmonic Cant: combines spoken syllables with pitched chimes to convey tense and emotion.",
    "Glyphal Prism-Script: written in nested concentric circles read from center outward.",
    "Tidal Cadence: rhythmic breath-phrases shaped around lunar cycle metaphors.",
    "Lumin-Sign: blends concise vocal vowels with glowing wrist-band light pulses.",
    "Archive Cant: ultra-compressed logical syntax originally designed for long-distance beacons.",
  ];

  function pickCivilizationType(typeObj, lockedCivType) {
    if (lockedCivType) {
      const exact = DATA.CIVILIZATION_TYPES.find((c) => c.name === lockedCivType);
      if (exact) return exact;
    }
    if (typeObj.group === "constructed") {
      return pick(
        DATA.CIVILIZATION_TYPES.filter((c) =>
          ["Advanced Technology", "Spacefaring Civilization", "Ancient Lost Civilization", "Artificial Intelligence Society"].includes(c.name)
        )
      );
    }
    if (typeObj.habitability === "low") {
      return pick(
        DATA.CIVILIZATION_TYPES.filter((c) =>
          ["No Known Civilization", "Ancient Lost Civilization", "Artificial Intelligence Society", "Spacefaring Civilization"].includes(c.name)
        )
      );
    }
    return pick(DATA.CIVILIZATION_TYPES);
  }

  function generatePlanetCivilization(planetName, typeObj, env, eco, rarityObj, lockedCivType) {
    const civType = pickCivilizationType(typeObj, lockedCivType);
    const pShort = planetName.split(" ")[0];

    if (civType.name === "No Known Civilization") {
      return {
        category: civType.name,
        name: "Uninhabited Frontier",
        dominantSpecies: "None (Native Wildlife Only)",
        populationCategory: civType.pop,
        technologyLevel: civType.tech,
        governmentType: civType.gov,
        culturalIdentity: "No sapient culture detected by orbital scanners.",
        architectureStyle: civType.arch,
        mainSettlements: ["Automated Survey Beacon Alpha (Unmanned)"],
        socialStructure: "Not applicable — untouched natural ecosystem.",
        communicationMethod: "None detected.",
        majorAchievements: "Preserved pristine planetary biosphere.",
        currentStatus: "Uncharted & Unpopulated",
      };
    }

    const isLost = civType.name === "Ancient Lost Civilization";
    const isAI = civType.name === "Artificial Intelligence Society";
    const civName = `${pick(CIV_PREFIXES)} ${pick(CIV_SUFFIXES)} of ${pShort}`;
    const domSpecies = isAI
      ? `${pShort} Synthetic Lattice Minds`
      : eco && eco.dominantSpecies
      ? eco.dominantSpecies.split(" (")[0]
      : `${pShort}ians`;

    return {
      category: civType.name,
      name: civName,
      dominantSpecies: domSpecies,
      populationCategory: civType.pop,
      technologyLevel: civType.tech,
      governmentType: civType.gov,
      culturalIdentity: pick(CULTURES),
      architectureStyle: civType.arch,
      mainSettlements: [
        `${pShort} Prime Spire`,
        `Port Aurelia`,
        isLost ? "Vault of the Quiet Dawn (Ruins)" : "Meridian Observatory",
      ],
      socialStructure: pick(SOCIAL_STRUCTURES),
      communicationMethod: pick(COMMS),
      majorAchievements: pick(ACHIEVEMENTS),
      currentStatus: isLost ? "Extinct — Preserved in Ancient Ruins & Automaton Archives" : pick(STATUSES.slice(0, 5)),
    };
  }

  function generateAlienCivilization(preferredHomeworld) {
    const civType = pick(
      DATA.CIVILIZATION_TYPES.filter((c) => c.name !== "No Known Civilization")
    );
    const spName = `${pick(DATA.LIFEFORMS.speciesPrefixes)}${pick(DATA.LIFEFORMS.speciesSuffixes)}`;
    const home =
      preferredHomeworld ||
      `${pick(DATA.NAMES.prefixes)}${pick(DATA.NAMES.suffixes)}`;
    return {
      id: `CIV-${Date.now().toString(36).toUpperCase().slice(-4)}-${Math.floor(Math.random() * 900 + 100)}`,
      speciesName: spName,
      civilizationCategory: civType.name,
      physicalCharacteristics: pick(ALIEN_PHYSIOLOGY),
      homePlanet: home,
      technologyLevel: `${civType.name} — ${civType.tech}`,
      government: civType.gov,
      culture: pick(CULTURES),
      architecture: civType.arch,
      languageConcept: pick(LANGUAGES),
      historicalEvents: pickUnique(
        [
          `United scattered regional habitats under the First ${spName} Charter.`,
          `Launched luminous orbital mirrors to stabilize seasonal harvests on ${home}.`,
          `Discovered an ancient star-map buried beneath the polar ridge of ${home}.`,
          `Survived a century-long solar flare storm by building resonant canyon cities.`,
          `Established peaceful beacon contact with passing deep-space cartographers.`,
        ],
        3
      ),
      currentStatus: civType.name === "Ancient Lost Civilization" ? "Vanished — Echoes Left in Star-Vaults" : pick(STATUSES.slice(0, 5)),
    };
  }

  window.PlanetCivilization = {
    generatePlanetCivilization,
    generateAlienCivilization,
  };
})(window);
