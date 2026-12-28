/**
 * CLASS RNG — Rarity Probability System
 * Exact distribution:
 *   Common: 40% | Uncommon: 25% | Rare: 16% | Epic: 10%
 *   Legendary: 5% | Mythic: 3% | Divine: 1%  (Total = 100%)
 */
(function (window) {
  "use strict";

  const RARITIES = [
    { id: "common", name: "Common", chance: 40, bonus: 0, titlePrefix: "", cssClass: "rarity-common", color: "#B8B8B8", note: "A dependable adventurer ready to earn their legend." },
    { id: "uncommon", name: "Uncommon", chance: 25, bonus: 2, titlePrefix: "Trained", cssClass: "rarity-uncommon", color: "#79B88C", note: "Shows sharper discipline than most ordinary recruits." },
    { id: "rare", name: "Rare", chance: 16, bonus: 4, titlePrefix: "Renowned", cssClass: "rarity-rare", color: "#5CA4D9", note: "Whispered about across guild halls for standout talent." },
    { id: "epic", name: "Epic", chance: 10, bonus: 6, titlePrefix: "Exalted", cssClass: "rarity-epic", color: "#9B6FD4", note: "Bears a rare spark capable of turning entire battles." },
    { id: "legendary", name: "Legendary", chance: 5, bonus: 8, titlePrefix: "Fabled", cssClass: "rarity-legendary", color: "#E2C46D", note: "A figure whose deeds are destined for tavern ballads." },
    { id: "mythic", name: "Mythic", chance: 3, bonus: 10, titlePrefix: "Mythic", cssClass: "rarity-mythic", color: "#E06A4B", note: "Echoes a power thought lost to forgotten ages." },
    { id: "divine", name: "Divine", chance: 1, bonus: 12, titlePrefix: "Ascendant", cssClass: "rarity-divine", color: "#F5E4A8", note: "Touched by starless providence—exceedingly rare." },
  ];

  function rollRarity() {
    const roll = Math.random() * 100;
    let cumulative = 0;
    for (let i = 0; i < RARITIES.length; i += 1) {
      cumulative += RARITIES[i].chance;
      if (roll < cumulative) {
        return RARITIES[i];
      }
    }
    return RARITIES[0];
  }

  window.ClassRngRarity = {
    table: RARITIES,
    roll: rollRarity,
  };
})(window);
