/**
 * PLANET RNG — Environment, Geography, Resources & Ecosystem Engine
 * Ensures logical internal consistency between planet type, climate, geography,
 * natural resources, and original fictional lifeforms.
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

  function generateEnvironment(typeObj, astro, rarityObj, lockedClimate) {
    const biomes = typeObj.biomes || ["Frontier Plains", "Rocky Highlands"];
    const mainEnvironment = biomes[0];
    const secondaryEnvironment = biomes[1] || biomes[0];
    const climateClassification = lockedClimate || pick(typeObj.climates || ["Temperate"]);

    const weatherByGroup = {
      gas: "Supersonic banded cyclones and metallic lightning bands",
      volcanic: "Ash squalls, heat mirages, and glowing ember drafts",
      frozen: "Diamond-dust blizzards and crystalline aurora calm spells",
      arid: "High-altitude ochre dust storms and crisp starlit nights",
      aquatic: "Sweeping pelagic monsoons and bioluminescent sea-mist",
      toxic: "Corrosive mist banks and dense yellow-green storm fronts",
      constructed: "Precision-scheduled rain cycles and gentle breeze corridors",
      exotic: "Prismatic ion showers and resonant magnetic light curtains",
      verdant: "Warm misty afternoon showers and gentle canopy trade-winds",
      rocky: "Balanced seasonal fronts with clear highland intervals",
    };

    const densityByGroup = {
      gas: "Ultra-Dense Layered Gas Envelope",
      toxic: "Heavy High-Pressure Corrosive Haze",
      constructed: "Calibrated 1.0 ATM Standard",
      frozen: "Crisp 0.82 ATM Thin Air",
      arid: "Dry 0.88 ATM Dusty Air",
      aquatic: "Humid 1.12 ATM Maritime Air",
    };

    const disastersByGroup = {
      gas: "Continent-sized anticyclonic superstorms",
      volcanic: "Caldera eruptions and pyroclastic ridge shifts",
      frozen: "Glacial shelf calving and cryo-geyser bursts",
      arid: "Planetary haboob sand-walls and flash canyon floods",
      aquatic: "Tidal mega-swells and spiraling hyper-typhoons",
      toxic: "Caustic acid downpours and vented mire eruptions",
      constructed: "Rare sector power-grid surges and automated lockdown drills",
      exotic: "Geomagnetic phase-storms and crystalline resonance quakes",
      verdant: "Canopy spore-gales and seasonal monsoon floods",
      rocky: "Tectonic tremors and seasonal coastal hurricanes",
    };

    const hazardsByGroup = {
      gas: "Crushing lower-deck pressure and extreme wind shear",
      volcanic: "Extreme radiant heat and toxic volcanic particulates",
      frozen: "Rapid hypothermia and concealed glacial crevasses",
      arid: "Severe dehydration and abrasive silicate dust",
      aquatic: "Deep-basin currents and unpredictable squall lines",
      toxic: "Corrosive atmospheric exposure requiring sealed exosuits",
      constructed: "Automated perimeter security drones in restricted tiers",
      exotic: "Sensor interference and unpredictable local gravity ripples",
      verdant: "Dense canopy disorientation and allergenic luminous pollen",
      rocky: "Steep alpine passes and isolated frontier wildlife zones",
    };

    return {
      mainEnvironment,
      secondaryEnvironment,
      averageTemperature: typeObj.tempRange,
      climateClassification,
      weatherConditions: weatherByGroup[typeObj.group] || weatherByGroup.rocky,
      atmosphericDensity: densityByGroup[typeObj.group] || "Standard ~1.0 ATM",
      oxygenAvailability: typeObj.oxygen,
      naturalDisasters: disastersByGroup[typeObj.group] || disastersByGroup.rocky,
      seasonalPatterns: astro.rotationPeriod.includes("Tidally Locked")
        ? "Minimal seasons — permanent sunlit, twilight, and night zones"
        : astro.numberOfMoons >= 2
        ? "Complex multi-tidal seasons with dramatic equinox auroras"
        : "Distinct four-season planetary cycle",
      environmentalHazards: hazardsByGroup[typeObj.group] || hazardsByGroup.rocky,
    };
  }

  function generateGeography(planetName, typeObj, env, rarityObj) {
    const pShort = planetName.split(" ")[0];
    const isGas = typeObj.group === "gas";
    const isWater = typeObj.group === "aquatic";
    const isHot = typeObj.group === "volcanic";

    const continents = isGas
      ? "No solid continents — 3 major buoyant cloud-band belts"
      : isWater
      ? `Archipelago chains: ${pShort} Atoll Arc & Coral Crown Isles`
      : `3–5 landmasses led by ${pShort} Prime & the Aurelian Reach`;

    const oceans = isGas
      ? "Supercritical metallic hydrogen interior beneath cloud strata"
      : isHot
      ? `Molten Basalt Rift Sea & the Cinder Basin`
      : typeObj.group === "arid"
      ? `Subterranean Aquifer Seas & the Oasis Mirror Lake`
      : `Sapphire Meridian Ocean & the Deep Twilight Trench`;

    const mountains = isGas
      ? "Towering 40 km storm-anvil cloud ridges"
      : `The ${pShort} Spine Range & Starless Crown Peaks`;

    const deserts = isWater
      ? "Sunken white-sand tidal shoals"
      : typeObj.group === "frozen"
      ? "Frozen Polar Cryo-Dunes"
      : `The Glass-Wind Expanse & Ochre Rim Wastes`;

    const forests = typeObj.habitability === "low"
      ? "None — replaced by mineral spire formations or cloud-filament blooms"
      : `The Luminous Canopy of ${pShort} & Elder Mist-Woods`;

    const frozenRegions = isHot
      ? "None (isolated shaded crater frost pockets at extreme poles)"
      : "Northern Boreal Ice-Cap & Southern Glacial Shelf";

    const volcanicRegions = typeObj.group === "constructed"
      ? "Regulated Geothermal Core Conduits"
      : `The Obsidian Caldera Belt & Geothermal Rift Vents`;

    const caves = `Deep ${pShort} Resonance Caverns & Subsurface Crystal Tunnels`;

    const landmarks = [
      `The ${pShort} Monolith Spire`,
      `Starless Horizon Crater`,
      isWater ? "Great Bioluminescent Trench" : isGas ? "The Eternal Amber Vortex" : "Singing Prism Canyon",
    ];

    const unexploredTerritories = `The Veiled Southern Reach & Abyssal ${pShort} Rim (uncharted by orbital survey)`;

    const overview = `${planetName} displays ${typeObj.surfaceDesc}. Dominated by ${env.mainEnvironment.toLowerCase()} and ${env.secondaryEnvironment.toLowerCase()}, its surface pairs ${landmarks[0]} with vast uncharted stretches along ${unexploredTerritories.toLowerCase()}.`;

    return {
      continents,
      oceans,
      mountainRanges: mountains,
      deserts,
      forests,
      frozenRegions,
      volcanicRegions,
      caves,
      majorLandmarks: landmarks,
      unexploredTerritories,
      overview,
    };
  }

  function generateResources(typeObj, rarityObj) {
    const highRare = rarityObj && rarityObj.tier >= 4;
    return {
      commonMinerals: pickUnique(DATA.RESOURCES.common, 2).join(", "),
      rareMinerals: pickUnique(DATA.RESOURCES.rare, highRare ? 2 : 1).join(", "),
      preciousMaterials: pickUnique(DATA.RESOURCES.precious, highRare ? 2 : 1).join(", "),
      energySources: pick(DATA.RESOURCES.energy),
      organicResources: typeObj.habitability === "low"
        ? "Minimal — rare extremophile enzyme mats"
        : pick(DATA.RESOURCES.organic),
      uniquePlanetaryMaterials: pick(DATA.RESOURCES.unique),
      resourceAbundance: highRare
        ? "Abundant High-Purity Veins (Prime Survey Priority)"
        : pick(["Moderate Balanced Reserves", "Rich Regional Deposits", "Scattered Frontier Veins"]),
      resourceLocations: pick([
        "Concentrated along tectonic rift ridges and ancient impact rims",
        "Subsurface crystal caverns and polar glacier margins",
        "Deep ocean thermal vents and coastal shelf basins",
        "Equatorial canyon walls and highland mineral plateaus",
      ]),
    };
  }

  function generateEcosystem(typeObj, env, rarityObj) {
    const isHarsh = typeObj.habitability === "low";
    const mkSpecies = () => `${pick(DATA.LIFEFORMS.speciesPrefixes)}${pick(DATA.LIFEFORMS.speciesSuffixes)}`;

    if (isHarsh) {
      const dom = typeObj.group === "gas" ? `Buoyant ${mkSpecies()} Sky-Drifters` : `Extremophile ${mkSpecies()} Colony`;
      return {
        dominantSpecies: dom,
        nativeCreatures: typeObj.group === "gas"
          ? "Gas-sac floaters and static-feeding ribbon-gliders"
          : "Heat-armored vent-crawlers and mineral-shelled burrowers",
        plantLife: "Chemosynthetic lichen crusts and luminous thermal-vent filaments",
        aquaticLife: typeObj.group === "gas"
          ? "Suspended atmospheric plankton layers"
          : "Subsurface briny pocket micro-swimmers",
        flyingCreatures: typeObj.group === "gas"
          ? pick(DATA.LIFEFORMS.flying)
          : "None — atmospheric conditions restrict true flight",
        apexSpecies: typeObj.group === "gas" ? "Tempest Sky-Leviathan" : "Obsidian Vent-Behemoth",
        microbialLife: pick(DATA.LIFEFORMS.microbial),
        ecosystemType: "Resilient Extremophile Biosphere",
        foodChainDescription: "Anchored by radiotrophic and chemosynthetic microbes feeding armored grazers and sparse apex drifters.",
        uniqueBiologicalFeatures: pick(DATA.LIFEFORMS.bioFeatures),
      };
    }

    const dom = mkSpecies();
    return {
      dominantSpecies: `${dom} (${rarityObj.tier >= 5 ? "Rare Symbiotic Lineage" : "Adapted Native Lineage"})`,
      nativeCreatures: pickUnique(DATA.LIFEFORMS.fauna, 2).join("; "),
      plantLife: pickUnique(DATA.LIFEFORMS.flora, 2).join("; "),
      aquaticLife: pick(DATA.LIFEFORMS.aquatic),
      flyingCreatures: pick(DATA.LIFEFORMS.flying),
      apexSpecies: pick(DATA.LIFEFORMS.apex),
      microbialLife: pick(DATA.LIFEFORMS.microbial),
      ecosystemType: `${env.climateClassification} ${typeObj.name} Web`,
      foodChainDescription: "Sunlight and mineral-fixing flora sustain migratory herds and aerial gliders, kept in balance by territorial apex predators.",
      uniqueBiologicalFeatures: pick(DATA.LIFEFORMS.bioFeatures),
    };
  }

  window.PlanetEcosystem = {
    generateEnvironment,
    generateGeography,
    generateResources,
    generateEcosystem,
  };
})(window);
