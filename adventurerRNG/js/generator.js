/**
 * ADVENTURER RNG — Fantasy Adventurer Generator Engine
 * Modes: random, class, race, rarity, custom
 * Rank is strictly independent from rarity.
 */
(function (window) {
  "use strict";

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

  function rollRarity(rarities, mode) {
    const key = mode === "rarity" ? "huntChance" : "chance";
    const roll = Math.random() * 100;
    let acc = 0;
    for (let i = 0; i < rarities.length; i += 1) {
      acc += Number(rarities[i][key] || rarities[i].chance);
      if (roll < acc) return rarities[i];
    }
    return rarities[0];
  }

  function makeId() {
    const hex = Math.floor(Math.random() * 0xfffff).toString(16).toUpperCase().padStart(5, "0");
    return `ADVR-${Date.now().toString(36).toUpperCase().slice(-4)}-${hex}`;
  }

  function buildAttributes(attrMeta, cls, race, rarity) {
    const raceBonus = (race && race.statBonus) || {};
    const rareBonus = (rarity && rarity.bonus) || 0;
    const values = {};
    let total = 0;

    attrMeta.forEach(({ key }) => {
      let base = 40;
      if (key === cls.mainStat) base += 22;
      else if (key === cls.secondaryStat) base += 15;
      else base += randInt(0, 10);

      const val = clamp(base + (raceBonus[key] || 0) + Math.round(rareBonus * 0.6) + randInt(-6, 10), 1, 100);
      values[key] = val;
      total += val;
    });

    return { values, total, average: Math.round(total / attrMeta.length), meta: attrMeta };
  }

  function computeRank(ranks, avgStat, completedQuests, recordsCount) {
    // Independent from rarity! Based on attributes, experience, quests & adventure count
    const expScore = Math.min(28, Math.round(completedQuests * 0.45));
    const histScore = recordsCount * 3;
    const raw = avgStat * 0.72 + expScore + histScore + randInt(-6, 8);
    let chosen = ranks[0];
    for (let i = 0; i < ranks.length; i += 1) {
      if (raw >= ranks[i].minScore) chosen = ranks[i];
    }
    return chosen;
  }

  function buildEquipment(eq, cls, rarity) {
    const pickItem = (type, pool) => ({
      name: `${pick(eq.prefixes)} ${type}`,
      type,
      rarity: rarity.name,
      condition: pick(eq.conditions),
      effect: pick(eq.effects),
      description: `${rarity.name} ${type.toLowerCase()} suited for a ${cls.name.toLowerCase()}.`,
    });

    const wType = (cls.weaponBias && cls.weaponBias.length && Math.random() < 0.85)
      ? pick(cls.weaponBias)
      : pick(eq.weapons);
    const aType = (cls.armourBias && cls.armourBias.length && Math.random() < 0.85)
      ? pick(cls.armourBias)
      : pick(eq.armours);
    const accType = pick(eq.accessories);

    return {
      weapon: pickItem(wType, eq.weapons),
      armour: pickItem(aType, eq.armours),
      accessory: pickItem(accType, eq.accessories),
    };
  }

  function buildAbilities(cls, abilitiesPool, rarity) {
    const signature = {
      name: cls.signature,
      category: "Ultimate",
      element: pick(cls.elements || ["Arcane"]),
      rarity: rarity.name,
      role: cls.role,
      isSignature: true,
      description: `Signature ${cls.name.toLowerCase()} technique channeling their ${cls.identity.toLowerCase()} mastery.`,
    };
    const count = randInt(2, 4);
    const extras = pickUnique(abilitiesPool, count);
    return [signature, ...extras];
  }

  window.AdventurerGenerator = {
    rollRarity,

    generate(datasets, options, recentHistory) {
      const opts = options || {};
      const mode = opts.mode || "random";

      const races = datasets.races.races;
      const classes = datasets.classes.classes;
      const pers = datasets.personalities;
      const bg = datasets.backgrounds;
      const eq = datasets.equipment;
      const abPool = datasets.abilities.abilities;
      const attrMeta = datasets.attributes.attributes;
      const ranks = datasets.ranks.ranks;
      const rarities = datasets.rarities.rarities;
      const ah = datasets.adventure_history;
      const guilds = datasets.guilds;
      const quests = datasets.quests.quests;

      // 1. Race & Class
      let race = pick(races);
      if ((mode === "race" || mode === "custom") && opts.raceName && opts.raceName !== "Any") {
        race = races.find((r) => r.name === opts.raceName) || pick(races);
      }

      let cls = pick(classes);
      if ((mode === "class" || mode === "custom") && opts.className && opts.className !== "Any") {
        cls = classes.find((c) => c.name === opts.className) || pick(classes);
      }

      const specialization = pick(cls.specializations || [cls.role]);
      const rarity = rollRarity(rarities, mode);

      // 2. Identity (adult only)
      const recentNames = new Set((recentHistory || []).slice(0, 12).map((a) => a && a.identity && a.identity.name).filter(Boolean));
      let name = pick(pers.names);
      for (let i = 0; i < 15; i += 1) {
        if (!recentNames.has(name)) break;
        name = pick(pers.names);
      }

      const identity = {
        name,
        title: pick(pers.titles),
        gender: pick(pers.genders),
        age: randInt(19, 44),
        origin: pick(race.origins || bg.birthplaces),
        alignment: pick(pers.alignments),
        archetype: pick(pers.archetypes),
        personality: pick(pers.traits),
      };

      // 3. Background
      const bgArc = pick(bg.archetypes);
      const background = {
        archetype: bgArc.label,
        birthplace: pick(bg.birthplaces),
        region: pick(race.origins || bg.birthplaces),
        family: bgArc.family,
        childhood: bgArc.childhood,
        education: bgArc.education,
        prevJob: bgArc.prevJob,
        reason: bgArc.reason,
        motivation: pick(bg.motivations),
        achievement: pick(bg.achievements),
        failure: pick(bg.failures),
        secret: pick(bg.secrets),
        objective: pick(bg.objectives),
      };

      // 4. Equipment, Abilities & Stats
      const equipment = buildEquipment(eq, cls, rarity);
      const abilities = buildAbilities(cls, abPool, rarity);
      const stats = buildAttributes(attrMeta, cls, race, rarity);

      // 5. Adventure History (2–4 records) & Independent Rank
      const recCount = randInt(2, 4);
      const historyRecords = [];
      for (let i = 0; i < recCount; i += 1) {
        historyRecords.push({
          title: pick(ah.titles),
          type: pick(ah.types),
          location: pick(ah.locations),
          objective: pick(ah.objectives),
          outcome: pick(ah.outcomes),
          significance: pick(ah.significances),
        });
      }
      const completedQuests = randInt(4, 68);
      const failedQuests = randInt(0, 6);
      const totalExp = completedQuests * randInt(90, 180);
      const rank = computeRank(ranks, stats.average, completedQuests, recCount);

      // 6. Guild & Reputation
      let guildType = pick(guilds.types);
      if (mode === "custom" && opts.guildType && opts.guildType !== "Any") {
        guildType = opts.guildType;
      }
      const guild = {
        name: pick(guilds.names),
        type: guildType,
        rank: pick(guilds.ranks),
        status: pick(guilds.statuses),
        role: pick(guilds.roles),
        reputation: pick(guilds.reputations),
      };
      const reputation = {
        public: pick(guilds.publicReps),
        kingdom: pick(guilds.kingdomReps),
        guild: pick(guilds.reputations),
        criminal: pick(guilds.criminalReps),
        notoriety: pick(guilds.notorieties),
        achievement: background.achievement,
      };

      return {
        id: makeId(),
        generatedAt: new Date().toISOString(),
        mode,
        identity,
        race,
        classDef: { ...cls, specialization },
        rarity,
        rank,
        background,
        equipment,
        abilities,
        stats,
        adventure: {
          records: historyRecords,
          currentQuest: pick(quests),
          completedQuests,
          failedQuests,
          totalExp,
        },
        guild,
        reputation,
      };
    },
  };
})(window);
