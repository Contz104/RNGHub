/**
 * WEAPON RNG — Core Weapon & Legendary Weapon Generator Engine
 * Supports:
 *  - 23 Core Categories + Original Categories
 *  - 9 Weighted Rarities (100%) & 9 Independent Weapon Ranks (100%)
 *  - 15 Elemental Affinities (with dual-element support)
 *  - 7 Balanced RPG Equipment Statistics
 *  - Attribute Locking, 7 Individual Section Randomizers, Multi-Weapon Batch & Legendary Mode
 */
(function (window) {
  "use strict";

  const DATA = window.WeaponData;

  const STAT_DEFS = [
    { key: "attackPower", label: "Attack Power", max: 120 },
    { key: "magicPower", label: "Magic Power", max: 120 },
    { key: "criticalRating", label: "Critical Rating", max: 120 },
    { key: "speedRating", label: "Speed Rating", max: 120 },
    { key: "durability", label: "Durability", max: 120 },
    { key: "elementalPower", label: "Elemental Power", max: 120 },
    { key: "specialEffectRating", label: "Special Effect Rating", max: 120 },
  ];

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

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, Math.round(v)));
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

  function makeId(prefix) {
    const hex = Math.floor(Math.random() * 0xfffff).toString(16).toUpperCase().padStart(5, "0");
    return `${prefix || "WPN"}-${Date.now().toString(36).toUpperCase().slice(-4)}-${hex}`;
  }

  function rollRarity() {
    return rollWeighted(DATA.RARITIES);
  }

  function rollRank() {
    // Strictly independent from rarity
    return rollWeighted(DATA.RANKS);
  }

  function pickCategory(options, lockedCatObj) {
    if (lockedCatObj) return lockedCatObj;
    const pref = options && options.categoryFilter;
    if (pref && pref !== "Any") {
      if (pref === "Original") {
        const base = pick(DATA.CATEGORIES);
        const origName = `${pick(DATA.ORIGINAL_CAT_ADJ)} ${pick(DATA.ORIGINAL_CAT_NOUN)}`;
        return { ...base, name: origName, isOriginal: true, baseFamily: base.name };
      }
      const found = DATA.CATEGORIES.find((c) => c.name === pref);
      if (found) return { ...found, isOriginal: false, baseFamily: found.name };
    }
    const base = pick(DATA.CATEGORIES);
    if (Math.random() < 0.14) {
      const origName = `${pick(DATA.ORIGINAL_CAT_ADJ)} ${pick(DATA.ORIGINAL_CAT_NOUN)}`;
      return { ...base, name: origName, isOriginal: true, baseFamily: base.name };
    }
    return { ...base, isOriginal: false, baseFamily: base.name };
  }

  function pickElements(options, lockedElem) {
    if (lockedElem) return lockedElem;
    const pref = options && options.elementFilter;
    let primary = pick(DATA.ELEMENTS);
    if (pref && pref !== "Any") {
      primary = DATA.ELEMENTS.find((e) => e.name === pref) || primary;
    }
    let secondary = null;
    if (Math.random() < 0.36) {
      const pool = DATA.ELEMENTS.filter((e) => e.name !== primary.name && e.name !== "Neutral");
      if (pool.length) secondary = pick(pool);
    }
    return {
      primary,
      secondary,
      label: secondary ? `${primary.name} / ${secondary.name}` : primary.name,
    };
  }

  function buildAppearance(catObj, elemBundle, rarityObj, lockedMaterial, overrides) {
    const ov = overrides || {};
    const mainMaterial = ov.mainMaterial || lockedMaterial || pick(DATA.APPEARANCE.materials);
    const secondaryMaterial = ov.secondaryMaterial || pick(DATA.APPEARANCE.materials.filter((m) => m !== mainMaterial));
    const mainColour = ov.mainColour || pick(DATA.APPEARANCE.colours);
    const secondaryColour = ov.secondaryColour || pick(DATA.APPEARANCE.colours.filter((c) => c !== mainColour));

    return {
      mainMaterial,
      secondaryMaterial,
      mainColour,
      secondaryColour,
      shape: catObj.shape,
      designStyle: ov.designStyle || pick(DATA.APPEARANCE.styles),
      decorativeDetails: pick(DATA.APPEARANCE.details),
      specialVisualEffects: `${elemBundle.primary.aura}; ${rarityObj.aura}`,
      handleDesign: pick(DATA.APPEARANCE.grips),
      uniqueFeatures: pick(DATA.APPEARANCE.uniqueFeatures),
    };
  }

  function buildAbilities(elemBundle, rarityObj, isLegendary) {
    const pas = pick(DATA.ABILITIES.passive);
    const pri = pick(DATA.ABILITIES.primary);
    const sec = pick(DATA.ABILITIES.secondary);
    const spc = pick(DATA.ABILITIES.special);
    const ult = pick(DATA.ABILITIES.ultimate);

    return {
      passive: { name: pas.name, desc: pas.desc },
      primary: { name: `${elemBundle.primary.name} ${pri.name}`, desc: pri.desc },
      secondary: { name: sec.name, desc: sec.desc },
      special: {
        name: elemBundle.secondary ? `${elemBundle.secondary.name} ${spc.name}` : spc.name,
        desc: spc.desc,
      },
      ultimate: {
        name: isLegendary || rarityObj.tier >= 5 ? `Mythic ${ult.name}` : ult.name,
        desc: ult.desc,
      },
      uniqueTrait: pick(DATA.APPEARANCE.uniqueFeatures),
      elementalEffect: elemBundle.secondary
        ? `${elemBundle.primary.effect}; paired with ${elemBundle.secondary.name.toLowerCase()} resonance.`
        : `${elemBundle.primary.effect}.`,
      limitation: pick(DATA.ABILITIES.limitations),
    };
  }

  function buildStats(catObj, elemBundle, rarityObj, rankObj) {
    const cBias = catObj.bias || {};
    const eBias = (elemBundle.primary && elemBundle.primary.bias) || {};
    const base = rankObj.statBase || 50;
    const mult = rarityObj.statMult || 1.0;
    const stats = {};

    STAT_DEFS.forEach(({ key, max }) => {
      const jitter = randInt(-12, 12);
      const val = (base + jitter) * (0.76 + mult * 0.24) + (cBias[key] || 0) + (eBias[key] || 0);
      stats[key] = clamp(val, 8, max);
    });

    // Keep balance interesting on high rarities (avoid flat maxed stats everywhere)
    if (rarityObj.tier >= 5) {
      const dipKey = pick(["speedRating", "durability", "magicPower"]);
      stats[dipKey] = clamp(stats[dipKey] - randInt(8, 18), 20, 108);
    }

    return stats;
  }

  function buildLore(weaponName, catObj, elemBundle, rarityObj, lockedOrigin, overrides) {
    const ov = overrides || {};
    const civilization = ov.civilization || (lockedOrigin && lockedOrigin.civilization) || pick(DATA.LORE.civilizations);
    const creator = ov.creator || (lockedOrigin && lockedOrigin.creator) || pick(DATA.LORE.creators);
    const originalOwner = pick(DATA.LORE.originalOwners);
    const creationMethod = pick(DATA.LORE.creationMethods);
    const shortLore = `${weaponName} is a ${rarityObj.name} ${elemBundle.label} ${catObj.name} forged by ${creator} of the ${civilization}. ${creationMethod}`;

    return {
      shortLore,
      creator,
      originalOwner,
      civilization,
      creationMethod,
      historicalEvents: pickUnique(DATA.LORE.events, randInt(2, 3)),
      previousOwnership: `Passed from ${originalOwner} through two unnamed frontier custodians`,
      famousAchievements: pick(DATA.LORE.achievements),
      currentLocation: pick(DATA.LORE.locations),
      hiddenSecret: pick(DATA.LORE.secrets),
      weaponLegend: `Chroniclers of ${civilization} remember ${weaponName} as a ${rarityObj.name.toLowerCase()} emblem of ${elemBundle.primary.name.toLowerCase()} mastery.`,
    };
  }

  function buildRequirements(catObj, elemBundle, rankObj, isLegendary) {
    return {
      recommendedLevel: rankObj.recLevel,
      classCompatibility: catObj.classes,
      elementCompatibility: `${elemBundle.primary.name} Affinity (or Neutral Adaptability)`,
      skillRequirement: `${catObj.name} Mastery Tier ${Math.max(1, Math.ceil(rankObj.level / 2))}`,
      specialUnlockCondition: isLegendary
        ? pick(DATA.LORE.unlockConditions.slice(0, 3))
        : pick(DATA.LORE.unlockConditions),
      equipmentRestriction: pick(DATA.LORE.restrictions),
    };
  }

  function generateWeapon(options, locks, currentWeapon) {
    const opts = options || {};
    const lk = locks || {};
    const prev = currentWeapon || null;

    const catObj = pickCategory(opts, lk.category && prev ? prev._catObj : null);
    const elemBundle = pickElements(opts, lk.element && prev ? prev.element : null);
    const rarityObj = opts.forcedRarity || (lk.rarity && prev && prev.rarity) || rollRarity();
    const rankObj = (lk.rank && prev && prev.rank) || rollRank();
    const isLeg = Boolean(opts.isLegendary);

    const name = `${pick(DATA.NAMES.prefixes)} ${pick(DATA.NAMES.cores)}`;
    const identity = {
      name,
      title: pick(DATA.NAMES.titles),
      category: catObj.name,
      categoryFamily: catObj.baseFamily || catObj.name,
      isOriginalCategory: Boolean(catObj.isOriginal),
      weaponType: catObj.type,
      classification: `${rarityObj.name} ${catObj.cls}`,
      discoveryStatus: pick(DATA.NAMES.discoveryStatuses),
      isLegendarySpecial: isLeg,
    };

    const appearance = buildAppearance(
      catObj,
      elemBundle,
      rarityObj,
      lk.material && prev ? prev.appearance.mainMaterial : null,
      opts.appearanceOverrides
    );
    const abilities = buildAbilities(elemBundle, rarityObj, isLeg);
    const stats = buildStats(catObj, elemBundle, rarityObj, rankObj);
    const lore = buildLore(
      name,
      catObj,
      elemBundle,
      rarityObj,
      lk.origin && prev ? { civilization: prev.lore.civilization, creator: prev.lore.creator } : null,
      opts.loreOverrides
    );
    const requirements = buildRequirements(catObj, elemBundle, rankObj, isLeg);

    return {
      id: makeId(isLeg ? "LEG" : "WPN"),
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      identity,
      rarity: rarityObj,
      rank: rankObj,
      element: elemBundle,
      appearance,
      abilities,
      stats,
      lore,
      requirements,
      _catObj: catObj,
    };
  }

  function generateLegendaryWeapon(options) {
    const highRarities = DATA.RARITIES.filter((r) => ["Legendary", "Mythical", "Ancient", "Divine"].includes(r.name));
    const chosenRarity = pick(highRarities);
    const w = generateWeapon(
      { ...(options || {}), forcedRarity: chosenRarity, isLegendary: true },
      {},
      null
    );
    // Legendary weapons receive an elevated poetic title & richer historical event list
    w.identity.name = `${pick(DATA.NAMES.prefixes)} ${pick(DATA.NAMES.cores)}, ${pick(DATA.NAMES.titles)}`;
    w.lore.historicalEvents = pickUnique(DATA.LORE.events, 3);
    return w;
  }

  function randomizeSection(weapon, section, locks, options) {
    if (!weapon) return generateWeapon(options, locks, null);
    const lk = locks || {};
    const next = JSON.parse(JSON.stringify(weapon));

    switch (section) {
      case "identity": {
        const cat = lk.category ? next._catObj : pickCategory(options, null);
        const rar = lk.rarity ? next.rarity : rollRarity();
        const rnk = lk.rank ? next.rank : rollRank();
        const elem = lk.element ? next.element : pickElements(options, null);
        next._catObj = cat;
        next.rarity = rar;
        next.rank = rnk;
        next.element = elem;
        next.identity = {
          ...next.identity,
          name: `${pick(DATA.NAMES.prefixes)} ${pick(DATA.NAMES.cores)}`,
          title: pick(DATA.NAMES.titles),
          category: cat.name,
          categoryFamily: cat.baseFamily || cat.name,
          isOriginalCategory: Boolean(cat.isOriginal),
          weaponType: cat.type,
          classification: `${rar.name} ${cat.cls}`,
          discoveryStatus: pick(DATA.NAMES.discoveryStatuses),
        };
        next.stats = buildStats(cat, elem, rar, rnk);
        next.requirements = buildRequirements(cat, elem, rnk, next.identity.isLegendarySpecial);
        next.lore = buildLore(next.identity.name, cat, elem, rar, lk.origin ? next.lore : null);
        break;
      }
      case "appearance": {
        next.appearance = buildAppearance(
          next._catObj || DATA.CATEGORIES[0],
          next.element,
          next.rarity,
          lk.material ? next.appearance.mainMaterial : null
        );
        break;
      }
      case "abilities": {
        next.abilities = buildAbilities(next.element, next.rarity, next.identity.isLegendarySpecial);
        break;
      }
      case "stats": {
        next.stats = buildStats(next._catObj || DATA.CATEGORIES[0], next.element, next.rarity, next.rank);
        break;
      }
      case "lore": {
        next.lore = buildLore(
          next.identity.name,
          next._catObj || DATA.CATEGORIES[0],
          next.element,
          next.rarity,
          lk.origin ? next.lore : null
        );
        break;
      }
      case "requirements": {
        next.requirements = buildRequirements(next._catObj || DATA.CATEGORIES[0], next.element, next.rank, next.identity.isLegendarySpecial);
        break;
      }
      default:
        return generateWeapon(options, locks, weapon);
    }
    return next;
  }

  function generateBatch(count, options, locks, currentWeapon) {
    const safe = clamp(Number(count) || 3, 2, 10);
    const list = [];
    for (let i = 0; i < safe; i += 1) {
      list.push(generateWeapon(options, locks, currentWeapon));
    }
    return list;
  }

  window.WeaponGenerator = {
    STAT_DEFS,
    rollRarity,
    rollRank,
    generateWeapon,
    generateLegendaryWeapon,
    randomizeSection,
    generateBatch,
  };
})(window);
