/**
 * HOGWARTS RNG — Modular Procedural Wizarding Generators
 * Covers: Wizard Student Profile, House Sorting, Wand (with partial Wood/Core/Appearance rerolls),
 * Patronus (with Reroll Animal), Spells (single + multi + category reroll + comparison),
 * Magical Creatures (with comparison), School Life & Year Summary, and Complete Wizard Profile
 * (with non-destructive individual section rerolls).
 */
(function (window) {
  "use strict";

  const DATA = window.HogwartsData;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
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

  // 4. Wizard Student Profile Generator
  function generateWizardProfile(opts) {
    const o = opts || {};
    const genderChoice = o.gender || "Gender-Neutral";
    let firstPool = DATA.FIRST_NAMES_NEUTRAL;
    let genderLabel = genderChoice;
    if (genderChoice === "Random") {
      const modes = ["Gender-Neutral", "Feminine", "Masculine", "Non-Binary"];
      genderLabel = pick(modes);
    }
    if (genderLabel === "Feminine") firstPool = DATA.FIRST_NAMES_FEM;
    else if (genderLabel === "Masculine") firstPool = DATA.FIRST_NAMES_MASC;
    else firstPool = DATA.FIRST_NAMES_NEUTRAL.concat(DATA.FIRST_NAMES_FEM.slice(0, 4), DATA.FIRST_NAMES_MASC.slice(0, 4));

    const first = pick(firstPool);
    const last = pick(DATA.SURNAMES);
    const fullName = `${first} ${last}`;
    const alias = `${pick(DATA.ALIAS_PREFIXES)} ${pick(DATA.ALIAS_SUFFIXES)}`;
    const heritage = o.heritage && o.heritage !== "Any" ? o.heritage : pick(DATA.HERITAGES);
    const rank = o.rank && o.rank !== "Any" ? o.rank : pick(DATA.STUDENT_RANKS);
    const age = rank === "First-Year Student" ? 11 : rank === "Head Student" ? randInt(17, 18) : randInt(12, 17);
    const birthMonth = pick(DATA.BIRTH_MONTHS);
    const pers = pick(DATA.PERSONALITIES);
    const favSubj = pick(DATA.SUBJECTS);
    const leastSubj = pick(DATA.SUBJECTS.filter((s) => s !== favSubj));
    const talent = pick(DATA.MAGICAL_TALENTS);
    const skill = pick(DATA.SPECIAL_SKILLS);
    const reputation = pick(DATA.REPUTATIONS);
    const rarity = rollRarity();

    const backstory = `Born in ${birthMonth} with ${heritage.toLowerCase()} roots, ${fullName} arrived at the castle as an eager scholar with a natural gift for ${talent.toLowerCase()}. Known playfully as "${alias}", they balance a ${pers.name.toLowerCase()} spirit with a passion for ${favSubj}—even if ${leastSubj} still keeps them on their toes.`;

    return {
      id: makeId("WIZ"),
      type: "wizard",
      name: fullName,
      fullName,
      alias,
      gender: genderLabel,
      age,
      birthMonth,
      heritage,
      bloodlineClassification: DATA.BLOODLINE_CLASS[heritage] || "Unique Magical Heritage",
      personality: pers.name,
      personalityStrength: pers.strength,
      personalityWeakness: pers.weakness,
      favouriteSubject: favSubj,
      leastFavouriteSubject: leastSubj,
      magicalTalent: talent,
      specialSkill: skill,
      reputation,
      studentRank: rank,
      rarity,
      backstory,
      createdAt: Date.now(),
    };
  }

  // 5. House Sorting Generator
  function generateHouseSorting(preferredHouse) {
    const house =
      preferredHouse && preferredHouse !== "Random"
        ? DATA.HOUSES.find((h) => h.name === preferredHouse) || pick(DATA.HOUSES)
        : pick(DATA.HOUSES);

    return {
      id: makeId("HSE"),
      type: "house",
      name: `${house.name} Sorting Result`,
      assignedHouse: house.name,
      colours: house.colours,
      primaryHex: house.primaryHex,
      accentHex: house.accentHex,
      bgHex: house.bgHex,
      emblemShape: house.emblemShape,
      housePersonality: house.personality,
      dominantTrait: house.dominantTrait,
      secondaryTrait: house.secondaryTrait,
      strength: house.strength,
      weakness: house.weakness,
      houseReputation: house.reputation,
      description: house.description,
      rarity: rollRarity(),
      createdAt: Date.now(),
    };
  }

  // 6. Wand Generator (with partial rerolls preserving all other fields!)
  function buildWandName(wood, core) {
    return `${wood.name} & ${core.name} Wand`;
  }

  function generateWand(opts) {
    const o = opts || {};
    const wood = o.wood && o.wood !== "Any" ? DATA.WAND_WOODS.find((w) => w.name === o.wood) || pick(DATA.WAND_WOODS) : pick(DATA.WAND_WOODS);
    const core = o.core && o.core !== "Any" ? DATA.WAND_CORES.find((c) => c.name === o.core) || pick(DATA.WAND_CORES) : pick(DATA.WAND_CORES);
    const length = `${(randInt(18, 29) / 2).toFixed(1)} inches`;
    const flexibility = pick(DATA.WAND_FLEXIBILITIES);
    const appearance = pick(DATA.WAND_APPEARANCES);
    const rarity = rollRarity();
    const strength = Math.min(100, core.strengthBase + rarity.tier * 2 + randInt(-6, 6));
    const compat = `Best suited for a ${flexibility.toLowerCase().split(" ")[0]}, imaginative caster drawn to ${wood.affinity.toLowerCase()}.`;
    const lore = `Hand-shaped from ${wood.name.toLowerCase()} timber around a luminous ${core.name.toLowerCase()} filament. ${wood.lore}`;
    const desc = `A ${length} ${wood.name.toLowerCase()} wand (${flexibility.toLowerCase()}) featuring ${appearance.toLowerCase()}, resonating with ${core.trait.toLowerCase()}.`;

    return {
      id: makeId("WND"),
      type: "wand",
      name: buildWandName(wood, core),
      wandName: buildWandName(wood, core),
      woodType: wood.name,
      coreType: core.name,
      length,
      flexibility,
      appearance,
      magicalAffinity: wood.affinity,
      personalityCompatibility: compat,
      magicalStrength: strength,
      rarity,
      wandLore: lore,
      description: desc,
      createdAt: Date.now(),
    };
  }

  function rerollWandField(wand, field) {
    if (!wand) return generateWand();
    const copy = Object.assign({}, wand);
    if (field === "wood") {
      const others = DATA.WAND_WOODS.filter((w) => w.name !== copy.woodType);
      const nextWood = pick(others.length ? others : DATA.WAND_WOODS);
      copy.woodType = nextWood.name;
      copy.magicalAffinity = nextWood.affinity;
      copy.wandName = `${nextWood.name} & ${copy.coreType} Wand`;
      copy.name = copy.wandName;
      copy.wandLore = `Hand-shaped from ${nextWood.name.toLowerCase()} timber around a luminous ${copy.coreType.toLowerCase()} filament. ${nextWood.lore}`;
      copy.description = `A ${copy.length} ${nextWood.name.toLowerCase()} wand (${copy.flexibility.toLowerCase()}) featuring ${copy.appearance.toLowerCase()}.`;
    } else if (field === "core") {
      const others = DATA.WAND_CORES.filter((c) => c.name !== copy.coreType);
      const nextCore = pick(others.length ? others : DATA.WAND_CORES);
      copy.coreType = nextCore.name;
      copy.wandName = `${copy.woodType} & ${nextCore.name} Wand`;
      copy.name = copy.wandName;
      copy.magicalStrength = Math.min(100, nextCore.strengthBase + ((copy.rarity && copy.rarity.tier) || 1) * 2);
      copy.description = `A ${copy.length} ${copy.woodType.toLowerCase()} wand (${copy.flexibility.toLowerCase()}) featuring ${copy.appearance.toLowerCase()}, resonating with ${nextCore.trait.toLowerCase()}.`;
    } else if (field === "appearance") {
      const others = DATA.WAND_APPEARANCES.filter((a) => a !== copy.appearance);
      copy.appearance = pick(others.length ? others : DATA.WAND_APPEARANCES);
      copy.description = `A ${copy.length} ${copy.woodType.toLowerCase()} wand (${copy.flexibility.toLowerCase()}) featuring ${copy.appearance.toLowerCase()}.`;
    }
    return copy;
  }

  function compareWands(wA, wB) {
    if (!wA || !wB) return null;
    return {
      rows: [
        { label: "Wand Name", a: wA.wandName, b: wB.wandName },
        { label: "Wood Type", a: wA.woodType, b: wB.woodType },
        { label: "Core Type", a: wA.coreType, b: wB.coreType },
        { label: "Length & Flexibility", a: `${wA.length} · ${wA.flexibility}`, b: `${wB.length} · ${wB.flexibility}` },
        { label: "Magical Affinity", a: wA.magicalAffinity, b: wB.magicalAffinity },
        { label: "Magical Strength", a: `${wA.magicalStrength} / 100`, b: `${wB.magicalStrength} / 100` },
        { label: "Rarity", a: wA.rarity.name, b: wB.rarity.name },
        { label: "Appearance", a: wA.appearance, b: wB.appearance },
      ],
      note: "Wand craftsmanship is deeply personal—each pairing favors a distinct magical style rather than one absolute winner.",
    };
  }

  // 7. Patronus Generator (with Reroll Animal preserving non-animal fields)
  function generatePatronus(opts) {
    const o = opts || {};
    const animal =
      o.animal && o.animal !== "Any"
        ? DATA.PATRONUS_ANIMALS.find((a) => a.name === o.animal) || pick(DATA.PATRONUS_ANIMALS)
        : pick(DATA.PATRONUS_ANIMALS);
    const rarity = rollRarity();
    const strength = Math.min(100, 62 + rarity.tier * 5 + randInt(0, 12));
    const prefixes = ["Silver", "Starlit", "Luminous", "Moonlit", "Radiant", "Glimmering"];
    const pName = `${pick(prefixes)} ${animal.name}`;

    return {
      id: makeId("PAT"),
      type: "patronus",
      name: pName,
      patronusName: pName,
      animal: animal.name,
      magicalForm: animal.form,
      elementalAssociation: animal.element,
      personalityConnection: `Answers casters whose happiest memories center on ${animal.symbol.toLowerCase()}.`,
      symbolicMeaning: animal.symbol,
      magicalStrength: strength,
      rarity,
      lore: `Conjured from bright mist and joyful memory, this ${animal.form.toLowerCase()} radiates gentle ${animal.element.toLowerCase()} light that steadies allies in dark corridors.`,
      createdAt: Date.now(),
    };
  }

  function rerollPatronusAnimal(pat) {
    if (!pat) return generatePatronus();
    const copy = Object.assign({}, pat);
    const others = DATA.PATRONUS_ANIMALS.filter((a) => a.name !== copy.animal);
    const next = pick(others.length ? others : DATA.PATRONUS_ANIMALS);
    const prefix = (copy.patronusName || "Silver").split(" ")[0];
    copy.animal = next.name;
    copy.patronusName = `${prefix} ${next.name}`;
    copy.name = copy.patronusName;
    copy.magicalForm = next.form;
    copy.elementalAssociation = next.element;
    copy.symbolicMeaning = next.symbol;
    copy.personalityConnection = `Answers casters whose happiest memories center on ${next.symbol.toLowerCase()}.`;
    copy.lore = `Conjured from bright mist and joyful memory, this ${next.form.toLowerCase()} radiates gentle ${next.element.toLowerCase()} light that steadies allies in dark corridors.`;
    return copy;
  }

  // 8. Original Fictional Spell Generator
  function generateSpell(categoryFilter) {
    const cat =
      categoryFilter && categoryFilter !== "Any"
        ? DATA.SPELL_CATEGORIES.find((c) => c.name === categoryFilter) || pick(DATA.SPELL_CATEGORIES)
        : pick(DATA.SPELL_CATEGORIES);
    const incantation = `${pick(cat.prefix)}${pick(DATA.SPELL_SUFFIXES)}`;
    const spellName = `${incantation} (${cat.name} Charm)`;
    const rarity = rollRarity();
    const diff = pick(DATA.SPELL_DIFFICULTIES);
    const reqSkill = diff.startsWith("Beginner") ? "Apprentice Focus" : diff.startsWith("Intermediate") ? "Steady Wand Rhythm" : "Advanced Arcane Mastery";
    const visuals = [
      `Ribbons of ${cat.colour.toLowerCase()} sparks spiraling outward in a crisp geometric ring`,
      `A floating constellation of ${cat.colour.toLowerCase()} runes chiming softly in midair`,
      `A smooth arc of ${cat.colour.toLowerCase()} starlight mist tracing the wand's motion`,
    ];
    const histories = [
      `First noted in a centuries-old student marginalia notebook discovered inside the West Astronomy Tower.`,
      `Refined by generations of castle scholars seeking a safer, brighter classroom demonstration charm.`,
      `Originated during an ancient winter festival when apprentices harmonized lanterns and protective wards.`,
    ];

    return {
      id: makeId("SPL"),
      type: "spell",
      name: spellName,
      spellName,
      incantation,
      category: cat.name,
      magicalEffect: cat.effect,
      visualAppearance: pick(visuals),
      colourTheme: cat.colour,
      difficulty: diff,
      requiredSkillLevel: reqSkill,
      magicalEnergyType: cat.energy,
      rarity,
      spellHistory: pick(histories),
      createdAt: Date.now(),
    };
  }

  function generateMultipleSpells(count, categoryFilter) {
    const n = Math.max(1, Math.min(10, Number(count) || 5));
    const list = [];
    for (let i = 0; i < n; i++) list.push(generateSpell(categoryFilter));
    return list;
  }

  function rerollSpellCategory(spell) {
    if (!spell) return generateSpell();
    const others = DATA.SPELL_CATEGORIES.filter((c) => c.name !== spell.category);
    const nextCat = pick(others.length ? others : DATA.SPELL_CATEGORIES);
    const copy = Object.assign({}, spell);
    copy.category = nextCat.name;
    copy.spellName = `${copy.incantation} (${nextCat.name} Charm)`;
    copy.name = copy.spellName;
    copy.magicalEffect = nextCat.effect;
    copy.colourTheme = nextCat.colour;
    copy.magicalEnergyType = nextCat.energy;
    return copy;
  }

  function compareSpells(sA, sB) {
    if (!sA || !sB) return null;
    return {
      rows: [
        { label: "Spell Name", a: sA.spellName, b: sB.spellName },
        { label: "Category", a: sA.category, b: sB.category },
        { label: "Energy Type", a: sA.magicalEnergyType, b: sB.magicalEnergyType },
        { label: "Difficulty", a: sA.difficulty, b: sB.difficulty },
        { label: "Rarity", a: sA.rarity.name, b: sB.rarity.name },
        { label: "Effect", a: sA.magicalEffect, b: sB.magicalEffect },
      ],
      note: "Both spells serve distinct scholarly and defensive roles in a wizard's repertoire.",
    };
  }

  // 9. Original Magical Creature Generator
  function generateCreature(categoryFilter) {
    const cat =
      categoryFilter && categoryFilter !== "Any"
        ? DATA.CREATURE_CATEGORIES.find((c) => c.name === categoryFilter) || pick(DATA.CREATURE_CATEGORIES)
        : pick(DATA.CREATURE_CATEGORIES);
    const species = pick(cat.speciesPool);
    const titles = ["Pip", "Lumi", "Bramble", "Vesper", "Nimbus", "Clover", "Opal", "Thistle", "Kestrel", "Sable"];
    const name = `${pick(titles)} the ${species}`;
    const rarity = rollRarity();
    const size = pick(DATA.CREATURE_SIZES);
    const danger = pick(DATA.CREATURE_DANGERS);
    const ability = pick(DATA.CREATURE_ABILITIES);
    const behaviour = pick(DATA.CREATURE_BEHAVIOURS);
    const personalities = ["Playful & Curious", "Calm & Protective", "Shy yet Affectionate", "Mischievous & Clever", "Noble & Observant"];

    return {
      id: makeId("CRT"),
      type: "creature",
      name,
      creatureName: name,
      species,
      category: cat.name,
      appearance: `A ${size.toLowerCase()} ${species.toLowerCase()} with starry dark-plum markings, muted gold eyes, and faint shimmering mist.`,
      size,
      magicalAbility: ability,
      habitat: cat.habitat,
      behaviour,
      personality: pick(personalities),
      classification: `${cat.name} · ${rarity.name} Specimen`,
      rarity,
      dangerRating: danger,
      lore: `Native to ${cat.habitat.toLowerCase()}, the ${species} has long been sketched in student field journals for its habit of helping lost travelers find lantern-lit paths.`,
      createdAt: Date.now(),
    };
  }

  function compareCreatures(cA, cB) {
    if (!cA || !cB) return null;
    return {
      rows: [
        { label: "Creature Name", a: cA.creatureName, b: cB.creatureName },
        { label: "Species & Category", a: `${cA.species} (${cA.category})`, b: `${cB.species} (${cB.category})` },
        { label: "Size", a: cA.size, b: cB.size },
        { label: "Habitat", a: cA.habitat, b: cB.habitat },
        { label: "Danger Rating", a: cA.dangerRating, b: cB.dangerRating },
        { label: "Rarity", a: cA.rarity.name, b: cB.rarity.name },
        { label: "Magical Ability", a: cA.magicalAbility, b: cB.magicalAbility },
      ],
      note: "Every magical creature occupies its own wondrous niche within the enchanted ecosystem.",
    };
  }

  // 10. Magical School Life & Year Summary Generator
  function generateSchoolLife(houseName, favSubject) {
    const year = pick(DATA.SCHOOL_YEARS);
    const house = houseName || pick(DATA.HOUSES).name;
    const favClass = favSubject || pick(DATA.SUBJECTS);
    const otherClasses = DATA.SUBJECTS.filter((s) => s !== favClass).slice(0, 3);
    const schedule = [
      `Mon/Wed Morning — ${favClass}`,
      `Tue/Thu Morning — ${otherClasses[0]} & ${otherClasses[1]}`,
      `Friday Afternoon — ${otherClasses[2]} Lab`,
    ];
    const club = pick(DATA.SCHOOL_CLUBS);
    const achievement = pick(DATA.SCHOOL_ACHIEVEMENTS);
    const event = pick(DATA.SCHOOL_EVENTS);
    const moment = pick(DATA.SCHOOL_MOMENTS);
    const goal = pick(DATA.SCHOOL_GOALS);

    return {
      id: makeId("SCH"),
      type: "schoolLife",
      name: `${year} (${house}) School Chronicle`,
      academicYear: year,
      house,
      classSchedule: schedule,
      favouriteClass: favClass,
      favouriteTeacherArchetype: pick(DATA.TEACHER_ARCHETYPES),
      schoolClub: club,
      extracurricularActivity: pick(DATA.EXTRACURRICULARS),
      magicalAchievement: achievement,
      schoolEvent: event,
      friendlyRival: pick(DATA.FRIENDLY_RIVALS),
      memorableMoment: moment,
      personalGoal: goal,
      yearSummary: `During ${year} in ${house}, this student excelled in ${favClass}, actively joined the ${club}, celebrated "${event}", and earned lasting pride after they ${achievement.toLowerCase()}.`,
      rarity: rollRarity(),
      createdAt: Date.now(),
    };
  }

  // 11. Complete Wizard Profile Generator (combines all 7 modules + non-destructive rerolls)
  function generateCompleteWizard(opts) {
    const o = opts || {};
    const wizard = generateWizardProfile(o);
    const house = generateHouseSorting(o.preferredHouse || "Random");
    const wand = generateWand();
    const patronus = generatePatronus();
    const spell = generateSpell("Any");
    const creature = generateCreature("Magical Companions");
    const schoolLife = generateSchoolLife(house.assignedHouse, wizard.favouriteSubject);

    return {
      id: makeId("CWP"),
      type: "complete",
      name: `${wizard.fullName} (${house.assignedHouse})`,
      rarity: wizard.rarity,
      wizard,
      house,
      wand,
      patronus,
      spell,
      creature,
      schoolLife,
      createdAt: Date.now(),
    };
  }

  function rerollCompleteSection(complete, sectionKey, opts) {
    if (!complete) return generateCompleteWizard(opts);
    const copy = JSON.parse(JSON.stringify(complete));
    if (sectionKey === "wizard") {
      copy.wizard = generateWizardProfile(opts);
      copy.name = `${copy.wizard.fullName} (${copy.house.assignedHouse})`;
      copy.rarity = copy.wizard.rarity;
    } else if (sectionKey === "house") {
      copy.house = generateHouseSorting("Random");
      copy.name = `${copy.wizard.fullName} (${copy.house.assignedHouse})`;
    } else if (sectionKey === "wand") {
      copy.wand = generateWand();
    } else if (sectionKey === "patronus") {
      copy.patronus = generatePatronus();
    } else if (sectionKey === "spell") {
      copy.spell = generateSpell("Any");
    } else if (sectionKey === "creature") {
      copy.creature = generateCreature("Any");
    } else if (sectionKey === "schoolLife") {
      copy.schoolLife = generateSchoolLife(copy.house.assignedHouse, copy.wizard.favouriteSubject);
    }
    return copy;
  }

  window.HogwartsGenerator = {
    rollRarity,
    generateWizardProfile,
    generateHouseSorting,
    generateWand,
    rerollWandField,
    compareWands,
    generatePatronus,
    rerollPatronusAnimal,
    generateSpell,
    generateMultipleSpells,
    rerollSpellCategory,
    compareSpells,
    generateCreature,
    compareCreatures,
    generateSchoolLife,
    generateCompleteWizard,
    rerollCompleteSection,
  };
})(window);
