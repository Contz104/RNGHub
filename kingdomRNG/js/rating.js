/**
 * KINGDOM RNG — Coherent Kingdom Rating System (1–100)
 * Ratings reflect generated attributes so they never contradict the profile.
 */
(function (window) {
  "use strict";

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, Math.round(val)));
  }

  function randOffset(range) {
    return Math.floor(Math.random() * (range * 2 + 1)) - range;
  }

  function calculateRatings(ctx) {
    const {
      kingdomType,
      militaryTier,
      economyType,
      government,
      succession,
      populationTier,
      relationship,
    } = ctx;

    // 1. Military Rating (anchored to military tier range)
    const milMin = militaryTier.ratingMin || 40;
    const milMax = militaryTier.ratingMax || 70;
    const military = clamp(milMin + Math.random() * (milMax - milMin), 1, 100);

    // 2. Economic Rating (boosted for Merchant/Trade/Magical Industry)
    let econBase = 52 + (economyType.wealthBias || 10);
    if (kingdomType.name === "Merchant Kingdom") econBase += 14;
    if (kingdomType.name === "Ancient Empire" || populationTier.name === "Grand Empire") econBase += 8;
    const economy = clamp(econBase + randOffset(8), 1, 100);

    // 3. Political Stability (anchored to government base + succession modifier)
    const stabBase = (government.stabilityBase || 64) + (succession.stabilityMod || 0);
    const stability = clamp(stabBase + randOffset(7), 1, 100);

    // 4. Cultural Influence (higher for Ancient, Elven, Arcane, Theocratic, larger tiers)
    let cultBase = 54;
    if (["Elven Kingdom", "Ancient Empire", "Arcane Kingdom", "Theocratic Kingdom"].includes(kingdomType.name)) {
      cultBase += 16;
    }
    if (populationTier.name === "Major Kingdom") cultBase += 8;
    if (populationTier.name === "Grand Empire") cultBase += 14;
    const culture = clamp(cultBase + randOffset(9), 1, 100);

    // 5. Diplomatic Reputation
    let diploBase = 58;
    if (["Friendly", "Peaceful", "Alliance-Oriented"].includes(relationship)) diploBase += 16;
    if (relationship === "Tense" || relationship === "Isolated") diploBase -= 16;
    if (kingdomType.name === "Merchant Kingdom") diploBase += 8;
    const diplomacy = clamp(diploBase + randOffset(8), 1, 100);

    return [
      { key: "military", label: "Military Rating", score: military },
      { key: "economy", label: "Economic Rating", score: economy },
      { key: "stability", label: "Political Stability", score: stability },
      { key: "culture", label: "Cultural Influence", score: culture },
      { key: "diplomacy", label: "Diplomatic Reputation", score: diplomacy },
    ];
  }

  window.KingdomRating = {
    calculate: calculateRatings,
  };
})(window);
