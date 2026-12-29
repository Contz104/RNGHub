/**
 * VTUBER RNG — Neutral Side-by-Side VTuber Profile Comparison
 * Compares 10 creative dimensions, highlighting similarities and differences
 * without declaring a universal winner.
 */
(function (window) {
  "use strict";

  function compareVtubers(vA, vB) {
    if (!vA || !vB) return null;

    const rows = [
      { label: "VTuber Name", a: `${vA.identity.vtuberName} (${vA.identity.stageName})`, b: `${vB.identity.vtuberName} (${vB.identity.stageName})` },
      { label: "Archetype", a: `${vA.identity.archetype} · ${vA.identity.rarity.name}`, b: `${vB.identity.archetype} · ${vB.identity.rarity.name}` },
      { label: "Appearance Theme", a: `${vA.avatar.outfitTheme} (${vA.avatar.colourPalette.name})`, b: `${vB.avatar.outfitTheme} (${vB.avatar.colourPalette.name})` },
      { label: "Personality", a: `${vA.personality.mainPersonality} (${vA.personality.energyLevel})`, b: `${vB.personality.mainPersonality} (${vB.personality.energyLevel})` },
      { label: "Streaming Category", a: `${vA.streaming.mainCategory} / ${vA.streaming.secondaryCategory}`, b: `${vB.streaming.mainCategory} / ${vB.streaming.secondaryCategory}` },
      { label: "Channel Branding", a: `${vA.branding.channelName} (${vA.branding.brandTheme})`, b: `${vB.branding.channelName} (${vB.branding.brandTheme})` },
      { label: "Community Identity", a: vA.branding.communityName, b: vB.branding.communityName },
      { label: "Content Style", a: vA.streaming.streamingPersonality, b: vB.streaming.streamingPersonality },
      { label: "Lore Theme", a: `${vA.lore.originWorld} — ${vA.lore.loreTheme}`, b: `${vB.lore.originWorld} — ${vB.lore.loreTheme}` },
      { label: "Growth Progression", a: vA.debut.growthMilestone.name, b: vB.debut.growthMilestone.name },
    ];

    const similarities = [];
    const differences = [];

    if (vA.identity.archetype === vB.identity.archetype) {
      similarities.push(`Both share the ${vA.identity.archetype} VTuber archetype.`);
    } else {
      differences.push(`Contrasting archetypes: ${vA.identity.archetype} vs ${vB.identity.archetype}.`);
    }

    if (vA.streaming.mainCategory === vB.streaming.mainCategory) {
      similarities.push(`Both focus on ${vA.streaming.mainCategory} as their main content category.`);
    } else {
      differences.push(`Different primary content niches: ${vA.streaming.mainCategory} vs ${vB.streaming.mainCategory}.`);
    }

    if (vA.personality.mainPersonality === vB.personality.mainPersonality) {
      similarities.push(`Both bring a ${vA.personality.mainPersonality} hosting energy to their broadcasts.`);
    } else {
      differences.push(`Complementary hosting personalities: ${vA.personality.mainPersonality} vs ${vB.personality.mainPersonality}.`);
    }

    if (vA.lore.originWorld === vB.lore.originWorld) {
      similarities.push(`Both originate from the ${vA.lore.originWorld} setting.`);
    } else {
      differences.push(`Distinct lore origins: ${vA.lore.originWorld} vs ${vB.lore.originWorld}.`);
    }

    if (similarities.length === 0) {
      similarities.push("Both are original fictional virtual creators with cohesive visual branding and strong collab potential.");
    }

    const note =
      "No universal winner—each virtual creator offers a unique creative identity, community vibe, and collaborative spark.";

    return {
      vA,
      vB,
      rows,
      similarities,
      differences,
      note,
    };
  }

  window.VtuberComparison = {
    compareVtubers,
  };
})(window);
