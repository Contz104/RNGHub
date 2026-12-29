/**
 * VTUBER RNG — Complete Procedural Virtual Creator Engine
 * Generates consistent VTuber identities, alternate avatar outfits, short/detailed lore,
 * personalities, streaming styles, channel branding, 11 asset concepts, debut & growth plans,
 * 1/5/10 content ideas, collaborations with partner locks, section rerolls & batches.
 */
(function (window) {
  "use strict";

  const DATA = window.VtuberData;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickMany(arr, count) {
    const copy = arr.slice();
    const out = [];
    const n = Math.min(count, copy.length);
    for (let i = 0; i < n; i++) {
      const idx = Math.floor(Math.random() * copy.length);
      out.push(copy.splice(idx, 1)[0]);
    }
    return out;
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function makeId(prefix) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return `${prefix}-${code}`;
  }

  function rollWeighted(list) {
    const total = list.reduce((sum, item) => sum + item.chance, 0);
    let roll = Math.random() * total;
    for (let i = 0; i < list.length; i++) {
      roll -= list[i].chance;
      if (roll <= 0) return Object.assign({}, list[i]);
    }
    return Object.assign({}, list[0]);
  }

  function rollRarity() {
    return rollWeighted(DATA.RARITIES);
  }

  function resolvePreset(presetName) {
    if (!presetName || presetName === "Any") return null;
    return DATA.PROFILE_PRESETS.find((p) => p.name === presetName) || null;
  }

  function findArchetype(name, preset) {
    if (name && name !== "Any") {
      const exact = DATA.ARCHETYPES.find((a) => a.name === name);
      if (exact) return exact;
    }
    if (preset) {
      const pool = DATA.ARCHETYPES.filter((a) => preset.archetypes.includes(a.name));
      if (pool.length) return pick(pool);
    }
    return pick(DATA.ARCHETYPES);
  }

  function findOutfitTheme(name, archetype, preset) {
    if (name && name !== "Any") {
      const exact = DATA.OUTFIT_THEMES.find((o) => o.name === name);
      if (exact) return exact;
    }
    if (preset) {
      const pool = DATA.OUTFIT_THEMES.filter((o) => preset.themes.includes(o.name));
      if (pool.length) return pick(pool);
    }
    if (archetype && Math.random() < 0.65) {
      const matched = DATA.OUTFIT_THEMES.find((o) => o.name === archetype.defaultTheme);
      if (matched) return matched;
    }
    return pick(DATA.OUTFIT_THEMES);
  }

  function findWorld(name, preset) {
    if (name && name !== "Any") {
      const exact = DATA.LORE_WORLDS.find((w) => w.name === name);
      if (exact) return exact;
    }
    if (preset) {
      const pool = DATA.LORE_WORLDS.filter((w) => preset.worlds.includes(w.name));
      if (pool.length) return pick(pool);
    }
    return pick(DATA.LORE_WORLDS);
  }

  function findPersonality(name, preset) {
    if (name && name !== "Any") {
      const exact = DATA.PERSONALITIES.find((p) => p.name === name);
      if (exact) return exact;
    }
    if (preset) {
      const pool = DATA.PERSONALITIES.filter((p) => preset.personalities.includes(p.name));
      if (pool.length) return pick(pool);
    }
    return pick(DATA.PERSONALITIES);
  }

  function findContentCategory(name, preset, excludeName) {
    if (name && name !== "Any" && name !== excludeName) {
      const exact = DATA.CONTENT_CATEGORIES.find((c) => c.name === name);
      if (exact) return exact;
    }
    let pool = DATA.CONTENT_CATEGORIES.filter((c) => c.name !== excludeName);
    if (preset) {
      const presetPool = pool.filter((c) => preset.categories.includes(c.name));
      if (presetPool.length) pool = presetPool;
    }
    return pick(pool);
  }

  // 2. VTuber Identity Generator
  function generateIdentity(opts, locks, prevIdentity) {
    const o = opts || {};
    const lk = locks || {};
    const preset = resolvePreset(o.profilePreset);

    const archetype =
      lk.archetype && prevIdentity && prevIdentity._archetypeObj
        ? prevIdentity._archetypeObj
        : findArchetype(o.archetypeFilter, preset);

    if (lk.identity && prevIdentity) {
      return Object.assign({}, prevIdentity, {
        archetype: archetype.name,
        species: archetype.name,
        classification: archetype.classification,
        _archetypeObj: archetype,
      });
    }

    const first = pick(DATA.FIRST_NAMES);
    const last = pick(DATA.SURNAMES);
    const stageSuffix = pick(DATA.STAGE_TITLES);
    const gender = pick(DATA.GENDER_PRESENTATIONS);
    const pronouns = pick(DATA.PRONOUNS_MAP[gender] || ["they/them"]);
    const world = findWorld(o.worldPreset, preset);
    const rarity = rollRarity();
    const debutYear = randInt(2024, 2032);

    return {
      id: makeId("VTB"),
      vtuberName: `${first} ${last}`,
      stageName: `${first} ${stageSuffix}`,
      nickname: `${first.slice(0, Math.min(4, first.length))}-chan / ${first}`,
      fullName: `${first} "${last}" of ${world.name}`,
      ageCategory: pick(DATA.AGE_CATEGORIES),
      species: archetype.name,
      archetype: archetype.name,
      genderPresentation: gender,
      pronouns,
      originWorld: world.name,
      debutYear: `${debutYear} (Fictional Timeline)`,
      classification: archetype.classification,
      rarity,
      overallTheme: preset ? preset.name : `${archetype.defaultTheme} ${archetype.name}`,
      _archetypeObj: archetype,
      _worldObj: world,
    };
  }

  // 3. Avatar Appearance Generator (also supports alternate outfits preserving identity!)
  function generateAvatar(identity, outfitThemeFilter, presetName, isAlternate) {
    const idn = identity || generateIdentity();
    const preset = resolvePreset(presetName);
    const arch = idn._archetypeObj || DATA.ARCHETYPES.find((a) => a.name === idn.archetype) || DATA.ARCHETYPES[0];
    const themeObj = findOutfitTheme(outfitThemeFilter, arch, preset);
    const palette = pick(DATA.COLOUR_PALETTES);
    const hairStyle = pick(DATA.HAIR_STYLES);
    const hairColour = pick(DATA.HAIR_COLOURS);
    const eyeColour = pick(DATA.EYE_COLOURS);
    const animStyle = pick(DATA.ANIMATION_STYLES);

    return {
      id: makeId("AVT"),
      name: `${idn.vtuberName} — ${themeObj.name}${isAlternate ? " Alternate Outfit" : " Primary Avatar"}`,
      vtuberId: idn.id,
      vtuberName: idn.vtuberName,
      archetype: idn.archetype,
      rarity: idn.rarity,
      hairStyle,
      hairColour,
      eyeColour,
      outfit: themeObj.outfit,
      outfitTheme: themeObj.name,
      accessories: themeObj.accessories,
      headwear: themeObj.headwear,
      distinctiveFeatures: arch.traits,
      colourPalette: palette,
      visualMotif: arch.motif,
      animationStyle: animStyle,
      avatarDescription: `Original 2D ${idn.archetype} VTuber avatar featuring ${hairStyle} in ${hairColour}, ${eyeColour}, wearing a ${themeObj.name.toLowerCase()} ${themeObj.outfit} accented with ${themeObj.headwear} and ${themeObj.accessories}.`,
      isAlternate: Boolean(isAlternate),
    };
  }

  // 4. VTuber Lore Generator (supports short or detailed mode)
  function generateLore(identity, worldPreset, detailMode, presetName) {
    const idn = identity || generateIdentity();
    const preset = resolvePreset(presetName);
    const world =
      worldPreset && worldPreset !== "Any"
        ? findWorld(worldPreset, null)
        : idn._worldObj || findWorld("Any", preset);
    const mode = detailMode === "short" ? "short" : "detailed";

    const goals = [
      "Host a legendary cross-realm virtual music and gaming festival",
      "Build the coziest late-night community sanctuary on the network",
      "Complete 100 indie retro classics alongside chat without losing their smile",
      "Discover the missing star-chart fragments hidden in viewer lore theories",
    ];
    const secrets = [
      "Secretly practices celebratory victory dances off-camera before every debut",
      "Holds an ancient pocket key that unlocks a hidden pixel-garden lobby",
      "Their floating mascot companion actually writes half of their stream puns",
      "Once accidentally muted their mic for 12 minutes while narrating an epic quest",
    ];
    const pastEvents = [
      `Discovered a resonant broadcast crystal during the Great Starlight Eclipse of ${world.name}`,
      `Won an underground retro arcade tournament that sparked their love for live entertainment`,
      `Rescued a wandering digital sprite who became their loyal stream mascot`,
      `Built their first virtual studio out of salvaged starlight modules and pure optimism`,
    ];
    const connections = [
      "Treats every viewer like a fellow guildmate sharing stories around a pixel hearth",
      "Encourages fans to co-create lore chapters, mascot doodles, and stream challenges",
      "Turns every broadcast into a shared interactive adventure where chat choices matter",
    ];

    const reason = `To turn quiet nights in ${world.name} into joyful shared adventures with friends across dimensions`;
    const pastEvent = pick(pastEvents);
    const secret = pick(secrets);
    const goal = pick(goals);
    const connection = pick(connections);

    const summary =
      mode === "short"
        ? `Hailing from ${world.name}, ${idn.vtuberName} (${idn.archetype}) was once a ${world.previous.toLowerCase()} who ${world.became}. Now they stream ${reason.toLowerCase()}.`
        : `Born within the vibrant expanse of ${world.name}, ${idn.vtuberName}—known on-air as ${idn.stageName}—originally lived as a ${world.previous.toLowerCase()}. Everything changed after they ${pastEvent.toLowerCase()} and ${world.became}. Driven ${reason.toLowerCase()}, they welcome viewers with a signature charm: ${world.detail.toLowerCase()}. Though their ultimate ambition is to ${goal.toLowerCase()}, fans still whisper about their hidden secret: ${secret.toLowerCase()}.`;

    return {
      id: makeId("LOR"),
      name: `${idn.vtuberName} — ${world.name} Chronicle`,
      vtuberId: idn.id,
      vtuberName: idn.vtuberName,
      archetype: idn.archetype,
      rarity: idn.rarity,
      originWorld: world.name,
      previousIdentity: world.previous,
      howBecameVtuber: world.became.charAt(0).toUpperCase() + world.became.slice(1) + ".",
      reasonForStreaming: reason + ".",
      importantPastEvent: pastEvent + ".",
      hiddenSecret: secret + ".",
      personalGoal: goal + ".",
      audienceConnection: connection + ".",
      loreTheme: world.theme,
      signatureStoryDetail: world.detail + ".",
      detailMode: mode,
      loreNarrative: summary,
    };
  }

  // 5. Personality Generator
  function generatePersonality(identity, personalityPreset, presetName) {
    const preset = resolvePreset(presetName);
    const p = findPersonality(personalityPreset, preset);
    const traits = pickMany(DATA.POSITIVE_TRAITS, 3);
    const quirks = pickMany(DATA.QUIRKS, 2);
    const habits = pickMany(DATA.HABITS, 2);
    const favs = pickMany(DATA.FAV_ACTIVITIES, 2);
    const dislikes = pickMany(DATA.DISLIKES, 2);

    return {
      mainPersonality: p.name,
      positiveTraits: traits,
      quirks,
      habits,
      humourStyle: p.humour,
      communicationStyle: p.comm,
      energyLevel: p.energy,
      socialBehaviour: `${p.name} host who balances welcoming community warmth with playful banter`,
      strengths: pick(DATA.STRENGTHS),
      weaknesses: pick(DATA.WEAKNESSES),
      favouriteActivities: favs,
      dislikes,
      signatureReaction: p.reaction,
      catchphrase: p.catchphrase,
    };
  }

  // 6. Streaming Style Generator
  function generateStreaming(identity, personality, contentFilter, presetName) {
    const preset = resolvePreset(presetName);
    const mainCat = findContentCategory(contentFilter, preset, null);
    const secCat = findContentCategory("Any", preset, mainCat.name);
    const persName = (personality && personality.mainPersonality) || "Cheerful";

    const schedule = [
      `Tuesday — ${mainCat.name} Spotlight (${mainCat.activity})`,
      `Thursday — ${secCat.name} Lounge (${secCat.activity})`,
      `Saturday — Special Event: ${mainCat.special}`,
    ];

    return {
      mainCategory: mainCat.name,
      secondaryCategory: secCat.name,
      streamingPersonality: `${persName} ${mainCat.name} Entertainer`,
      streamAtmosphere: mainCat.atmosphere,
      typicalLength: pick(DATA.STREAM_LENGTHS),
      streamFrequency: pick(DATA.STREAM_FREQUENCIES),
      audienceInteraction: pick(DATA.INTERACTION_STYLES),
      specialStreamConcept: mainCat.special,
      communityActivity: `Weekly ${mainCat.name} Fan Prompts & Showcase`,
      signatureStreamMoment: `Ending every broadcast with a cozy community shout-out and pixel-star wish board`,
      fictionalSchedule: schedule,
    };
  }

  // 7. Channel Branding Generator
  function generateBranding(identity, avatar, streaming) {
    const idn = identity || generateIdentity();
    const avt = avatar || generateAvatar(idn);
    const str = streaming || generateStreaming(idn, null, "Any");
    const pal = avt.colourPalette || pick(DATA.COLOUR_PALETTES);
    const commSuffix = pick(DATA.COMMUNITY_SUFFIXES);
    const firstWord = idn.vtuberName.split(" ")[0];
    const communityName = `${firstWord}'s ${commSuffix}`;

    return {
      id: makeId("BRD"),
      name: `${idn.stageName} Brand Kit`,
      vtuberId: idn.id,
      vtuberName: idn.vtuberName,
      archetype: idn.archetype,
      rarity: idn.rarity,
      contentCategory: str.mainCategory,
      channelName: `${idn.stageName} // ${str.mainCategory} Sanctuary`,
      channelDescription: `Official fictional broadcast of ${idn.vtuberName}, a ${idn.archetype} creator from ${idn.originWorld} hosting ${str.mainCategory.toLowerCase()} & ${str.secondaryCategory.toLowerCase()} adventures.`,
      brandTheme: `${avt.outfitTheme} ${pal.name}`,
      mainColour: pal.main,
      secondaryColour: pal.secondary,
      accentColour: pal.accent,
      paletteDesc: pal.desc,
      logoConcept: `Pixel-retro emblem combining ${idn.vtuberName}'s initials with ${avt.visualMotif} in ${pal.desc}.`,
      bannerConcept: `Widescreen dark-fantasy & retro-gaming skyline featuring ${idn.originWorld} silhouettes, ${avt.visualMotif}, and gold pixel typography.`,
      profilePictureConcept: `Close-up pixel-art bust of ${idn.vtuberName} framed by glowing ${pal.name} borders and signature ${avt.headwear}.`,
      communityName,
      communityTheme: pick(DATA.COMMUNITY_THEMES),
      brandPersonality: `${avt.outfitTheme}, welcoming, pixel-crafted, and memorably theatrical`,
    };
  }

  // 8. VTuber Assets Concept Generator (all 11 concepts)
  function generateAssets(branding, avatar, streaming) {
    const brd = branding || generateBranding();
    const avt = avatar || generateAvatar();
    const str = streaming || generateStreaming();

    return {
      "Profile Picture Concept": brd.profilePictureConcept,
      "Channel Banner Concept": brd.bannerConcept,
      "Stream Overlay Concept": `Modular retro-RPG HUD frame in ${brd.paletteDesc} with dedicated gameplay viewport, animated avatar corner box, and live ticker.`,
      "Starting Soon Screen": `Animated pixel diorama of ${brd.channelName}'s desk warming up with drifting ${avt.visualMotif} and a chiptune countdown bar.`,
      "Ending Screen": `Cozy twilight credit scroll thanking ${brd.communityName}, paired with a waving chibi sprite and next-stream preview board.`,
      "Offline Screen": `Sleeping desk-mascot illustration beside a glowing pixel CRT displaying the weekly fictional schedule.`,
      "Chat Box Design": `Dark translucent obsidian dialogue box with muted gold pixel corners and tiny ${avt.archetype} icon bullets.`,
      "Subscriber Badge Concept": `6-tier evolving pixel-art badge progression growing from a tiny spark into a radiant ${avt.outfitTheme} crest.`,
      "Emote Concepts": `10 expressive pixel emotes: Wave, Hype, Cozy Sip, Panic, Sparkle Eyes, Bonk, Thinking,GG Gold Star, Sleepy, and Heart Cheer.`,
      "Membership Badge Concepts": `Prestige gilded ${brd.communityName} crests featuring glowing ${avt.visualMotif} for long-term supporters.`,
      "Signature Background": `${str.streamAtmosphere}, layered with parallax stars and subtle ${brd.brandTheme} accents.`,
    };
  }

  // 9. Debut & Growth Generator
  function generateDebut(identity, streaming, branding) {
    const idn = identity || generateIdentity();
    const str = streaming || generateStreaming();
    const brd = branding || generateBranding(idn);
    const milestone = pick(DATA.GROWTH_MILESTONES);
    const theme = pick(DATA.DEBUT_THEMES);

    return {
      debutTheme: theme,
      debutAnnouncement: `Transmission incoming from ${idn.originWorld}! ${idn.vtuberName} (${idn.stageName}) officially opens the studio doors for "${theme}"!`,
      debutIntroduction: `A playful 15-minute animated lore slide presentation introducing ${idn.archetype} origins, avatar outfit toggles, favorite games, and ${brd.communityName} lore.`,
      firstStreamConcept: `Debut Showcase followed immediately by a celebratory ${str.mainCategory} live session with audience polls.`,
      firstWeekPlan: `Day 1 Debut Showcase · Day 3 Cozy ${str.secondaryCategory} Q&A · Day 5 Community ${str.mainCategory} Night · Day 7 First Collab Teaser.`,
      firstMonthPlan: `Establish recurring weekly shows, unveil first community emote sheet, host an interactive lore milestone stream, and launch a fan-art showcase.`,
      specialMilestoneEvent: `Celebratory Starlight Gala featuring an alternate outfit reveal, original mini-concert or challenge marathon, and community awards.`,
      communityLaunchConcept: `Founding "${brd.communityName}" Charter Night where early viewers vote on the studio mascot's nickname and catchphrase.`,
      futureContentDirection: `Expand into multi-creator story arcs, seasonal outfit themes, and interactive community-driven ${str.mainCategory.toLowerCase()} festivals.`,
      growthMilestone: milestone,
    };
  }

  // 10. Content Idea Generator (1, 5, or 10 ideas + single reroll)
  function generateSingleIdea(profile) {
    const idn = (profile && profile.identity) || generateIdentity();
    const str = (profile && profile.streaming) || generateStreaming();
    const brd = (profile && profile.branding) || generateBranding(idn);
    const cat = Math.random() < 0.65 ? str.mainCategory : pick(DATA.CONTENT_CATEGORIES).name;

    const titleTemplates = [
      `${idn.stageName}'s ${cat} Gauntlet: Chat Decides Every Twist!`,
      `Late-Night ${cat} in ${idn.originWorld} — Cozy Vibes & Hidden Lore`,
      `Can a ${idn.archetype} Beat This Impossible ${cat} Challenge?`,
      `${brd.communityName} Showcase: Top Community Creations & ${cat} Jam`,
      `Unlocking Secret ${cat} Endings With Zero Guides (Pure RNG Chaos)`,
      `100-Minute ${cat} Sprint: Designing a Brand-New Studio Mascot Live`,
      `Mythical ${cat} Marathon — Celebrating ${idn.vtuberName}'s Next Milestone`,
    ];
    const twists = [
      "Every 15 minutes a community poll flips one gameplay or creative rule.",
      "Mascot co-host challenges the streamer to finish without using their favorite tool.",
      "Hidden lore clues appear briefly in the background for sharp-eyed viewers.",
      "Chat unlocks bonus sound-effect combos whenever a milestone goal is reached.",
      "A mystery RNG wheel selects the next theme, palette, or difficulty modifier.",
    ];
    const lengths = ["45–60 min Highlight Stream", "2-Hour Cozy Broadcast", "3-Hour Special Event", "15–20 min Edited Showcase Concept"];
    const audiences = [
      `${brd.communityName} regulars & cozy retro fans`,
      `${cat} enthusiasts and fantasy worldbuilders`,
      "Late-night chill viewers looking for wholesome humor",
      "Creative hobbyists, gamers, and indie art lovers",
    ];

    const title = pick(titleTemplates);
    return {
      id: makeId("IDA"),
      name: title,
      videoTitle: title,
      vtuberId: idn.id,
      vtuberName: idn.vtuberName,
      archetype: idn.archetype,
      rarity: idn.rarity,
      contentCategory: cat,
      conceptDescription: `${idn.vtuberName} hosts an interactive ${cat.toLowerCase()} broadcast blending ${idn.originWorld} flavor with live ${brd.communityName} participation.`,
      targetAudience: pick(audiences),
      estimatedLength: pick(lengths),
      specialTwist: pick(twists),
      thumbnailConcept: `Expressive pixel-art portrait of ${idn.vtuberName} reacting to glowing ${cat.toLowerCase()} icons with bold gold retro title text on a dark purple starburst backdrop.`,
    };
  }

  function generateContentIdeas(profile, count) {
    const n = Math.max(1, Math.min(10, Number(count) || 5));
    const ideas = [];
    for (let i = 0; i < n; i++) ideas.push(generateSingleIdea(profile));
    return ideas;
  }

  // 11. VTuber Collaboration Generator (with Partner A / Partner B locks)
  function generateCollaboration(vtuberA, vtuberB, locks) {
    const lk = locks || {};
    const a = vtuberA || generateCompleteProfile();
    const b =
      lk.partnerB && vtuberB
        ? vtuberB
        : generateCompleteProfile();

    const theme = pick(DATA.COLLAB_THEMES);
    const sharedCat = pick([a.streaming.mainCategory, b.streaming.mainCategory, "Variety", "Gaming", "Creative"]);
    const title = `${a.identity.stageName} × ${b.identity.stageName}: ${theme}`;
    const dynamics = [
      `${a.personality.mainPersonality} energy meets ${b.personality.mainPersonality} timing—creating effortless comedy and supportive teamwork.`,
      `Friendly rivalry turns into hilarious cooperative problem-solving as both creators swap signature catchphrases.`,
      `A heartwarming cross-world meetup comparing lore from ${a.identity.originWorld} and ${b.identity.originWorld}.`,
    ];
    const moments = [
      "Synchronized victory cheer where both avatars trigger matching pixel-star overlays at the exact same second.",
      "Swapping desk mascots halfway through the stream and trying to imitate each other's intros.",
      "Pulling off an impossible last-second clutch win while both chats erupt in gold star emotes.",
    ];

    return {
      id: makeId("CLB"),
      name: title,
      rarity: a.identity.rarity.tier >= b.identity.rarity.tier ? a.identity.rarity : b.identity.rarity,
      archetype: `${a.identity.archetype} × ${b.identity.archetype}`,
      contentCategory: sharedCat,
      vtuberA: {
        id: a.id,
        name: a.identity.vtuberName,
        stageName: a.identity.stageName,
        archetype: a.identity.archetype,
        personality: a.personality.mainPersonality,
        category: a.streaming.mainCategory,
        _profile: a,
      },
      vtuberB: {
        id: b.id,
        name: b.identity.vtuberName,
        stageName: b.identity.stageName,
        archetype: b.identity.archetype,
        personality: b.personality.mainPersonality,
        category: b.streaming.mainCategory,
        _profile: b,
      },
      collaborationTheme: theme,
      sharedContentCategory: sharedCat,
      collaborationTitle: title,
      activityConcept: `Two-creator ${sharedCat.toLowerCase()} showcase uniting ${a.branding.communityName} and ${b.branding.communityName} for collaborative games, storytelling, and audience polls.`,
      interactionDynamic: pick(dynamics),
      specialMoment: pick(moments),
      thumbnailConcept: `Split-screen pixel-art VS/Co-op banner featuring ${a.identity.vtuberName} (${a.avatar.colourPalette.name}) and ${b.identity.vtuberName} (${b.avatar.colourPalette.name}) beneath bold gilded collaboration lettering.`,
    };
  }

  // 12. Complete VTuber Profile Generator (consistent across all 12 modules)
  function generateCompleteProfile(opts, locks, prev) {
    const o = opts || {};
    const lk = locks || {};
    const p = prev || null;

    const identity = generateIdentity(o, lk, p && p.identity);
    const avatar =
      lk.avatar && p && p.avatar
        ? Object.assign({}, p.avatar, { vtuberId: identity.id, vtuberName: identity.vtuberName })
        : generateAvatar(identity, o.outfitThemeFilter, o.profilePreset, false);
    const lore =
      lk.lore && p && p.lore
        ? Object.assign({}, p.lore, { vtuberId: identity.id, vtuberName: identity.vtuberName })
        : generateLore(identity, o.worldPreset, o.loreDetail, o.profilePreset);
    const personality =
      lk.personality && p && p.personality
        ? Object.assign({}, p.personality)
        : generatePersonality(identity, o.personalityPreset, o.profilePreset);
    const streaming =
      lk.streaming && p && p.streaming
        ? Object.assign({}, p.streaming)
        : generateStreaming(identity, personality, o.contentFilter, o.profilePreset);
    const branding =
      lk.branding && p && p.branding
        ? Object.assign({}, p.branding, { vtuberId: identity.id, vtuberName: identity.vtuberName })
        : generateBranding(identity, avatar, streaming);
    const assets = generateAssets(branding, avatar, streaming);
    const debut = generateDebut(identity, streaming, branding);

    const profile = {
      id: identity.id,
      name: identity.vtuberName,
      stageName: identity.stageName,
      archetype: identity.archetype,
      overallTheme: identity.overallTheme,
      contentCategory: streaming.mainCategory,
      rarity: identity.rarity,
      identity,
      avatar,
      altOutfits: [],
      lore,
      personality,
      streaming,
      branding,
      assets,
      debut,
      contentIdeas: [],
      generatedAt: Date.now(),
    };
    profile.contentIdeas = generateContentIdeas(profile, 3);
    return profile;
  }

  // Individual Section Reroll without overwriting untouched sections
  function rerollSection(profile, sectionKey, locks, opts) {
    if (!profile) return generateCompleteProfile(opts, locks, null);
    const o = opts || {};
    const lk = locks || {};
    const copy = JSON.parse(JSON.stringify(profile));
    const archObj = DATA.ARCHETYPES.find((a) => a.name === copy.identity.archetype);
    if (archObj) copy.identity._archetypeObj = archObj;

    if (sectionKey === "identity") {
      const nextId = generateIdentity(o, { identity: false, archetype: lk.archetype }, copy.identity);
      copy.identity = nextId;
      copy.id = nextId.id;
      copy.name = nextId.vtuberName;
      copy.stageName = nextId.stageName;
      copy.archetype = nextId.archetype;
      copy.overallTheme = nextId.overallTheme;
      copy.rarity = nextId.rarity;
    } else if (sectionKey === "avatar") {
      copy.avatar = generateAvatar(copy.identity, o.outfitThemeFilter, o.profilePreset, false);
    } else if (sectionKey === "lore") {
      copy.lore = generateLore(copy.identity, o.worldPreset, o.loreDetail, o.profilePreset);
    } else if (sectionKey === "personality") {
      copy.personality = generatePersonality(copy.identity, o.personalityPreset, o.profilePreset);
    } else if (sectionKey === "streaming") {
      copy.streaming = generateStreaming(copy.identity, copy.personality, o.contentFilter, o.profilePreset);
      copy.contentCategory = copy.streaming.mainCategory;
    } else if (sectionKey === "branding") {
      copy.branding = generateBranding(copy.identity, copy.avatar, copy.streaming);
      copy.assets = generateAssets(copy.branding, copy.avatar, copy.streaming);
    } else if (sectionKey === "debut") {
      copy.debut = generateDebut(copy.identity, copy.streaming, copy.branding);
    } else if (sectionKey === "ideas") {
      copy.contentIdeas = generateContentIdeas(copy, 5);
    }

    return copy;
  }

  function generateBatch(count, opts, locks, prev) {
    const n = Math.max(1, Math.min(10, Number(count) || 3));
    const out = [];
    for (let i = 0; i < n; i++) out.push(generateCompleteProfile(opts, locks, prev));
    return out;
  }

  window.VtuberGenerator = {
    rollRarity,
    generateIdentity,
    generateAvatar,
    generateLore,
    generatePersonality,
    generateStreaming,
    generateBranding,
    generateAssets,
    generateDebut,
    generateSingleIdea,
    generateContentIdeas,
    generateCollaboration,
    generateCompleteProfile,
    rerollSection,
    generateBatch,
  };
})(window);
