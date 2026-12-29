/**
 * MONSTER RNG — Monster Generation Engine
 * Supports:
 *  - Full random generation with 16 core species + original species generator
 *  - Weighted Rarity (100% total) & Independent Threat Rank (F..EX)
 *  - Attribute Locking (preserves locked attributes on regeneration)
 *  - Individual Section Randomization (identity, physical, abilities, behaviour, habitat, stats, lore)
 *  - Batch Multi-Monster Generation
 */
(function (window) {
  "use strict";

  const DATA = window.MonsterData;

  const STAT_DEFS = [
    { key: "hp", label: "HP", max: 9999, isHp: true },
    { key: "attack", label: "Attack", max: 120 },
    { key: "defence", label: "Defence", max: 120 },
    { key: "speed", label: "Speed", max: 120 },
    { key: "intelligence", label: "Intelligence", max: 120 },
    { key: "magic", label: "Magic", max: 120 },
    { key: "resistance", label: "Resistance", max: 120 },
  ];

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, Math.round(v)));
  }

  function makeId() {
    const hex = Math.floor(Math.random() * 0xfffff).toString(16).toUpperCase().padStart(5, "0");
    return `MON-${Date.now().toString(36).toUpperCase().slice(-4)}-${hex}`;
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

  function rollRarity() {
    return rollWeighted(DATA.RARITIES);
  }

  function rollThreatRank() {
    // Explicitly independent from rarity!
    return rollWeighted(DATA.THREAT_RANKS);
  }

  function makeMonsterName() {
    const pre = pick(DATA.NAMES.prefixes);
    const root = pick(DATA.NAMES.roots);
    return `${pre}${root}`;
  }

  function pickSpecies(options, lockedSpeciesObj) {
    if (lockedSpeciesObj) return lockedSpeciesObj;
    const pref = options && options.speciesFilter;
    if (pref && pref !== "Any") {
      if (pref === "Original") {
        const base = pick(DATA.SPECIES);
        const origName = `${pick(DATA.ORIGINAL_SPECIES_PREFIXES)}-${pick(DATA.ORIGINAL_SPECIES_ROOTS)}`;
        return {
          ...base,
          name: origName,
          family: base.name,
          isOriginal: true,
          classification: `Original ${base.classification}`,
        };
      }
      const found = DATA.SPECIES.find((s) => s.name === pref);
      if (found) return { ...found, family: found.name, isOriginal: false };
    }
    // 20% chance to produce an original sub-species name rooted in a real family
    const base = pick(DATA.SPECIES);
    if (Math.random() < 0.2) {
      const origName = `${pick(DATA.ORIGINAL_SPECIES_PREFIXES)}-${pick(DATA.ORIGINAL_SPECIES_ROOTS)}`;
      return {
        ...base,
        name: origName,
        family: base.name,
        isOriginal: true,
        classification: `Original ${base.classification}`,
      };
    }
    return { ...base, family: base.name, isOriginal: false };
  }

  function pickElements(options, lockedElementObj) {
    if (lockedElementObj) return lockedElementObj;
    const pref = options && options.elementFilter;
    let primary = pick(DATA.ELEMENTS);
    if (pref && pref !== "Any") {
      primary = DATA.ELEMENTS.find((e) => e.name === pref) || primary;
    }
    let secondary = null;
    if (Math.random() < 0.38) {
      const others = DATA.ELEMENTS.filter((e) => e.name !== primary.name && e.name !== "Neutral");
      if (others.length) secondary = pick(others);
    }
    return {
      primary,
      secondary,
      label: secondary ? `${primary.name} / ${secondary.name}` : primary.name,
    };
  }

  function buildPhysical(speciesObj, elementBundle, lockedSize) {
    const sizeObj = lockedSize || pick(DATA.PHYSICAL.sizes);
    const bodyStructure = (speciesObj.bodyBias && Math.random() < 0.72)
      ? pick(speciesObj.bodyBias)
      : pick(DATA.PHYSICAL.bodyStructures);
    const mainColour = pick(DATA.PHYSICAL.colours);
    let secondaryColour = pick(DATA.PHYSICAL.colours);
    if (secondaryColour === mainColour) {
      secondaryColour = pick(DATA.PHYSICAL.colours.filter((c) => c !== mainColour));
    }
    const texture = pick(DATA.PHYSICAL.textures);
    const eyes = pick(DATA.PHYSICAL.eyes);
    const headStructure = pick(DATA.PHYSICAL.headStructures);
    const limbs = pick(DATA.PHYSICAL.limbs);
    const distinctiveFeatures = pick(DATA.PHYSICAL.distinctiveFeatures);
    const naturalAppearance = `A ${sizeObj.size.toLowerCase()} ${mainColour.toLowerCase()} and ${secondaryColour.toLowerCase()} ${speciesObj.name.toLowerCase()} with ${texture.toLowerCase()}, ${headStructure.toLowerCase()}, and ${elementBundle.primary.aura}.`;

    return {
      bodyStructure,
      sizeCategory: sizeObj.size,
      heightCategory: sizeObj.height,
      mainColour,
      secondaryColour,
      texture,
      eyes,
      headStructure,
      limbs,
      distinctiveFeatures,
      naturalAppearance,
    };
  }

  function buildAbilities(elementBundle, rarityObj) {
    const main = pick(DATA.ABILITIES.main);
    const secondary = pick(DATA.ABILITIES.secondary);
    const passive = pick(DATA.ABILITIES.passive);
    const special = pick(DATA.ABILITIES.special);
    const ultimate = pick(DATA.ABILITIES.ultimate);

    return {
      main: {
        name: `${elementBundle.primary.name} ${main.name}`,
        desc: main.desc,
      },
      secondary: {
        name: secondary.name,
        desc: secondary.desc,
      },
      passive: {
        name: passive.name,
        desc: passive.desc,
      },
      special: {
        name: elementBundle.secondary ? `${elementBundle.secondary.name} ${special.name}` : special.name,
        desc: special.desc,
      },
      ultimate: {
        name: rarityObj.tier >= 5 ? `Apex ${ultimate.name}` : ultimate.name,
        desc: ultimate.desc,
      },
      weakness: elementBundle.primary.weakness,
      resistance: elementBundle.secondary
        ? `${elementBundle.primary.resistance}, ${elementBundle.secondary.resistance}`
        : elementBundle.primary.resistance,
      uniqueTrait: pick(DATA.ABILITIES.uniqueTraits),
    };
  }

  function buildBehaviour() {
    return {
      temperament: pick(DATA.BEHAVIOUR.temperaments),
      intelligence: pick(DATA.BEHAVIOUR.intelligences),
      aggression: pick(DATA.BEHAVIOUR.aggressions),
      social: pick(DATA.BEHAVIOUR.socials),
      huntingStyle: pick(DATA.BEHAVIOUR.huntingStyles),
      activityPeriod: pick(DATA.BEHAVIOUR.activityPeriods),
      territorial: pick(DATA.BEHAVIOUR.territorials),
      special: pick(DATA.BEHAVIOUR.specialBehaviours),
    };
  }

  function buildHabitat(lockedHabitat) {
    if (lockedHabitat) return lockedHabitat;
    const primary = pick(DATA.HABITATS);
    const secondary = pick(DATA.HABITATS.filter((h) => h.name !== primary.name));
    const territory = `${randInt(3, 45)} km² radius around ${primary.env.toLowerCase()}`;
    const description = `Thrives across ${primary.name} (${primary.climate.toLowerCase()}), occasionally migrating into ${secondary.name} when seasonal resources shift.`;

    return {
      primary: primary.name,
      secondary: secondary.name,
      climate: primary.climate,
      preferredEnvironment: primary.env,
      territory,
      naturalResources: primary.resources,
      description,
    };
  }

  function buildStats(speciesObj, elementBundle, rarityObj, threatObj) {
    const sMod = speciesObj.statMod || {};
    const eMod = (elementBundle.primary && elementBundle.primary.statMod) || {};
    const base = threatObj.statBase || 48;
    const mult = rarityObj.statMult || 1.0;

    const rollCore = (key) => {
      const jitter = randInt(-14, 14);
      const raw = (base + jitter) * (0.78 + mult * 0.22) + (sMod[key] || 0) + (eMod[key] || 0);
      return clamp(raw, 8, 120);
    };

    const hpRaw = (threatObj.hpBase || 800) * mult * (0.84 + Math.random() * 0.34);

    return {
      hp: clamp(hpRaw, 90, 9999),
      attack: rollCore("attack"),
      defence: rollCore("defence"),
      speed: rollCore("speed"),
      intelligence: rollCore("intelligence"),
      magic: rollCore("magic"),
      resistance: rollCore("resistance"),
    };
  }

  function buildLore(identity, elementBundle, habitat, behaviour, rarityObj, threatObj) {
    const origin = pick(DATA.LORE.origins);
    const backstory = `Cataloged as a ${rarityObj.name.toLowerCase()} ${identity.species.toLowerCase()} (${threatObj.name} — ${threatObj.label}), ${identity.name} is ${rarityObj.loreTag}. Attuned to ${elementBundle.label.toLowerCase()}, it relies on ${behaviour.huntingStyle.toLowerCase()} across ${habitat.primary}.`;
    const shortLore = `${identity.name} (${identity.species}) is a ${rarityObj.name} ${threatObj.name} ${elementBundle.label} monster inhabiting ${habitat.primary}. ${origin}`;

    return {
      origin,
      backstory,
      shortLore,
      historicalRecords: pick(DATA.LORE.historicalRecords),
      knownLegends: pick(DATA.LORE.legends),
      discoveryLocation: `${habitat.primary} (${habitat.preferredEnvironment})`,
      uniqueTrivia: pick(DATA.LORE.trivia),
      ecologicalRole: pick(DATA.LORE.ecologicalRoles),
      mysteriousSecret: pick(DATA.LORE.secrets),
    };
  }

  function generateMonster(options, locks, currentMonster) {
    const opts = options || {};
    const lk = locks || {};
    const prev = currentMonster || null;

    const lockedSpecies = lk.species && prev ? prev._speciesObj : null;
    const lockedElement = lk.element && prev ? prev.element : null;
    const lockedRarity = lk.rarity && prev ? prev.rarity : null;
    const lockedThreat = lk.threatRank && prev ? prev.threatRank : null;
    const lockedHabitat = lk.habitat && prev ? prev.habitat : null;
    const lockedSize = lk.size && prev
      ? { size: prev.physical.sizeCategory, height: prev.physical.heightCategory }
      : null;

    const speciesObj = pickSpecies(opts, lockedSpecies);
    const elementBundle = pickElements(opts, lockedElement);
    const rarityObj = lockedRarity || rollRarity();
    const threatObj = lockedThreat || rollThreatRank();

    const identity = {
      name: makeMonsterName(),
      species: speciesObj.name,
      speciesFamily: speciesObj.family || speciesObj.name,
      isOriginalSpecies: Boolean(speciesObj.isOriginal),
      title: pick(DATA.NAMES.titles),
      classification: speciesObj.classification,
      discoveryStatus: pick(DATA.NAMES.discoveryStatuses),
    };

    const physical = buildPhysical(speciesObj, elementBundle, lockedSize);
    const abilities = buildAbilities(elementBundle, rarityObj);
    const behaviour = buildBehaviour();
    const habitat = buildHabitat(lockedHabitat);
    const stats = buildStats(speciesObj, elementBundle, rarityObj, threatObj);
    const lore = buildLore(identity, elementBundle, habitat, behaviour, rarityObj, threatObj);

    return {
      id: makeId(),
      generatedAt: new Date().toISOString(),
      identity,
      rarity: rarityObj,
      threatRank: threatObj,
      element: elementBundle,
      physical,
      abilities,
      behaviour,
      habitat,
      stats,
      lore,
      _speciesObj: speciesObj,
    };
  }

  function randomizeSection(monster, section, locks, options) {
    if (!monster) return generateMonster(options, locks, null);
    const lk = locks || {};
    const next = JSON.parse(JSON.stringify(monster));

    switch (section) {
      case "identity": {
        const sp = lk.species ? next._speciesObj : pickSpecies(options, null);
        const rar = lk.rarity ? next.rarity : rollRarity();
        const thr = lk.threatRank ? next.threatRank : rollThreatRank();
        const elem = lk.element ? next.element : pickElements(options, null);
        next._speciesObj = sp;
        next.rarity = rar;
        next.threatRank = thr;
        next.element = elem;
        next.identity = {
          name: makeMonsterName(),
          species: sp.name,
          speciesFamily: sp.family || sp.name,
          isOriginalSpecies: Boolean(sp.isOriginal),
          title: pick(DATA.NAMES.titles),
          classification: sp.classification,
          discoveryStatus: pick(DATA.NAMES.discoveryStatuses),
        };
        next.stats = buildStats(sp, elem, rar, thr);
        next.lore = buildLore(next.identity, elem, next.habitat, next.behaviour, rar, thr);
        break;
      }
      case "physical": {
        const lockedSize = lk.size
          ? { size: next.physical.sizeCategory, height: next.physical.heightCategory }
          : null;
        next.physical = buildPhysical(next._speciesObj || DATA.SPECIES[0], next.element, lockedSize);
        break;
      }
      case "abilities": {
        next.abilities = buildAbilities(next.element, next.rarity);
        break;
      }
      case "behaviour": {
        next.behaviour = buildBehaviour();
        next.lore = buildLore(next.identity, next.element, next.habitat, next.behaviour, next.rarity, next.threatRank);
        break;
      }
      case "habitat": {
        if (!lk.habitat) {
          next.habitat = buildHabitat(null);
          next.lore = buildLore(next.identity, next.element, next.habitat, next.behaviour, next.rarity, next.threatRank);
        }
        break;
      }
      case "stats": {
        next.stats = buildStats(next._speciesObj || DATA.SPECIES[0], next.element, next.rarity, next.threatRank);
        break;
      }
      case "lore": {
        next.lore = buildLore(next.identity, next.element, next.habitat, next.behaviour, next.rarity, next.threatRank);
        break;
      }
      default:
        return generateMonster(options, locks, monster);
    }

    return next;
  }

  function generateBatch(count, options, locks, currentMonster) {
    const safeCount = clamp(Number(count) || 3, 2, 10);
    const list = [];
    for (let i = 0; i < safeCount; i += 1) {
      list.push(generateMonster(options, locks, currentMonster));
    }
    return list;
  }

  window.MonsterGenerator = {
    STAT_DEFS,
    rollRarity,
    rollThreatRank,
    generateMonster,
    randomizeSection,
    generateBatch,
  };
})(window);
