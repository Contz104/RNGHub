/**
 * QUEST RNG — Procedural RPG Quest Generator Engine
 * Supports:
 *  - 16 Core Quest Categories + Original Categories
 *  - Weighted Rarity (100% total) & Independent Difficulty Rank (Rank F..Rank EX)
 *  - 10 Coherent Objective Styles, Quest Giver, Location, Storyline, Obstacles, Scaled Rewards, 5 Outcomes, Connections
 *  - Attribute Locking, Individual Section Randomizers & Multi-Quest Batch Generation
 */
(function (window) {
  "use strict";

  const DATA = window.QuestData;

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

  function makeId() {
    const hex = Math.floor(Math.random() * 0xfffff).toString(16).toUpperCase().padStart(5, "0");
    return `QST-${Date.now().toString(36).toUpperCase().slice(-4)}-${hex}`;
  }

  function rollRarity() {
    return rollWeighted(DATA.RARITIES);
  }

  function rollDifficulty() {
    return rollWeighted(DATA.DIFFICULTIES);
  }

  function pickCategory(options, lockedCatObj) {
    if (lockedCatObj) return lockedCatObj;
    const pref = options && options.categoryFilter;
    if (pref && pref !== "Any") {
      if (pref === "Original") {
        const base = pick(DATA.CATEGORIES);
        const origName = `${pick(DATA.ORIGINAL_CAT_ADJ)} ${pick(DATA.ORIGINAL_CAT_NOUN)} Quest`;
        return { ...base, name: origName, isOriginal: true, baseFamily: base.name };
      }
      const found = DATA.CATEGORIES.find((c) => c.name === pref);
      if (found) return { ...found, isOriginal: false, baseFamily: found.name };
    }
    const base = pick(DATA.CATEGORIES);
    if (Math.random() < 0.16) {
      const origName = `${pick(DATA.ORIGINAL_CAT_ADJ)} ${pick(DATA.ORIGINAL_CAT_NOUN)} Quest`;
      return { ...base, name: origName, isOriginal: true, baseFamily: base.name };
    }
    return { ...base, isOriginal: false, baseFamily: base.name };
  }

  function buildQuestGiver(locationObj, lockedGiver) {
    if (lockedGiver) return lockedGiver;
    return {
      name: pick(DATA.QUEST_GIVERS.names),
      title: pick(DATA.QUEST_GIVERS.titles),
      species: pick(DATA.QUEST_GIVERS.species),
      occupation: pick(DATA.QUEST_GIVERS.occupations),
      personality: pick(DATA.QUEST_GIVERS.personalities),
      location: `${locationObj.settlement} (${locationObj.regionName})`,
      reason: pick(DATA.QUEST_GIVERS.reasons),
      relationship: pick(DATA.QUEST_GIVERS.relationships),
    };
  }

  function buildLocation(lockedLoc) {
    if (lockedLoc) return lockedLoc;
    const loc = pick(DATA.LOCATIONS);
    return { ...loc };
  }

  function buildObjectives(categoryObj, locationObj, lockedObj) {
    if (lockedObj) return lockedObj;
    const styleKey = pick(categoryObj.objStyles || Object.keys(DATA.OBJECTIVE_STYLES));
    const tpl = DATA.OBJECTIVE_STYLES[styleKey] || DATA.OBJECTIVE_STYLES.discover;
    const ctx = {
      location: locationObj,
      landmark: locationObj.landmark,
      foe: pick(DATA.NAMES.foes),
      relicItem: pick(DATA.NAMES.relicItems),
      missingNpc: pick(DATA.NAMES.missingNpcs),
    };

    const reqText = styleKey === "relic"
      ? `Return the intact ${ctx.relicItem} directly to the quest giver.`
      : tpl.req(ctx);

    return {
      styleKey,
      styleLabel: tpl.label,
      primary: tpl.primary(ctx),
      secondary: tpl.secondary(ctx),
      optional: tpl.optional(ctx),
      hidden: tpl.hidden(ctx),
      completionRequirements: reqText,
      successConditions: tpl.success(ctx),
      failureConditions: tpl.failure(ctx),
      keyFoe: ctx.foe,
      keyRelic: ctx.relicItem,
    };
  }

  function buildStoryline(identity, categoryObj, giver, location, objectives, rarityObj) {
    const intro = `${giver.name} (${giver.title}) seeks dependable adventurers in ${location.settlement} for a ${categoryObj.tone}.`;
    const background = `Set across ${location.locationName} in the ${location.regionName}, this ${rarityObj.name.toLowerCase()} commission revolves around ${location.landmark}. ${giver.reason}`;
    const conflict = pick(DATA.STORY.conflicts);
    const events = pickUnique(DATA.STORY.events, 3);
    const twist = pick(DATA.STORY.twists);
    const hiddenInfo = pick(DATA.STORY.hiddenInfos);
    const revelation = pick(DATA.STORY.revelations);
    const conclusion = pick(DATA.STORY.conclusions);
    const shortStory = `${intro} ${objectives.primary} ${conflict}`;

    return {
      shortStory,
      introduction: intro,
      background,
      mainConflict: conflict,
      importantEvents: events,
      unexpectedTwist: twist,
      hiddenInformation: hiddenInfo,
      finalRevelation: revelation,
      conclusion,
    };
  }

  function buildObstacles() {
    return {
      environmental: pick(DATA.OBSTACLES.env),
      creatures: pick(DATA.OBSTACLES.creatures),
      magical: pick(DATA.OBSTACLES.magical),
      puzzles: pick(DATA.OBSTACLES.puzzles),
      exploration: pick(DATA.OBSTACLES.exploration),
      unexpected: pick(DATA.OBSTACLES.unexpected),
      optional: pick(DATA.OBSTACLES.optional),
    };
  }

  function buildRewards(difficultyObj, rarityObj) {
    const jitter = 0.9 + Math.random() * 0.25;
    const xp = Math.round(difficultyObj.baseXp * rarityObj.rewardMult * jitter);
    const gold = Math.round(difficultyObj.baseGold * rarityObj.rewardMult * jitter);
    const rep = Math.round(difficultyObj.baseRep * (0.85 + rarityObj.tier * 0.14));

    return {
      xp,
      gold,
      reputation: rep,
      item: pick(DATA.REWARDS.items),
      equipment: pick(DATA.REWARDS.equipment),
      specialUnlock: pick(DATA.REWARDS.unlocks),
      hiddenReward: pick(DATA.REWARDS.hiddenRewards),
      bonusReward: pick(DATA.REWARDS.bonusRewards),
      mainSummary: `${gold.toLocaleString()} Gold · ${xp.toLocaleString()} XP · ${pick(DATA.REWARDS.items)}`,
    };
  }

  function buildOutcomes(location, giver, rewards) {
    return {
      completeSuccess: `Every objective is fulfilled cleanly. ${giver.name} awards the full ${rewards.gold.toLocaleString()} Gold bounty and honors the party across ${location.settlement}.`,
      partialSuccess: `The core threat subsides, though secondary clues remain unresolved. A partial payout is granted while guild scouts monitor ${location.locationName}.`,
      unexpectedOutcome: `Midway through the finale, an unforeseen diplomatic breakthrough shifts local alliances and changes how ${location.regionName} views the expedition.`,
      hiddenEnding: `By uncovering the hidden objective at ${location.landmark}, the party unlocks an alternate peaceful resolution remembered in local folklore.`,
      secretRewardOutcome: `Completing both the optional and hidden objectives convinces ${giver.name} to bestow the secret bonus: ${rewards.hiddenReward}.`,
    };
  }

  function buildConnections(identity, location) {
    const chainName = pick(DATA.CHAIN_DATA.arcNames);
    return {
      previousQuest: `Rumors of ${location.settlement} (Prologue Notice)`,
      followUpQuest: `Return to ${location.landmark} (Chapter II)`,
      relatedQuest: `Survey of the ${location.regionName}`,
      questChainName: chainName,
      storyArc: `${chainName} — ${location.regionName} Chapter`,
      worldImpact: `Shifts frontier stability and regional guild reputation across ${location.regionName}.`,
    };
  }

  function generateQuest(options, locks, currentQuest) {
    const opts = options || {};
    const lk = locks || {};
    const prev = currentQuest || null;

    const categoryObj = pickCategory(opts, lk.category && prev ? prev._categoryObj : null);
    const rarityObj = (lk.rarity && prev && prev.rarity) || rollRarity();
    const difficultyObj = (lk.difficulty && prev && prev.difficulty) || rollDifficulty();
    const location = buildLocation(lk.location && prev ? prev.location : null);
    const giver = buildQuestGiver(location, lk.giver && prev ? prev.giver : null);
    const objectives = buildObjectives(categoryObj, location, lk.objective && prev ? prev.objectives : null);

    const name = `${pick(DATA.NAMES.prefixes)} ${pick(DATA.NAMES.nouns)}`;
    const identity = {
      name,
      title: pick(DATA.NAMES.titles),
      category: categoryObj.name,
      categoryFamily: categoryObj.baseFamily || categoryObj.name,
      isOriginalCategory: Boolean(categoryObj.isOriginal),
      recommendedLevel: difficultyObj.recLevel,
      estimatedTime: difficultyObj.estTime,
      status: "Available",
    };

    const storyline = buildStoryline(identity, categoryObj, giver, location, objectives, rarityObj);
    const obstacles = buildObstacles();
    const rewards = buildRewards(difficultyObj, rarityObj);
    const outcomes = buildOutcomes(location, giver, rewards);
    const connections = buildConnections(identity, location);

    return {
      id: makeId(),
      generatedAt: new Date().toISOString(),
      identity,
      rarity: rarityObj,
      difficulty: difficultyObj,
      giver,
      location,
      objectives,
      storyline,
      obstacles,
      rewards,
      outcomes,
      connections,
      _categoryObj: categoryObj,
    };
  }

  function randomizeSection(quest, section, locks, options) {
    if (!quest) return generateQuest(options, locks, null);
    const lk = locks || {};
    const next = JSON.parse(JSON.stringify(quest));

    switch (section) {
      case "identity": {
        const cat = lk.category ? next._categoryObj : pickCategory(options, null);
        const rar = lk.rarity ? next.rarity : rollRarity();
        const diff = lk.difficulty ? next.difficulty : rollDifficulty();
        next._categoryObj = cat;
        next.rarity = rar;
        next.difficulty = diff;
        next.identity = {
          ...next.identity,
          name: `${pick(DATA.NAMES.prefixes)} ${pick(DATA.NAMES.nouns)}`,
          title: pick(DATA.NAMES.titles),
          category: cat.name,
          categoryFamily: cat.baseFamily || cat.name,
          isOriginalCategory: Boolean(cat.isOriginal),
          recommendedLevel: diff.recLevel,
          estimatedTime: diff.estTime,
        };
        next.rewards = buildRewards(diff, rar);
        next.storyline = buildStoryline(next.identity, cat, next.giver, next.location, next.objectives, rar);
        break;
      }
      case "objectives": {
        if (!lk.objective) {
          next.objectives = buildObjectives(next._categoryObj || DATA.CATEGORIES[0], next.location, null);
          next.storyline = buildStoryline(next.identity, next._categoryObj || DATA.CATEGORIES[0], next.giver, next.location, next.objectives, next.rarity);
        }
        break;
      }
      case "giver": {
        if (!lk.giver) {
          next.giver = buildQuestGiver(next.location, null);
          next.storyline = buildStoryline(next.identity, next._categoryObj || DATA.CATEGORIES[0], next.giver, next.location, next.objectives, next.rarity);
          next.outcomes = buildOutcomes(next.location, next.giver, next.rewards);
        }
        break;
      }
      case "location": {
        if (!lk.location) {
          next.location = buildLocation(null);
          next.storyline = buildStoryline(next.identity, next._categoryObj || DATA.CATEGORIES[0], next.giver, next.location, next.objectives, next.rarity);
          next.connections = buildConnections(next.identity, next.location);
          next.outcomes = buildOutcomes(next.location, next.giver, next.rewards);
        }
        break;
      }
      case "storyline": {
        next.storyline = buildStoryline(next.identity, next._categoryObj || DATA.CATEGORIES[0], next.giver, next.location, next.objectives, next.rarity);
        next.obstacles = buildObstacles();
        break;
      }
      case "rewards": {
        next.rewards = buildRewards(next.difficulty, next.rarity);
        next.outcomes = buildOutcomes(next.location, next.giver, next.rewards);
        break;
      }
      case "outcomes": {
        next.outcomes = buildOutcomes(next.location, next.giver, next.rewards);
        next.connections = buildConnections(next.identity, next.location);
        break;
      }
      default:
        return generateQuest(options, locks, quest);
    }
    return next;
  }

  function generateBatch(count, options, locks, currentQuest) {
    const safe = Math.max(2, Math.min(10, Number(count) || 3));
    const list = [];
    for (let i = 0; i < safe; i += 1) {
      list.push(generateQuest(options, locks, currentQuest));
    }
    return list;
  }

  window.QuestGenerator = {
    rollRarity,
    rollDifficulty,
    generateQuest,
    randomizeSection,
    generateBatch,
  };
})(window);
