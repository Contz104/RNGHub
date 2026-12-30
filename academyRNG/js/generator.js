/**
 * ACADEMY RNG — Complete Fictional Academy Profile Generator
 * Produces all 12 academy sections (A–L) in one coherent object, with deterministic
 * Rank (E–SSS) & Rarity (Common–Ancient) scoring, internally consistent student
 * population math, lockable sections, single-section rerolls, and customization.
 */
(function (window) {
  "use strict";

  const DATA = window.AcademyData;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickMany(arr, count) {
    const pool = arr.slice();
    const out = [];
    while (pool.length && out.length < count) {
      const idx = Math.floor(Math.random() * pool.length);
      out.push(pool.splice(idx, 1)[0]);
    }
    return out;
  }

  function randInt(min, max) {
    return Math.floor(min + Math.random() * (max - min + 1));
  }

  function makeId() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "";
    for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return `ACA-${s}`;
  }

  function resolveType(typeName) {
    if (typeName && typeName !== "Random") {
      const found = DATA.ACADEMY_TYPES.find((t) => t.name === typeName);
      if (found) return found;
    }
    return pick(DATA.ACADEMY_TYPES);
  }

  function resolveSize(sizeName) {
    if (sizeName && sizeName !== "Random") {
      const found = DATA.SIZES.find((s) => s.name === sizeName);
      if (found) return found;
    }
    return pick(DATA.SIZES);
  }

  // A. Identity base
  function genIdentityBase(typeObj, sizeObj) {
    const prefix = pick(DATA.NAME_PREFIXES);
    const suffix = pick(DATA.NAME_SUFFIXES);
    const shortName = `${prefix} ${suffix}`;
    const currentYear = 2026;
    const isAncientStyle = ["Fantasy Academy", "Magical Academy", "Mystery Academy", "Elite Academy", "Supernatural Academy"].includes(typeObj.name);
    const age = isAncientStyle ? randInt(65, 580) : randInt(12, 145);
    const foundingYear = currentYear - age;

    return {
      name: shortName,
      fullName: `The ${shortName} of ${pick(typeObj.regions)}`,
      alias: pick(DATA.ALIASES),
      motto: pick(DATA.MOTTOS),
      academyType: typeObj.name,
      genre: typeObj.genre,
      classification: typeObj.classification,
      size: sizeObj.name,
      foundingYear,
      age,
      region: pick(typeObj.regions),
      location: pick(typeObj.locations),
      language: pick(typeObj.languages),
    };
  }

  // B. Philosophy & History
  function genHistory(identity, typeObj) {
    const founder = `${pick(DATA.FOUNDER_FIRST)} ${pick(DATA.FOUNDER_NAMES)}`;
    const values = pickMany(DATA.CORE_VALUES_POOL, 3);
    const traditions = pickMany(DATA.TRADITIONS_POOL, 2);
    return {
      originalFounder: founder,
      foundingStory: `Established in ${identity.foundingYear} by ${founder} within ${identity.region}, ${identity.name} began as a dedicated ${typeObj.name.toLowerCase()} uniting promising scholars from across the surrounding provinces.`,
      purpose: `To cultivate skilled, ethical thinkers in ${typeObj.genre.toLowerCase()} disciplines through structured mentorship and collaborative discovery.`,
      philosophy: `Balanced mastery combining theoretical foundations with practical, community-minded inquiry.`,
      coreValues: values,
      historicalEvents: [
        `${identity.foundingYear}: Founding charter signed by ${founder}.`,
        `${Math.min(2024, identity.foundingYear + Math.max(5, Math.floor(identity.age * 0.45)))}: Major campus expansion added dedicated ${typeObj.facilities[0].toLowerCase()} and scholarship endowments.`,
        `${Math.min(2025, identity.foundingYear + Math.max(9, Math.floor(identity.age * 0.82)))}: Celebrated a landmark inter-academy symposium recognized across ${identity.region}.`,
      ],
      famousAlumniArchetype: pick(["Visionary Reformer", "Renowned Laureate & Author", "Pioneering Architect", "Master Strategist & Diplomat", "Celebrated Innovator", "Legendary Guild Mentor"]),
      traditions,
      historicalMystery: pick(DATA.MYSTERIES_POOL),
      currentChallenges: pick(DATA.CHALLENGES_POOL),
    };
  }

  // C. Emblem & Visual Identity
  function genEmblem(typeObj) {
    const animal = pick(DATA.EMBLEM_ANIMALS);
    const object = pick(DATA.EMBLEM_OBJECTS);
    const colors = pickMany(DATA.COLOURS, 3);
    return {
      emblemName: `Crest of the ${animal} & ${object}`,
      emblemDescription: `A gilded pixel-art heraldic crest featuring a ${animal.toLowerCase()} framed beside a ${object.toLowerCase()} in ${colors[0]} and ${colors[1]}, accented with ${colors[2]}.`,
      mainColour: colors[0],
      secondaryColour: colors[1],
      accentColour: colors[2],
      symbolicAnimal: animal,
      symbolicObject: object,
      uniformTheme: typeObj.uniform,
      architecture: typeObj.architecture,
      visualIdentity: `${colors[0]} stonework and ${colors[1]} insignia harmonized with ${typeObj.architecture.toLowerCase()}.`,
    };
  }

  // D. Academic System
  function genAcademicSystem(typeObj, sizeObj) {
    const isElite = sizeObj.name === "Elite Institution" || typeObj.name === "Elite Academy";
    return {
      structure: isElite ? "Mentor-Guided Residential Collegiate Track" : "Departmental Cohort & Practical Track",
      educationLevel: pick(typeObj.eduLevels),
      yearSystem: "4-Year Progressive Mastery Cycle",
      semesterStructure: pick(["2 Major Semesters + Winter Symposium", "3 Trimesters + Practical Term", "2 Semesters + Summer Capstone"]),
      admissionRequirements: isElite
        ? "Entrance Examination, Portfolio Review & Faculty Interview"
        : "Academic Assessment, Personal Essay & Aptitude Evaluation",
      evaluationSystem: pick(["Weighted Coursework (50%), Practical Projects (30%), Examinations (20%)", "Continuous Lab Assessment, Thesis Defence & Written Exams", "Tiered Mastery Rubrics & Annual Practical Trials"]),
      graduationRequirements: "Completion of Core & Specialized Credits plus Senior Capstone Defence",
      academicDifficulty: isElite ? "High (Rigorous Honours Standard)" : pick(["Moderate-High", "Challenging & Balanced", "Demanding Yet Supportive"]),
      academicReputationNote: `Well-regarded across ${typeObj.regions[0]} for dependable graduate outcomes and disciplined faculty guidance.`,
    };
  }

  // E. Subjects & Curriculum (5 categories)
  function genCurriculum(typeObj) {
    const diffMap = { Core: "Foundational", Specialized: "Intermediate", Practical: "Applied", Elective: "Accessible", Advanced: "Honours / High" };
    const impMap = { Core: "Mandatory", Specialized: "High", Practical: "High", Elective: "Optional Enrichment", Advanced: "Capstone Prestige" };
    const subjects = [];
    Object.keys(typeObj.subjects).forEach((cat) => {
      const list = pickMany(typeObj.subjects[cat], Math.min(cat === "Core" ? 3 : 2, typeObj.subjects[cat].length));
      list.forEach((subjName) => {
        subjects.push({
          name: subjName,
          category: cat,
          description: `Structured ${cat.toLowerCase()} study in ${subjName.toLowerCase()} tailored to ${typeObj.name} standards.`,
          difficulty: diffMap[cat] || "Intermediate",
          importance: impMap[cat] || "High",
        });
      });
    });
    return subjects;
  }

  // F. Teachers & Staff (scaled to academy size)
  function genStaff(typeObj, sizeObj) {
    const makeName = () => `${pick(DATA.STAFF_FIRST)} ${pick(DATA.STAFF_LAST)}`;
    const depts = Object.values(typeObj.subjects).flat();
    const roster = [
      { role: "Headmaster / Principal", department: "Executive Administration", spec: "Institutional Leadership" },
      { role: "Deputy Head", department: "Academic Affairs", spec: "Curriculum & Student Standards" },
      { role: "Department Head", department: depts[0] || "Core Studies", spec: depts[0] || "Core Theory" },
      { role: "Department Head", department: depts[4] || "Specialized Studies", spec: depts[4] || "Applied Research" },
      { role: "School Counsellor", department: "Student Wellbeing", spec: "Academic & Personal Guidance" },
      { role: "Head Librarian", department: "Central Archives", spec: "Historical Records & Research" },
      { role: "Academy Support Lead", department: "Campus Operations", spec: "Facilities & Logistics" },
    ];
    const extraTeachers = Math.max(1, sizeObj.staffCount - roster.length);
    for (let i = 0; i < extraTeachers; i++) {
      const spec = depts[(i + 2) % depts.length] || "General Studies";
      roster.push({
        role: i === 0 ? "Senior Instructor" : "Faculty Teacher",
        department: `${spec} Department`,
        spec,
      });
    }
    return roster.map((r) => {
      const rep = randInt(68, 97);
      const person = makeName();
      return {
        name: person,
        role: r.role,
        department: r.department,
        personality: pick(DATA.STAFF_PERSONALITIES),
        teachingStyle: pick(DATA.TEACHING_STYLES),
        reputation: rep,
        specialization: r.spec,
        background: `${person} brings ${randInt(5, 24)} years of experience in ${r.spec.toLowerCase()} and is admired for steady mentorship.`,
      };
    });
  }

  // G. Student Population (strictly consistent sums!)
  function genStudentPopulation(typeObj, sizeObj) {
    const total = randInt(sizeObj.minPop, sizeObj.maxPop);
    // Split cleanly across 4 year levels so sum === total
    const y1 = Math.round(total * 0.27);
    const y2 = Math.round(total * 0.26);
    const y3 = Math.round(total * 0.24);
    const y4 = total - (y1 + y2 + y3);

    // Performance distribution summing to exactly 100%
    const honours = randInt(16, 30);
    const proficient = randInt(44, 56);
    const developing = 100 - honours - proficient;

    return {
      totalPopulation: total,
      ageRange: typeObj.ageRange,
      yearLevels: [
        { level: "Year 1 (First-Year)", count: y1 },
        { level: "Year 2 (Sophomore)", count: y2 },
        { level: "Year 3 (Junior)", count: y3 },
        { level: "Year 4 (Senior)", count: y4 },
      ],
      classification: sizeObj.name === "Elite Institution" ? "Honours Residential Scholars" : "Day & Residential Academy Students",
      performanceDistribution: {
        honoursPct: honours,
        proficientPct: proficient,
        developingPct: developing,
      },
      reputation: pick(["Driven & Cooperative", "Resourceful & Ambitious", "Respectful & Creative", "Spirited & Curious"]),
      culture: pick(["Mentorship-driven cohorts with lively club traditions", "Healthy academic rivalry balanced by festival teamwork", "Quiet scholarly focus mixed with creative showcases"]),
      diversity: `Draws students from ${randInt(6, 28)} regional districts and partner exchange communities.`,
      activitiesSummary: `Over ${randInt(72, 94)}% of students participate in at least one club, research circle, or festival committee.`,
    };
  }

  // H. Academy Facilities (curated subset — not every academy has every facility)
  function genFacilities(typeObj, sizeObj) {
    const chosen = pickMany(typeObj.facilities, Math.min(sizeObj.facCount, typeObj.facilities.length));
    const conditions = ["Pristine", "Well-Maintained", "Newly Renovated", "Historic & Functional"];
    const importances = ["Essential", "Signature Landmark", "High Priority", "Supporting"];
    return chosen.map((facName, idx) => ({
      name: facName,
      type: idx === 0 ? "Academic Core" : idx % 2 === 0 ? "Specialized Facility" : "Campus Life",
      description: `Purpose-built ${facName.toLowerCase()} supporting daily study and collaborative projects across ${typeObj.name} programs.`,
      condition: pick(conditions),
      importance: idx < 2 ? "Signature Landmark" : pick(importances),
      specialFeatures: pick(["Quiet Acoustic Design", "Extended Evening Access", "Student-Managed Equipment Locker", "Panoramic Courtyard View", "Dedicated Mentorship Booths"]),
    }));
  }

  // I. Clubs & Activities (member counts sensible relative to student population)
  function genClubs(typeObj, sizeObj, totalStudents) {
    const chosen = pickMany(typeObj.clubs, Math.min(sizeObj.clubCount, typeObj.clubs.length));
    const maxPerClub = Math.max(12, Math.floor(totalStudents * 0.14));
    const leaders = ["Charismatic Senior Captain", "Detail-Oriented Vice President", "Inventive Sophomore Founder", "Calm Tactician President", "Energetic Festival Organizer"];
    return chosen.map((clubName) => ({
      name: clubName,
      category: /Sport|Athletic/i.test(clubName) ? "Athletics" : /Art|Music|Literature|Photo/i.test(clubName) ? "Arts & Culture" : /Council|Debate/i.test(clubName) ? "Leadership & Civic" : "STEM & Inquiry",
      leaderArchetype: pick(leaders),
      description: `Student-led ${clubName.toLowerCase()} hosting weekly workshops, collaborative projects, and seasonal showcases.`,
      memberCount: randInt(Math.min(8, maxPerClub), maxPerClub),
      reputation: randInt(62, 96),
    }));
  }

  // J. Factions & Organizations
  function genFactions(typeObj, sizeObj, totalStudents) {
    const chosen = pickMany(typeObj.factions, Math.min(sizeObj.factionCount, typeObj.factions.length));
    const maxMem = Math.max(8, Math.floor(totalStudents * 0.1));
    return chosen.map((orgName) => {
      const isSecret = /Secret/i.test(orgName);
      return {
        name: isSecret ? `The ${pick(["Lantern", "Velvet", "Astrolabe", "Midnight", "Gilded"])} Circle` : orgName,
        type: orgName,
        purpose: isSecret
          ? "Preserves forgotten campus lore, riddle traditions, and quiet acts of student mentorship."
          : `Coordinates student representation, academic excellence, and flagship initiatives for ${orgName.toLowerCase()} members.`,
        memberCount: isSecret ? randInt(5, Math.min(18, maxMem)) : randInt(Math.min(10, maxMem), maxMem),
        reputation: isSecret ? randInt(70, 95) : randInt(65, 97),
        symbol: pick(DATA.EMBLEM_OBJECTS),
        history: `Active on campus for over ${randInt(8, 85)} academic terms with a recognized archive of alumni mentors.`,
        internalCulture: isSecret ? "Riddle-based invitations and strict mutual trust" : pick(["Merit-focused collaboration", "Formal council etiquette", "Open workshop mentorship"]),
      };
    });
  }

  // K. Events
  function genEvents(typeObj, sizeObj) {
    const chosen = pickMany(typeObj.events, Math.min(sizeObj.eventCount, typeObj.events.length));
    return chosen.map((evName) => ({
      name: evName,
      category: /Sport|Tournament|Competition/i.test(evName) ? "Competition" : /Science|Academic|Exhibition/i.test(evName) ? "Academic" : /Orientation|Graduation/i.test(evName) ? "Ceremonial" : "Cultural",
      description: `Campus-wide ${evName.toLowerCase()} bringing together faculty, student organizations, and visiting guests.`,
      frequency: /Orientation|Graduation/i.test(evName) ? "Once per Academic Year" : pick(["Annual Flagship", "Per Semester", "Biennial Showcase"]),
      participationLevel: pick(["Whole Campus (90%+)", "Open to All Cohorts", "Selected Delegates & Spectators"]),
      reputation: randInt(70, 98),
    }));
  }

  // L. Story & Lore (connected to identity, history & genre)
  function genLore(identity, history, emblem) {
    return {
      mainStory: `Founded in ${identity.foundingYear} in ${identity.region}, ${identity.name} stands beneath the ${emblem.emblemName} as a beacon of ${identity.genre.toLowerCase()} education. Generations of students have passed through its ${emblem.architecture.toLowerCase()} in pursuit of its motto: "${identity.motto}"`,
      notablePastEvent: history.historicalEvents[1] || history.historicalEvents[0],
      currentSituation: `Currently navigating a dynamic new term while addressing: ${history.currentChallenges.toLowerCase()}.`,
      famousAlumniStory: `A celebrated ${history.famousAlumniArchetype.toLowerCase()} still returns each year to endow student scholarships and lecture during the flagship symposium.`,
      internalRivalries: pick([
        "Friendly competition between senior research circles for top festival exhibition honors",
        "Long-standing debate rivalry between traditionalists and modernizing curriculum advocates",
        "Annual tournament showdown between rival student houses for the Founders' Cup",
      ]),
      academyMystery: history.historicalMystery,
      futurePossibilities: pick([
        "Opening an inter-regional exchange wing for visiting scholars",
        "Establishing a new capstone research conservatory in the restored North Tower",
        "Hosting the Continental Academy Games within the next three terms",
      ]),
      completeDescription: `${identity.fullName} ("${identity.alias}") is a ${identity.size.toLowerCase()} ${identity.academyType} located in ${identity.location}, ${identity.region}. Known for its ${emblem.mainColour} and ${emblem.secondaryColour} heraldry and ${history.coreValues.join(", ")} ethos, it blends enduring heritage with ambitious student culture.`,
    };
  }

  // Deterministic, Justified Scoring Model (7 metrics -> Rank E–SSS & Rarity Common–Ancient)
  function scoreAcademy(profile) {
    const isElite = profile.identity.size === "Elite Institution" || profile.identity.academyType === "Elite Academy";
    const avgStaffRep = profile.staff.reduce((acc, s) => acc + s.reputation, 0) / Math.max(1, profile.staff.length);
    const pristineFacs = profile.facilities.filter((f) => f.condition === "Pristine" || f.condition === "Newly Renovated").length;
    const facScore = Math.min(100, Math.round(52 + profile.facilities.length * 4.5 + pristineFacs * 3.5));
    const teachingQuality = Math.min(100, Math.round(avgStaffRep));
    const curriculumDiversity = Math.min(100, Math.round(48 + profile.curriculum.length * 4.4));
    const historicalPrestige = Math.min(100, Math.round(40 + Math.min(50, profile.identity.age / 7) + (isElite ? 10 : 0)));
    const studentAchievements = Math.min(100, Math.round(48 + profile.students.performanceDistribution.honoursPct * 1.45 + (profile.clubs.length >= 5 ? 6 : 0)));
    const avgClubRep = profile.clubs.reduce((acc, c) => acc + c.reputation, 0) / Math.max(1, profile.clubs.length);
    const studentSatisfaction = Math.min(100, Math.round(avgClubRep * 0.6 + teachingQuality * 0.4));
    const academicReputation = Math.min(100, Math.round(teachingQuality * 0.35 + studentAchievements * 0.3 + historicalPrestige * 0.2 + facScore * 0.15));

    const composite = Math.round(
      academicReputation * 0.22 +
      teachingQuality * 0.16 +
      facScore * 0.14 +
      studentAchievements * 0.16 +
      historicalPrestige * 0.12 +
      curriculumDiversity * 0.10 +
      studentSatisfaction * 0.10
    );

    const rankTable = [
      { min: 92, rank: "SSS", rarityIdx: 6 },
      { min: 86, rank: "SS", rarityIdx: 5 },
      { min: 80, rank: "S", rarityIdx: 4 },
      { min: 73, rank: "A", rarityIdx: 3 },
      { min: 65, rank: "B", rarityIdx: 2 },
      { min: 57, rank: "C", rarityIdx: 1 },
      { min: 48, rank: "D", rarityIdx: 0 },
      { min: 0, rank: "E", rarityIdx: 0 },
    ];
    const row = rankTable.find((r) => composite >= r.min) || rankTable[rankTable.length - 1];
    const rarity = Object.assign({}, DATA.RARITIES[row.rarityIdx]);

    const metrics = {
      academicReputation,
      teachingQuality,
      facilitiesScore: facScore,
      studentAchievements,
      historicalPrestige,
      curriculumDiversity,
      studentSatisfaction,
      compositeScore: composite,
    };

    const explanation = `Earned Rank ${row.rank} (${rarity.name}, ${composite}/100) via Academic Reputation (${academicReputation}), Teaching Quality (${teachingQuality}), Facilities (${facScore}), Student Achievements (${studentAchievements}), Historical Prestige (${historicalPrestige}), Curriculum Diversity (${curriculumDiversity}), and Student Satisfaction (${studentSatisfaction}).`;

    return { rank: row.rank, rarity, metrics, explanation };
  }

  function generateAcademy(opts, locks, prev) {
    const o = opts || {};
    const lk = locks || {};
    const lockedIdentity = lk.identity && prev;
    const typeObj = lockedIdentity ? resolveType(prev.identity.academyType) : resolveType(o.academyType);
    const sizeObj = lockedIdentity ? resolveSize(prev.identity.size) : resolveSize(o.academySize);

    const identity = lockedIdentity ? JSON.parse(JSON.stringify(prev.identity)) : genIdentityBase(typeObj, sizeObj);
    const history = lk.history && prev ? JSON.parse(JSON.stringify(prev.history)) : genHistory(identity, typeObj);
    const emblem = lk.emblem && prev ? JSON.parse(JSON.stringify(prev.emblem)) : genEmblem(typeObj);
    const academicSystem = lk.academicSystem && prev ? JSON.parse(JSON.stringify(prev.academicSystem)) : genAcademicSystem(typeObj, sizeObj);
    const curriculum = lk.curriculum && prev ? JSON.parse(JSON.stringify(prev.curriculum)) : genCurriculum(typeObj);
    const staff = lk.staff && prev ? JSON.parse(JSON.stringify(prev.staff)) : genStaff(typeObj, sizeObj);
    const students = lk.students && prev ? JSON.parse(JSON.stringify(prev.students)) : genStudentPopulation(typeObj, sizeObj);
    const facilities = lk.facilities && prev ? JSON.parse(JSON.stringify(prev.facilities)) : genFacilities(typeObj, sizeObj);
    const clubs = lk.clubs && prev ? JSON.parse(JSON.stringify(prev.clubs)) : genClubs(typeObj, sizeObj, students.totalPopulation);
    const factions = lk.factions && prev ? JSON.parse(JSON.stringify(prev.factions)) : genFactions(typeObj, sizeObj, students.totalPopulation);
    const events = lk.events && prev ? JSON.parse(JSON.stringify(prev.events)) : genEvents(typeObj, sizeObj);
    const lore = lk.lore && prev ? JSON.parse(JSON.stringify(prev.lore)) : genLore(identity, history, emblem);

    const academy = {
      id: makeId(),
      identity,
      history,
      emblem,
      academicSystem,
      curriculum,
      staff,
      students,
      facilities,
      clubs,
      factions,
      events,
      lore,
      createdAt: Date.now(),
    };

    const scoring = scoreAcademy(academy);
    academy.rank = scoring.rank;
    academy.rarity = scoring.rarity;
    academy.metrics = scoring.metrics;
    academy.rankExplanation = scoring.explanation;
    academy.identity.reputation = scoring.metrics.academicReputation;
    academy.identity.prestige = scoring.metrics.historicalPrestige;
    academy.identity.rank = scoring.rank;
    academy.identity.rarity = scoring.rarity.name;
    return academy;
  }

  // Independent Section Rerolls (preserves all other sections!)
  function rerollSection(academy, sectionKey, options) {
    if (!academy) return null;
    const copy = JSON.parse(JSON.stringify(academy));
    const opts = options || {};
    const typeObj = resolveType(copy.identity.academyType);
    const sizeObj = resolveSize(copy.identity.size);

    if (sectionKey === "name") {
      const prefix = pick(DATA.NAME_PREFIXES);
      const suffix = pick(DATA.NAME_SUFFIXES);
      copy.identity.name = `${prefix} ${suffix}`;
      copy.identity.fullName = `The ${copy.identity.name} of ${copy.identity.region}`;
      copy.identity.alias = pick(DATA.ALIASES);
    } else if (sectionKey === "type") {
      const pool = DATA.ACADEMY_TYPES.filter((t) => t.name !== copy.identity.academyType);
      const nextType = opts.targetType ? resolveType(opts.targetType) : pick(pool);
      copy.identity.academyType = nextType.name;
      copy.identity.genre = nextType.genre;
      copy.identity.classification = nextType.classification;
      copy.identity.language = pick(nextType.languages);
      if (opts.alignSections) {
        copy.academicSystem = genAcademicSystem(nextType, sizeObj);
        copy.curriculum = genCurriculum(nextType);
        copy.facilities = genFacilities(nextType, sizeObj);
        copy.clubs = genClubs(nextType, sizeObj, copy.students.totalPopulation);
        copy.factions = genFactions(nextType, sizeObj, copy.students.totalPopulation);
        copy.events = genEvents(nextType, sizeObj);
        copy.lore = genLore(copy.identity, copy.history, copy.emblem);
      }
    } else if (sectionKey === "history") {
      copy.history = genHistory(copy.identity, typeObj);
    } else if (sectionKey === "emblem") {
      copy.emblem = genEmblem(typeObj);
    } else if (sectionKey === "curriculum") {
      copy.curriculum = genCurriculum(typeObj);
    } else if (sectionKey === "staff") {
      copy.staff = genStaff(typeObj, sizeObj);
    } else if (sectionKey === "students") {
      copy.students = genStudentPopulation(typeObj, sizeObj);
    } else if (sectionKey === "facilities") {
      copy.facilities = genFacilities(typeObj, sizeObj);
    } else if (sectionKey === "clubs") {
      copy.clubs = genClubs(typeObj, sizeObj, copy.students.totalPopulation);
    } else if (sectionKey === "factions") {
      copy.factions = genFactions(typeObj, sizeObj, copy.students.totalPopulation);
    } else if (sectionKey === "events") {
      copy.events = genEvents(typeObj, sizeObj);
    } else if (sectionKey === "lore") {
      copy.lore = genLore(copy.identity, copy.history, copy.emblem);
    }

    const scoring = scoreAcademy(copy);
    copy.rank = scoring.rank;
    copy.rarity = scoring.rarity;
    copy.metrics = scoring.metrics;
    copy.rankExplanation = scoring.explanation;
    copy.identity.reputation = scoring.metrics.academicReputation;
    copy.identity.prestige = scoring.metrics.historicalPrestige;
    copy.identity.rank = scoring.rank;
    copy.identity.rarity = scoring.rarity.name;
    return copy;
  }

  function applyCustomization(academy, custom) {
    if (!academy) return null;
    const copy = JSON.parse(JSON.stringify(academy));
    const c = custom || {};
    if (c.name && c.name.trim()) {
      copy.identity.name = c.name.trim();
      copy.identity.fullName = `The ${copy.identity.name} of ${copy.identity.region}`;
    }
    if (c.motto && c.motto.trim()) copy.identity.motto = c.motto.trim();
    if (c.academyType) {
      const tObj = resolveType(c.academyType);
      copy.identity.academyType = tObj.name;
      copy.identity.genre = tObj.genre;
      copy.identity.classification = tObj.classification;
    }
    if (c.mainColour) copy.emblem.mainColour = c.mainColour;
    if (c.secondaryColour) copy.emblem.secondaryColour = c.secondaryColour;
    if (c.accentColour) copy.emblem.accentColour = c.accentColour;
    if (c.emblemName && c.emblemName.trim()) copy.emblem.emblemName = c.emblemName.trim();
    if (c.uniformTheme && c.uniformTheme.trim()) copy.emblem.uniformTheme = c.uniformTheme.trim();
    if (c.architecture && c.architecture.trim()) copy.emblem.architecture = c.architecture.trim();
    copy.emblem.visualIdentity = `${copy.emblem.mainColour} & ${copy.emblem.secondaryColour} (${copy.emblem.accentColour} accent) — ${copy.emblem.architecture}.`;
    if (c.description && c.description.trim()) copy.lore.completeDescription = c.description.trim();
    return copy;
  }

  window.AcademyGenerator = {
    generateAcademy,
    rerollSection,
    applyCustomization,
    scoreAcademy,
  };
})(window);
