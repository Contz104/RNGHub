/**
 * PLANET RNG — Master Procedural Planet Generator Engine
 * Orchestrates identity, rarity (8 weighted), independent rank (9), astronomy,
 * environment/climate, geography, resources, ecosystem, civilization, moons,
 * history/mysteries, attribute locks, section randomizers, and batch generation.
 */
(function (window) {
  "use strict";

  const DATA = window.PlanetData;
  const ASTRO = window.PlanetAstronomy;
  const ECO = window.PlanetEcosystem;
  const CIV = window.PlanetCivilization;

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

  function rollWeighted(list) {
    const r = Math.random() * 100;
    let acc = 0;
    for (let i = 0; i < list.length; i += 1) {
      acc += Number(list[i].chance || 0);
      if (r < acc) return list[i];
    }
    return list[0];
  }

  function makeId() {
    const hex = Math.floor(Math.random() * 0xfffff).toString(16).toUpperCase().padStart(5, "0");
    return `PLN-${Date.now().toString(36).toUpperCase().slice(-4)}-${hex}`;
  }

  function rollRarity() {
    return rollWeighted(DATA.RARITIES);
  }

  function rollRank() {
    // Strictly independent of rarity
    return rollWeighted(DATA.RANKS);
  }

  function pickPlanetType(options, lockedTypeObj) {
    if (lockedTypeObj) return lockedTypeObj;
    const pref = options && options.typeFilter;
    if (pref && pref !== "Any") {
      if (pref === "Original") {
        const base = pick(DATA.PLANET_TYPES);
        const origName = `${pick(DATA.ORIGINAL_TYPE_ADJ)} ${pick(DATA.ORIGINAL_TYPE_NOUN)}`;
        return { ...base, name: origName, isOriginal: true, baseFamily: base.name };
      }
      const found = DATA.PLANET_TYPES.find((t) => t.name === pref);
      if (found) return { ...found, isOriginal: false, baseFamily: found.name };
    }
    const base = pick(DATA.PLANET_TYPES);
    if (Math.random() < 0.14) {
      const origName = `${pick(DATA.ORIGINAL_TYPE_ADJ)} ${pick(DATA.ORIGINAL_TYPE_NOUN)}`;
      return { ...base, name: origName, isOriginal: true, baseFamily: base.name };
    }
    return { ...base, isOriginal: false, baseFamily: base.name };
  }

  function buildHistory(planetName, typeObj, astro, rarityObj) {
    const formation = pick(DATA.LORE.formations);
    const ancientEvents = pickUnique(DATA.LORE.ancientEvents, rarityObj.tier >= 5 ? 3 : 2);
    const extinctionEvents = pick(DATA.LORE.extinctions);
    const historicalDiscoveries = `First charted by deep-space probe ${pick(["Vanguard", "Horizon", "Starless", "Astrolabe"])}-${randInt(12, 99)} in the ${astro.starSystemName} survey.`;
    const ancientRuins = pick(DATA.LORE.ruins);
    const unexplainedPhenomena = pick(DATA.LORE.phenomena);
    const hiddenSecrets = pick(DATA.LORE.secrets);
    const currentPlanetaryStatus = pick([
      "Stable — Open for Registered Exploration",
      "Monitored Scientific Frontier",
      "Protected Ecological & Cultural Reserve",
      "High-Interest Anomaly Observation Zone",
      "Active Trade & Cartography Outpost",
    ]);
    const uniquePlanetaryMystery = pick(DATA.LORE.mysteries);
    const shortLore = `${planetName} is a ${rarityObj.name.toLowerCase()} ${typeObj.name.toLowerCase()} in ${astro.starSystemName}, ${rarityObj.aura}. ${formation}`;

    return {
      formation,
      ancientEvents,
      extinctionEvents,
      historicalDiscoveries,
      ancientRuins,
      unexplainedPhenomena,
      hiddenSecrets,
      currentPlanetaryStatus,
      uniquePlanetaryMystery,
      shortLore,
    };
  }

  function generatePlanet(options, locks, currentPlanet) {
    const opts = options || {};
    const lk = locks || {};
    const prev = currentPlanet || null;

    const typeObj = pickPlanetType(opts, lk.type && prev ? prev._typeObj : null);
    const rarityObj = (lk.rarity && prev && prev.rarity) || rollRarity();
    const rankObj = (lk.rank && prev && prev.rank) || rollRank();

    const name = opts.forcedName || `${pick(DATA.NAMES.prefixes)}${pick(DATA.NAMES.suffixes)}`;
    const astroOverrides = { ...(opts.astroOverrides || {}) };
    if (lk.star && prev && prev.astronomy) {
      astroOverrides.starSystemName = prev.astronomy.starSystemName;
      astroOverrides.hostStarType = prev.astronomy.hostStarType;
      astroOverrides.solarExposure = prev.astronomy.solarExposure;
    }

    const astronomy = ASTRO.generateAstronomy(typeObj, rarityObj, rankObj, astroOverrides);
    const lockedClimate = lk.climate && prev && prev.environment ? prev.environment.climateClassification : null;
    const environment = ECO.generateEnvironment(typeObj, astronomy, rarityObj, lockedClimate);
    const geography = ECO.generateGeography(name, typeObj, environment, rarityObj);
    const resources = ECO.generateResources(typeObj, rarityObj);
    const ecosystem = ECO.generateEcosystem(typeObj, environment, rarityObj);
    const lockedCiv = lk.civilization && prev && prev.civilization ? prev.civilization.category : null;
    const civilization = CIV.generatePlanetCivilization(name, typeObj, environment, ecosystem, rarityObj, lockedCiv);
    const moons = ASTRO.generateMoons(name, astronomy.numberOfMoons, typeObj);
    const history = buildHistory(name, typeObj, astronomy, rarityObj);

    const desigLetter = String.fromCharCode(98 + randInt(0, 6)); // b..h
    const identity = {
      name,
      designation: `${astronomy.starSystemName.replace(/\s+/g, "-").toUpperCase()}-${desigLetter}`,
      classification: typeObj.name,
      typeFamily: typeObj.baseFamily || typeObj.name,
      isOriginalType: Boolean(typeObj.isOriginal),
      discoveryStatus: pick(DATA.NAMES.discoveryStatuses),
      planetAge: `${(Math.random() * 7.8 + 0.6).toFixed(1)} Billion Years`,
      discoveryYear: `${randInt(2240, 3180)} Galactic Era`,
      nickname: pick(DATA.NAMES.nicknames),
    };

    return {
      id: makeId(),
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      mapSeed: randInt(1000, 999999),
      identity,
      rarity: rarityObj,
      rank: rankObj,
      astronomy,
      environment,
      geography,
      resources,
      ecosystem,
      civilization,
      moons,
      history,
      _typeObj: typeObj,
    };
  }

  function randomizeSection(planet, section, locks, options) {
    if (!planet) return generatePlanet(options, locks, null);
    const lk = locks || {};
    const next = JSON.parse(JSON.stringify(planet));
    const tObj = next._typeObj || DATA.PLANET_TYPES[0];

    switch (section) {
      case "identity": {
        const newType = lk.type ? tObj : pickPlanetType(options, null);
        const newRar = lk.rarity ? next.rarity : rollRarity();
        const newRank = lk.rank ? next.rank : rollRank();
        next._typeObj = newType;
        next.rarity = newRar;
        next.rank = newRank;
        const newName = `${pick(DATA.NAMES.prefixes)}${pick(DATA.NAMES.suffixes)}`;
        next.identity = {
          ...next.identity,
          name: newName,
          classification: newType.name,
          typeFamily: newType.baseFamily || newType.name,
          isOriginalType: Boolean(newType.isOriginal),
          discoveryStatus: pick(DATA.NAMES.discoveryStatuses),
          planetAge: `${(Math.random() * 7.8 + 0.6).toFixed(1)} Billion Years`,
          discoveryYear: `${randInt(2240, 3180)} Galactic Era`,
          nickname: pick(DATA.NAMES.nicknames),
        };
        next.mapSeed = randInt(1000, 999999);
        break;
      }
      case "astronomy": {
        const ov = lk.star
          ? {
              starSystemName: next.astronomy.starSystemName,
              hostStarType: next.astronomy.hostStarType,
              solarExposure: next.astronomy.solarExposure,
            }
          : {};
        next.astronomy = ASTRO.generateAstronomy(tObj, next.rarity, next.rank, ov);
        next.moons = ASTRO.generateMoons(next.identity.name, next.astronomy.numberOfMoons, tObj);
        break;
      }
      case "environment": {
        next.environment = ECO.generateEnvironment(
          tObj,
          next.astronomy,
          next.rarity,
          lk.climate ? next.environment.climateClassification : null
        );
        break;
      }
      case "geography": {
        next.geography = ECO.generateGeography(next.identity.name, tObj, next.environment, next.rarity);
        next.mapSeed = randInt(1000, 999999);
        break;
      }
      case "resources": {
        next.resources = ECO.generateResources(tObj, next.rarity);
        break;
      }
      case "ecosystem": {
        next.ecosystem = ECO.generateEcosystem(tObj, next.environment, next.rarity);
        break;
      }
      case "civilization": {
        next.civilization = CIV.generatePlanetCivilization(
          next.identity.name,
          tObj,
          next.environment,
          next.ecosystem,
          next.rarity,
          lk.civilization ? next.civilization.category : null
        );
        break;
      }
      case "moons": {
        const count = Math.max(1, next.astronomy.numberOfMoons || randInt(1, 4));
        next.astronomy.numberOfMoons = count;
        next.moons = ASTRO.generateMoons(next.identity.name, count, tObj);
        break;
      }
      case "history": {
        next.history = buildHistory(next.identity.name, tObj, next.astronomy, next.rarity);
        break;
      }
      default:
        return generatePlanet(options, locks, planet);
    }
    return next;
  }

  function generateBatch(count, options, locks, currentPlanet) {
    const safe = Math.max(2, Math.min(10, Number(count) || 3));
    const list = [];
    for (let i = 0; i < safe; i += 1) {
      list.push(generatePlanet(options, locks, currentPlanet));
    }
    return list;
  }

  window.PlanetGenerator = {
    rollRarity,
    rollRank,
    generatePlanet,
    randomizeSection,
    generateBatch,
  };
})(window);
