/**
 * HER RNG — Modular Character RNG Engine (v1.1.0 Pixel Girlfriend Update)
 * Uses Malaysian female name combinations, adult age range (18–30),
 * profile-based blending, appearance descriptors (for pixel-art prompt only),
 * and safe fallbacks for empty datasets/invalid profiles.
 */
(function (window) {
  "use strict";

  const FALLBACK = {
    firstNames: ["Alya", "Aisyah", "Nurin", "Hana", "Sofea", "Amira", "Zara", "Dania"],
    secondNames: ["Iman", "Humaira", "Balqis", "Damia", "Batrisyia", "Yasmin", "Aziz", "Rahman"],
    soloPreferred: [],
    surnamePool: ["Tan", "Lim", "Lee", "Nair"],
    occupations: ["University Student", "Software Developer", "Graphic Designer", "Artist"],
    personalities: [
      {
        id: "Cheerful",
        label: "Cheerful",
        description: "Happy and energetic.",
        synergy: ["Extrovert", "Ambivert", "Funny", "Quiet", "Introvert"],
        interactionNote: "Her bright energy lifts the mood and keeps conversations warm.",
      },
    ],
    secondaryTraits: ["Loyal", "Witty", "Curious", "Gentle"],
    interests: ["Anime", "Technology", "Music", "Art", "Gaming", "Movies"],
    hobbies: ["Gaming", "Reading", "Drawing", "Cooking", "Music", "Photography"],
    foods: ["Nasi lemak with crispy fried chicken"],
    activities: ["Golden-hour walks with shared headphones"],
    entertainment: ["Classic slice-of-life anime series"],
    lifestyles: ["Balanced"],
    backgrounds: ["Loves calm evenings, honest conversations, and learning something new."],
    bfReasons: ["Wants someone she can randomly text about how her day went—good or chaotic."],
    appearance: {
      hairStyles: ["shoulder-length softly layered hair"],
      hairColors: ["dark espresso brown"],
      expressions: ["warm gentle smile"],
      outfits: ["cozy dark purple knit cardigan over a cream shirt"],
      backdrops: ["starry night balcony with soft purple clouds"],
    },
  };

  function safeArray(arr, fallbackArr) {
    return Array.isArray(arr) && arr.length > 0 ? arr : fallbackArr;
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function pickOne(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy;
  }

  function pickUnique(arr, count) {
    return shuffle(arr).slice(0, Math.min(count, arr.length));
  }

  function generateUniqueId(rollNumber, existingIds) {
    const padRoll = String(Math.max(1, Number(rollNumber) || 1)).padStart(3, "0");
    for (let i = 0; i < 12; i += 1) {
      const suffix = Math.floor(Math.random() * 0xffff)
        .toString(16)
        .toUpperCase()
        .padStart(4, "0");
      const id = `HRNG-${padRoll}-${suffix}`;
      if (!existingIds.has(id)) return id;
    }
    return `HRNG-${padRoll}-${Date.now().toString(36).toUpperCase().slice(-4)}`;
  }

  function mapWithAliases(items, aliasMap, validPool) {
    if (!Array.isArray(items)) return [];
    const poolLower = new Map(validPool.map((v) => [v.toLowerCase(), v]));
    const out = [];
    items.forEach((raw) => {
      const key = String(raw || "").trim().toLowerCase();
      if (!key) return;
      const aliased = aliasMap && aliasMap[key] ? aliasMap[key] : raw;
      const matched = poolLower.get(String(aliased).trim().toLowerCase());
      if (matched && !out.includes(matched)) {
        out.push(matched);
      }
    });
    return out;
  }

  function buildMalaysianName(namesData) {
    const firstNames = safeArray(namesData && namesData.firstNames, FALLBACK.firstNames);
    const secondNames = safeArray(namesData && namesData.secondNames, FALLBACK.secondNames);
    const soloPreferred = Array.isArray(namesData && namesData.soloPreferred) ? namesData.soloPreferred : FALLBACK.soloPreferred;
    const surnamePool = safeArray(namesData && namesData.surnamePool, FALLBACK.surnamePool);

    const first = pickOne(firstNames);

    // If picked from diverse Malaysian Chinese/Indian/Eurasian given names, pair with matching surname pool
    if (soloPreferred.includes(first)) {
      const isSouthAsian = ["Ananya", "Priya", "Kavya"].includes(first);
      const filteredSurnames = isSouthAsian
        ? surnamePool.filter((s) => ["Nair", "Pillai", "Menon", "Subramaniam", "Rajan", "Krishnan"].includes(s))
        : surnamePool.filter((s) => ["Tan", "Lim", "Lee", "Wong", "Chong", "Ong", "Chan", "Goh"].includes(s));
      const sur = pickOne(filteredSurnames.length ? filteredSurnames : surnamePool);
      return `${first} ${sur}`;
    }

    // Standard Malay realistic two-part female name (avoid repeating same/similar name)
    const validSeconds = secondNames.filter((s) => s.toLowerCase() !== first.toLowerCase());
    if (validSeconds.length > 0 && Math.random() < 0.85) {
      const second = pickOne(validSeconds);
      return `${first} ${second}`;
    }

    // Occasional single classic first name
    return first;
  }

  window.HerRngEngine = {
    generateCharacter(userProfile, datasets, recentHistory, rollNumber) {
      const safeProfile = userProfile && typeof userProfile === "object" ? userProfile : {};
      const ds = datasets && typeof datasets === "object" ? datasets : {};
      const historyList = Array.isArray(recentHistory) ? recentHistory : [];

      const occupations = safeArray(ds.occupations && ds.occupations.occupations, FALLBACK.occupations);
      const occupationNotes = (ds.occupations && ds.occupations.occupationNotes) || {};
      const personalities = safeArray(ds.personalities && ds.personalities.personalities, FALLBACK.personalities);
      const secondaryPool = safeArray(ds.personalities && ds.personalities.secondaryTraits, FALLBACK.secondaryTraits);
      const allInterests = safeArray(ds.traits && ds.traits.interests, FALLBACK.interests);
      const allHobbies = safeArray(ds.traits && ds.traits.hobbies, FALLBACK.hobbies);
      const interestAliases = (ds.traits && ds.traits.interestAliases) || {};
      const hobbyAliases = (ds.traits && ds.traits.hobbyAliases) || {};
      const foods = safeArray(ds.traits && ds.traits.favouriteFoods, FALLBACK.foods);
      const activities = safeArray(ds.traits && ds.traits.favouriteActivities, FALLBACK.activities);
      const entertainment = safeArray(ds.traits && ds.traits.favouriteEntertainment, FALLBACK.entertainment);
      const lifestyles = safeArray(ds.traits && ds.traits.lifestylePreferences, FALLBACK.lifestyles);
      const backgrounds = safeArray(ds.traits && ds.traits.backgrounds, FALLBACK.backgrounds);
      const bfReasons = safeArray(ds.traits && ds.traits.bfReasons, FALLBACK.bfReasons);
      const bfReasonsByPers = (ds.traits && ds.traits.bfReasonsByPersonality) || {};
      const appData = (ds.traits && ds.traits.appearance) || FALLBACK.appearance;

      const existingIds = new Set(historyList.map((entry) => entry && entry.id).filter(Boolean));
      const recentNames = new Set(historyList.slice(0, 14).map((entry) => entry && entry.name).filter(Boolean));
      const recentOccs = new Set(
        historyList.slice(0, 4).map((entry) => (entry && entry.character ? entry.character.occupation : entry && entry.occupation)).filter(Boolean)
      );

      // 1. Unique Character ID
      const id = generateUniqueId(rollNumber, existingIds);

      // 2. Malaysian Female Name (avoid recent repeats)
      let name = buildMalaysianName(ds.names);
      for (let i = 0; i < 30; i += 1) {
        if (!recentNames.has(name)) break;
        name = buildMalaysianName(ds.names);
      }

      // 3. Age (strictly fictional adult range 18–30)
      const age = randInt(18, 30);

      // 4. Occupation (avoid immediate repeat)
      let occupation = pickOne(occupations);
      for (let i = 0; i < 10; i += 1) {
        if (!recentOccs.has(occupation)) break;
        occupation = pickOne(occupations);
      }

      // 5. Height (fictional flavor only, never used for scoring)
      const height = randInt(152, 176);

      // 6. Personality (1 primary + 1–2 secondary)
      const userTraits = Array.isArray(safeProfile.personalities) ? safeProfile.personalities : [];
      const synergyMatches = personalities.filter(
        (p) => Array.isArray(p.synergy) && p.synergy.some((s) => userTraits.includes(s))
      );
      const primaryObj = synergyMatches.length > 0 && Math.random() < 0.65
        ? pickOne(synergyMatches)
        : pickOne(personalities);
      const secondaryTraits = pickUnique(secondaryPool, randInt(1, 2));

      // 7. Interests (blend profile-mapped shared interests + random, 3–4 total)
      const matchedUserInterests = mapWithAliases(safeProfile.interests, interestAliases, allInterests);
      const desiredInterestCount = randInt(3, 4);
      const chosenInterests = [];
      if (matchedUserInterests.length > 0) {
        const takeCount = Math.min(
          matchedUserInterests.length,
          desiredInterestCount - 1,
          Math.random() < 0.7 ? 2 : 1
        );
        pickUnique(matchedUserInterests, takeCount).forEach((i) => chosenInterests.push(i));
      }
      const remainingInterests = allInterests.filter((i) => !chosenInterests.includes(i));
      pickUnique(remainingInterests, Math.max(0, desiredInterestCount - chosenInterests.length))
        .forEach((i) => chosenInterests.push(i));

      // 8. Hobbies (blend profile-mapped hobbies + random, 3–4 total)
      const matchedUserHobbies = mapWithAliases(safeProfile.hobbies, hobbyAliases, allHobbies);
      const desiredHobbyCount = randInt(3, 4);
      const chosenHobbies = [];
      if (matchedUserHobbies.length > 0 && Math.random() < 0.85) {
        const takeCount = Math.min(
          matchedUserHobbies.length,
          desiredHobbyCount - 1,
          Math.random() < 0.6 ? 2 : 1
        );
        pickUnique(matchedUserHobbies, takeCount).forEach((h) => chosenHobbies.push(h));
      }
      const remainingHobbies = allHobbies.filter((h) => !chosenHobbies.includes(h));
      pickUnique(remainingHobbies, Math.max(0, desiredHobbyCount - chosenHobbies.length))
        .forEach((h) => chosenHobbies.push(h));

      // 9. Lifestyle preference
      const lifestyle = safeProfile.lifestyle && lifestyles.includes(safeProfile.lifestyle) && Math.random() < 0.45
        ? safeProfile.lifestyle
        : pickOne(lifestyles);

      // 10. Favourite Things
      const favouriteThings = {
        food: pickOne(foods),
        activity: pickOne(activities),
        entertainment: pickOne(entertainment),
        lifestyle,
      };

      // 11. Appearance descriptor (strictly for pixel-art image prompt generation)
      const appearance = {
        hairStyle: pickOne(safeArray(appData.hairStyles, FALLBACK.appearance.hairStyles)),
        hairColor: pickOne(safeArray(appData.hairColors, FALLBACK.appearance.hairColors)),
        expression: pickOne(safeArray(appData.expressions, FALLBACK.appearance.expressions)),
        outfit: pickOne(safeArray(appData.outfits, FALLBACK.appearance.outfits)),
        backdrop: pickOne(safeArray(appData.backdrops, FALLBACK.appearance.backdrops)),
      };

      // 12. Background (Malaysian-inspired fictional description influenced by occupation)
      const baseBg = pickOne(backgrounds);
      const occNote = occupationNotes[occupation];
      const bgExtra = occNote
        ? ` As a ${occupation.toLowerCase()}, she ${occNote}.`
        : "";
      const background = `${baseBg}${bgExtra}`;

      // 13. Why she's looking for a boyfriend (matches personality 75% of the time)
      const persReason = bfReasonsByPers[primaryObj.label];
      const bfReason = (persReason && Math.random() < 0.75) ? persReason : pickOne(bfReasons);

      const character = {
        id,
        rollNumber: Number(rollNumber) || 1,
        generatedAt: new Date().toISOString(),
        name,
        age,
        height,
        occupation,
        lifestyle,
        nationalityFlavor: "Malaysian",
        personality: {
          primary: primaryObj.label,
          description: primaryObj.description,
          secondary: secondaryTraits,
        },
        interests: chosenInterests,
        hobbies: chosenHobbies,
        favouriteThings,
        appearance,
        background,
        bfReason,
      };

      // 13. Compatibility calculation (40% Interests, 30% Hobbies, 30% Personality)
      character.compatibility = window.HerRngCompatibility.calculate(
        safeProfile,
        character,
        primaryObj,
        { interestAliases, hobbyAliases }
      );

      return character;
    },
  };
})(window);
