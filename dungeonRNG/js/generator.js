/**
 * DUNGEON RNG — Core Dungeon Generation Engine
 * Supports:
 *  - 16 Dungeon Types + Original Type generation
 *  - Weighted Rarity (100% total) & Independent Threat Rank (F..EX)
 *  - Multi-floor & Room generation via FloorGenerator + RoomGenerator
 *  - Attribute Locking & Individual Section Randomization
 *  - Multi-Dungeon Batch Generation
 */
(function (window) {
  "use strict";

  const DATA = window.DungeonData;
  const FLOOR_GEN = window.DungeonFloorGenerator;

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
    return `DNG-${Date.now().toString(36).toUpperCase().slice(-4)}-${hex}`;
  }

  function rollRarity() {
    return rollWeighted(DATA.RARITIES);
  }

  function rollThreatRank() {
    return rollWeighted(DATA.THREAT_RANKS);
  }

  function pickDungeonType(options, lockedTypeObj) {
    if (lockedTypeObj) return lockedTypeObj;
    const pref = options && options.typeFilter;
    if (pref && pref !== "Any") {
      if (pref === "Original") {
        const base = pick(DATA.DUNGEON_TYPES);
        const origName = `${pick(DATA.ORIGINAL_TYPE_ADJ)} ${pick(DATA.ORIGINAL_TYPE_NOUN)}`;
        return { ...base, name: origName, isOriginal: true, baseFamily: base.name };
      }
      const found = DATA.DUNGEON_TYPES.find((t) => t.name === pref);
      if (found) return { ...found, isOriginal: false, baseFamily: found.name };
    }
    const base = pick(DATA.DUNGEON_TYPES);
    if (Math.random() < 0.18) {
      const origName = `${pick(DATA.ORIGINAL_TYPE_ADJ)} ${pick(DATA.ORIGINAL_TYPE_NOUN)}`;
      return { ...base, name: origName, isOriginal: true, baseFamily: base.name };
    }
    return { ...base, isOriginal: false, baseFamily: base.name };
  }

  function buildEnvironment(typeObj, lockedEnv) {
    if (lockedEnv) return lockedEnv;
    const main = typeObj.env;
    const secondary = pick(DATA.ENVIRONMENTS.secondary);
    const climate = pick(DATA.ENVIRONMENTS.climates);
    const lighting = pick(DATA.ENVIRONMENTS.lightings);
    const visibility = pick(DATA.ENVIRONMENTS.visibilities);
    const ambientSound = pick(DATA.ENVIRONMENTS.ambientSounds);
    const magicalInfluence = pick(DATA.ENVIRONMENTS.magicalInfluences);
    const hazards = pick(DATA.ENVIRONMENTS.hazards);
    const atmosphere = `Inside this ${typeObj.name.toLowerCase()}, ${lighting.toLowerCase()} reveals ${typeObj.arch}. ${ambientSound}.`;

    return {
      main,
      secondary,
      climate,
      lighting,
      visibility,
      ambientSound,
      magicalInfluence,
      hazards,
      atmosphere,
    };
  }

  function buildInhabitants(threatObj) {
    const [minP, maxP] = threatObj.popRange || [30, 120];
    return {
      species: pickUnique(DATA.INHABITANTS.species, randInt(2, 4)),
      population: `~${randInt(minP, maxP)} active entities`,
      guardians: pick(DATA.INHABITANTS.guardians),
      wandering: pick(DATA.INHABITANTS.wandering),
      neutrals: pick(DATA.INHABITANTS.neutrals),
      spirits: pick(DATA.INHABITANTS.spirits),
      specialNpcs: pick(DATA.INHABITANTS.npcs),
    };
  }

  function buildChallenges(threatObj, rarityObj) {
    const count = randInt(2, Math.min(4, 2 + Math.floor(rarityObj.tier / 3)));
    return pickUnique(DATA.CHALLENGES, count).map((c) => ({
      type: c.type,
      description: c.desc,
      difficulty: threatObj.challengeDiff,
      consequence: c.consequence,
    }));
  }

  function buildBoss(typeObj, threatObj, lockedBoss) {
    if (lockedBoss) return lockedBoss;
    const name = pick(DATA.BOSS.firstNames);
    const title = pick(DATA.BOSS.titles);
    const species = pick(DATA.BOSS.species);
    const element = pick(DATA.BOSS.elements);
    return {
      name,
      title,
      species,
      appearance: pick(DATA.BOSS.appearances),
      element,
      threatRank: `${threatObj.name} (${threatObj.label})`,
      mainAbilities: pickUnique(DATA.BOSS.mainAbilities, 2),
      specialAbilities: pickUnique(DATA.BOSS.specialAbilities, 2),
      arena: `Grand ${typeObj.name} Core Arena — framed by ${typeObj.arch}`,
      lore: `Bound to this ${typeObj.name.toLowerCase()} since its sealing, ${name} commands ${element.toLowerCase()} power against reckless intruders.`,
      guardianRole: pick(DATA.BOSS.roles),
    };
  }

  function buildTreasures(dungeonName, rarityObj) {
    const origin = `Recovered from ${dungeonName}`;
    const stamp = (item) => ({ ...item, origin });
    return {
      common: stamp(pick(DATA.TREASURES.common)),
      rare: stamp(pick(DATA.TREASURES.rare)),
      magical: stamp(pick(DATA.TREASURES.magical)),
      relic: stamp(pick(DATA.TREASURES.relics)),
      hidden: stamp(pick(DATA.TREASURES.hidden)),
      equipment: stamp(pick(DATA.TREASURES.equipment)),
      completion: stamp(pick(DATA.TREASURES.completion)),
      tierNote: `Rarity tier (${rarityObj.name}) elevates relic preservation and vault bonuses.`,
    };
  }

  function buildLore(dungeonName, typeObj, environment, rarityObj, threatObj) {
    const creator = pick(DATA.LORE.creators);
    const civilization = pick(DATA.LORE.civilizations);
    const originalPurpose = pick(DATA.LORE.purposes);
    const abandonment = pick(DATA.LORE.abandonment);
    const shortLore = `${dungeonName} is a ${rarityObj.name} ${threatObj.name} ${typeObj.name} built by ${creator} (${civilization}). ${originalPurpose}`;

    return {
      shortLore,
      originalPurpose,
      creator,
      ancientCivilization: civilization,
      historicalEvents: pickUnique(DATA.LORE.events, randInt(2, 3)),
      abandonment,
      famousExplorers: pick(DATA.LORE.explorers),
      localLegends: pick(DATA.LORE.legends),
      hiddenSecrets: pick(DATA.LORE.secrets),
      currentCondition: `${pick(DATA.LORE.conditions)} (${environment.climate}).`,
    };
  }

  function summarizeStructure(floors) {
    const totalRooms = floors.reduce((s, f) => s + f.rooms.length, 0);
    const hiddenRooms = floors.reduce((s, f) => s + f.hiddenRoomCount, 0);
    const specialRooms = floors
      .flatMap((f) => f.rooms.filter((r) => r.isSpecial).map((r) => `${r.name} (F${f.floorNumber})`))
      .slice(0, 6);

    return {
      totalFloors: floors.length,
      dungeonDepth: floors[floors.length - 1] ? floors[floors.length - 1].depth : "60m below surface",
      roomCount: totalRooms,
      mainEntrance: pick(DATA.STRUCTURE.entrances),
      secondaryEntrance: pick(DATA.STRUCTURE.secondaryEntrances),
      exitLocation: pick(DATA.STRUCTURE.exits),
      hiddenAreas: hiddenRooms > 0 ? `${hiddenRooms} concealed chamber(s) behind secret wall seams` : "Rumor of sealed alcoves (none charted yet)",
      secretPassages: hiddenRooms > 0 ? `${hiddenRooms} secret passage(s) linking hidden chambers` : "1 narrow scout bypass duct",
      floorConnections: pick(DATA.STRUCTURE.connections),
      specialRooms: specialRooms.length ? specialRooms : ["Central Sanctum Vault"],
    };
  }

  function generateDungeon(options, locks, currentDungeon) {
    const opts = options || {};
    const lk = locks || {};
    const prev = currentDungeon || null;

    const typeObj = pickDungeonType(opts, lk.type && prev ? prev._typeObj : null);
    const rarityObj = (lk.rarity && prev && prev.rarity) || rollRarity();
    const threatObj = (lk.threatRank && prev && prev.threatRank) || rollThreatRank();
    const environment = buildEnvironment(typeObj, lk.environment && prev ? prev.environment : null);

    const name = `The ${pick(DATA.NAMES.prefixes)} ${pick(DATA.NAMES.nouns)} ${pick(DATA.NAMES.suffixes)}`;
    const ageYears = rarityObj.tier >= 5 ? randInt(900, 4200) : randInt(120, 1400);

    const identity = {
      name,
      type: typeObj.name,
      typeFamily: typeObj.baseFamily || typeObj.name,
      isOriginalType: Boolean(typeObj.isOriginal),
      classification: typeObj.classification,
      discoveryStatus: pick(DATA.NAMES.discoveryStatuses),
      age: `${ageYears.toLocaleString()} Years`,
    };

    const inhabitants = buildInhabitants(threatObj);
    const challenges = buildChallenges(threatObj, rarityObj);
    const boss = buildBoss(typeObj, threatObj, lk.boss && prev ? prev.boss : null);

    const [minF, maxF] = rarityObj.floorRange || [2, 4];
    const floorCount = (lk.floors && prev && prev.structure && prev.structure.totalFloors)
      ? prev.structure.totalFloors
      : randInt(minF, maxF);

    const floors = FLOOR_GEN.generateFloors(floorCount, {
      dungeonType: typeObj,
      environment,
      rarity: rarityObj,
      threatRank: threatObj,
      inhabitants,
      challenges,
      boss,
    });

    const structure = summarizeStructure(floors);
    const treasures = buildTreasures(name, rarityObj);
    const lore = buildLore(name, typeObj, environment, rarityObj, threatObj);

    return {
      id: makeId(),
      generatedAt: new Date().toISOString(),
      identity,
      rarity: rarityObj,
      threatRank: threatObj,
      environment,
      structure,
      floors,
      inhabitants,
      challenges,
      treasures,
      boss,
      lore,
      _typeObj: typeObj,
    };
  }

  function randomizeSection(dungeon, section, locks, options) {
    if (!dungeon) return generateDungeon(options, locks, null);
    const lk = locks || {};
    const next = JSON.parse(JSON.stringify(dungeon));

    switch (section) {
      case "identity": {
        const typeObj = lk.type ? next._typeObj : pickDungeonType(options, null);
        const rar = lk.rarity ? next.rarity : rollRarity();
        const thr = lk.threatRank ? next.threatRank : rollThreatRank();
        next._typeObj = typeObj;
        next.rarity = rar;
        next.threatRank = thr;
        const ageYears = rar.tier >= 5 ? randInt(900, 4200) : randInt(120, 1400);
        next.identity = {
          name: `The ${pick(DATA.NAMES.prefixes)} ${pick(DATA.NAMES.nouns)} ${pick(DATA.NAMES.suffixes)}`,
          type: typeObj.name,
          typeFamily: typeObj.baseFamily || typeObj.name,
          isOriginalType: Boolean(typeObj.isOriginal),
          classification: typeObj.classification,
          discoveryStatus: pick(DATA.NAMES.discoveryStatuses),
          age: `${ageYears.toLocaleString()} Years`,
        };
        next.lore = buildLore(next.identity.name, typeObj, next.environment, rar, thr);
        break;
      }
      case "environment": {
        if (!lk.environment) {
          next.environment = buildEnvironment(next._typeObj || DATA.DUNGEON_TYPES[0], null);
          next.lore = buildLore(next.identity.name, next._typeObj || DATA.DUNGEON_TYPES[0], next.environment, next.rarity, next.threatRank);
        }
        break;
      }
      case "floors": {
        const [minF, maxF] = next.rarity.floorRange || [2, 4];
        const count = lk.floors ? next.structure.totalFloors : randInt(minF, maxF);
        next.floors = FLOOR_GEN.generateFloors(count, {
          dungeonType: next._typeObj || DATA.DUNGEON_TYPES[0],
          environment: next.environment,
          rarity: next.rarity,
          threatRank: next.threatRank,
          inhabitants: next.inhabitants,
          challenges: next.challenges,
          boss: next.boss,
        });
        next.structure = summarizeStructure(next.floors);
        break;
      }
      case "inhabitants": {
        next.inhabitants = buildInhabitants(next.threatRank);
        next.challenges = buildChallenges(next.threatRank, next.rarity);
        break;
      }
      case "boss": {
        if (!lk.boss) {
          next.boss = buildBoss(next._typeObj || DATA.DUNGEON_TYPES[0], next.threatRank, null);
        }
        break;
      }
      case "treasures": {
        next.treasures = buildTreasures(next.identity.name, next.rarity);
        break;
      }
      case "lore": {
        next.lore = buildLore(next.identity.name, next._typeObj || DATA.DUNGEON_TYPES[0], next.environment, next.rarity, next.threatRank);
        break;
      }
      default:
        return generateDungeon(options, locks, dungeon);
    }
    return next;
  }

  function generateBatch(count, options, locks, currentDungeon) {
    const safe = Math.max(2, Math.min(10, Number(count) || 3));
    const list = [];
    for (let i = 0; i < safe; i += 1) {
      list.push(generateDungeon(options, locks, currentDungeon));
    }
    return list;
  }

  window.DungeonGenerator = {
    rollRarity,
    rollThreatRank,
    generateDungeon,
    randomizeSection,
    generateBatch,
  };
})(window);
