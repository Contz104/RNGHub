/**
 * GUILD RNG — Fantasy Organization Generator Engine
 * Modes: random, type, specialty, rarity_hunt, custom
 * Weighted rarity (100% total): Common 40, Uncommon 25, Rare 16, Epic 10, Legendary 5, Mythic 3, Divine 1
 */
(function (window) {
  "use strict";

  const ATTRIBUTE_DEFS = [
    { key: "combatStrength", label: "Combat Strength", short: "CMB" },
    { key: "influence", label: "Influence", short: "INF" },
    { key: "wealth", label: "Wealth", short: "WLT" },
    { key: "reputation", label: "Reputation", short: "REP" },
    { key: "intelligence", label: "Intelligence", short: "INT" },
    { key: "resources", label: "Resources", short: "RES" },
    { key: "memberLoyalty", label: "Member Loyalty", short: "LOY" },
    { key: "organizationalStability", label: "Org. Stability", short: "STB" },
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
    return `GLD-${Date.now().toString(36).toUpperCase().slice(-4)}-${hex}`;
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
      return { rarity: rollWeightedRarity(rarities), huntRolls: 1 };
    }
    const maxAttempts = 2500;
    for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
      const rolled = rollWeightedRarity(rarities);
      if (rolled.name === target.name) {
        return { rarity: rolled, huntRolls: attempt };
      }
    }
    return { rarity: target, huntRolls: maxAttempts };
  }

  function makeMemberName(namesData, usedSet) {
    for (let i = 0; i < 20; i += 1) {
      const full = `${pick(namesData.memberFirst)} ${pick(namesData.memberLast)}`;
      if (!usedSet.has(full)) {
        usedSet.add(full);
        return full;
      }
    }
    const fallback = `${pick(namesData.memberFirst)} ${pick(namesData.memberLast)}`;
    usedSet.add(fallback);
    return fallback;
  }

  function buildGuildName(namesData, typeObj, recentHistory, customName) {
    const trimmed = String(customName || "").trim();
    if (trimmed) return trimmed.slice(0, 64);

    const recentNames = new Set(
      (recentHistory || [])
        .slice(0, 14)
        .map((g) => g && g.identity && g.identity.name)
        .filter(Boolean)
    );

    for (let i = 0; i < 16; i += 1) {
      const style = Math.random();
      let candidate;
      if (style < 0.48) {
        candidate = `The ${pick(namesData.prefixes)} ${pick(namesData.cores)} ${pick(namesData.suffixes)}`;
      } else if (style < 0.82) {
        candidate = `${pick(namesData.suffixes)} of the ${pick(namesData.prefixes)} ${pick(namesData.cores)}`;
      } else {
        candidate = `${pick(namesData.prefixes)} ${pick(namesData.cores)} ${typeObj.name.split(" ").slice(-1)[0]}`;
      }
      if (!recentNames.has(candidate)) return candidate;
    }
    return `The ${pick(namesData.prefixes)} ${pick(namesData.cores)} ${pick(namesData.suffixes)}`;
  }

  function generateAttributes(typeObj, primarySpec, rarityObj) {
    const [minStat, maxStat] = rarityObj.statRange || [28, 72];
    const typeBias = typeObj.statBias || {};
    const specBoost = (primarySpec && primarySpec.statBoost) || {};
    const stats = {};

    ATTRIBUTE_DEFS.forEach(({ key }) => {
      const val = randInt(minStat, maxStat) + (typeBias[key] || 0) + (specBoost[key] || 0);
      stats[key] = clamp(val, 1, 100);
    });

    // High-rarity guilds should not automatically dominate every single stat
    if (rarityObj.tier >= 5) {
      const tradeoffPool = ["wealth", "organizationalStability", "combatStrength", "reputation"];
      const dipA = pick(tradeoffPool);
      stats[dipA] = clamp(stats[dipA] - randInt(10, 24), 18, 88);
    }

    return stats;
  }

  function generate(datasets, options, recentHistory) {
    if (!datasets || !datasets.types || !datasets.specialties || !datasets.rarities) {
      throw new Error("Guild datasets are incomplete or failed to load.");
    }

    const opts = options || {};
    const mode = opts.mode || "random";

    const namesData = datasets.names;
    const types = datasets.types.types;
    const specialtiesList = datasets.specialties.specialties;
    const rankStructures = datasets.ranks.structures;
    const rarities = datasets.rarities.rarities;
    const resData = datasets.resources;
    const relData = datasets.relationships;
    const loreData = datasets.lore;

    // 1. Guild Type
    let typeObj = pick(types);
    if ((mode === "type" || mode === "custom") && opts.typePref && opts.typePref !== "Any") {
      typeObj = types.find((t) => t.name === opts.typePref) || pick(types);
    }

    // 2. Specializations (1 primary + 1–2 secondary)
    let primarySpecObj;
    if ((mode === "specialty" || mode === "custom") && opts.specialtyPref && opts.specialtyPref !== "Any") {
      primarySpecObj = specialtiesList.find((s) => s.name === opts.specialtyPref) || pick(specialtiesList);
      // In specialty-focused mode, bias guild type toward one matching that specialty if not pinned
      if (mode === "specialty") {
        const compatibleTypes = types.filter((t) => Array.isArray(t.specialties) && t.specialties.includes(primarySpecObj.name));
        if (compatibleTypes.length) typeObj = pick(compatibleTypes);
      }
    } else {
      const preferredName = pick(typeObj.specialties || []);
      primarySpecObj = specialtiesList.find((s) => s.name === preferredName) || pick(specialtiesList);
    }

    const secPool = specialtiesList.filter((s) => s.name !== primarySpecObj.name);
    const typeSecNames = (typeObj.specialties || []).filter((n) => n !== primarySpecObj.name);
    const secondaryCount = randInt(1, 2);
    const secondarySpecs = [];
    if (typeSecNames.length) {
      const firstSec = specialtiesList.find((s) => s.name === pick(typeSecNames));
      if (firstSec) secondarySpecs.push(firstSec.name);
    }
    while (secondarySpecs.length < secondaryCount) {
      const candidate = pick(secPool).name;
      if (!secondarySpecs.includes(candidate)) secondarySpecs.push(candidate);
    }

    // 3. Rarity (strictly weighted 40/25/16/10/5/3/1%)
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

    // 4. Founding Date, Age, HQ & Status
    const ageYears = rarityObj.tier >= 5
      ? randInt(140, 820)
      : rarityObj.tier >= 3
        ? randInt(45, 280)
        : randInt(6, 110);
    const currentRealmYear = 1480;
    const foundingYear = currentRealmYear - ageYears;
    const seasons = ["First Bloom", "High Summer", "Amber Autumn", "Frostfall"];
    const foundingDate = `${pick(seasons)}, Year ${foundingYear} AE`;

    const hqName = pick(resData.hqNames);
    let hqLocation = pick(resData.hqLocations);
    if (mode === "custom" && opts.hqLocationPref && opts.hqLocationPref !== "Any") {
      hqLocation = resData.hqLocations.includes(opts.hqLocationPref) ? opts.hqLocationPref : pick(resData.hqLocations);
    }

    let recruitmentStatus = pick(resData.recruitmentStatuses);
    if (mode === "custom" && opts.recruitmentPref && opts.recruitmentPref !== "Any") {
      recruitmentStatus = resData.recruitmentStatuses.includes(opts.recruitmentPref)
        ? opts.recruitmentPref
        : pick(resData.recruitmentStatuses);
    }

    const name = buildGuildName(namesData, typeObj, recentHistory, mode === "custom" ? opts.customName : "");
    const title = pick(namesData.titles);
    const status = pick(resData.statuses);

    // 5. Rank Structure & Membership
    const rankStruct = rankStructures[typeObj.rankStyle] || rankStructures.classic;
    const [minMem, maxMem] = rarityObj.memberRange || [30, 300];
    const totalMembers = randInt(minMem, maxMem);
    const activeMembers = clamp(Math.round(totalMembers * (0.58 + Math.random() * 0.34)), Math.min(totalMembers, 8), totalMembers);

    const usedMemberNames = new Set();
    const foundingMembers = [
      `${makeMemberName(namesData, usedMemberNames)} (${pick(namesData.memberEpithets)})`,
      `${makeMemberName(namesData, usedMemberNames)} (${pick(namesData.memberEpithets)})`,
      `${makeMemberName(namesData, usedMemberNames)} (${pick(namesData.memberEpithets)})`,
    ];

    const leadershipTeam = rankStruct.leaderRoles.map((roleTitle) => ({
      name: makeMemberName(namesData, usedMemberNames),
      rank: roleTitle,
      note: `Oversees ${primarySpecObj.name.toLowerCase()} & ${typeObj.name.toLowerCase()} operations`,
    }));

    const notableCount = randInt(3, 4);
    const notableRankPool = rankStruct.ranks.slice(2, Math.max(3, rankStruct.ranks.length - 1));
    const notableMembers = [];
    for (let i = 0; i < notableCount; i += 1) {
      const rObj = pick(notableRankPool);
      notableMembers.push({
        name: `${makeMemberName(namesData, usedMemberNames)} ${pick(namesData.memberEpithets)}`,
        rank: rObj.title,
        specialty: i === 0 ? primarySpecObj.name : pick(secondarySpecs),
      });
    }

    // 6. Attributes (1–100)
    const attributes = generateAttributes(typeObj, primarySpecObj, rarityObj);

    // 7. Resources
    const resources = {
      financial: pick(resData.financial),
      equipment: pick(resData.equipment),
      facilities: pick(resData.facilities),
      magical: pick(resData.magical),
      research: pick(resData.research),
      transportation: pick(resData.transportation),
      specialAssets: pick(resData.specialAssets),
    };

    // 8. Relationships
    const relationships = {
      allies: pickUnique(relData.allies, randInt(2, 3)),
      rivals: pickUnique(relData.rivals, randInt(1, 2)),
      neutrals: pickUnique(relData.neutrals, randInt(1, 2)),
      political: pick(relData.political),
      royal: pick(relData.royal),
      enemies: pickUnique(relData.enemies, randInt(1, 2)),
    };

    // 9. History & Lore
    const famousMembers = [
      `${foundingMembers[0]} — Co-founder who drafted the original charter`,
      `${makeMemberName(namesData, usedMemberNames)} ${pick(namesData.memberEpithets)} — Celebrated ${primarySpecObj.name.toLowerCase()} pioneer`,
    ];

    const lore = {
      founderBackground: pick(loreData.founderBackgrounds),
      foundingStory: pick(loreData.foundingStories),
      historicalEvents: pickUnique(loreData.historicalEvents, randInt(2, 3)),
      greatestAchievement: pick(loreData.achievements),
      biggestFailure: pick(loreData.failures),
      famousMembers,
      traditions: pick(loreData.traditions),
      rules: pickUnique(loreData.rules, 3),
      secrets: pick(loreData.secrets),
      currentObjectives: pickUnique(loreData.objectives, 2),
    };

    return {
      id: makeId(),
      generatedAt: new Date().toISOString(),
      mode,
      huntRolls,
      identity: {
        name,
        title,
        type: typeObj.name,
        classification: `${rarityObj.prestige} · ${typeObj.classification}`,
        foundingDate,
        age: `${ageYears} Years`,
        status,
        hqName,
        hqLocation,
        crestMotif: typeObj.crestMotif,
      },
      specialization: {
        primary: primarySpecObj.name,
        focus: primarySpecObj.focus,
        secondary: secondarySpecs,
        all: [primarySpecObj.name, ...secondarySpecs],
      },
      rarity: {
        name: rarityObj.name,
        tier: rarityObj.tier,
        chance: rarityObj.chance,
        color: rarityObj.color,
        border: rarityObj.border,
        badgeBg: rarityObj.badgeBg,
        prestige: rarityObj.prestige,
      },
      rankSystem: {
        structureName: rankStruct.label,
        ranks: rankStruct.ranks,
      },
      membership: {
        totalMembers,
        activeMembers,
        foundingMembers,
        leadershipTeam,
        notableMembers,
        requirements: pick(resData.requirements),
        recruitmentStatus,
        restrictions: pick(resData.restrictions),
      },
      attributes,
      resources,
      relationships,
      lore,
    };
  }

  window.GuildGenerator = {
    ATTRIBUTE_DEFS,
    rollWeightedRarity,
    runRarityHunt,
    generate,
  };
})(window);
