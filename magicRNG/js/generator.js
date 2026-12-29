/**
 * MAGIC RNG — Complete Magic, Spell, Combination, System & Evolution Engine
 */
(function (window) {
  "use strict";

  const DATA = window.MagicData;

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
    return `${prefix || "MAG"}-${Date.now().toString(36).toUpperCase().slice(-4)}-${hex}`;
  }

  function rollRarity() {
    return rollWeighted(DATA.RARITIES);
  }

  function rollRank() {
    return rollWeighted(DATA.RANKS);
  }

  function findElement(name) {
    return DATA.ELEMENTS.find((e) => e.name === name) || pick(DATA.ELEMENTS);
  }

  // 1. MAGIC GENERATOR
  function generateMagic(options, locks, currentMagic) {
    const opts = options || {};
    const lk = locks || {};
    const prev = currentMagic || null;

    let catObj = pick(DATA.CATEGORIES);
    if (lk.category && prev && prev._catObj) {
      catObj = prev._catObj;
    } else if (opts.categoryFilter && opts.categoryFilter !== "Any") {
      catObj = DATA.CATEGORIES.find((c) => c.name === opts.categoryFilter) || catObj;
    }

    let elemObj = findElement(catObj.defaultElem);
    if (lk.element && prev && prev._elemObj) {
      elemObj = prev._elemObj;
    } else if (opts.elementFilter && opts.elementFilter !== "Any") {
      elemObj = findElement(opts.elementFilter);
    } else if (Math.random() < 0.45) {
      elemObj = pick(DATA.ELEMENTS);
    }

    const rarityObj = (lk.rarity && prev && prev.rarity) || rollRarity();
    const rankObj = (lk.rank && prev && prev.rank) || rollRank();
    const school = (lk.school && prev && prev.school) || catObj.school;
    const origin = (lk.origin && prev && prev.origin) || pick(DATA.ORIGINS);

    const name = `${pick(DATA.MAGIC_PREFIXES)} ${elemObj.name} ${pick(DATA.MAGIC_NOUNS)}`;
    const nextRankIdx = Math.min(DATA.RANKS.length - 1, rankObj.level);
    const nextRank = DATA.RANKS[nextRankIdx];
    const advancedEvolution = `Ascendant ${name} (${nextRank.mastery} Form)`;

    return {
      id: makeId("MAG"),
      entryType: "magic",
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      name,
      category: catObj.name,
      school,
      element: elemObj.name,
      elementColor: elemObj.color,
      rank: rankObj,
      rarity: rarityObj,
      origin,
      description: `A ${rarityObj.name.toLowerCase()} discipline of ${catObj.name} practiced within ${school}, channeling ${elemObj.trait}.`,
      visualAppearance: `Manifests as ${catObj.motif}, haloed by ${rarityObj.aura}.`,
      specialProperties: pickUnique(DATA.PROPERTIES, 2),
      strengths: pickUnique(DATA.STRENGTHS, 2),
      weaknesses: pickUnique(DATA.WEAKNESSES, 2),
      limitations: pick(DATA.LIMITATIONS),
      masteryLevel: rankObj.mastery,
      advancedEvolution,
      _catObj: catObj,
      _elemObj: elemObj,
    };
  }

  function randomizeMagicSection(magic, section, locks, options) {
    if (!magic) return generateMagic(options, locks, null);
    const lk = locks || {};
    const next = JSON.parse(JSON.stringify(magic));
    const catObj = next._catObj || DATA.CATEGORIES[0];
    const elemObj = next._elemObj || DATA.ELEMENTS[0];

    switch (section) {
      case "identity": {
        const fresh = generateMagic(options, lk, next);
        next.name = fresh.name;
        next.category = fresh.category;
        next.school = fresh.school;
        next.element = fresh.element;
        next.elementColor = fresh.elementColor;
        next.rank = fresh.rank;
        next.rarity = fresh.rarity;
        next.masteryLevel = fresh.masteryLevel;
        next.description = fresh.description;
        next._catObj = fresh._catObj;
        next._elemObj = fresh._elemObj;
        break;
      }
      case "appearance": {
        next.visualAppearance = `Manifests as ${catObj.motif}, intertwined with ${elemObj.trait} and ${next.rarity.aura}.`;
        break;
      }
      case "properties": {
        next.specialProperties = pickUnique(DATA.PROPERTIES, 2);
        next.limitations = pick(DATA.LIMITATIONS);
        break;
      }
      case "strengths": {
        next.strengths = pickUnique(DATA.STRENGTHS, 2);
        next.weaknesses = pickUnique(DATA.WEAKNESSES, 2);
        break;
      }
      case "mastery": {
        const rnk = lk.rank ? next.rank : rollRank();
        next.rank = rnk;
        next.masteryLevel = rnk.mastery;
        const nIdx = Math.min(DATA.RANKS.length - 1, rnk.level);
        next.advancedEvolution = `Sovereign ${pick(DATA.MAGIC_PREFIXES)} ${next.element} (${DATA.RANKS[nIdx].mastery} Form)`;
        break;
      }
      case "origin": {
        if (!lk.origin) next.origin = pick(DATA.ORIGINS);
        break;
      }
      default:
        return generateMagic(options, locks, magic);
    }
    return next;
  }

  function generateMagicBatch(count, options, locks, currentMagic) {
    const safe = Math.max(2, Math.min(10, Number(count) || 3));
    const list = [];
    for (let i = 0; i < safe; i += 1) {
      list.push(generateMagic(options, locks, currentMagic));
    }
    return list;
  }

  // 2. SPELL GENERATOR
  function generateSpell(options) {
    const opts = options || {};
    let spType = pick(DATA.SPELL_TYPES);
    if (opts.spellType && opts.spellType !== "Any") {
      spType = DATA.SPELL_TYPES.find((s) => s.name === opts.spellType) || spType;
    }
    const catObj = pick(DATA.CATEGORIES);
    let elemObj = findElement(catObj.defaultElem);
    if (opts.element && opts.element !== "Any") {
      elemObj = findElement(opts.element);
    }
    const rarityObj = rollRarity();
    const rankObj = rollRank();
    const name = `${pick(DATA.MAGIC_PREFIXES)} ${elemObj.name} ${pick(DATA.SPELL_VERBS)}`;

    return {
      id: makeId("SPL"),
      entryType: "spells",
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      name,
      category: spType.name,
      spellType: spType.name,
      school: catObj.school,
      element: elemObj.name,
      elementColor: elemObj.color,
      rarity: rarityObj,
      rank: rankObj,
      fictionalEffect: `Channels ${elemObj.name.toLowerCase()} mana into a ${spType.name.toLowerCase()} RPG effect emphasizing ${elemObj.trait}.`,
      visualEffect: `Unfurls ${catObj.motif} accented by ${rarityObj.aura}.`,
      targetType: spType.target,
      rangeCategory: spType.range,
      durationCategory: spType.duration,
      castingConcept: spType.cast,
      strengths: pick(DATA.STRENGTHS),
      weaknesses: pick(DATA.WEAKNESSES),
      limitations: pick(DATA.LIMITATIONS),
      masteryRequirement: `${rankObj.mastery} (${rankObj.name}) in ${catObj.school}`,
    };
  }

  // 3. MAGIC COMBINATION GENERATOR (supports locking Parent A or Parent B)
  function generateCombination(lockA, lockB, currentCombo) {
    const pool = DATA.ELEMENTS;
    let elemA = lockA && currentCombo && currentCombo._elemA ? currentCombo._elemA : pick(pool);
    let elemB = lockB && currentCombo && currentCombo._elemB ? currentCombo._elemB : pick(pool.filter((e) => e.name !== elemA.name));
    if (elemA.name === elemB.name) {
      elemB = pick(pool.filter((e) => e.name !== elemA.name));
    }

    const pairKey1 = `${elemA.name}|${elemB.name}`;
    const pairKey2 = `${elemB.name}|${elemA.name}`;
    const curated = DATA.CURATED_HYBRIDS[pairKey1] || DATA.CURATED_HYBRIDS[pairKey2];

    const hybridName = curated
      ? curated.name
      : `${pick(DATA.MAGIC_PREFIXES)} ${elemA.name}-${elemB.name} ${pick(DATA.MAGIC_NOUNS)}`;
    const hybridCategory = curated ? curated.cat : `Hybrid ${elemA.name} & ${elemB.name} Art`;
    const specialAbility = curated
      ? curated.ability
      : `Fuses ${elemA.trait} with ${elemB.trait} to unleash layered dual-resonance effects.`;

    const rarityObj = rollRarity();
    const rankObj = rollRank();

    return {
      id: makeId("HYB"),
      entryType: "hybrids",
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      name: hybridName,
      category: hybridCategory,
      parentTypes: [elemA.name, elemB.name],
      element: `${elemA.name} + ${elemB.name}`,
      elementColor: elemA.color,
      secondaryColor: elemB.color,
      description: `A fused hybrid discipline born from combining ${elemA.name} and ${elemB.name}, harmonizing contrasting magical currents into one signature art.`,
      specialAbility,
      strengths: pick(DATA.STRENGTHS),
      weaknesses: pick(DATA.WEAKNESSES),
      rarity: rarityObj,
      rank: rankObj,
      visualAppearance: `Intertwined rings of ${elemA.name.toLowerCase()} and ${elemB.name.toLowerCase()} luminance framed by ${rarityObj.aura}.`,
      _elemA: elemA,
      _elemB: elemB,
    };
  }

  // 4. MAGIC SYSTEM GENERATOR
  function generateMagicSystem() {
    const chosenCats = pickUnique(DATA.CATEGORIES, 5);
    const sysName = `The ${pick(DATA.MAGIC_PREFIXES)} ${pick(["Weave", "Harmonic", "Orrery", "Covenant", "Lattice", "Arcanum"])} System`;
    const rarityObj = rollRarity();
    const rankObj = rollRank();

    return {
      id: makeId("SYS"),
      entryType: "systems",
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      name: sysName,
      category: "World Magic System",
      rarity: rarityObj,
      rank: rankObj,
      sourceOfMagic: pick(DATA.SYSTEM_SOURCES),
      howMagicWorks: pick(DATA.SYSTEM_MECHANICS),
      magicSchools: chosenCats.map((c) => `${c.name} (${c.school})`),
      accessRequirements: pick(DATA.SYSTEM_ACCESS),
      masteryProgression: DATA.MASTERY_LADDER.join(" → "),
      limitations: pickUnique(DATA.LIMITATIONS, 2).join(" "),
      fictionalRisks: pick(DATA.SYSTEM_RISKS),
      socialCulturalRole: pick(DATA.SYSTEM_CULTURE),
      historicalBackground: pick(DATA.ORIGINS),
      rareForbiddenBranches: pickUnique(DATA.SYSTEM_FORBIDDEN, 2),
    };
  }

  // 5. MAGIC MASTERY & EVOLUTION GENERATOR
  function generateEvolution(magic, stepOffset) {
    const base = magic || generateMagic();
    const curLevel = (base.rank && base.rank.level) || 1;
    const targetIdx = Math.min(DATA.RANKS.length - 1, Math.max(curLevel, curLevel - 1 + (stepOffset || 1)));
    const nextRank = DATA.RANKS[targetIdx];
    const nextRarIdx = Math.min(DATA.RARITIES.length - 1, ((base.rarity && base.rarity.tier) || 1));
    const evoRarity = DATA.RARITIES[nextRarIdx];

    const evoName = `${pick(["Ascendant", "Sovereign", "Transcendent", "Arch", "Starless", "Prismatic"])} ${base.name}`;

    return {
      id: makeId("EVO"),
      sourceMagicId: base.id,
      sourceMagicName: base.name,
      currentRank: base.rank.name,
      currentMastery: base.masteryLevel,
      nextRank: nextRank.name,
      nextEvolution: `${nextRank.mastery} (${nextRank.name})`,
      evolutionName: evoName,
      newAbilities: [
        `${base.element} Sovereign Pulse — expands radius and adds secondary harmonic echo.`,
        `Silent Ring Casting — streamlines incantation steps for fluid tactical response.`,
      ],
      enhancedProperties: `Elevates ${base.category} precision with sustained clarity, reduced fatigue, and amplified ${base.element.toLowerCase()} resonance.`,
      newVisualAppearance: `Luminous triple-ringed ${base.element.toLowerCase()} mandalas rimmed with ${evoRarity.aura}.`,
      evolutionRequirements: `Reach ${nextRank.mastery} proficiency, inscribe 3 master-grade grimoire formulas, and complete a solo sanctuary attunement trial.`,
      evolutionRarity: evoRarity,
      ladderIndex: targetIdx,
      ladder: DATA.MASTERY_LADDER,
    };
  }

  window.MagicGenerator = {
    rollRarity,
    rollRank,
    generateMagic,
    randomizeMagicSection,
    generateMagicBatch,
    generateSpell,
    generateCombination,
    generateMagicSystem,
    generateEvolution,
  };
})(window);
