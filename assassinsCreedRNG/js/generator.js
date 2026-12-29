/**
 * ASSASSIN'S CREED RNG — Core Procedural Fictional Generators
 * Covers: Assassin Identity (with locks & partial rerolls), Brotherhood & Rival Faction,
 * Historical-Inspired Era, Creed & Philosophy, Narrative Missions & Mission Chains,
 * Legendary Artifacts, and Complete Assassin Profile (with independent section rerolls).
 */
(function (window) {
  "use strict";

  const DATA = window.AcData;
  const HB = window.AcHiddenBlade;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickMany(arr, n) {
    const copy = arr.slice();
    const out = [];
    for (let i = 0; i < Math.min(n, copy.length); i++) {
      out.push(copy.splice(Math.floor(Math.random() * copy.length), 1)[0]);
    }
    return out;
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function makeId(prefix) {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < 6; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return `${prefix}-${out}`;
  }

  function rollRarity() {
    const total = DATA.RARITIES.reduce((s, r) => s + r.chance, 0);
    let r = Math.random() * total;
    for (let i = 0; i < DATA.RARITIES.length; i++) {
      r -= DATA.RARITIES[i].chance;
      if (r <= 0) return Object.assign({}, DATA.RARITIES[i]);
    }
    return Object.assign({}, DATA.RARITIES[0]);
  }

  // 4. Assassin Identity Generator
  function makeName(genderChoice) {
    let label = genderChoice || "Gender-Neutral";
    if (label === "Random") label = pick(["Gender-Neutral", "Feminine", "Masculine", "Non-Binary"]);
    const firstPool =
      label === "Feminine"
        ? DATA.FIRST_NAMES_FEM
        : label === "Masculine"
          ? DATA.FIRST_NAMES_MASC
          : DATA.FIRST_NAMES_NEUTRAL;
    return {
      gender: label,
      fullName: `${pick(firstPool)} ${pick(DATA.SURNAMES)}`,
      codename: pick(DATA.CODENAMES),
      alias: `The ${pick(["Hooded", "Silent", "Gilded", "Ashen", "Starless"])} ${pick(["Chronicler", "Watcher", "Courier", "Scribe", "Seeker"])}`,
    };
  }

  function generateAssassinIdentity(opts, locks, prev) {
    const o = opts || {};
    const lk = locks || {};
    const n = makeName(o.gender || "Gender-Neutral");
    const archetype = o.archetype && o.archetype !== "Any" ? o.archetype : pick(DATA.ARCHETYPES);
    const era = o.era && o.era !== "Any" ? DATA.ERAS.find((e) => e.name === o.era) || pick(DATA.ERAS) : pick(DATA.ERAS);
    const pers = pick(DATA.PERSONALITIES);
    const origin = pick(DATA.ORIGINS);
    const culture = pick(DATA.CULTURAL_BACKGROUNDS);
    const occ = pick(DATA.OCCUPATIONS);
    const skills = pickMany(DATA.SKILLS_POOL, 3);
    const appearance = pick(DATA.APPEARANCES);
    const philosophy = pick(DATA.CREED_PRINCIPLES);
    const rarity = rollRarity();

    const base = {
      id: makeId("ASN"),
      type: "assassin",
      name: n.fullName,
      fullName: n.fullName,
      alias: n.alias,
      codename: n.codename,
      gender: n.gender,
      age: randInt(20, 44),
      origin,
      culturalBackground: culture,
      era: era.name,
      occupation: occ,
      archetype,
      rank: pick(DATA.RANKS),
      appearance,
      personality: pers.name,
      strength: pers.strength,
      weakness: pers.weakness,
      skills,
      reputation: pick(DATA.REPUTATIONS),
      personalPhilosophy: philosophy,
      rarity,
      backstory: `Raised in a ${culture.toLowerCase()} inside a ${origin.toLowerCase()}, ${n.fullName} worked as a ${occ.toLowerCase()} during a fictionalized ${era.name} era. Drawn to secret archival duty after uncovering altered guild records, they now operate under the codename "${n.codename}" as a ${archetype}.`,
      createdAt: Date.now(),
    };

    if (prev) {
      if (lk.name) {
        base.fullName = prev.fullName;
        base.name = prev.name;
        base.alias = prev.alias;
        base.codename = prev.codename;
      }
      if (lk.appearance) base.appearance = prev.appearance;
      if (lk.personality) {
        base.personality = prev.personality;
        base.strength = prev.strength;
        base.weakness = prev.weakness;
      }
      if (lk.backstory) base.backstory = prev.backstory;
    }
    return base;
  }

  function rerollIdentityField(identity, field, genderChoice) {
    if (!identity) return generateAssassinIdentity({ gender: genderChoice });
    const copy = JSON.parse(JSON.stringify(identity));
    if (field === "name") {
      const n = makeName(genderChoice || copy.gender);
      copy.fullName = n.fullName;
      copy.name = n.fullName;
      copy.alias = n.alias;
      copy.codename = n.codename;
    } else if (field === "appearance") {
      const pool = DATA.APPEARANCES.filter((a) => a !== copy.appearance);
      copy.appearance = pick(pool.length ? pool : DATA.APPEARANCES);
    } else if (field === "personality") {
      const pool = DATA.PERSONALITIES.filter((p) => p.name !== copy.personality);
      const next = pick(pool.length ? pool : DATA.PERSONALITIES);
      copy.personality = next.name;
      copy.strength = next.strength;
      copy.weakness = next.weakness;
    } else if (field === "backstory") {
      const nextOrigin = pick(DATA.ORIGINS);
      const nextCulture = pick(DATA.CULTURAL_BACKGROUNDS);
      copy.origin = nextOrigin;
      copy.culturalBackground = nextCulture;
      copy.backstory = `Shaped by a ${nextCulture.toLowerCase()} in a ${nextOrigin.toLowerCase()}, ${copy.fullName} balanced their life as a ${copy.occupation.toLowerCase()} with hidden archival stewardship, earning the title "${copy.codename}" during a fictional ${copy.era} chapter.`;
    }
    return copy;
  }

  // 5. Brotherhood & Rival Faction Generator
  function generateBrotherhood(eraName) {
    const orgType = pick(DATA.FACTION_ARCHETYPES);
    const bName = `The ${pick(DATA.BROTHERHOOD_PREFIXES)} ${pick(DATA.BROTHERHOOD_NOUNS)} ${orgType.includes("Cell") ? "Cell" : "Brotherhood"}`;
    const rivalName = `The ${pick(DATA.RIVAL_PREFIXES)} ${pick(DATA.RIVAL_NOUNS)}`;
    const era = eraName || pick(DATA.ERAS).name;
    const founders = ["An exiled cartographer seeking truth", "Three guild librarians preserving censored scrolls", "A disgraced watch-captain defending free ports", "A wandering astronomer mapping forgotten sanctuaries"];

    return {
      id: makeId("BRH"),
      type: "brotherhood",
      name: bName,
      brotherhoodName: bName,
      organizationType: orgType,
      founderArchetype: pick(founders),
      historicalOrigin: `Fictional origin rooted in a ${era}-inspired turning point.`,
      philosophy: pick(DATA.CREED_PRINCIPLES),
      symbol: pick(DATA.FACTION_SYMBOLS),
      colourScheme: `${pick(DATA.BLADE_COLOURS)} & ${pick(["Muted Gold", "Deep Crimson", "Moonlit Silver"])}`,
      uniformTheme: "Layered hooded traveler coat balancing disguise practicality with embroidered guild piping",
      reputation: "Whispered of as quiet archivists and mediators rather than real-world historical figures",
      leadershipStructure: pick(["Council of Five Keepers", "Single Mentor & Regional Correspondents", "Rotating Triumvirate of Chroniclers", "Decentralized Lantern Cells"]),
      internalTraditions: "Exchanging wax-sealed feather tokens at winter solstice gatherings and archiving anonymous chronicles.",
      notableEvent: "Protected an endangered city library during a fictionalized twilight siege without claiming credit.",
      rivalOrganization: `${rivalName} — a fictional secret order advocating rigid control over historical knowledge.`,
      lore: `Created exclusively for storytelling, ${bName} operates across fictional safe houses, opposing the ambitions of ${rivalName} through patience, scholarship, and community trust.`,
      rarity: rollRarity(),
      createdAt: Date.now(),
    };
  }

  // 6. Historical-Inspired Era Generator
  function generateEra(eraFilter) {
    const e =
      eraFilter && eraFilter !== "Any"
        ? DATA.ERAS.find((x) => x.name === eraFilter) || pick(DATA.ERAS)
        : pick(DATA.ERAS);

    return {
      id: makeId("ERA"),
      type: "era",
      name: `${e.name} — ${e.region.split("&")[0].trim()}`,
      eraName: e.name,
      approxInspiration: e.approx,
      region: e.region,
      culturalSetting: e.culture,
      architectureTheme: e.arch,
      clothingTheme: e.clothing,
      politicalEnvironment: "Fictionalized balance between merchant councils, secret societies, and independent scholars.",
      socialEnvironment: "Bustling street markets, curious tavern circles, and hidden courtyard libraries.",
      mainConflict: e.conflict,
      storyPremise: `A fictionalized ${e.name} tale where rival secret circles race to interpret clues woven into ${e.arch.toLowerCase()}.`,
      eraLore: `Note: Clearly fictionalized creative setting inspired by ${e.name} aesthetics — not documented historical fact.`,
      rarity: rollRarity(),
      createdAt: Date.now(),
    };
  }

  // 8. Creed & Philosophy Generator
  function generateCreed() {
    const name = pick(DATA.CREED_NAMES);
    const quote = pick(DATA.CREED_QUOTES);
    return {
      id: makeId("CRD"),
      type: "creed",
      name,
      creedName: name,
      mainPrinciple: pick(DATA.CREED_PRINCIPLES),
      coreBelief: "Preserving memory, empathy, and independent thought matters more than fleeting monuments.",
      personalMotivation: pick(["Safeguarding forgotten histories", "Protecting vulnerable communities", "Seeking honest answers without fear", "Mentoring the next generation of thinkers"]),
      moralConflict: pick(["Balancing secrecy with the public's right to know", "Loyalty to mentors versus following personal conscience", "Protecting ancient relics versus sharing their wisdom"]),
      philosophy: "Wisdom grows where questioning is welcomed and truth is guarded gently.",
      symbolicRepresentation: pick(DATA.FACTION_SYMBOLS),
      historicalOrigin: "Passed orally among fictional archivists and rooftop couriers across eras.",
      personalInterpretation: "Treats the creed as a quiet compass for everyday kindness and curiosity.",
      originalQuote: `"${quote}"`,
      rarity: rollRarity(),
      createdAt: Date.now(),
    };
  }

  // 9. Narrative Mission & Mission Chain Generator (strictly non-violent storytelling!)
  function generateMission(categoryFilter, eraName) {
    const category = categoryFilter && categoryFilter !== "Any" ? categoryFilter : pick(DATA.MISSION_CATEGORIES);
    const titles = ["The Whispering Ledger", "Lanterns Over the Canal", "Cipher of the Bell-Tower", "Echoes of the Lost Atlas", "Truce at Dusk", "The Sealed Observatory"];
    const name = `${pick(titles)} (${category})`;
    const era = eraName || pick(DATA.ERAS).name;
    const locations = ["Old Guild Library", "Foggy Harbor Observatory", "Merchant Courtyard Plaza", "Collapsed Bell-House Vault", "Clocktower Rooftops"];
    const clues = ["A watermarked parchment folded inside a music box", "Chalk compass symbols chalked beside the bakery door", "An unsigned wax seal bearing three tiny stars", "Faded cipher notes hidden beneath a brass globe"];

    return {
      id: makeId("MSN"),
      type: "mission",
      name,
      missionName: name,
      category,
      missionGiver: `${pick(DATA.FIRST_NAMES_NEUTRAL)} (${pick(["Archivist", "Scholar", "Regional Mentor", "Courier Lead"])})`,
      location: pick(locations),
      era,
      mainObjective: DATA.MISSION_OBJECTIVES[category] || "Uncover a hidden archival clue and return safely.",
      narrativeChallenge: "Time-sensitive mystery requiring careful observation, diplomacy, and puzzle solving.",
      investigationClue: pick(clues),
      importantCharacter: `${pick(DATA.FIRST_NAMES_FEM.concat(DATA.FIRST_NAMES_MASC))} — an uncertain eyewitness holding the missing half of the map.`,
      storyComplication: "A rival scholar arrives at the archive moments before midnight seeking the exact same ledger.",
      possibleOutcomes: "Complete Discovery (clue decoded), Quiet Compromise (shared archive access), or Cliffhanger (new lead unlocked).",
      reward: `${randInt(250, 900)} Archive Merits · Rare Manuscript Token · Brotherhood Trust`,
      lore: `Fictional narrative assignment focused solely on exploration, puzzle solving, diplomacy, and storytelling during the ${era} chapter.`,
      rarity: rollRarity(),
      createdAt: Date.now(),
    };
  }

  function generateMissionChain(count, eraName) {
    const n = Math.max(2, Math.min(5, Number(count) || 3));
    const cats = pickMany(DATA.MISSION_CATEGORIES, n);
    return {
      id: makeId("CHN"),
      name: `Operation Starless Trail (${n} Chapters)`,
      missions: cats.map((cat, idx) => {
        const m = generateMission(cat, eraName);
        m.chapter = `Chapter ${idx + 1}`;
        return m;
      }),
    };
  }

  // 10. Legendary Artifact Generator
  function generateArtifact(categoryFilter, eraName) {
    const cat = categoryFilter && categoryFilter !== "Any" ? categoryFilter : pick(DATA.ARTIFACT_CATEGORIES);
    const name = `${pick(DATA.ARTIFACT_PREFIXES)} ${pick(DATA.ARTIFACT_NOUNS)}`;
    const era = eraName || pick(DATA.ERAS).name;
    const rarity = rollRarity();

    return {
      id: makeId("ART"),
      type: "artifact",
      name,
      artifactName: name,
      category: cat,
      origin: "Uncharted Precursor Fictional Vault",
      era,
      appearance: `Weathered ${pick(DATA.BLADE_MATERIALS).toLowerCase()} relic inlaid with muted gold geometric rings and subtle etched stars.`,
      symbol: pick(DATA.FACTION_SYMBOLS),
      fictionalProperties: pick(["Stores luminous echoes of ancient music when held under moonlight", "Reveals hidden ink lines when rotated beside lantern flame", "Gently hums in harmony near forgotten stone archways", "Projects faint starlight constellations onto parchment maps"]),
      rarity,
      previousOwner: `${pick(DATA.FIRST_NAMES_NEUTRAL)} — an enigmatic fictional archivist`,
      historicalMystery: "No two chronicles agree on why the artifact vanished during the eclipse festival.",
      legendaryStatus: rarity.tier >= 5 ? "Legendary Archive Prize" : "Cataloged Narrative Curio",
      lore: `An original fictional ${cat.toLowerCase()} tied to ${era}-inspired storytelling. Serves as a narrative macguffin and prized museum curiosity.`,
      createdAt: Date.now(),
    };
  }

  function compareArtifacts(aA, aB) {
    if (!aA || !aB) return null;
    return {
      rows: [
        { label: "Artifact Name", a: aA.artifactName, b: aB.artifactName },
        { label: "Category", a: aA.category, b: aB.category },
        { label: "Rarity", a: aA.rarity.name, b: aB.rarity.name },
        { label: "Era", a: aA.era, b: aB.era },
        { label: "Fictional Property", a: aA.fictionalProperties, b: aB.fictionalProperties },
        { label: "Legendary Status", a: aA.legendaryStatus, b: aB.legendaryStatus },
      ],
      note: "Both artifacts inspire unique fictional story arcs and mysteries.",
    };
  }

  // 11. Complete Assassin Profile (combines all 7 modules)
  function generateCompleteAssassin(opts, locks, prev) {
    const o = opts || {};
    const lk = locks || {};
    const era = generateEra(o.era);
    const identity = generateAssassinIdentity(Object.assign({}, o, { era: era.eraName }), lk, prev && prev.identity);
    const brotherhood = generateBrotherhood(era.eraName);
    const hiddenBlade = HB.generateHiddenBlade({ era: era.eraName }, brotherhood.brotherhoodName, era.eraName);
    const creed = generateCreed();
    const mission = generateMission("Any", era.eraName);
    const artifact = generateArtifact("Any", era.eraName);

    return {
      id: makeId("CAP"),
      type: "complete",
      name: `${identity.fullName} — "${identity.codename}"`,
      rarity: identity.rarity,
      identity,
      brotherhood,
      era,
      hiddenBlade,
      creed,
      mission,
      artifact,
      createdAt: Date.now(),
    };
  }

  function rerollCompleteSection(complete, key, opts) {
    if (!complete) return generateCompleteAssassin(opts, {}, null);
    const copy = JSON.parse(JSON.stringify(complete));
    if (key === "identity") {
      copy.identity = generateAssassinIdentity(Object.assign({}, opts, { era: copy.era.eraName }));
      copy.name = `${copy.identity.fullName} — "${copy.identity.codename}"`;
      copy.rarity = copy.identity.rarity;
    } else if (key === "brotherhood") {
      copy.brotherhood = generateBrotherhood(copy.era.eraName);
    } else if (key === "era") {
      copy.era = generateEra("Any");
    } else if (key === "hiddenBlade") {
      copy.hiddenBlade = HB.generateHiddenBlade({ era: copy.era.eraName }, copy.brotherhood.brotherhoodName, copy.era.eraName);
    } else if (key === "creed") {
      copy.creed = generateCreed();
    } else if (key === "mission") {
      copy.mission = generateMission("Any", copy.era.eraName);
    } else if (key === "artifact") {
      copy.artifact = generateArtifact("Any", copy.era.eraName);
    }
    return copy;
  }

  window.AcGenerator = {
    rollRarity,
    generateAssassinIdentity,
    rerollIdentityField,
    generateBrotherhood,
    generateEra,
    generateCreed,
    generateMission,
    generateMissionChain,
    generateArtifact,
    compareArtifacts,
    generateCompleteAssassin,
    rerollCompleteSection,
  };
})(window);
