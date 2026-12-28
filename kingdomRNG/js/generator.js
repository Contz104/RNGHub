/**
 * KINGDOM RNG — Main World-Building Generator Engine
 */
(function (window) {
  "use strict";

  const NAME_GEN = window.KingdomNameGenerator;
  const LOGIC = window.KingdomLogic;
  const RATING = window.KingdomRating;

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

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function makeId() {
    const rand = Math.floor(Math.random() * 0xfffff).toString(16).toUpperCase().padStart(5, "0");
    return `KRNG-${Date.now().toString(36).toUpperCase().slice(-4)}-${rand}`;
  }

  window.KingdomGenerator = {
    generate(datasets, options, recentHistory) {
      const opts = options || {};
      const recentNames = new Set((recentHistory || []).slice(0, 12).map((k) => k && k.name).filter(Boolean));

      const types = datasets.kingdomTypes.types;
      const geos = datasets.geography.features;
      const climates = datasets.climates.climates;
      const popTiers = datasets.population.tiers;
      const citiesData = datasets.cities;
      const royalData = datasets.royalFamilies;
      const govs = datasets.governments.governments;
      const milData = datasets.military;
      const econData = datasets.economy;
      const resList = datasets.resources.resources;
      const cultureData = datasets.culture;
      const diploData = datasets.diplomacy;
      const histData = datasets.history;
      const charData = datasets.characteristics.characteristics;

      // 1. Kingdom Name & Type
      const name = NAME_GEN.generateKingdomName(recentNames);
      let kingdomType;
      if (opts.mode === "type" && opts.type && opts.type !== "Any") {
        kingdomType = types.find((t) => t.name === opts.type) || pick(types);
      } else {
        kingdomType = pick(types);
      }

      // 2. Geography & Climate
      const prefClimate = opts.mode === "climate" ? opts.climate : "Any";
      const { primaryGeo, secondary, climate } = LOGIC.selectGeographyAndClimate(kingdomType, geos, climates, prefClimate);

      // 3. Population
      const popTier = pick(popTiers);
      const totalPop = randInt(popTier.min, popTier.max);

      // 4. Capital City
      const capitalName = NAME_GEN.generateCityName(citiesData);
      const capital = {
        name: capitalName,
        type: pick(citiesData.types),
        architecture: pick(citiesData.architectures),
        location: `Heart of the ${primaryGeo.name.toLowerCase()}`,
        landmarks: pickUnique(citiesData.landmarks, 2),
        description: `${capitalName} anchors ${name}'s identity with ${pick(citiesData.architectures).toLowerCase()}.`,
      };

      // 5. Government & Royal Family
      const prefGov = opts.mode === "government" ? opts.government : "Any";
      const government = LOGIC.selectGovernment(kingdomType, govs, prefGov);
      const rulerTitle = pick(royalData.titles);
      const rulerFirst = pick(royalData.firstNames);
      const heirFirst = pick(royalData.firstNames.filter((n) => n !== rulerFirst));
      const succession = pick(royalData.successionStates);
      const houseName = NAME_GEN.generateHouseName(royalData);
      const royalFamily = {
        houseName,
        ruler: `${rulerTitle} ${rulerFirst}`,
        title: rulerTitle,
        heir: heirFirst,
        dynastyAge: `${randInt(45, 480)} years`,
        background: pick(royalData.backgrounds),
        succession: succession.label,
        successionDetail: succession.detail,
      };

      // 6. Military
      const militaryTier = pick(milData.strengthTiers);
      const armySize = randInt(militaryTier.armyMin, militaryTier.armyMax);
      const military = {
        strength: militaryTier.name,
        armySize,
        specialization: pick(milData.specializations),
        defense: pick(milData.defenses),
        eliteUnit: pick(milData.eliteUnits),
        reputation: militaryTier.reputation,
      };

      // 7. Economy & Resources
      const { economyType, resources } = LOGIC.selectEconomyAndResources(kingdomType, econData.types, resList);
      const wealthIdx = Math.min(econData.wealthLevels.length - 1, Math.max(0, Math.round((economyType.wealthBias || 10) / 5) + randInt(-1, 1)));
      const economy = {
        type: economyType.name,
        description: economyType.description,
        resources,
        wealthLevel: econData.wealthLevels[wealthIdx],
        tradeReputation: pick(econData.tradeReputations),
        challenge: economyType.challenge,
      };

      // 8. Culture & Beliefs
      const belief = pick(cultureData.beliefSystems);
      const culture = {
        values: pickUnique(Array.from(new Set([...(kingdomType.culture || []), ...cultureData.values])), 3),
        tradition: pick(cultureData.traditions),
        festival: pick(cultureData.festivals),
        custom: pick(cultureData.customs),
        artStyle: pick(cultureData.artStyles),
        beliefName: belief.name,
        beliefSummary: belief.summary,
      };

      // 9. Diplomacy
      const relationship = pick(diploData.relationships);
      const diplomacy = {
        relationship,
        reputation: pick(diploData.reputations),
        policy: pick(diploData.policies),
        tradeRelations: pick(diploData.tradeRelations),
        challenge: pick(diploData.challenges),
      };

      // 10. History
      const founderName = pick(royalData.firstNames);
      const history = {
        origin: pick(histData.origins),
        foundingEvent: pick(histData.foundingEvents),
        founder: `${founderName} of ${houseName}`,
        achievement: pick(histData.achievements),
        crisis: pick(histData.crises),
        currentSituation: pick(histData.currentSituations),
        narrative: `Founded through ${pick(histData.foundingEvents)} by ${founderName} of ${houseName}, ${name} began as a ${kingdomType.name.toLowerCase()} nestled within ${primaryGeo.name.toLowerCase()}. Over centuries, its rulers ${pick(histData.achievements)}, though the realm also ${pick(histData.crises)}. Today, it ${pick(histData.currentSituations).toLowerCase()}`,
      };

      // 11. Special Characteristics
      const typeTraits = Array.isArray(kingdomType.specialTraits) ? kingdomType.specialTraits : [];
      const uniqueTraits = pickUnique([...typeTraits, ...charData], 3);

      // 12. Coherent Ratings (1–100)
      const ratings = RATING.calculate({
        kingdomType,
        militaryTier,
        economyType,
        government,
        succession,
        populationTier: popTier,
        relationship,
      });

      return {
        id: makeId(),
        generatedAt: new Date().toISOString(),
        name,
        kingdomType,
        classification: `${popTier.name} · ${kingdomType.name}`,
        geography: {
          primary: primaryGeo.name,
          terrain: primaryGeo.terrain,
          advantage: primaryGeo.advantage,
          secondary,
        },
        climate,
        population: {
          tier: popTier.name,
          total: totalPop,
          settlements: popTier.settlements,
          trait: popTier.trait,
        },
        capital,
        royalFamily,
        government,
        military,
        economy,
        culture,
        diplomacy,
        history,
        characteristics: uniqueTraits,
        ratings,
      };
    },
  };
})(window);
