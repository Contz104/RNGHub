/**
 * HER RNG — Entertainment-Based Compatibility Calculator (Phase 2)
 *
 * Exact Weighting:
 *  - Shared Interests:       40% (0–40 pts)
 *  - Similar Hobbies:        30% (0–30 pts)
 *  - Personality Interaction: 30% (0–30 pts)
 *
 * Height and weight are NEVER used in this calculation.
 * Output is strictly consistent with its component sum and purely for entertainment (0–100%).
 */
(function (window) {
  "use strict";

  function clamp(num, min, max) {
    return Math.max(min, Math.min(max, num));
  }

  function norm(value) {
    return String(value || "").trim().toLowerCase();
  }

  function mapAlias(value, aliasMap) {
    const key = norm(value);
    if (aliasMap && aliasMap[key]) {
      return aliasMap[key];
    }
    return String(value || "").trim();
  }

  function getTierAndDescription(score) {
    if (score >= 88) {
      return {
        tier: "RARE SYNERGY",
        description: "An unusually strong blend of shared interests, hobbies, and complementary personality traits.",
      };
    }
    if (score >= 72) {
      return {
        tier: "GREAT MATCH",
        description: "Plenty of common ground to spark fun conversations and easygoing weekend plans.",
      };
    }
    if (score >= 54) {
      return {
        tier: "WARM VIBE",
        description: "A balanced mix of familiar interests and fresh differences to explore together.",
      };
    }
    if (score >= 35) {
      return {
        tier: "CURIOUS SPARK",
        description: "Different enough to keep things surprising, with a few playful threads in common.",
      };
    }
    return {
      tier: "CHAOTIC WILDCARD",
      description: "An unexpected opposites-meet-randomly pairing made purely for entertainment.",
    };
  }

  window.HerRngCompatibility = {
    calculate(userProfile, character, personalityObj, aliases) {
      const safeProfile = userProfile && typeof userProfile === "object" ? userProfile : {};
      const safeChar = character && typeof character === "object" ? character : {};
      const interestAliases = (aliases && aliases.interestAliases) || {};
      const hobbyAliases = (aliases && aliases.hobbyAliases) || {};

      // 1. Shared Interests (0–40 pts)
      const userInterestsNorm = Array.isArray(safeProfile.interests)
        ? Array.from(new Set(safeProfile.interests.map((i) => norm(mapAlias(i, interestAliases))).filter(Boolean)))
        : [];
      const charInterests = Array.isArray(safeChar.interests) ? safeChar.interests : [];

      const sharedInterests = charInterests.filter((item) =>
        userInterestsNorm.includes(norm(item))
      );

      let interestScore = 0;
      if (userInterestsNorm.length > 0 && charInterests.length > 0) {
        const denom = Math.max(1, Math.min(userInterestsNorm.length, charInterests.length));
        const ratio = Math.min(1, sharedInterests.length / denom);
        interestScore = Math.round(ratio * 40);
      }

      // 2. Similar Hobbies (0–30 pts)
      const userHobbiesRaw = Array.isArray(safeProfile.hobbies)
        ? safeProfile.hobbies.filter((h) => norm(h).length > 0)
        : [];
      const userHobbiesNorm = Array.from(
        new Set(userHobbiesRaw.map((h) => norm(mapAlias(h, hobbyAliases))))
      );
      const charHobbies = Array.isArray(safeChar.hobbies) ? safeChar.hobbies : [];

      const sharedHobbies = charHobbies.filter((ch) => {
        const chNorm = norm(ch);
        return userHobbiesNorm.some(
          (uh) =>
            chNorm === uh ||
            chNorm.includes(uh) ||
            uh.includes(chNorm)
        );
      });

      let hobbyScore = 0;
      if (userHobbiesNorm.length === 0) {
        // Neutral partial baseline when user leaves optional hobbies blank
        hobbyScore = 12;
      } else if (charHobbies.length > 0) {
        const denom = Math.max(1, Math.min(userHobbiesNorm.length, charHobbies.length));
        const ratio = Math.min(1, sharedHobbies.length / denom);
        hobbyScore = Math.round(ratio * 30);
      }

      // 3. Personality Interaction (0–30 pts)
      const userTraits = Array.isArray(safeProfile.personalities)
        ? safeProfile.personalities.filter(Boolean)
        : [];
      const synergyList = personalityObj && Array.isArray(personalityObj.synergy)
        ? personalityObj.synergy
        : [];

      let personalityScore = 15;
      let matchingTraits = [];
      if (userTraits.length > 0) {
        matchingTraits = userTraits.filter((t) => synergyList.includes(t));
        const ratio = matchingTraits.length / userTraits.length;
        // Baseline 12 pts for any pairing + up to 18 pts for synergy alignment
        personalityScore = Math.round(12 + ratio * 18);
      }

      const total = clamp(interestScore + hobbyScore + personalityScore, 0, 100);
      const meta = getTierAndDescription(total);

      const userTraitText = userTraits.length ? userTraits.join(" & ") : "your style";
      const charTraitText = (personalityObj && personalityObj.label) || "Balanced";
      const baseNote = (personalityObj && personalityObj.interactionNote) ||
        "You both bring different strengths that balance each other nicely.";
      const personalitySummary = matchingTraits.length > 0
        ? `Your ${userTraitText} vibe pairs naturally with her ${charTraitText} nature. ${baseNote}`
        : `Your ${userTraitText} side contrasts with her ${charTraitText} nature. ${baseNote}`;

      return {
        total,
        tier: meta.tier,
        description: meta.description,
        sharedInterests,
        sharedHobbies,
        personalitySummary,
        breakdown: [
          { label: "Shared Interests", score: interestScore, max: 40 },
          { label: "Similar Hobbies", score: hobbyScore, max: 30 },
          { label: "Personality Interaction", score: personalityScore, max: 30 },
        ],
      };
    },
  };
})(window);
