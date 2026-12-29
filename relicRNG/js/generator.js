/**
 * RELIC RNG — Fantasy Artifact Generator Engine
 * Modes: random, type, element, rarity_hunt, custom
 * Weighted rarity (100% total): Common 40, Uncommon 25, Rare 16, Epic 10, Legendary 5, Mythic 3, Divine 1
 */
(function (window) {
  "use strict";

  const ATTRIBUTE_DEFS = [
    { key: "magicalPower", label: "Magical Power", short: "MAG" },
    { key: "durability", label: "Durability", short: "DUR" },
    { key: "stability", label: "Stability", short: "STB" },
    { key: "energy", label: "Energy", short: "ENG" },
    { key: "influence", label: "Influence", short: "INF" },
    { key: "corruption", label: "Corruption", short: "COR" },
    { key: "potential", label: "Potential", short: "POT" },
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

  function makeId() {
    const hex = Math.floor(Math.random() * 0xfffff).toString(16).toUpperCase().padStart(5, "0");
    return `RLC-${Date.now().toString(36).toUpperCase().slice(-4)}-${hex}`;
  }

  function rollWeightedRarity(rarities) {
    const r = Math.random() * 100;
    let acc = 0;
    for (let i = 0; i < rarities.length; i += 1) {
      acc += Number(rarities[i].chance);
      if (r < acc) return rarities[i];
    }
    return rarities[0];
  }

  function runRarityHunt(rarities, targetName) {
    const target = rarities.find((r) => r.name === targetName);
    if (!target) {
      return { rarity: rollWeightedRarity(rarities), huntRolls: 1, targetMatched: true };
    }
    const maxAttempts = 2500;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      const rolled = rollWeightedRarity(rarities);
      if (rolled.name === target.name) {
        return { rarity: rolled, huntRolls: attempt, targetMatched: true };
      }
    }
    return { rarity: target, huntRolls: maxAttempts, targetMatched: true };
  }

  function buildRelicName(namesData, typeObj, elementObj, recentHistory, customName) {
    const trimmed = String(customName || "").trim();
    if (trimmed) return trimmed.slice(0, 64);

    const recentSet = new Set(
      (recentHistory || [])
        .slice(0, 14)
        .map((item) => item && item.identity && item.identity.name)
        .filter(Boolean)
    );

    const typeWord = typeObj.name.split(" ").slice(-1)[0];
    for (let i = 0; i < 16; i += 1) {
      const style = Math.random();
      let candidate;
      if (style < 0.42) {
        candidate = `${pick(namesData.prefixes)} ${pick(namesData.cores)} ${pick(namesData.epithets)}`;
      } else if (style < 0.78) {
        candidate = `${pick(namesData.prefixes)} ${typeWord} ${pick(namesData.epithets)}`;
      } else {
        candidate = `${elementObj.name}-Forged ${pick(namesData.cores)} ${pick(namesData.epithets)}`;
      }
      if (!recentSet.has(candidate)) return candidate;
    }
    return `${pick(namesData.prefixes)} ${typeWord} ${pick(namesData.epithets)}`;
  }

  function generateAttributes(typeObj, elementObj, rarityObj) {
    const [minStat, maxStat] = rarityObj.statRange || [25, 70];
    const typeBias = typeObj.statBias || {};
    const elemMod = elementObj.statMod || {};
    const stats = {};

    ATTRIBUTE_DEFS.forEach(({ key }) => {
      if (key === "corruption") {
        const baseCor = randInt(4, 38) + (typeBias.corruption || 0) + (elemMod.corruption || 0);
        // High-rarity artifacts occasionally carry volatile power tradeoffs rather than pure perfection
        const rarityShift = rarityObj.tier >= 5 && Math.random() < 0.35 ? randInt(4, 18) : 0;
        stats[key] = clamp(baseCor + rarityShift, 1, 100);
        return;
      }

      const raw = randInt(minStat, maxStat) + (typeBias[key] || 0) + (elemMod[key] || 0);
      stats[key] = clamp(raw, 1, 100);
    });

    // Keep high-rarity relics distinct and non-uniform (prevent all stats being 95+)
    if (rarityObj.tier >= 5) {
      const tradeKeys = ["durability", "stability", "influence"];
      const dipKey = pick(tradeKeys);
      stats[dipKey] = clamp(stats[dipKey] - randInt(8, 22), 15, 92);
    }

    return stats;
  }

  function generateAbilities(abilitiesList, typeObj, elementObj, rarityObj) {
    const [minAb, maxAb] = rarityObj.abilityCount || [1, 2];
    const desiredCount = randInt(minAb, maxAb);
    const typeTags = new Set(typeObj.abilityTags || []);

    const scored = abilitiesList.map((ab) => {
      let score = 1;
      if (Array.isArray(ab.elements) && ab.elements.includes(elementObj.name)) score += 6;
      if (Array.isArray(ab.tags) && ab.tags.some((t) => typeTags.has(t))) score += 4;
      return { ab, score: score + Math.random() * 2.5 };
    });

    scored.sort((a, b) => b.score - a.score);
    const chosen = scored.slice(0, Math.min(desiredCount, scored.length)).map((entry) => ({
      name: entry.ab.name,
      classification: entry.ab.classification,
      description: entry.ab.description,
      effect: entry.ab.effect,
    }));

    return chosen.length ? chosen : [abilitiesList[0]];
  }

  function buildRelicAge(eraLabel) {
    if (eraLabel.includes("3,000")) return `${randInt(3050, 4600)} Years`;
    if (eraLabel.includes("2,100")) return `${randInt(1950, 2400)} Years`;
    if (eraLabel.includes("1,450")) return `${randInt(1250, 1650)} Years`;
    if (eraLabel.includes("980")) return `${randInt(880, 1120)} Years`;
    if (eraLabel.includes("640")) return `${randInt(540, 760)} Years`;
    if (eraLabel.includes("320")) return `${randInt(260, 410)} Years`;
    if (eraLabel.includes("180")) return `${randInt(120, 230)} Years`;
    return "Age Unknown (Pre-Mythic)";
  }

  function generate(datasets, options, recentHistory) {
    if (!datasets || !datasets.types || !datasets.elements || !datasets.rarities) {
      throw new Error("Relic datasets are incomplete or failed to load.");
    }

    const opts = options || {};
    const mode = opts.mode || "random";

    const types = datasets.types.types;
    const elements = datasets.elements.elements;
    const rarities = datasets.rarities.rarities;
    const abilities = datasets.abilities.abilities;
    const origins = datasets.origins;
    const loreData = datasets.lore;
    const namesData = datasets.names;

    // 1. Select Relic Type
    let typeObj = pick(types);
    if ((mode === "type" || mode === "custom") && opts.typePref && opts.typePref !== "Any") {
      typeObj = types.find((t) => t.name === opts.typePref) || pick(types);
    }

    // 2. Select Magical Element
    let elementObj = pick(elements);
    if ((mode === "element" || mode === "custom") && opts.elementPref && opts.elementPref !== "Any") {
      elementObj = elements.find((e) => e.name === opts.elementPref) || pick(elements);
    }

    // 3. Determine Rarity (strictly weighted unless Custom overrides directly)
    let rarityObj;
    let huntRolls = null;
    if (mode === "rarity_hunt") {
      const res = runRarityHunt(rarities, opts.rarityPref || "Legendary");
      rarityObj = res.rarity;
      huntRolls = res.huntRolls;
    } else if (mode === "custom" && opts.rarityPref && opts.rarityPref !== "Any") {
      rarityObj = rarities.find((r) => r.name === opts.rarityPref) || rollWeightedRarity(rarities);
    } else {
      rarityObj = rollWeightedRarity(rarities);
    }

    // 4. Origin, Era, Status & Classification
    let origin = pick(origins.origins);
    if (mode === "custom" && opts.originPref && opts.originPref !== "Any") {
      origin = origins.origins.includes(opts.originPref) ? opts.originPref : pick(origins.origins);
    }

    let status = pick(origins.statuses);
    if (mode === "custom" && opts.statusPref && opts.statusPref !== "Any") {
      status = origins.statuses.includes(opts.statusPref) ? opts.statusPref : pick(origins.statuses);
    }

    const era = pick(origins.eras);
    const age = buildRelicAge(era);
    const classificationIndex = clamp(rarityObj.tier - 1, 0, origins.classifications.length - 1);
    const classification = `${origins.classifications[classificationIndex]} · ${typeObj.classification}`;

    const name = buildRelicName(
      namesData,
      typeObj,
      elementObj,
      recentHistory,
      mode === "custom" ? opts.customName : ""
    );

    // 5. Attributes & Abilities
    const attributes = generateAttributes(typeObj, elementObj, rarityObj);
    const relicAbilities = generateAbilities(abilities, typeObj, elementObj, rarityObj);

    // 6. Coherent History & Lore
    const creator = pick(origins.creators);
    const purpose = pick(origins.purposes);
    const discoveryLocation = pick(origins.discoveryLocations);
    const previousOwner = pick(loreData.previousOwners);
    const historicalEvents = pickUnique(loreData.historicalEvents, randInt(2, 3));
    const knownLegend = pick(loreData.legends);
    const hiddenSecret = pick(loreData.hiddenSecrets);
    const specialCharacteristic = pick(origins.specialCharacteristics);

    const shortLore = `A ${rarityObj.name.toLowerCase()} ${elementObj.name.toLowerCase()}-attuned ${typeObj.name.toLowerCase()} from ${origin}, ${elementObj.loreTrait} ${purpose}.`;

    return {
      id: makeId(),
      generatedAt: new Date().toISOString(),
      mode,
      huntRolls,
      identity: {
        name,
        type: typeObj.name,
        category: typeObj.category,
        classification,
        age,
        origin,
        status,
        visual: typeObj.visual,
      },
      element: {
        name: elementObj.name,
        color: elementObj.color,
        aura: elementObj.aura,
        loreTrait: elementObj.loreTrait,
      },
      rarity: {
        name: rarityObj.name,
        tier: rarityObj.tier,
        chance: rarityObj.chance,
        color: rarityObj.color,
        border: rarityObj.border,
        badgeBg: rarityObj.badgeBg,
        auraNote: rarityObj.auraNote,
      },
      attributes,
      abilities: relicAbilities,
      lore: {
        shortLore,
        originalCreator: creator,
        creationEra: era,
        creationPurpose: purpose.charAt(0).toUpperCase() + purpose.slice(1) + ".",
        previousOwner,
        historicalEvents,
        discoveryLocation: discoveryLocation.charAt(0).toUpperCase() + discoveryLocation.slice(1) + ".",
        knownLegends: knownLegend,
        hiddenSecret,
        specialCharacteristics: specialCharacteristic,
      },
    };
  }

  window.RelicGenerator = {
    ATTRIBUTE_DEFS,
    rollWeightedRarity,
    runRarityHunt,
    generate,
  };
})(window);
