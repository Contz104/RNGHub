/**
 * GUN RNG — Purely Fictional Sci-Fi & Fantasy RPG Equipment, Energy, Ability,
 * Evolution, Cosmetic Skin, Set & Loadout Generator Engine
 */
(function (window) {
  "use strict";

  const DATA = window.GunData;

  const ATTR_DEFS = [
    { key: "energyPower", label: "Energy Power", max: 120 },
    { key: "stability", label: "Stability", max: 120 },
    { key: "control", label: "Control", max: 120 },
    { key: "specialEffect", label: "Special Effect Strength", max: 120 },
    { key: "durability", label: "Durability", max: 120 },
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
    return `${prefix || "EQP"}-${Date.now().toString(36).toUpperCase().slice(-4)}-${hex}`;
  }

  function rollRarity() {
    return rollWeighted(DATA.RARITIES);
  }

  function rollRank() {
    return rollWeighted(DATA.RANKS);
  }

  // ENERGY & ELEMENT GENERATOR
  function generateEnergy(preferredType) {
    let eObj = pick(DATA.ENERGIES);
    if (preferredType && preferredType !== "Any") {
      eObj = DATA.ENERGIES.find((e) => e.name === preferredType) || eObj;
    }
    const rar = rollRarity();
    return {
      id: makeId("ENR"),
      energyName: `${pick(DATA.PREFIXES)} ${eObj.name} Core`,
      energyType: eObj.name,
      colour: eObj.color,
      visualEffect: `${eObj.visual} accented by ${rar.aura}`,
      fictionalSource: eObj.source,
      specialProperty: eObj.prop,
      energyStability: pick(["Harmonized (High)", "Balanced (Steady)", "Volatile Surge (Dynamic)", "Crystalline Locked (Ultra-Steady)"]),
      rarity: rar,
    };
  }

  // FICTIONAL ABILITY GENERATOR
  function generateAbility(energyObj, preferredCategory) {
    const eObj = energyObj || pick(DATA.ENERGIES);
    let catObj = pick(DATA.ABILITY_CATEGORIES);
    if (preferredCategory && preferredCategory !== "Any") {
      catObj = DATA.ABILITY_CATEGORIES.find((c) => c.name === preferredCategory) || catObj;
    }
    const name = `${pick(DATA.PREFIXES)} ${eObj.name} ${catObj.name}`;
    return {
      id: makeId("ABL"),
      name,
      category: catObj.name,
      element: eObj.name,
      elementColor: eObj.color,
      description: `Channels fictional ${eObj.name.toLowerCase()} resonance into an abstract ${catObj.name.toLowerCase()} RPG skill.`,
      visualEffect: `Projects ${eObj.visual} with pixel-art light trails.`,
      rpgEffect: catObj.rpg,
      cooldownCategory: catObj.cd,
      limitation: pick(DATA.LIMITATIONS),
      upgradePotential: `Unlocks enhanced ${catObj.name.toLowerCase()} echo tier upon equipment evolution.`,
    };
  }

  function computeAttributes(catObj, rarityObj, rankObj) {
    const bias = (catObj && catObj.bias) || {};
    const base = (rankObj && rankObj.statBase) || 56;
    const mult = (rarityObj && rarityObj.statMult) || 1.0;
    const stats = { rangeClass: (catObj && catObj.rangeClass) || "Medium" };
    ATTR_DEFS.forEach(({ key, max }) => {
      const jitter = randInt(-10, 10);
      stats[key] = clamp((base + jitter) * (0.76 + mult * 0.24) + (bias[key] || 0), 10, max);
    });
    return stats;
  }

  // MAIN FICTIONAL EQUIPMENT GENERATOR
  function generateEquipment(options, locks, currentEq) {
    const opts = options || {};
    const lk = locks || {};
    const prev = currentEq || null;

    let catObj = pick(DATA.CATEGORIES);
    if (lk.category && prev && prev._catObj) {
      catObj = prev._catObj;
    } else if (opts.categoryFilter && opts.categoryFilter !== "Any") {
      const byExact = DATA.CATEGORIES.find((c) => c.name === opts.categoryFilter);
      if (byExact) catObj = byExact;
      else {
        const byGroup = DATA.CATEGORIES.filter((c) => c.group === opts.categoryFilter);
        if (byGroup.length) catObj = pick(byGroup);
      }
    }

    let eObj = pick(DATA.ENERGIES);
    if (lk.energy && prev && prev._energyObj) {
      eObj = prev._energyObj;
    } else if (opts.energyFilter && opts.energyFilter !== "Any") {
      eObj = DATA.ENERGIES.find((e) => e.name === opts.energyFilter) || eObj;
    }

    const rarityObj = opts.forcedRarity || (lk.rarity && prev && prev.rarity) || rollRarity();
    const rankObj = (lk.rank && prev && prev.rank) || rollRank();
    const manufacturer = (lk.manufacturer && prev && prev.manufacturer) || pick(DATA.MANUFACTURERS);
    const designTheme = (lk.theme && prev && prev.designTheme) || pick(DATA.THEMES);

    const mainColour = pick(DATA.COLOURS);
    const secondaryColour = pick(DATA.COLOURS.filter((c) => c !== mainColour));
    const name = opts.forcedName || `${pick(DATA.PREFIXES)} ${pick(DATA.CORES)} ${catObj.name.split(" ").pop()}`;
    const ability = generateAbility(eObj, "Any");
    const attributes = computeAttributes(catObj, rarityObj, rankObj);
    const techLevel = pick(DATA.TECH_LEVELS);

    return {
      id: makeId("EQP"),
      entryType: "equipment",
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      name,
      equipmentType: catObj.name,
      category: catObj.name,
      categoryGroup: catObj.group,
      manufacturer,
      classification: `${rarityObj.name} ${catObj.cls}`,
      rarity: rarityObj,
      rank: rankObj,
      element: eObj.name,
      energyType: eObj.name,
      energyColor: eObj.color,
      technologyLevel: techLevel,
      designTheme,
      appearanceDescription: `A ${designTheme.toLowerCase()} ${catObj.name.toLowerCase()} finished in ${mainColour.toLowerCase()} and ${secondaryColour.toLowerCase()}, housing a visible ${eObj.source.toLowerCase()} emitting ${eObj.visual}.`,
      mainColour,
      secondaryColour,
      specialFeatures: [
        `Visible ${eObj.source} glowing softly along the frame`,
        `Self-stabilizing ${techLevel.toLowerCase()} crystal emitter`,
      ],
      ability,
      attributes,
      strengths: pick(DATA.STRENGTHS),
      weaknesses: pick(DATA.WEAKNESSES),
      limitations: pick(DATA.LIMITATIONS),
      originStory: `Crafted by ${manufacturer} during the Starless Frontier era as an iconic ${catObj.group.toLowerCase()} centerpiece.`,
      loreDescription: `Chronicled across fantasy and sci-fi guilds, ${name} exemplifies ${designTheme.toLowerCase()} artistry infused with ${eObj.name.toLowerCase()} resonance.`,
      _catObj: catObj,
      _energyObj: eObj,
    };
  }

  function rerollSection(eq, section, locks, options) {
    if (!eq) return generateEquipment(options, locks, null);
    const lk = locks || {};
    const next = JSON.parse(JSON.stringify(eq));
    const cObj = next._catObj || DATA.CATEGORIES[0];
    const eObj = next._energyObj || DATA.ENERGIES[0];

    switch (section) {
      case "identity": {
        const fresh = generateEquipment(options, lk, next);
        next.name = fresh.name;
        next.equipmentType = fresh.equipmentType;
        next.category = fresh.category;
        next.categoryGroup = fresh.categoryGroup;
        next.manufacturer = fresh.manufacturer;
        next.classification = fresh.classification;
        next.rarity = fresh.rarity;
        next.rank = fresh.rank;
        next.element = fresh.element;
        next.energyType = fresh.energyType;
        next.energyColor = fresh.energyColor;
        next.technologyLevel = fresh.technologyLevel;
        next._catObj = fresh._catObj;
        next._energyObj = fresh._energyObj;
        break;
      }
      case "attributes": {
        next.attributes = computeAttributes(cObj, next.rarity, next.rank);
        break;
      }
      case "appearance": {
        if (!lk.theme) next.designTheme = pick(DATA.THEMES);
        next.mainColour = pick(DATA.COLOURS);
        next.secondaryColour = pick(DATA.COLOURS.filter((c) => c !== next.mainColour));
        next.appearanceDescription = `A ${next.designTheme.toLowerCase()} ${next.equipmentType.toLowerCase()} styled in ${next.mainColour.toLowerCase()} and ${next.secondaryColour.toLowerCase()} with ${eObj.visual}.`;
        break;
      }
      case "ability": {
        next.ability = generateAbility(eObj, "Any");
        break;
      }
      case "traits": {
        next.strengths = pick(DATA.STRENGTHS);
        next.weaknesses = pick(DATA.WEAKNESSES);
        next.limitations = pick(DATA.LIMITATIONS);
        break;
      }
      case "lore": {
        next.originStory = `Commissioned by ${next.manufacturer} to showcase pure ${next.energyType.toLowerCase()} craftsmanship.`;
        next.loreDescription = `${next.name} remains a sought-after collectible in galactic archives for its ${next.designTheme.toLowerCase()} silhouette.`;
        break;
      }
      default:
        return generateEquipment(options, locks, eq);
    }
    return next;
  }

  function generateBatch(count, options, locks, currentEq) {
    const safe = Math.max(2, Math.min(10, Number(count) || 3));
    const list = [];
    for (let i = 0; i < safe; i += 1) {
      list.push(generateEquipment(options, locks, currentEq));
    }
    return list;
  }

  // EQUIPMENT EVOLUTION GENERATOR (preserves original equipment strictly!)
  function generateEvolution(originalEq) {
    const orig = originalEq || generateEquipment();
    const origSnap = JSON.parse(JSON.stringify(orig));
    const nextRarIdx = Math.min(DATA.RARITIES.length - 1, ((orig.rarity && orig.rarity.tier) || 1));
    const nextRankIdx = Math.min(DATA.RANKS.length - 1, ((orig.rank && orig.rank.level) || 1));
    const newRar = DATA.RARITIES[nextRarIdx];
    const newRank = DATA.RANKS[nextRankIdx];
    const secEnergy = pick(DATA.ENERGIES.filter((e) => e.name !== orig.energyType));

    const evoName = `${pick(["Ascendant", "Sovereign", "Astral", "Hyper", "Celestial", "Transcendent"])} ${orig.name}`;
    const updatedAttrs = { rangeClass: orig.attributes.rangeClass };
    ATTR_DEFS.forEach(({ key, max }) => {
      updatedAttrs[key] = clamp(Number(orig.attributes[key] || 50) + randInt(8, 18), 10, max);
    });

    return {
      id: makeId("EVO"),
      entryType: "evolutions",
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      name: evoName,
      category: orig.category,
      energyType: `${orig.energyType} / ${secEnergy.name}`,
      originalEquipment: origSnap,
      evolutionName: evoName,
      newClassification: `${newRar.name} Evolved ${orig.equipmentType}`,
      newAppearance: `${orig.appearanceDescription} Upgraded with floating ${secEnergy.name.toLowerCase()} halo fins and gilded runes.`,
      enhancedEnergyType: `${orig.energyType} + ${secEnergy.name} Fusion`,
      newAbility: generateAbility(secEnergy, "Ultimate"),
      updatedAttributes: updatedAttrs,
      newSpecialEffect: `Harmonizes ${orig.energyType.toLowerCase()} and ${secEnergy.name.toLowerCase()} waves for expanded RPG aura brilliance.`,
      evolutionLore: `Reforged inside a celestial star-observatory, ${orig.name} awakened its dormant second core to become ${evoName}.`,
      rarity: newRar,
      rank: newRank,
    };
  }

  // COSMETIC CUSTOMIZATION GENERATOR (visual skin only; never alters original stats/abilities!)
  function generateCustomDesign(baseEq) {
    const eq = baseEq || generateEquipment();
    const C = DATA.CUSTOM_DATA;
    const col1 = pick(DATA.COLOURS);
    const col2 = pick(DATA.COLOURS.filter((c) => c !== col1));
    const skinName = `${pick(DATA.PREFIXES)} "${col1}" Skin — ${eq.name}`;

    return {
      id: makeId("SKN"),
      entryType: "customs",
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      name: skinName,
      baseEquipmentId: eq.id,
      baseEquipmentName: eq.name,
      category: eq.category,
      energyType: eq.energyType,
      rarity: eq.rarity,
      rank: eq.rank,
      bodyDesign: pick(C.bodyDesigns),
      energyCoreAppearance: pick(C.coreStyles),
      surfaceMaterial: pick(C.materials),
      decorativePattern: pick(C.patterns),
      colourScheme: `${col1} & ${col2}`,
      lightEffect: pick(C.lightEffects),
      symbolEmblem: pick(C.emblems),
      energyAura: pick(C.auras),
      visualUpgrade: pick(C.upgrades),
      specialCosmeticEffect: pick(C.cosmeticEffects),
    };
  }

  // EQUIPMENT SET GENERATOR (Small=3, Medium=4, Large=6)
  function generateEquipmentSet(sizeKey) {
    const countMap = { small: 3, medium: 4, large: 6 };
    const count = countMap[sizeKey] || 4;
    const sharedEnergy = pick(DATA.ENERGIES);
    const sharedTheme = pick(DATA.THEMES);
    const setPrefix = `${pick(DATA.PREFIXES)} ${pick(["Sovereign", "Astral", "Horizon", "Vanguard", "Starless"])}`;
    const setRarity = rollRarity();
    const chosenCats = pickUnique(DATA.CATEGORIES, count);

    const items = chosenCats.map((cat) =>
      generateEquipment(
        {
          categoryFilter: cat.name,
          energyFilter: sharedEnergy.name,
          forcedName: `${setPrefix} ${cat.name}`,
          forcedRarity: setRarity,
        },
        {},
        null
      )
    );

    return {
      id: makeId("SET"),
      entryType: "sets",
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      name: `${setPrefix} Collection`,
      category: `${count}-Piece Set`,
      energyType: sharedEnergy.name,
      energyColor: sharedEnergy.color,
      rarity: setRarity,
      rank: items[0].rank,
      setTheme: `${sharedTheme} · ${sharedEnergy.name} Resonance`,
      setLore: `Assembled by the ${items[0].manufacturer} as a coordinated ${count}-piece galactic expedition archive.`,
      sharedVisualIdentity: `${sharedTheme} silhouettes unified by ${sharedEnergy.visual}.`,
      setBonus: `Coordinated ${sharedEnergy.name} Synergy: grants +15% abstract RPG special-effect brilliance when collected together.`,
      collectionDescription: `A ${sizeKey || "medium"} (${count}-item) themed fantasy/sci-fi RPG equipment set spanning Light, Medium, Heavy, and Special roles.`,
      items,
    };
  }

  // RANDOM LOADOUT GENERATOR (3 Slots: Primary, Secondary, Special + per-slot locking/rerolling)
  function generateLoadout(locks, currentLoadout) {
    const lk = locks || {};
    const prev = currentLoadout || null;
    const sharedEnergy = (prev && (lk.primary || lk.secondary || lk.special) && prev._energyObj) || pick(DATA.ENERGIES);

    const primary =
      lk.primary && prev && prev.primary
        ? prev.primary
        : generateEquipment({ categoryFilter: "Medium Equipment", energyFilter: sharedEnergy.name });
    const secondary =
      lk.secondary && prev && prev.secondary
        ? prev.secondary
        : generateEquipment({ categoryFilter: "Light Equipment", energyFilter: sharedEnergy.name });
    const special =
      lk.special && prev && prev.special
        ? prev.special
        : generateEquipment({ categoryFilter: "Special Equipment", energyFilter: sharedEnergy.name });

    const theme = `${pick(DATA.PREFIXES)} ${sharedEnergy.name} Explorer Loadout`;
    return {
      id: makeId("LDT"),
      entryType: "sets",
      isLoadout: true,
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      name: theme,
      category: "RPG Loadout (3-Slot)",
      energyType: sharedEnergy.name,
      energyColor: sharedEnergy.color,
      rarity: special.rarity,
      rank: primary.rank,
      primary,
      secondary,
      special,
      energyAffinity: sharedEnergy.name,
      loadoutTheme: theme,
      combinedVisualIdentity: `Matching ${sharedEnergy.name.toLowerCase()} glowing trim across Light, Medium, and Special RPG slots.`,
      setBonus: `Tri-Slot ${sharedEnergy.name} Harmony: boosts RPG cooldown flow and visual aura intensity.`,
      items: [primary, secondary, special],
      _energyObj: sharedEnergy,
    };
  }

  window.GunGenerator = {
    ATTR_DEFS,
    rollRarity,
    rollRank,
    generateEnergy,
    generateAbility,
    generateEquipment,
    rerollSection,
    generateBatch,
    generateEvolution,
    generateCustomDesign,
    generateEquipmentSet,
    generateLoadout,
  };
})(window);
