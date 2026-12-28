/**
 * HER RNG — Entertainment-Based Compatibility Calculator
 *
 * Uses ONLY:
 *  - Shared Interests (0–35 pts)
 *  - Similar Hobbies (0–20 pts)
 *  - Personality Interaction (0–25 pts)
 *  - Lifestyle Preferences (0–20 pts)
 *
 * Height and weight are NEVER used in this calculation.
 * Result is strictly fictional and purely for entertainment (0%–100%).
 */
(function (window) {
  "use strict";

  function clamp(num, min, max) {
    return Math.max(min, Math.min(max, num));
  }

  function normalizeText(str) {
    return String(str || "").trim().toLowerCase();
  }

  function getTierLabel(score) {
    if (score >= 90) return "RARE SYNERGY";
    if (score >= 78) return "GREAT MATCH";
    if (score >= 64) return "WARM VIBE";
    if (score >= 48) return "CURIOUS SPARK";
    if (score >= 30) return "OPPOSITES ATTRACT?";
    return "CHAOTIC WILDCARD";
  }

  window.HerRngCompatibility = {
    calculate(userProfile, character, personalityObj, lifestylesData) {
      const userInterests = Array.isArray(userProfile.interests)
        ? userProfile.interests.map(normalizeText)
        : [];
      const charInterests = Array.isArray(character.interests)
        ? character.interests.map(normalizeText)
        : [];

      // 1. Shared Interests (0 - 35)
      const sharedInterests = character.interests.filter((item) =>
        userInterests.includes(normalizeText(item))
      );
      const interestDenom = Math.max(1, Math.min(userInterests.length, charInterests.length));
      const interestRatio = sharedInterests.length / interestDenom;
      const interestScore = Math.round(interestRatio * 30 + (sharedInterests.length > 0 ? 5 : 0));

      // 2. Similar Hobbies (0 - 20)
      const userHobbies = Array.isArray(userProfile.hobbies)
        ? userProfile.hobbies.map(normalizeText).filter(Boolean)
        : [];
      const charHobbies = Array.isArray(character.hobbies)
        ? character.hobbies.map(normalizeText)
        : [];

      let hobbyMatches = 0;
      userHobbies.forEach((uh) => {
        const hit = charHobbies.some(
          (ch) => ch.includes(uh) || uh.includes(ch) || uh.split(/\s+/).some((w) => w.length >= 4 && ch.includes(w))
        );
        if (hit) hobbyMatches += 1;
      });

      let hobbyScore;
      if (userHobbies.length === 0) {
        hobbyScore = 10; // Neutral baseline when user leaves optional hobbies blank
      } else {
        const hobbyRatio = Math.min(1, hobbyMatches / Math.max(1, Math.min(userHobbies.length, 3)));
        hobbyScore = Math.round(6 + hobbyRatio * 14);
      }

      // 3. Personality Interaction (0 - 25)
      const userTraits = Array.isArray(userProfile.personalities)
        ? userProfile.personalities
        : [];
      const synergyList = (personalityObj && Array.isArray(personalityObj.synergy))
        ? personalityObj.synergy
        : [];

      let synergyHits = 0;
      userTraits.forEach((t) => {
        if (synergyList.includes(t)) synergyHits += 1;
      });
      const personalityScore = userTraits.length > 0
        ? Math.round(11 + (synergyHits / userTraits.length) * 14)
        : 14;

      // 4. Lifestyle Preferences (0 - 20)
      const userLifestyle = userProfile.lifestyle || "Balanced";
      const charLifestyle = character.lifestyle || "Balanced";
      let lifestyleScore = 11;

      if (userLifestyle === charLifestyle) {
        lifestyleScore = 20;
      } else {
        const def = (lifestylesData || []).find((l) => l.id === charLifestyle);
        if (def && Array.isArray(def.compatibleWith) && def.compatibleWith.includes(userLifestyle)) {
          lifestyleScore = 16;
        }
      }

      // Small entertainment-only RNG wobble (-4 to +4) so every roll feels playful
      const wobble = Math.floor(Math.random() * 9) - 4;
      const total = clamp(interestScore + hobbyScore + personalityScore + lifestyleScore + wobble, 12, 99);

      return {
        total,
        tier: getTierLabel(total),
        sharedInterests,
        breakdown: [
          { label: "Shared Interests", score: interestScore, max: 35 },
          { label: "Similar Hobbies", score: hobbyScore, max: 20 },
          { label: "Personality Sync", score: personalityScore, max: 25 },
          { label: "Lifestyle Rhythm", score: lifestyleScore, max: 20 },
        ],
      };
    },
  };
})(window);
