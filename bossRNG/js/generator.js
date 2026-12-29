/**
 * BOSS RNG — Core Boss, Ability, Phase, Arena, Encounter, Evolution & Relationship Engine
 */
(function (window) {
  "use strict";

  const DATA = window.BossData;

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

  function makeId(prefix) {
    const hex = Math.floor(Math.random() * 0xfffff).toString(16).toUpperCase().padStart(5, "0");
    return `${prefix || "BOS"}-${Date.now().toString(36).toUpperCase().slice(-4)}-${hex}`;
  }

  function rollRarity() {
    return rollWeighted(DATA.RARITIES);
  }

  function rollRank() {
    return rollWeighted(DATA.RANKS);
  }

  // ABILITY GENERATOR (single or 2-6 set scaled by boss rank)
  function generateAbility(elementObj, preferredCategory) {
    const elem = elementObj || pick(DATA.ELEMENTS);
    let catObj = pick(DATA.ABILITY_CATEGORIES);
    if (preferredCategory && preferredCategory !== "Any") {
      catObj = DATA.ABILITY_CATEGORIES.find((c) => c.name === preferredCategory) || catObj;
    }
    const name = `${pick(DATA.ABILITY_NAMES.prefixes)} ${elem.name} ${pick(DATA.ABILITY_NAMES.nouns)}`;
    return {
      id: makeId("ABL"),
      name,
      category: catObj.name,
      element: elem.name,
      elementColor: elem.color,
      description: `Channels fictional ${elem.name.toLowerCase()} energy through a ${catObj.name.toLowerCase()} RPG maneuver across the encounter zone.`,
      visualEffect: `Glowing ${elem.name.toLowerCase()} sigils expand cleanly before unleashing cascading pixel sparks.`,
      rpgEffect:
        catObj.name === "Defensive"
          ? "Raises a temporary elemental barrier that absorbs incoming damage until staggered."
          : catObj.name === "Summoning"
          ? "Manifests 2–3 minor spectral constructs aligned with the boss's element."
          : catObj.name === "Support"
          ? "Empowers attack cadence and illuminates arena hazards for 2 turns."
          : `Deals scaled ${elem.name.toLowerCase()} RPG damage with a clear visual telegraph.`,
      cooldownCategory: catObj.cd,
      limitation: "Requires a brief recovery stance after completion, creating an opening.",
      counterplayHint: catObj.hint,
    };
  }

  function generateAbilitiesForBoss(rankObj, elemObj) {
    const count = Math.max(2, Math.min(6, (rankObj && rankObj.abilityCount) || 3));
    const cats = pickUnique(DATA.ABILITY_CATEGORIES, count);
    return cats.map((c) => generateAbility(elemObj, c.name));
  }

  // PHASE GENERATOR (1-4 phases + individual phase reroll)
  function buildSinglePhase(phaseNumber, elemObj, bossName) {
    const tpl = DATA.PHASE_TEMPLATES[Math.min(DATA.PHASE_TEMPLATES.length - 1, phaseNumber - 1)];
    const newAb = generateAbility(elemObj, phaseNumber === 4 ? "Ultimate" : "Any");
    return {
      phaseNumber,
      phaseName: `Phase ${phaseNumber}: ${tpl.title}`,
      description: `${bossName || "The Sovereign"} ${tpl.desc.charAt(0).toLowerCase()}${tpl.desc.slice(1)}`,
      visualTransformation: `${tpl.vis} (${elemObj.name} glow intensifies.)`,
      newAbilities: [newAb.name, `${elemObj.name} ${pick(DATA.ABILITY_NAMES.nouns)} Surge`],
      behaviourChange: tpl.beh,
      difficultyModifier: tpl.mod,
      specialMechanic: tpl.mech,
      transitionDescription: `At ${Math.max(15, 100 - (phaseNumber - 1) * 25)}% HP, a resonant shockwave echoes across the arena as ${tpl.title} begins.`,
    };
  }

  function generatePhases(count, elemObj, bossName) {
    const safeCount = Math.max(1, Math.min(4, Number(count) || 2));
    const list = [];
    for (let i = 1; i <= safeCount; i += 1) {
      list.push(buildSinglePhase(i, elemObj || pick(DATA.ELEMENTS), bossName));
    }
    return list;
  }

  function rerollSinglePhase(phases, phaseIndex, elemObj, bossName) {
    if (!Array.isArray(phases) || phaseIndex < 0 || phaseIndex >= phases.length) return phases;
    const copy = JSON.parse(JSON.stringify(phases));
    const altTpl = pick(DATA.PHASE_TEMPLATES);
    const pNum = copy[phaseIndex].phaseNumber;
    const freshAb = generateAbility(elemObj || pick(DATA.ELEMENTS), "Any");
    copy[phaseIndex] = {
      phaseNumber: pNum,
      phaseName: `Phase ${pNum}: ${pick(DATA.ABILITY_NAMES.prefixes)} ${altTpl.title.replace(/^The\s+/i, "")}`,
      description: `${bossName || "The Sovereign"} shifts tactics: ${altTpl.desc}`,
      visualTransformation: `${altTpl.vis} Accentuated by swirling ${(elemObj && elemObj.name) || "Arcane"} motes.`,
      newAbilities: [freshAb.name, `${pick(DATA.ABILITY_NAMES.prefixes)} ${pick(DATA.ABILITY_NAMES.nouns)}`],
      behaviourChange: altTpl.beh,
      difficultyModifier: altTpl.mod,
      specialMechanic: altTpl.mech,
      transitionDescription: `Phase ${pNum} erupts with a dramatic chime as ${bossName || "the boss"} unleashes its renewed stance.`,
    };
    return copy;
  }

  // ARENA GENERATOR
  function generateArena(elemObj) {
    const base = pick(DATA.ARENAS);
    const elem = elemObj || pick(DATA.ELEMENTS);
    return {
      id: makeId("ARN"),
      seed: randInt(1000, 999999),
      name: `${pick(["The", "Shattered", "Starless", "Gilded", "Twilight"])} ${base.name}`,
      baseName: base.name,
      environment: base.env,
      theme: base.theme,
      terrainCharacteristics: base.terrain,
      visualAtmosphere: `${base.atmo}, tinted with ${elem.name.toLowerCase()} luminance.`,
      environmentalHazards: `${elem.hazard} (clearly telegraphed fictional RPG hazard zones).`,
      interactiveObjects: base.objects,
      specialMechanic: base.mech,
      backgroundLore: `Built during a forgotten golden epoch as a trial ground for champions of the ${elem.name} covenant.`,
      entranceDescription: `Twin carved obsidian doors part silently, revealing ${base.terrain.toLowerCase()} beneath ${base.atmo.toLowerCase()}.`,
      palette: base.palette,
    };
  }

  // BOSS GENERATOR
  function computeBossStats(bossTypeObj, rankObj, rarityObj, presetMult) {
    const mult = (presetMult || 1) * (rarityObj.statMult || 1);
    const base = rankObj.statBase || 70;
    const hp = Math.round(base * 42 * (bossTypeObj.hpScale || 1) * mult + randInt(120, 680));
    const defense = Math.round((base * 0.85 + randInt(-8, 14)) * mult);
    const speed = Math.round((base * 0.78 + randInt(-10, 18)) * (0.85 + (rarityObj.statMult - 0.85) * 0.5));
    const power = Math.round((base * 0.96 + randInt(-6, 16)) * mult);
    return { hp, defense, speed, power };
  }

  function generateBoss(options, locks, currentBoss) {
    const opts = options || {};
    const lk = locks || {};
    const prev = currentBoss || null;

    let typeObj = pick(DATA.BOSS_TYPES);
    if (lk.bossType && prev && prev._typeObj) {
      typeObj = prev._typeObj;
    } else if (opts.typeFilter && opts.typeFilter !== "Any") {
      typeObj = DATA.BOSS_TYPES.find((t) => t.name === opts.typeFilter) || typeObj;
    }

    let elemObj = pick(DATA.ELEMENTS);
    if (lk.element && prev && prev._elemObj) {
      elemObj = prev._elemObj;
    } else if (opts.elementFilter && opts.elementFilter !== "Any") {
      elemObj = DATA.ELEMENTS.find((e) => e.name === opts.elementFilter) || elemObj;
    }

    const rarityObj = (lk.rarity && prev && prev.rarity) || rollRarity();
    const rankObj = (lk.rank && prev && prev.rank) || rollRank();
    const species = (lk.species && prev && prev.species) || pick(DATA.SPECIES);
    const habitat = (lk.habitat && prev && prev.habitat) || pick(DATA.ARENAS).name;

    const name = opts.forcedName || `${pick(DATA.NAMES.prefixes)}${pick(DATA.NAMES.suffixes)}`;
    const title = pick(DATA.NAMES.titles);
    const level = Math.min(120, rankObj.baseLvl + randInt(-4, 8));
    const stats = computeBossStats(typeObj, rankObj, rarityObj, opts.statMult || 1);
    const abilities = generateAbilitiesForBoss(rankObj, elemObj);
    const phaseCount = Math.max(1, Math.min(4, Math.min(rankObj.phaseMax, typeObj.phaseBias + (Math.random() < 0.35 ? 1 : 0))));
    const phases = generatePhases(phaseCount, elemObj, name);

    return {
      id: makeId("BOS"),
      entryType: "bosses",
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      name,
      title,
      bossType: typeObj.name,
      species,
      classification: `${rarityObj.name} ${typeObj.cls}`,
      rarity: rarityObj,
      rank: rankObj,
      element: elemObj.name,
      elementColor: elemObj.color,
      level,
      stats,
      personality: pick(DATA.NAMES.personalities),
      appearance: `A ${pick(DATA.SIZES).toLowerCase()} ${species.toLowerCase()} cloaked in ${rarityObj.aura} with glowing ${elemObj.name.toLowerCase()} runes.`,
      sizeCategory: pick(DATA.SIZES),
      origin: pick(DATA.NAMES.origins),
      backstory: `${name}, known across chronicles as ${title}, has watched over ${habitat} for centuries while awaiting challengers of true resolve.`,
      motivation: pick(DATA.NAMES.motivations),
      habitat,
      weaknesses: elemObj.weak,
      resistances: elemObj.resist,
      specialTraits: pickUnique(DATA.NAMES.traits, 2),
      signatureAbility: abilities[0] ? abilities[0].name : `${elemObj.name} Sovereign Burst`,
      lootRewards: `${typeObj.lootTier}, ${elemObj.name} Sovereign Core, ${randInt(450, 9500)} Gold`,
      abilities,
      phases,
      _typeObj: typeObj,
      _elemObj: elemObj,
    };
  }

  function randomizeBossSection(boss, section, locks, options) {
    if (!boss) return generateBoss(options, locks, null);
    const lk = locks || {};
    const next = JSON.parse(JSON.stringify(boss));
    const tObj = next._typeObj || DATA.BOSS_TYPES[0];
    const eObj = next._elemObj || DATA.ELEMENTS[0];

    switch (section) {
      case "identity": {
        const fresh = generateBoss(options, lk, next);
        next.name = fresh.name;
        next.title = fresh.title;
        next.bossType = fresh.bossType;
        next.species = fresh.species;
        next.classification = fresh.classification;
        next.rarity = fresh.rarity;
        next.rank = fresh.rank;
        next.element = fresh.element;
        next.elementColor = fresh.elementColor;
        next.level = fresh.level;
        next._typeObj = fresh._typeObj;
        next._elemObj = fresh._elemObj;
        break;
      }
      case "stats": {
        next.stats = computeBossStats(tObj, next.rank, next.rarity, 1);
        break;
      }
      case "lore": {
        next.personality = pick(DATA.NAMES.personalities);
        next.appearance = `A ${next.sizeCategory.toLowerCase()} ${next.species.toLowerCase()} wreathed in ${next.rarity.aura}.`;
        next.origin = pick(DATA.NAMES.origins);
        next.motivation = pick(DATA.NAMES.motivations);
        next.backstory = `${next.name} (${next.title}) endures within ${next.habitat}, shaped by ancient oaths.`;
        break;
      }
      case "traits": {
        next.specialTraits = pickUnique(DATA.NAMES.traits, 2);
        next.weaknesses = eObj.weak;
        next.resistances = eObj.resist;
        break;
      }
      case "loot": {
        next.abilities = generateAbilitiesForBoss(next.rank, eObj);
        next.signatureAbility = next.abilities[0].name;
        next.lootRewards = `${tObj.lootTier}, ${eObj.name} Crest Shard, ${randInt(500, 12000)} Gold`;
        break;
      }
      case "habitat": {
        if (!lk.habitat) next.habitat = pick(DATA.ARENAS).name;
        break;
      }
      default:
        return generateBoss(options, locks, boss);
    }
    return next;
  }

  function generateBossBatch(count, options, locks, currentBoss) {
    const safe = Math.max(2, Math.min(10, Number(count) || 3));
    const list = [];
    for (let i = 0; i < safe; i += 1) {
      list.push(generateBoss(options, locks, currentBoss));
    }
    return list;
  }

  // ENCOUNTER GENERATOR (combines Boss + Abilities + Phases + Arena + Difficulty Preset)
  function generateEncounter(presetKey, sourceBoss) {
    const preset = DATA.DIFFICULTY_PRESETS[presetKey] || DATA.DIFFICULTY_PRESETS.Normal;
    const baseBoss = sourceBoss
      ? JSON.parse(JSON.stringify(sourceBoss))
      : generateBoss({ statMult: preset.statMult });

    // Apply preset scaling to stats and phase complexity cleanly
    const tObj = baseBoss._typeObj || DATA.BOSS_TYPES[1];
    const eObj = baseBoss._elemObj || DATA.ELEMENTS[0];
    baseBoss.stats = computeBossStats(tObj, baseBoss.rank, baseBoss.rarity, preset.statMult);
    const phaseCount = Math.max(1, Math.min(4, preset.phaseCap));
    baseBoss.phases = generatePhases(phaseCount, eObj, baseBoss.name);
    const arena = generateArena(eObj);

    return {
      id: makeId("ENC"),
      entryType: "encounters",
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      name: `${baseBoss.name} — ${arena.name}`,
      bossType: baseBoss.bossType,
      rarity: baseBoss.rarity,
      rank: baseBoss.rank,
      difficultyPreset: preset.name,
      difficultyDescription: preset.desc,
      boss: baseBoss,
      arena,
      encounterIntro: `${arena.entranceDescription} Across the chamber rises ${baseBoss.name}, ${baseBoss.title}.`,
      battleConditions: `${preset.name} Preset (${preset.statMult}x stat scale) · ${phaseCount} Battle Phase(s) · Active Hazard: ${arena.environmentalHazards}`,
      difficultyRating: `${preset.name} (${baseBoss.rank.name} · Recommended Lv. ${baseBoss.level})`,
      victoryConditions: `Reduce ${baseBoss.name}'s HP through all ${phaseCount} phase(s) or break its ancient seal to claim victory.`,
      defeatOutcome: "Party retreats safely to the nearest sanctuary waypoint while the arena resets its ancient runes.",
      rewards: `${baseBoss.lootRewards} + ${preset.rewardBonus}`,
      postBattleStory: `As ${baseBoss.name} yields with a solemn bow, a hidden vault opens behind ${arena.name}, revealing star-charts toward deeper realms.`,
    };
  }

  // BOSS EVOLUTION GENERATOR (strictly preserves original boss!)
  function generateEvolution(originalBoss) {
    const orig = originalBoss || generateBoss();
    const origSnapshot = JSON.parse(JSON.stringify(orig));
    const nextRarIdx = Math.min(DATA.RARITIES.length - 1, ((orig.rarity && orig.rarity.tier) || 1));
    const nextRankIdx = Math.min(DATA.RANKS.length - 1, ((orig.rank && orig.rank.level) || 1));
    const newRar = DATA.RARITIES[nextRarIdx];
    const newRank = DATA.RANKS[nextRankIdx];
    const secElem = pick(DATA.ELEMENTS.filter((e) => e.name !== orig.element));

    const evolvedName = `${pick(["Ascended", "Awakened", "Astral", "Sovereign", "Eclipse", "Eternal"])} ${orig.name}`;
    const newTitle = `Transcendent ${orig.title}`;
    const updatedStats = {
      hp: Math.round(orig.stats.hp * 1.45),
      defense: Math.round(orig.stats.defense * 1.25),
      speed: Math.round(orig.stats.speed * 1.2),
      power: Math.round(orig.stats.power * 1.35),
    };
    const enhancedAb = [
      generateAbility(secElem, "Ultimate"),
      generateAbility(orig._elemObj || DATA.ELEMENTS[0], "Transformation"),
    ];
    const newPhase = buildSinglePhase(Math.min(4, (orig.phases ? orig.phases.length : 2) + 1), secElem, evolvedName);

    return {
      id: makeId("EVO"),
      entryType: "evolutions",
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      name: evolvedName,
      bossType: orig.bossType,
      originalBoss: origSnapshot,
      evolvedName,
      newTitle,
      newAppearance: `${orig.appearance} Now crowned with floating ${secElem.name.toLowerCase()} rings and gilded battle-runes.`,
      enhancedAbilities: enhancedAb,
      newPhase,
      newElement: `${orig.element} / ${secElem.name}`,
      updatedStats,
      evolutionLore: `Pushed beyond its ancient seal, ${orig.name} absorbed stray ${secElem.name.toLowerCase()} ley-energy to awaken as ${evolvedName}.`,
      rarity: newRar,
      rank: newRank,
    };
  }

  // BOSS RELATIONSHIP GENERATOR
  function generateRelationship(seedBoss) {
    const bossA = seedBoss ? JSON.parse(JSON.stringify(seedBoss)) : generateBoss();
    const bossB = generateBoss();
    const relType = pick(DATA.RELATIONSHIP_TYPES);
    return {
      id: makeId("REL"),
      entryType: "relationships",
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      name: `${bossA.name} & ${bossB.name}`,
      bossType: relType,
      rarity: bossA.rarity,
      rank: bossA.rank,
      relationshipType: relType,
      bossA,
      bossB,
      sharedHistory: `Centuries ago, ${bossA.name} and ${bossB.name} stood together before the fall of ${bossA.habitat}.`,
      conflict: `Divergent vows over how to safeguard the realm's ancient relics turned them into ${relType.toLowerCase()}.`,
      connectionLore: `Scholars note that defeating ${bossA.name} subtly shifts the dialogue and aura encountered when facing ${bossB.name}.`,
    };
  }

  window.BossGenerator = {
    rollRarity,
    rollRank,
    generateAbility,
    generateAbilitiesForBoss,
    generatePhases,
    rerollSinglePhase,
    generateArena,
    generateBoss,
    randomizeBossSection,
    generateBossBatch,
    generateEncounter,
    generateEvolution,
    generateRelationship,
  };
})(window);
