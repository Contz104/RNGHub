/**
 * DRAGON RNG — Master Procedural Dragon Generator Engine
 * Composes coherent species, compatible age/size, 18 elements, 9 weighted rarities,
 * 9 independent power ranks, appearance, abilities, personality, habitat, stats,
 * lore, attribute locks, individual section randomizers, and multi-dragon batches.
 */
(function (window) {
  "use strict";

  const DATA = window.DragonData;
  const APP = window.DragonAppearance;
  const AB = window.DragonAbilities;
  const STAT = window.DragonStatistics;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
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
    return `DRG-${Date.now().toString(36).toUpperCase().slice(-4)}-${hex}`;
  }

  function rollRarity() {
    return rollWeighted(DATA.RARITIES);
  }

  function rollRank() {
    // Strictly independent from rarity
    return rollWeighted(DATA.RANKS);
  }

  function pickSpecies(options, lockedSp) {
    if (lockedSp) return lockedSp;
    const pref = options && options.speciesFilter;
    let base = pick(DATA.SPECIES);
    if (pref && pref !== "Any") {
      const found = DATA.SPECIES.find((s) => s.name === pref);
      if (found) base = found;
    }
    if (base.name === "Original Hybrid Dragon") {
      const nonHyb = DATA.SPECIES.filter((s) => s.name !== "Original Hybrid Dragon");
      const a = pick(nonHyb);
      const b = pick(nonHyb.filter((x) => x.name !== a.name));
      return {
        ...base,
        hybridDetail: `${a.name} × ${b.name} Hybrid`,
      };
    }
    return { ...base, hybridDetail: "" };
  }

  function pickElementBundle(options, lockedElem, rarityObj) {
    if (lockedElem) return lockedElem;
    const pref = options && options.elementFilter;
    let primary = pick(DATA.ELEMENTS);
    if (pref && pref !== "Any") {
      primary = DATA.ELEMENTS.find((e) => e.name === pref) || primary;
    }
    const secChance = rarityObj && rarityObj.tier >= 4 ? 0.55 : 0.34;
    let secondary = null;
    if (Math.random() < secChance) {
      const pool = DATA.ELEMENTS.filter((e) => e.name !== primary.name && e.name !== "Neutral");
      if (pool.length) secondary = pick(pool);
    }
    return {
      primary,
      secondary,
      label: secondary ? `${primary.name} / ${secondary.name}` : primary.name,
    };
  }

  function pickAgeAndSize(options, lockedAgeObj) {
    let ageObj = lockedAgeObj || null;
    if (!ageObj) {
      const pref = options && options.ageFilter;
      if (pref && pref !== "Any") {
        ageObj = DATA.AGES.find((a) => a.name === pref) || pick(DATA.AGES);
      } else {
        ageObj = pick(DATA.AGES);
      }
    }
    const sizeKey = pick(ageObj.sizes);
    const sizeObj = DATA.SIZES[sizeKey] || DATA.SIZES.Large;
    return { ageObj, sizeObj };
  }

  function buildPersonality() {
    const P = DATA.PERSONALITY;
    return {
      temperament: pick(P.temperaments),
      intelligence: pick(P.intelligence),
      aggression: pick(P.aggression),
      loyalty: pick(P.loyalty),
      curiosity: pick(P.curiosity),
      socialBehaviour: pick(P.social),
      territorialBehaviour: pick(P.territorial),
      sleepingHabits: pick(P.sleeping),
      huntingBehaviour: pick(P.hunting),
      speciesRelations: pick(P.relations),
    };
  }

  function buildHabitat(dragonName, elemBundle, sizeObj, lockedHabitat) {
    if (lockedHabitat) return { ...lockedHabitat };
    const pri = elemBundle.primary;
    const sec = elemBundle.secondary;
    const short = dragonName.split(" ")[0];
    const territorySize =
      sizeObj.name === "World-Sized" || sizeObj.name === "Gigantic"
        ? "Continental Sky-Domain (500+ Leagues)"
        : sizeObj.name === "Colossal" || sizeObj.name === "Large"
        ? "Regional Mountain / Sea Expanse (120–300 Leagues)"
        : "Localized Valley or Spire Sanctuary (20–80 Leagues)";

    return {
      primaryHabitat: pri.habitat,
      secondaryHabitat: sec ? sec.habitat : "High-Altitude Frontier Cloud Ridges",
      territoryName: `${short}'s ${pick(["Dominion", "Eyrie", "Sanctum", "Caldera", "Crown", "Reach"])}`,
      climate: pri.climate,
      nestLocation: `Hidden vault within ${pri.habitat.toLowerCase()} shielded by natural stone arches`,
      preferredEnvironment: `${pri.climate} heights rich in ${pri.name.toLowerCase()} resonance`,
      territorySizeCategory: territorySize,
      nearbyCreatures: `Lesser ${pri.name.toLowerCase()}-adapted drakes, cliff-raptors, and elemental sprites`,
      environmentalInfluence: `Prolonged presence infuses nearby skies and stone with ${pri.aura}`,
    };
  }

  function buildLore(dragonName, speciesObj, elemBundle, habitat, rarityObj, ageObj) {
    const L = DATA.LORE;
    const spLabel = speciesObj.hybridDetail || speciesObj.name;
    const shortLore = `${dragonName} is a ${rarityObj.name.toLowerCase()} ${ageObj.name.toLowerCase()} ${spLabel} of ${elemBundle.label} affinity dwelling in ${habitat.territoryName}. ${pick(L.origins)}`;
    return {
      origin: pick(L.origins),
      birthplace: `${habitat.primaryHabitat} (${habitat.territoryName})`,
      parentage: `Lineage of House ${pick(DATA.NAMES.prefixes)}${pick(DATA.NAMES.suffixes)} — ${spLabel} bloodline`,
      ancientHistory: `Has witnessed ${ageObj.years} of shifting frontiers across ${habitat.primaryHabitat.toLowerCase()}.`,
      legendaryAchievements: pick(L.achievements),
      famousBattles: pick(L.battles),
      civilizationRelations: pick(L.civRelations),
      historicalRecords: pick(L.records),
      hiddenSecret: pick(L.secrets),
      prophecy: pick(L.prophecies),
      currentStatus: pick(L.statuses),
      shortLore,
    };
  }

  function generateDragon(options, locks, currentDragon) {
    const opts = options || {};
    const lk = locks || {};
    const prev = currentDragon || null;

    const speciesObj = pickSpecies(opts, lk.species && prev ? prev._speciesObj : null);
    const rarityObj = opts.forcedRarity || (lk.rarity && prev && prev.rarity) || rollRarity();
    const rankObj = (lk.rank && prev && prev.rank) || rollRank();
    const elemBundle = pickElementBundle(opts, lk.element && prev ? prev.element : null, rarityObj);
    const { ageObj, sizeObj } = pickAgeAndSize(opts, lk.age && prev ? prev._ageObj : null);

    const name = opts.forcedName || `${pick(DATA.NAMES.prefixes)}${pick(DATA.NAMES.suffixes)}`;
    const legendaryStatus =
      rarityObj.tier >= 5
        ? `Confirmed Mythic Legend (${rarityObj.name} Tier)`
        : ageObj.name === "Ancient" || ageObj.name === "Primordial"
        ? "Revered Elder Sovereign"
        : "Regional Frontier Chronicle";

    const identity = {
      name,
      title: pick(DATA.NAMES.titles),
      species: speciesObj.name,
      hybridDetail: speciesObj.hybridDetail || "",
      classification: `${rarityObj.name} ${speciesObj.cls}`,
      ageCategory: ageObj.name,
      ageSpan: ageObj.years,
      sizeCategory: sizeObj.name,
      wingspan: sizeObj.wingspan,
      discoveryStatus: pick(DATA.NAMES.discoveryStatuses),
      legendaryStatus,
    };

    const appearance = APP.generateAppearance(speciesObj, sizeObj, elemBundle, rarityObj);
    const abilities = AB.generateAbilities(speciesObj, elemBundle, rarityObj, ageObj);
    const personality = buildPersonality();
    const habitat = buildHabitat(name, elemBundle, sizeObj, lk.habitat && prev ? prev.habitat : null);
    const stats = STAT.generateStats(speciesObj, ageObj, sizeObj, rarityObj, rankObj);
    const lore = buildLore(name, speciesObj, elemBundle, habitat, rarityObj, ageObj);

    return {
      id: makeId(),
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      identity,
      rarity: rarityObj,
      rank: rankObj,
      element: elemBundle,
      appearance,
      abilities,
      personality,
      habitat,
      stats,
      lore,
      _speciesObj: speciesObj,
      _ageObj: ageObj,
      _sizeObj: sizeObj,
    };
  }

  function randomizeSection(dragon, section, locks, options) {
    if (!dragon) return generateDragon(options, locks, null);
    const lk = locks || {};
    const next = JSON.parse(JSON.stringify(dragon));

    switch (section) {
      case "identity": {
        const sp = lk.species ? next._speciesObj : pickSpecies(options, null);
        const rar = lk.rarity ? next.rarity : rollRarity();
        const rnk = lk.rank ? next.rank : rollRank();
        const { ageObj, sizeObj } = pickAgeAndSize(options, lk.age ? next._ageObj : null);
        next._speciesObj = sp;
        next._ageObj = ageObj;
        next._sizeObj = sizeObj;
        next.rarity = rar;
        next.rank = rnk;
        next.identity = {
          ...next.identity,
          name: `${pick(DATA.NAMES.prefixes)}${pick(DATA.NAMES.suffixes)}`,
          title: pick(DATA.NAMES.titles),
          species: sp.name,
          hybridDetail: sp.hybridDetail || "",
          classification: `${rar.name} ${sp.cls}`,
          ageCategory: ageObj.name,
          ageSpan: ageObj.years,
          sizeCategory: sizeObj.name,
          wingspan: sizeObj.wingspan,
          discoveryStatus: pick(DATA.NAMES.discoveryStatuses),
        };
        next.stats = STAT.generateStats(sp, ageObj, sizeObj, rar, rnk);
        break;
      }
      case "appearance": {
        next.appearance = APP.generateAppearance(next._speciesObj, next._sizeObj, next.element, next.rarity);
        break;
      }
      case "element": {
        if (!lk.element) {
          next.element = pickElementBundle(options, null, next.rarity);
          next.appearance = APP.generateAppearance(next._speciesObj, next._sizeObj, next.element, next.rarity);
          next.abilities = AB.generateAbilities(next._speciesObj, next.element, next.rarity, next._ageObj);
          if (!lk.habitat) next.habitat = buildHabitat(next.identity.name, next.element, next._sizeObj, null);
        }
        break;
      }
      case "abilities": {
        next.abilities = AB.generateAbilities(next._speciesObj, next.element, next.rarity, next._ageObj);
        break;
      }
      case "personality": {
        next.personality = buildPersonality();
        break;
      }
      case "habitat": {
        if (!lk.habitat) next.habitat = buildHabitat(next.identity.name, next.element, next._sizeObj, null);
        break;
      }
      case "stats": {
        next.stats = STAT.generateStats(next._speciesObj, next._ageObj, next._sizeObj, next.rarity, next.rank);
        break;
      }
      case "lore": {
        next.lore = buildLore(next.identity.name, next._speciesObj, next.element, next.habitat, next.rarity, next._ageObj);
        break;
      }
      default:
        return generateDragon(options, locks, dragon);
    }
    return next;
  }

  function generateBatch(count, options, locks, currentDragon) {
    const safe = Math.max(2, Math.min(10, Number(count) || 3));
    const list = [];
    for (let i = 0; i < safe; i += 1) {
      list.push(generateDragon(options, locks, currentDragon));
    }
    return list;
  }

  window.DragonGenerator = {
    rollRarity,
    rollRank,
    pickCompatibleSize: (ageObj) => DATA.SIZES[pick(ageObj.sizes)],
    generateDragon,
    randomizeSection,
    generateBatch,
  };
})(window);
