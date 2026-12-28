/**
 * HER RNG — Character RNG Engine
 * Combines profile-based attributes with randomized attributes using Math.random().
 * Avoids repeating recent names/signatures whenever possible.
 */
(function (window) {
  "use strict";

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

  window.HerRngEngine = {
    generateCharacter(userProfile, datasets, recentHistory, rollNumber) {
      const { names, occupations, personalities, traits } = datasets;
      const recentNames = new Set((recentHistory || []).slice(0, 12).map((c) => c.name));
      const recentOccs = new Set((recentHistory || []).slice(0, 4).map((c) => c.occupation));

      // 1. Name (avoid recent repeats)
      let name = "";
      for (let attempt = 0; attempt < 25; attempt += 1) {
        const candidate = `${pickOne(names.firstNames)} ${pickOne(names.lastNames)}`;
        if (!recentNames.has(candidate)) {
          name = candidate;
          break;
        }
      }
      if (!name) {
        name = `${pickOne(names.firstNames)} ${pickOne(names.lastNames)}`;
      }

      // 2. Age (close to user's age bracket, clamped to respectful adult/peer range)
      const userAge = Number(userProfile.age) || 21;
      const minAge = Math.max(18, userAge - 3);
      const maxAge = Math.min(99, Math.max(minAge + 2, userAge + 4));
      const age = randInt(minAge, maxAge);

      // 3. Occupation (avoid immediate repeat)
      let occupation = pickOne(occupations.occupations);
      for (let attempt = 0; attempt < 10; attempt += 1) {
        if (!recentOccs.has(occupation)) break;
        occupation = pickOne(occupations.occupations);
      }

      // 4. Height (fictional random character height in cm, purely flavor)
      const height = randInt(152, 176);

      // 5. Personality (1 primary + 1 or 2 secondary traits)
      // Gently favor synergy with user's personality while staying random
      const userPers = Array.isArray(userProfile.personalities) ? userProfile.personalities : [];
      const synergyPool = personalities.personalities.filter((p) =>
        p.synergy.some((s) => userPers.includes(s))
      );
      const primaryObj = (synergyPool.length > 0 && Math.random() < 0.65)
        ? pickOne(synergyPool)
        : pickOne(personalities.personalities);

      const secondaryCount = Math.random() < 0.55 ? 2 : 1;
      const secondaryTraits = pickUnique(personalities.secondaryTraits, secondaryCount);

      // 6. Interests (blend 1–2 shared with user + random others, total 3–4)
      const allInterests = traits.interests || [];
      const userInterests = Array.isArray(userProfile.interests)
        ? userProfile.interests.filter((i) => allInterests.includes(i))
        : [];
      const desiredTotal = randInt(3, 4);

      const chosenInterests = [];
      if (userInterests.length > 0) {
        const sharedCount = Math.min(
          userInterests.length,
          desiredTotal - 1,
          Math.random() < 0.72 ? 2 : 1
        );
        pickUnique(userInterests, sharedCount).forEach((i) => chosenInterests.push(i));
      }

      const remainingInterests = allInterests.filter((i) => !chosenInterests.includes(i));
      const fillCount = Math.max(0, desiredTotal - chosenInterests.length);
      pickUnique(remainingInterests, fillCount).forEach((i) => chosenInterests.push(i));

      // 7. Hobbies (derived from chosen interests + extra random hobbies)
      const hobbyPool = [];
      chosenInterests.forEach((interest) => {
        const mapped = traits.hobbiesByInterest[interest];
        if (Array.isArray(mapped)) {
          hobbyPool.push(...mapped);
        }
      });
      hobbyPool.push(...(traits.extraHobbies || []));
      const hobbies = pickUnique(Array.from(new Set(hobbyPool)), randInt(3, 4));

      // 8. Favourite Things & Activities
      const favThings = pickUnique(traits.favouriteThings || [], 2);
      const favActivities = pickUnique(traits.favouriteActivities || [], 2);
      const favourites = [...favThings, ...favActivities];

      // 9. Lifestyle Rhythm (50% chance to align with user's lifestyle)
      const lifestyleList = traits.lifestyles || [];
      let lifestyleObj;
      if (userProfile.lifestyle && Math.random() < 0.45) {
        lifestyleObj = lifestyleList.find((l) => l.id === userProfile.lifestyle) || pickOne(lifestyleList);
      } else {
        lifestyleObj = pickOne(lifestyleList);
      }

      // 10. Background
      const background = pickOne(traits.backgrounds || []);

      const character = {
        id: `${Date.now()}-${Math.floor(Math.random() * 10000)}`,
        rollNumber,
        generatedAt: new Date().toISOString(),
        name,
        age,
        height,
        occupation,
        lifestyle: lifestyleObj ? lifestyleObj.label : "Balanced",
        personality: {
          primary: primaryObj.label,
          description: primaryObj.description,
          secondary: secondaryTraits,
        },
        interests: chosenInterests,
        hobbies,
        favourites,
        background,
      };

      // 11. Compatibility Calculation (entertainment-only)
      character.compatibility = window.HerRngCompatibility.calculate(
        userProfile,
        character,
        primaryObj,
        lifestyleList
      );

      return character;
    },
  };
})(window);
