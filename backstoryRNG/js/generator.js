/**
 * BACKSTORY RNG — Master Character Lore, Timeline, Arc & Coherent Story Engine
 * Produces internally consistent multi-genre character backstories without
 * contradicting setting, age, origin, or life timeline chronology.
 */
(function (window) {
  "use strict";

  const DATA = window.BackstoryData;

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
    return `${prefix || "CHR"}-${Date.now().toString(36).toUpperCase().slice(-4)}-${hex}`;
  }

  function generateName(namingStyle, settingObj) {
    const styleKey =
      namingStyle && namingStyle !== "Auto" && DATA.NAME_STYLES[namingStyle]
        ? namingStyle
        : (settingObj && settingObj.namingStyle) || "High Fantasy";
    const pool = DATA.NAME_STYLES[styleKey] || DATA.NAME_STYLES["High Fantasy"];
    return `${pick(pool.first)} ${pick(pool.last)}`;
  }

  function buildOrigin(settingObj, originPresetName) {
    let preset = pick(DATA.ORIGIN_PRESETS);
    if (originPresetName && originPresetName !== "Any") {
      preset = DATA.ORIGIN_PRESETS.find((o) => o.name === originPresetName) || preset;
    }
    const birthplace = pick(settingObj.birthplaces);
    const homeland = pick(settingObj.homelands);
    return {
      preset: preset.name,
      birthplace,
      homeland,
      familyBackground: preset.family,
      childhoodEnvironment: `${preset.childEnv} in ${birthplace}`,
      socialClass: preset.social,
      earlyLife: `Grew up in ${birthplace} (${homeland}), learning to navigate life as part of a ${preset.name.toLowerCase()} household.`,
      childhoodMemory: `Watching festival lanterns drift above ${birthplace} while sketching routes in the dust.`,
      importantChildhoodEvent: `A traveling scholar paused in ${birthplace} and noticed their unusual knack for detail.`,
      firstMajorAchievement: `Guided lost townsfolk safely back to ${birthplace} during an unexpected blackout storm.`,
      firstMajorFailure: `Misjudged an early test of trust, losing an irreplaceable draft map they had worked months to finish.`,
      earlyTalent: pick(["Keen spatial memory", "Natural knack for reading people", "Effortless hand-craft precision", "Photographic recall of spoken stories"]),
      hiddenPotential: pick(["Unusual knack for uniting rival personalities", "Dormant intuition for uncovering concealed mechanisms", "Rare composure during high-stakes negotiations"]),
    };
  }

  function buildTimeline(count, ageObj, settingObj, origin) {
    const safeCount = Math.max(3, Math.min(10, Number(count) || 5));
    const maxAge = (ageObj && ageObj.maxAge) || 26;
    const minAge = 6;
    // Generate strictly ascending ages across life stages
    const ages = [];
    for (let i = 0; i < safeCount; i += 1) {
      const ratio = safeCount === 1 ? 1 : i / (safeCount - 1);
      const target = Math.round(minAge + ratio * (maxAge - minAge));
      const adjusted = i > 0 ? Math.max(ages[i - 1] + 1, target) : target;
      ages.push(adjusted);
    }
    const chosenCats = pickUnique(DATA.EVENT_CATEGORIES, Math.min(safeCount, DATA.EVENT_CATEGORIES.length));
    while (chosenCats.length < safeCount) chosenCats.push(pick(DATA.EVENT_CATEGORIES));

    return ages.map((age, idx) => {
      const cat = chosenCats[idx];
      const tpl = DATA.EVENT_TEMPLATES[cat] || DATA.EVENT_TEMPLATES.Discovery;
      const stage = age <= 12 ? "Childhood" : age <= 18 ? "Youth" : age <= 26 ? "Early Adulthood" : "Prime Years";
      const loc = idx === 0 ? origin.birthplace : pick(settingObj.birthplaces);
      return {
        index: idx + 1,
        age,
        lifeStage: `Age ${age} (${stage})`,
        eventName: tpl.name,
        category: cat,
        location: `${loc}, ${origin.homeland}`,
        description: tpl.desc,
        peopleInvolved: `${generateName("Auto", settingObj)} (${pick(["Mentor", "Local Guide", "Old Rival", "Childhood Ally"])})`,
        consequences: `Reshaped their standing in ${loc} and opened an unforeseen path forward.`,
        emotionalImpact: tpl.emo,
        longTermEffect: tpl.long,
      };
    });
  }

  function buildPersonality() {
    const P = DATA.PERSONALITIES;
    const motivation = pick(DATA.MOTIVATIONS);
    return {
      mainPersonality: pick(P.main),
      primaryMotivation: motivation,
      positiveTraits: pickUnique(P.positive, 2),
      negativeTraits: pickUnique(P.negative, 2),
      strengths: pick(P.strengths),
      weaknesses: pick(P.weaknesses),
      habits: pick(P.habits),
      fears: pick(P.fears),
      dreams: pick(P.dreams),
      ambitions: pick(P.ambitions),
      values: pick(P.values),
      beliefs: pick(P.beliefs),
      greatestRegret: pick(P.regrets),
      biggestSecret: "Quietly keeps a coded notebook chronicling events no official archive admits happened.",
      internalConflict: pick(P.internalConflicts),
      externalConflict: pick(P.externalConflicts),
    };
  }

  function buildRelationships(count, settingObj, mainName) {
    const safeCount = Math.max(1, Math.min(6, Number(count) || 3));
    const types = pickUnique(DATA.RELATIONSHIP_TYPES, safeCount);
    return types.map((rType) => {
      const other = generateName("Auto", settingObj);
      return {
        name: other,
        relationshipType: rType,
        personality: pick(DATA.PERSONALITIES.main),
        sharedHistory: `Met ${mainName} in ${pick(settingObj.birthplaces)} while navigating a high-stakes local crisis.`,
        importantMemory: `Sharing a quiet midnight watch after surviving an unexpected setback together.`,
        currentStatus: pick(["Close Confidants", "Distant Yet Respectful", "Strained by Unspoken Choices", "Recently Reunited", "Missing — Last Seen Abroad"]),
        influence: `Taught ${mainName} to value ${pick(DATA.PERSONALITIES.values).toLowerCase()}.`,
        storyRelevance: pick(["Key Ally in Upcoming Arc", "Catalyst for Major Revelation", "Moral Mirror & Foil", "Keeper of Missing Clue"]),
      };
    });
  }

  function buildConflict(mainName, settingObj, motivation) {
    const cType = pick(DATA.CONFLICT_TYPES);
    const rival = generateName("Auto", settingObj);
    return {
      conflictName: `The ${pick(["Starless", "Ashen", "Broken", "Veiled", "Sovereign", "Silent"])} ${cType}`,
      conflictType: cType,
      mainCause: `Sparked when ${mainName}'s pursuit of ${motivation.toLowerCase()} collided with hidden agendas in ${pick(settingObj.homelands)}.`,
      involvedCharacters: `${mainName}, ${rival}, and an influential regional council`,
      stakes: "The trust of their closest companions and the future stability of their homeland.",
      personalConsequences: "Forced to question long-held assumptions and risk their hard-won reputation.",
      internalStruggle: pick(DATA.PERSONALITIES.internalConflicts),
      externalChallenge: pick(DATA.PERSONALITIES.externalConflicts),
      possibleResolution: "Expose the missing record openly and rally unlikely allies before the deadline passes.",
      longTermImpact: "Leaves an indelible mark on regional folklore and reshapes who they become.",
    };
  }

  function buildArc(arcPresetName, endingTypeName, mainName, conflict) {
    let preset = pick(DATA.ARC_PRESETS);
    if (arcPresetName && arcPresetName !== "Any") {
      preset = DATA.ARC_PRESETS.find((a) => a.name === arcPresetName) || preset;
    }
    let ending = pick(DATA.ENDINGS);
    if (endingTypeName && endingTypeName !== "Any") {
      ending = DATA.ENDINGS.find((e) => e.name === endingTypeName) || ending;
    }
    return {
      id: makeId("ARC"),
      preset: preset.name,
      startingPersonality: preset.start,
      initialSituation: `${mainName} begins in quiet equilibrium, unaware of how deeply ${conflict.conflictName} will reshape their world.`,
      incitingIncident: preset.inciting,
      firstChallenge: `Faces an early setback in ${conflict.conflictType.toLowerCase()} that proves skill alone is not enough.`,
      majorTurningPoint: "Confronts the truth behind an ally's silence and refuses to take the easy compromise.",
      internalRealization: "Recognizes that running from past regrets only gives them louder authority.",
      characterGrowth: preset.growth,
      finalChallenge: `Resolves ${conflict.conflictName} through wisdom, empathy, and decisive courage.`,
      endingPersonality: preset.endPers,
      endingType: ending.name,
      finalOutcome: ending.desc,
    };
  }

  function buildSecret(mainName, origin) {
    const cat = pick(DATA.MYSTERY_CATEGORIES);
    return {
      secretCategory: cat,
      hiddenSecret: `${mainName}'s ${origin.preset.toLowerCase()} background conceals a ${cat.toLowerCase()} tied to an unrecorded expedition.`,
      discoveryClue: "An engraved compass chime and a faded cipher stitched inside the lining of their satchel.",
      peopleWhoKnow: "Only one retired archivist—and perhaps a shadowy observer watching from afar.",
      reasonForHiding: "Revealing it prematurely would endanger innocent bystanders who sheltered them years ago.",
      consequencesOfRevelation: "Would overturn established reputations and summon both fierce allies and eager rivals.",
      possibleTwist: "The person they assumed was hiding the truth was actually protecting their freedom all along.",
    };
  }

  function composeBackstoryNarrative(character, styleName) {
    const style = styleName || "Detailed Biography";
    const idn = character.identity;
    const o = character.origin;
    const p = character.personality;
    const c = character.conflict;
    const s = character.secret;
    const a = character.arc;
    const firstEv = character.timeline[0];
    const lastEv = character.timeline[character.timeline.length - 1];
    const firstRel = character.relationships[0];

    switch (style) {
      case "Short Biography":
        return `${idn.name} ("${idn.nickname}") is a ${idn.ageCategory.toLowerCase()} ${idn.species} ${idn.occupation} from ${o.birthplace} (${idn.worldSetting}). Shaped by a ${o.preset.toLowerCase()} upbringing and driven by ${p.primaryMotivation}, ${idn.name} now faces ${c.conflictName} while concealing a ${s.secretCategory.toLowerCase()}.`;

      case "Novel Style":
        return [
          `Rain tapped steadily against the eaves of ${o.birthplace} the night ${idn.name} first realized a quiet life would never hold them. Known among travelers as "${idn.nickname}," the ${idn.species} ${idn.occupation} carried the unmistakable poise of a ${o.preset.toLowerCase()} origin and a gaze sharpened by ${p.mainPersonality.toLowerCase()} instincts.`,
          `At ${firstEv ? firstEv.lifeStage.toLowerCase() : "an early age"}, ${firstEv ? firstEv.eventName.toLowerCase() : "a pivotal discovery"} set their compass spinning. Years later, after crossing paths with ${firstRel ? `${firstRel.name} (${firstRel.relationshipType.toLowerCase()})` : "an unforgettable ally"} and enduring ${lastEv ? lastEv.eventName.toLowerCase() : "a costly turning point"}, ${idn.name} found themselves at the center of ${c.conflictName}.`,
          `Driven by ${p.primaryMotivation} yet haunted by ${p.greatestRegret.toLowerCase()} ${idn.name} walks a ${a.preset} path toward a ${a.endingType.toLowerCase()}: ${a.finalOutcome}`,
        ].join("\n\n");

      case "RPG Character Profile":
        return [
          `[${idn.worldSetting.toUpperCase()} DOSSIER] ${idn.name} — ${idn.title}`,
          `Class/Role: ${idn.occupation} | Species: ${idn.species} | Origin: ${o.preset} (${o.homeland}) | Alignment: ${idn.alignment}`,
          `Core Drive: ${p.primaryMotivation} | Archetype: ${p.mainPersonality} | Strengths: ${p.strengths}`,
          `Active Quest Hook (${c.conflictName}): ${c.mainCause} Secret Hook: ${s.hiddenSecret}`,
          `Projected Arc (${a.preset} → ${a.endingType}): ${a.characterGrowth}.`,
        ].join("\n");

      case "Dark Fantasy Narrative":
        return [
          `Beneath pale twilight skies over ${o.homeland}, few remember the true lineage of ${idn.name}, ${idn.title}. Raised amid ${o.childhoodEnvironment.toLowerCase()}, they learned early that every lantern casts a longer shadow.`,
          `Marked by ${c.conflictName} and carrying the quiet weight of a ${s.secretCategory.toLowerCase()}, ${idn.name} endures through ${p.values.toLowerCase()}. Even as ${p.externalConflict.toLowerCase()}, their ${a.preset} journey presses onward toward a ${a.endingType.toLowerCase()}.`,
        ].join("\n\n");

      case "Adventure Narrative":
        return [
          `Pack strapped and compass gleaming, ${idn.name} left ${o.birthplace} behind with nothing but ${o.earlyTalent.toLowerCase()} and an unquenchable drive for ${p.primaryMotivation}!`,
          `From ${firstEv ? firstEv.eventName : "early discoveries"} to forging a bond with ${firstRel ? firstRel.name : "a daring companion"}, every mile across ${o.homeland} brought fresh wonder—and finally drew them straight into ${c.conflictName}. With ${p.dreams.toLowerCase()} lighting the horizon, their ${a.preset} story races toward an unforgettable ${a.endingType.toLowerCase()}.`,
        ].join("\n\n");

      case "Mystery Narrative":
        return [
          `Case Note #${character.id}: Subject ${idn.name} (${idn.occupation}, ${idn.worldSetting}) claims a simple ${o.preset.toLowerCase()} history in ${o.birthplace}. Yet one detail refuses to fit: ${s.discoveryClue}.`,
          `Cross-referencing ${character.timeline.length} chronological records—especially ${lastEv ? `${lastEv.eventName} at ${lastEv.lifeStage}` : "recent movements"}—links ${idn.name} directly to ${c.conflictName}. Who truly knows the truth? ${s.peopleWhoKnow} And if the seal breaks, ${s.possibleTwist.toLowerCase()}`,
        ].join("\n\n");

      default: // Detailed Biography
        return [
          `Born in ${o.birthplace} within ${o.homeland} (${idn.worldSetting}), ${idn.name}—often called "${idn.nickname}" or ${idn.title}—is a ${idn.ageCategory.toLowerCase()} ${idn.species} working as a ${idn.occupation}. Coming from a ${o.preset.toLowerCase()} background (${o.socialClass}), their early years were shaped by ${o.familyBackground.toLowerCase()}.`,
          `Across ${character.timeline.length} defining life events—beginning with "${firstEv ? firstEv.eventName : "early discovery"}" (${firstEv ? firstEv.lifeStage : "Childhood"}) and culminating in "${lastEv ? lastEv.eventName : "a major turning point"}" (${lastEv ? lastEv.lifeStage : "Adulthood"})—${idn.name} matured into a ${p.mainPersonality.toLowerCase()} driven primarily by ${p.primaryMotivation}. Close ties such as ${firstRel ? `${firstRel.name} (${firstRel.relationshipType})` : "trusted companions"} deeply shaped their values: ${p.values}.`,
          `Today, ${idn.name} stands embroiled in ${c.conflictName} (${c.conflictType}), while guarding a ${s.secretCategory.toLowerCase()}: ${s.hiddenSecret} Following a ${a.preset} trajectory, their story moves toward a ${a.endingType}: ${a.finalOutcome}`,
        ].join("\n\n");
    }
  }

  function generateCharacter(options, locks, currentChar) {
    const opts = options || {};
    const lk = locks || {};
    const prev = currentChar || null;

    let settingObj = pick(DATA.SETTINGS);
    if (lk.setting && prev && prev._settingObj) {
      settingObj = prev._settingObj;
    } else if (opts.settingFilter && opts.settingFilter !== "Any") {
      settingObj = DATA.SETTINGS.find((s) => s.name === opts.settingFilter) || settingObj;
    }

    const species = (lk.species && prev && prev.identity.species) || pick(settingObj.species);
    const ageObj = pick(DATA.AGE_CATEGORIES);
    const rarityObj = rollWeighted(DATA.RARITIES);
    const name = generateName(opts.namingStyle, settingObj);

    const origin =
      lk.origin && prev && prev.origin
        ? JSON.parse(JSON.stringify(prev.origin))
        : buildOrigin(settingObj, opts.originPreset);

    const personality =
      lk.personality && prev && prev.personality
        ? JSON.parse(JSON.stringify(prev.personality))
        : buildPersonality();

    const timeline = buildTimeline(opts.eventCount || 5, ageObj, settingObj, origin);
    const relationships = buildRelationships(opts.relationCount || 3, settingObj, name);
    const conflict = buildConflict(name, settingObj, personality.primaryMotivation);

    const arc =
      lk.arc && prev && prev.arc
        ? JSON.parse(JSON.stringify(prev.arc))
        : buildArc(opts.arcPreset, opts.endingType, name, conflict);

    const secret =
      lk.secret && prev && prev.secret
        ? JSON.parse(JSON.stringify(prev.secret))
        : buildSecret(name, origin);

    const identity = {
      name,
      nickname: pick(DATA.NICKNAMES),
      title: pick(DATA.TITLES),
      ageCategory: ageObj.name,
      gender: pick(DATA.GENDERS),
      species,
      raceOriginType: `${species} · ${origin.preset}`,
      occupation: pick(settingObj.occupations),
      socialStatus: origin.socialClass,
      personalityType: personality.mainPersonality,
      alignment: pick(DATA.ALIGNMENTS),
      worldSetting: settingObj.name,
    };

    const charObj = {
      id: makeId("CHR"),
      name,
      entryType: "characters",
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      rarity: rarityObj,
      identity,
      origin,
      timeline,
      personality,
      relationships,
      conflict,
      arc,
      secret,
      writingStyle: opts.writingStyle || "Detailed Biography",
      narrative: "",
      _settingObj: settingObj,
      _ageObj: ageObj,
    };
    charObj.narrative = composeBackstoryNarrative(charObj, charObj.writingStyle);
    return charObj;
  }

  function rerollSection(charObj, section, locks, options) {
    if (!charObj) return generateCharacter(options, locks, null);
    const lk = locks || {};
    const opts = options || {};
    const next = JSON.parse(JSON.stringify(charObj));
    const sObj = next._settingObj || DATA.SETTINGS[0];
    const aObj = next._ageObj || DATA.AGE_CATEGORIES[1];

    switch (section) {
      case "identity": {
        const freshName = generateName(opts.namingStyle, sObj);
        next.name = freshName;
        next.identity.name = freshName;
        next.identity.nickname = pick(DATA.NICKNAMES);
        next.identity.title = pick(DATA.TITLES);
        if (!lk.species) next.identity.species = pick(sObj.species);
        next.identity.occupation = pick(sObj.occupations);
        next.identity.alignment = pick(DATA.ALIGNMENTS);
        next.identity.raceOriginType = `${next.identity.species} · ${next.origin.preset}`;
        break;
      }
      case "origin": {
        if (!lk.origin) {
          next.origin = buildOrigin(sObj, opts.originPreset);
          next.identity.socialStatus = next.origin.socialClass;
          next.identity.raceOriginType = `${next.identity.species} · ${next.origin.preset}`;
        }
        break;
      }
      case "timeline": {
        next.timeline = buildTimeline(opts.eventCount || next.timeline.length, aObj, sObj, next.origin);
        break;
      }
      case "personality": {
        if (!lk.personality) {
          next.personality = buildPersonality();
          next.identity.personalityType = next.personality.mainPersonality;
        }
        break;
      }
      case "relationships": {
        next.relationships = buildRelationships(opts.relationCount || next.relationships.length, sObj, next.identity.name);
        break;
      }
      case "conflict": {
        next.conflict = buildConflict(next.identity.name, sObj, next.personality.primaryMotivation);
        break;
      }
      case "arc": {
        if (!lk.arc) {
          next.arc = buildArc(opts.arcPreset, opts.endingType, next.identity.name, next.conflict);
        }
        break;
      }
      case "secret": {
        if (!lk.secret) next.secret = buildSecret(next.identity.name, next.origin);
        break;
      }
      default:
        return generateCharacter(opts, lk, charObj);
    }

    next.narrative = composeBackstoryNarrative(next, next.writingStyle);
    return next;
  }

  function generateBatch(count, options, locks, currentChar) {
    const safe = Math.max(2, Math.min(10, Number(count) || 3));
    const list = [];
    for (let i = 0; i < safe; i += 1) {
      list.push(generateCharacter(options, locks, currentChar));
    }
    return list;
  }

  function generateStoryConnection(lockA, lockB, currentConn, seedCharA) {
    const charA =
      lockA && currentConn && currentConn.charA
        ? currentConn.charA
        : seedCharA || generateCharacter();
    const charB =
      lockB && currentConn && currentConn.charB
        ? currentConn.charB
        : generateCharacter({ settingFilter: charA.identity.worldSetting });
    const connType = pick(DATA.CONNECTION_TYPES);

    return {
      id: makeId("CON"),
      name: `${charA.identity.name} & ${charB.identity.name}`,
      entryType: "connections",
      generatedAt: new Date().toISOString(),
      isFavourite: false,
      worldSetting: charA.identity.worldSetting,
      originPreset: connType,
      personalityType: charA.personality.mainPersonality,
      arcPreset: charA.arc.preset,
      rarity: charA.rarity,
      connectionType: connType,
      charA,
      charB,
      sharedHistory: `Their paths intertwined years ago in ${charA.origin.homeland}, shaping them as ${connType.toLowerCase()}.`,
      firstMeeting: `First met under unexpected circumstances near ${charA.origin.birthplace} while both pursued fragments of the same lead.`,
      commonGoal: `Uncover the hidden link between ${charA.conflict.conflictName} and ${charB.conflict.conflictName}.`,
      conflictBetweenThem: `Disagree on method: ${charA.identity.name} favors ${charA.personality.values.toLowerCase()}, while ${charB.identity.name} prioritizes ${charB.personality.primaryMotivation.toLowerCase()}.`,
      importantSharedEvent: "Survived a collapsed archive vault together by trading vital skills at the decisive moment.",
      currentConnection: pick(["Uneasy Truce", "Steadfast Partnership", "Separated by Distance Yet Allied", "Rivals Who Secretly Respect Each Other"]),
      potentialFutureStory: "A newly surfaced letter threatens to force both characters onto the same frontier expedition once again.",
    };
  }

  window.BackstoryGenerator = {
    generateName,
    composeBackstoryNarrative,
    generateCharacter,
    rerollSection,
    generateBatch,
    generateStoryConnection,
  };
})(window);
