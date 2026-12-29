/**
 * DRAGON RNG — Fictional RPG Dragon Abilities Engine
 * Generates all 10 draconic ability categories consistent with species,
 * primary/secondary elements, rarity, and age.
 */
(function (window) {
  "use strict";

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  const PRIMARY_MOVES = [
    { name: "Sky-Rending Claw Sweep", desc: "Unleashes a sweeping kinetic arc infused with draconic force." },
    { name: "Sovereign Wing-Gale", desc: "Beats massive wings to launch a pressurized shockwave across the field." },
    { name: "Crest-Charge Fang Strike", desc: "Lunges forward with pinpoint momentum to shatter defensive stances." },
    { name: "Horizon Tail-Lash", desc: "Sweeps the arena in a wide crescent arc that disrupts flanking foes." },
  ];

  const SECONDARY_MOVES = [
    { name: "Runic Roar", desc: "Emits a resonant draconic cry that rattles enemy concentration and boosts allies." },
    { name: "Scale-Pulse Wave", desc: "Discharges stored elemental resonance outward in a protective ring." },
    { name: "Aerial Feint", desc: "Shifts altitude instantaneously to reposition above hostile formations." },
    { name: "Ley-Line Siphon", desc: "Draws ambient energy from surrounding terrain to recharge breath reserves." },
  ];

  const PASSIVES = [
    { name: "Draconic Sovereignty", desc: "Grants heightened composure and resistance against fear or illusion effects." },
    { name: "Elemental Scale-Weave", desc: "Passively absorbs ambient elemental energy matching its primary affinity." },
    { name: "Sky-Chart Vision", desc: "Perceives terrain elevation, hidden ruins, and thermal trails from miles above." },
    { name: "Elder Equilibrium", desc: "Steadily restores stamina and poise between prolonged engagements." },
  ];

  const SPECIALS = [
    { name: "Tempest Domain", desc: "Temporarily alters local weather and lighting to favor its primary element." },
    { name: "Prism Barrier", desc: "Summons orbiting shards of condensed energy that deflect incoming projectiles." },
    { name: "Echoing Sky-Mark", desc: "Brands the battlefield with luminous glyphs that amplify follow-up breath attacks." },
    { name: "Astral Resonance", desc: "Synchronizes wings, horns, and breath into a brief burst of peak agility." },
  ];

  const ULTIMATES = [
    { name: "Cataclysm of the First Sky", desc: "Ascends above the cloud deck before releasing a sweeping horizon-wide elemental cascade." },
    { name: "Starless Sovereign Nova", desc: "Channels every reserve of ancient magic into a luminous radial storm of pure affinity." },
    { name: "Crown of the Turning Epoch", desc: "Reshapes the surrounding arena with towering elemental pillars and resonant shockwaves." },
    { name: "Genesis Wing-Eclipse", desc: "Blankets the skyline in its elemental aura, unleashing an unforgettable signature finale." },
  ];

  const DEFENSIVE_TRAITS = [
    "Layered Elder-Scale Plating that deflects glancing physical impacts",
    "Elemental Mantle Shield that dampens matching affinity damage",
    "Crystalline Wing-Guard capable of folding cleanly around vital organs",
    "Regenerative Breath-Gland Equilibrium that stabilizes fatigue rapidly",
  ];

  const EVOLUTIONS = [
    "Dual-Resonance Awakening: scales subtly shift pattern when channeling secondary affinity",
    "Apex Molt Adaptation: each century-long molt hardens horn crowns and wing joints",
    "Astral Memory Lineage: retains ancestral flight-paths etched into its instincts",
    "Harmonic Roar Evolution: can communicate telepathically across entire mountain ranges",
  ];

  function generateAbilities(speciesObj, elemBundle, rarityObj, ageObj) {
    const pri = elemBundle.primary;
    const sec = elemBundle.secondary;
    const pMove = pick(PRIMARY_MOVES);
    const sMove = pick(SECONDARY_MOVES);
    const pas = pick(PASSIVES);
    const spc = pick(SPECIALS);
    const ult = pick(ULTIMATES);

    return {
      primary: { name: `${pri.name} ${pMove.name}`, desc: pMove.desc },
      secondary: { name: sec ? `${sec.name} ${sMove.name}` : sMove.name, desc: sMove.desc },
      passive: { name: pas.name, desc: pas.desc },
      breath: {
        name: sec ? `${pri.breath} (${sec.name}-Infused)` : pri.breath,
        desc: `Channels concentrated ${elemBundle.label.toLowerCase()} breath energy across a sweeping arc.`,
      },
      special: { name: `${pri.name} ${spc.name}`, desc: spc.desc },
      ultimate: {
        name: rarityObj.tier >= 5 || ageObj.name === "Primordial" ? `Mythic ${ult.name}` : ult.name,
        desc: ult.desc,
      },
      defensiveTrait: pick(DEFENSIVE_TRAITS),
      movementAbility: speciesObj.move,
      uniqueEvolutionTrait: pick(EVOLUTIONS),
      weakness: `${pri.weakness} (extended exposure reduces elemental output)`,
    };
  }

  window.DragonAbilities = {
    generateAbilities,
  };
})(window);
