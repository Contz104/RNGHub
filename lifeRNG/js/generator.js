/**
 * LIFE RNG — Coherent Alternative-Life Generator Engine
 * Modes: random, career, background, alternative, custom
 * Rarity (100% total) influences uniqueness/significance, NOT happiness/worth.
 */
(function (window) {
  "use strict";

  const PERSONALITY_AXES = [
    { key: "extroversion", label: "Introversion / Extroversion" },
    { key: "confidence", label: "Confidence" },
    { key: "creativity", label: "Creativity" },
    { key: "discipline", label: "Discipline" },
    { key: "curiosity", label: "Curiosity" },
    { key: "empathy", label: "Empathy" },
    { key: "leadership", label: "Leadership" },
    { key: "adaptability", label: "Adaptability" },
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

  function rollRarity(rarities) {
    const r = Math.random() * 100;
    let acc = 0;
    for (let i = 0; i < rarities.length; i += 1) {
      acc += Number(rarities[i].chance);
      if (r < acc) return rarities[i];
    }
    return rarities[0];
  }

  function makeId() {
    const hex = Math.floor(Math.random() * 0xfffff).toString(16).toUpperCase().padStart(5, "0");
    return `LIFE-${Date.now().toString(36).toUpperCase().slice(-4)}-${hex}`;
  }

  function randomBirthDate(birthYear) {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    const m = pick(months);
    const d = randInt(1, 28);
    return `${d} ${m} ${birthYear}`;
  }

  function selectOutcome(outcomes, industryName, personalityScores, mode, customOutcome) {
    if (mode === "custom" && customOutcome && customOutcome !== "Any") {
      return outcomes.find((o) => o.name === customOutcome) || pick(outcomes);
    }
    if (mode === "alternative") {
      const alt = outcomes.filter((o) => ["Unexpected Legacy", "Adventurous Life", "Remarkable Discovery", "Unfinished Ambition"].includes(o.name));
      if (alt.length) return pick(alt);
    }
    const matched = outcomes.filter((o) => Array.isArray(o.industries) && o.industries.includes(industryName));
    if (matched.length && Math.random() < 0.78) return pick(matched);
    if (personalityScores.empathy >= 75) {
      const hero = outcomes.find((o) => o.name === "Community Hero");
      if (hero && Math.random() < 0.5) return hero;
    }
    return pick(outcomes);
  }

  window.LifeGenerator = {
    PERSONALITY_AXES,
    rollRarity,

    generate(datasets, options, recentHistory) {
      const opts = options || {};
      const mode = opts.mode || "random";
      const refYear = 2026;

      const names = datasets.names;
      const origins = datasets.origins.origins;
      const families = datasets.family_backgrounds.backgrounds;
      const ch = datasets.childhood;
      const edu = datasets.education;
      const careers = datasets.careers;
      const relTemplates = datasets.relationships.templates;
      const pers = datasets.personalities;
      const ach = datasets.achievements;
      const fin = datasets.financial_profiles;
      const outcomes = datasets.life_outcomes.outcomes;
      const rarities = datasets.rarities.rarities;

      // 1. Age & Starting Age (adult current age 22–78)
      let currentAge = randInt(24, 72);
      if (mode === "custom" && opts.currentAge !== "" && !Number.isNaN(Number(opts.currentAge))) {
        currentAge = clamp(Number(opts.currentAge), 18, 90);
      }
      let startingAge = 0;
      if (mode === "custom" && opts.startingAge !== "" && !Number.isNaN(Number(opts.startingAge))) {
        startingAge = clamp(Number(opts.startingAge), 0, Math.max(0, currentAge - 6));
      }
      const birthYear = refYear - currentAge;

      // 2. Identity
      const recentNames = new Set((recentHistory || []).slice(0, 12).map((l) => l && l.identity && l.identity.fullName).filter(Boolean));
      let fullName = `${pick(names.firstNames)} ${pick(names.lastNames)}`;
      for (let i = 0; i < 16; i += 1) {
        if (!recentNames.has(fullName)) break;
        fullName = `${pick(names.firstNames)} ${pick(names.lastNames)}`;
      }
      const origin = pick(origins);
      const rarity = rollRarity(rarities);

      // 3. Personality scores (1–100) & 3–5 traits
      const personalityScores = {};
      PERSONALITY_AXES.forEach(({ key }) => {
        personalityScores[key] = randInt(28, 96);
      });
      if (mode === "career") {
        personalityScores.discipline = clamp(personalityScores.discipline + 14, 1, 100);
        personalityScores.leadership = clamp(personalityScores.leadership + 10, 1, 100);
      } else if (mode === "background") {
        personalityScores.empathy = clamp(personalityScores.empathy + 14, 1, 100);
        personalityScores.curiosity = clamp(personalityScores.curiosity + 10, 1, 100);
      } else if (mode === "alternative") {
        personalityScores.curiosity = clamp(personalityScores.curiosity + 14, 1, 100);
        personalityScores.adaptability = clamp(personalityScores.adaptability + 14, 1, 100);
      }
      const definingTraits = pickUnique(pers.positiveTraits, randInt(3, 5));

      const identity = {
        fullName,
        nickname: pick(names.nicknames),
        gender: pick(names.genders),
        age: currentAge,
        startingAge,
        birthDate: randomBirthDate(birthYear),
        birthYear,
        birthplace: origin.birthplace,
        nationality: origin.nationality,
        culturalBackground: origin.culture,
        archetype: pick(pers.archetypes),
        intelligenceProfile: pick(pers.intelligenceProfiles),
        naturalTalent: pick(pers.naturalTalents),
        summaryPersonality: `${definingTraits.slice(0, 3).join(", ")} — ${pick(pers.philosophies)}`,
      };

      // 4. Family & Childhood
      let family = pick(families);
      if ((mode === "custom" || mode === "background") && opts.familyBackground && opts.familyBackground !== "Any") {
        family = families.find((f) => f.name === opts.familyBackground) || pick(families);
      } else if (mode === "background") {
        const storied = families.filter((f) => ["Royal Family", "Academic Family", "Merchant Family", "Military Family", "Artist Family", "Unknown Background"].includes(f.name));
        if (storied.length) family = pick(storied);
      }
      const siblings = randInt(0, 4);
      const familyProfile = {
        ...family,
        siblings: siblings === 0 ? "Only child" : `${siblings} sibling${siblings > 1 ? "s" : ""}`,
      };
      const childhoodProfile = {
        environment: pick(ch.environments),
        personality: pick(ch.personalities),
        favouriteActivity: pick(ch.activities),
        talent: pick(ch.talents),
        dream: pick(ch.dreams),
        memorableEvent: pick(ch.memorableEvents),
        earlyChallenge: family.earlyChallenge,
      };

      // 5. Education (coherent with mode & career)
      let eduPath = pick(edu.paths);
      if (mode === "custom" && opts.educationPath && opts.educationPath !== "Any") {
        eduPath = edu.paths.find((p) => p.id === opts.educationPath) || pick(edu.paths);
      } else if (mode === "alternative") {
        eduPath = pick(edu.paths.filter((p) => ["Self-Taught", "Apprenticeship"].includes(p.id)));
      }
      // Adjust graduation age if currentAge is younger than typical Postgraduate gradAge
      const safeGradAge = Math.min(currentAge, Math.max(19, eduPath.gradAge));
      let careerInd;
      if ((mode === "custom" || mode === "career") && opts.careerCategory && opts.careerCategory !== "Any") {
        careerInd = careers.industries.find((i) => i.name === opts.careerCategory) || pick(careers.industries);
      } else {
        careerInd = pick(careers.industries);
      }
      // Align field of study with career industry ~75% of time
      const matchingFields = edu.fields.filter((f) => f.industryBias.includes(careerInd.name));
      const fieldObj = matchingFields.length && Math.random() < 0.78 ? pick(matchingFields) : pick(edu.fields);

      const institution = eduPath.id === "Self-Taught"
        ? "Public Libraries & Open Online Archives"
        : eduPath.id === "Apprenticeship"
          ? `${origin.birthplace} Master Craft Guild`
          : pick(edu.universities);

      const educationProfile = {
        primary: pick(edu.primarySchools),
        secondary: pick(edu.secondarySchools),
        performance: pick(edu.performances),
        favouriteSubjects: fieldObj.subjects.join(", "),
        schoolAchievement: pick(edu.schoolAchievements),
        extracurricular: pick(edu.extracurriculars),
        pathId: eduPath.id,
        pathLabel: eduPath.label,
        institution,
        field: fieldObj.name,
        gradAge: safeGradAge,
        graduationStatus: currentAge >= eduPath.gradAge ? eduPath.uniStatus : `Currently Pursuing ${eduPath.label}`,
        qualification: pick(edu.qualifications),
        eduEvent: pick(edu.eduEvents),
      };

      // 6. Career
      const retirementStatus = currentAge >= 65
        ? "Happily Retired (Occasional Mentor)"
        : currentAge >= 58
          ? "Semi-Retired / Advisory Role"
          : "Actively Working";

      const careerProfile = {
        firstJob: pick(careerInd.firstJobs),
        currentOccupation: pick(careerInd.roles),
        industry: careerInd.name,
        employerType: pick(careers.employerTypes),
        progression: currentAge >= 40 ? "Senior Veteran & Mentor" : currentAge >= 29 ? "Mid-Career Specialist" : "Rising Early-Career Talent",
        skills: careerInd.skills,
        achievement: pick(ach.career),
        challenge: pick(careers.challenges),
        careerChange: pick(careers.careerChanges),
        retirementStatus,
      };

      // 7. Relationships (3–4 non-romantic social connections)
      const relCount = randInt(3, 4);
      const chosenContacts = pickUnique(names.contactNames, relCount);
      const chosenRelTemplates = pickUnique(relTemplates, relCount);
      const relationships = chosenRelTemplates.map((tpl, idx) => ({
        personName: chosenContacts[idx],
        type: tpl.type,
        howMet: tpl.howMet,
        background: tpl.background,
        importance: tpl.importance,
        sharedEvent: tpl.sharedEvent,
      }));

      // 8. Financial Profile & Achievements
      const financial = {
        starting: family.startFinance,
        firstIncome: pick(fin.firstIncomes),
        incomeCategory: pick(fin.incomeCategories),
        milestone: pick(fin.milestones),
        majorPurchase: pick(fin.majorPurchases),
        challenge: pick(fin.challenges),
        currentStatus: pick(fin.currentStatuses),
      };

      const achievements = {
        academic: pick(ach.academic),
        career: careerProfile.achievement,
        personal: pick(ach.personal),
        community: pick(ach.community),
        recognition: pick(ach.recognitions),
        lifetime: pick(ach.lifetime),
      };

      // 9. Life Outcome (influenced by industry, personality & mode — NOT rarity alone)
      const outcome = selectOutcome(outcomes, careerInd.name, personalityScores, mode, opts.outcomePref);

      // 10. Chronological Life Timeline (8–15 entries, strictly <= currentAge)
      const timeline = window.LifeTimeline.build(
        {
          birthYear,
          startingAge,
          currentAge,
          origin,
          family: familyProfile,
          childhood: childhoodProfile,
          education: educationProfile,
          career: careerProfile,
          achievements,
          outcome,
          mode,
        },
        datasets.life_events
      );

      // Extract top key life events from timeline for quick highlights
      const keyEvents = timeline.filter((e) => e.age > 0).slice(0, 6);

      return {
        id: makeId(),
        generatedAt: new Date().toISOString(),
        mode,
        rarity,
        identity,
        family: familyProfile,
        childhood: childhoodProfile,
        education: educationProfile,
        career: careerProfile,
        relationships,
        personality: {
          scores: personalityScores,
          axes: PERSONALITY_AXES,
          definingTraits,
          negativeHabit: pick(pers.negativeHabits),
          hiddenTalent: pick(pers.hiddenTalents),
          greatestStrength: pick(pers.strengths),
          weakness: pick(pers.weaknesses),
          coreValue: pick(pers.coreValues),
          philosophy: pick(pers.philosophies),
        },
        financial,
        achievements,
        timeline,
        keyEvents,
        outcome,
      };
    },
  };
})(window);
