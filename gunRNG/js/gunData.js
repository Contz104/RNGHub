/**
 * GUN RNG — Purely Fictional Sci-Fi & Fantasy RPG Energy Equipment Datasets
 * Folder: gunRNG/ | Developer: CONTZ104 | Studio: STARLESS STUDIO
 * Strictly imaginary energy-based RPG gear; zero real-world firearm specs or instructions.
 */
(function (window) {
  "use strict";

  // 9 Weighted Rarities (strictly 100% total)
  const RARITIES = [
    { name: "Common", chance: 30, tier: 1, color: "#94A3B8", border: "#64748B", badgeBg: "#1A1E2A", statMult: 0.85, aura: "clean utility energy sheen" },
    { name: "Uncommon", chance: 21, tier: 2, color: "#4ADE80", border: "#22C55E", badgeBg: "#0F291B", statMult: 0.93, aura: "crisp emerald conduit glow" },
    { name: "Rare", chance: 15, tier: 3, color: "#38BDF8", border: "#0EA5E9", badgeBg: "#0E2238", statMult: 1.02, aura: "luminous sapphire pulse trim" },
    { name: "Epic", chance: 11, tier: 4, color: "#C084FC", border: "#A855F7", badgeBg: "#241338", statMult: 1.12, aura: "royal violet harmonic rings" },
    { name: "Legendary", chance: 8, tier: 5, color: "#D4AF37", border: "#F5D76E", badgeBg: "#2D2410", statMult: 1.22, aura: "sovereign gilded arcane-tech halo" },
    { name: "Mythic", chance: 6, tier: 6, color: "#FB7185", border: "#F43F5E", badgeBg: "#33101D", statMult: 1.32, aura: "crimson-gold stellar surge" },
    { name: "Ancient", chance: 4, tier: 7, color: "#F59E0B", border: "#FBBF24", badgeBg: "#2E1C0A", statMult: 1.4, aura: "primordial relic resonance" },
    { name: "Celestial", chance: 3, tier: 8, color: "#FFF7D6", border: "#F5D76E", badgeBg: "#352C16", statMult: 1.48, aura: "radiant constellation brilliance" },
    { name: "Transcendent", chance: 2, tier: 9, color: "#E9D5FF", border: "#C084FC", badgeBg: "#261436", statMult: 1.56, aura: "prismatic astral phase refraction" },
  ];

  // 10 Independent Fictional Power Ranks (strictly 100% total)
  const RANKS = [
    { name: "F Rank", chance: 14, level: 1, color: "#94A3B8", statBase: 26 },
    { name: "E Rank", chance: 16, level: 2, color: "#A3E635", statBase: 36 },
    { name: "D Rank", chance: 16, level: 3, color: "#4ADE80", statBase: 46 },
    { name: "C Rank", chance: 14, level: 4, color: "#38BDF8", statBase: 56 },
    { name: "B Rank", chance: 12, level: 5, color: "#818CF8", statBase: 66 },
    { name: "A Rank", chance: 9, level: 6, color: "#C084FC", statBase: 76 },
    { name: "S Rank", chance: 7, level: 7, color: "#D4AF37", statBase: 85 },
    { name: "SS Rank", chance: 5, level: 8, color: "#FB7185", statBase: 93 },
    { name: "SSS Rank", chance: 4, level: 9, color: "#F5D76E", statBase: 99 },
    { name: "EX Rank", chance: 3, level: 10, color: "#FFF7D6", statBase: 105 },
  ];

  // 17 Fictional Equipment Categories across 4 RPG Classes
  const CATEGORIES = [
    // Light Equipment
    { name: "Energy Pistol", group: "Light Equipment", rangeClass: "Close – Medium", cls: "Agile Handheld Emitter", bias: { control: 14, stability: 10, energyPower: -4 } },
    { name: "Arcane Blaster", group: "Light Equipment", rangeClass: "Close – Medium", cls: "Rune-Focused Caster", bias: { specialEffect: 14, control: 10 } },
    { name: "Crystal Sidearm", group: "Light Equipment", rangeClass: "Close – Medium", cls: "Prismatic Crystal Wand-Emitter", bias: { stability: 12, specialEffect: 10, durability: 6 } },
    { name: "Plasma Caster", group: "Light Equipment", rangeClass: "Medium", cls: "Compact Ion-Arc Caster", bias: { energyPower: 10, control: 8 } },
    // Medium Equipment
    { name: "Energy Rifle", group: "Medium Equipment", rangeClass: "Medium – Long", cls: "Balanced Beam Projector", bias: { stability: 12, energyPower: 10, control: 8 } },
    { name: "Elemental Projector", group: "Medium Equipment", rangeClass: "Medium", cls: "Elemental Stream Channeler", bias: { specialEffect: 16, energyPower: 8 } },
    { name: "Pulse Blaster", group: "Medium Equipment", rangeClass: "Medium", cls: "Harmonic Wave Emitter", bias: { control: 12, stability: 10, energyPower: 6 } },
    { name: "Arcane Repeater", group: "Medium Equipment", rangeClass: "Medium – Long", cls: "Glyph-Cycled Spell Projector", bias: { specialEffect: 12, control: 10, durability: 6 } },
    // Heavy Equipment
    { name: "Plasma Cannon", group: "Heavy Equipment", rangeClass: "Long", cls: "Heavy Star-Core Projector", bias: { energyPower: 20, durability: 10, control: -8 } },
    { name: "Void Launcher", group: "Heavy Equipment", rangeClass: "Long", cls: "Gravity-Orb Rift Emitter", bias: { energyPower: 18, specialEffect: 16, control: -10 } },
    { name: "Crystal Cannon", group: "Heavy Equipment", rangeClass: "Long – Extreme", cls: "Prism-Focus Heavy Beam", bias: { energyPower: 16, stability: 12, control: -6 } },
    { name: "Gravity Emitter", group: "Heavy Equipment", rangeClass: "Medium – Long", cls: "Kinetic Field Projector", bias: { specialEffect: 18, durability: 12, control: -4 } },
    // Special Equipment
    { name: "Ancient Relic Gun", group: "Special Equipment", rangeClass: "Long", cls: "Precursor Aether Artifact", bias: { specialEffect: 18, energyPower: 14, durability: 12 } },
    { name: "Experimental Device", group: "Special Equipment", rangeClass: "Variable", cls: "Prototype Flux Apparatus", bias: { specialEffect: 22, energyPower: 12, stability: -10 } },
    { name: "Legendary Energy Weapon", group: "Special Equipment", rangeClass: "Long – Extreme", cls: "Mythic Sovereign Projector", bias: { energyPower: 16, specialEffect: 16, durability: 12 } },
    { name: "Dimensional Blaster", group: "Special Equipment", rangeClass: "Extreme", cls: "Rift-Weave Horizon Emitter", bias: { specialEffect: 20, energyPower: 14, control: -4 } },
    { name: "Celestial Projector", group: "Special Equipment", rangeClass: "Extreme", cls: "Starlight Constellation Emitter", bias: { energyPower: 16, stability: 14, specialEffect: 16 } },
  ];

  // 14 Fictional Energy Types
  const ENERGIES = [
    { name: "Plasma", color: "#F472B6", visual: "glowing magenta-gold ion ribbons", source: "Miniature Star-Core Condenser", prop: "Radiates intense luminous arcs across shield barriers" },
    { name: "Arcane", color: "#C084FC", visual: "orbiting violet glyph halos", source: "Inscribed Mana Crystal Matrix", prop: "Harmonizes effortlessly with spellcaster buffs" },
    { name: "Crystal", color: "#67E8F9", visual: "refracting cyan diamond shards", source: "Singing Quartz Resonator Core", prop: "Splits beams cleanly across prismatic angles" },
    { name: "Void", color: "#A855F7", visual: "starless indigo refraction waves", source: "Contained Abyssal Echo Cell", prop: "Dampens opposing energy barriers on contact" },
    { name: "Solar", color: "#F5D76E", visual: "warm golden dawn beams", source: "Helios Photonic Collector", prop: "Illuminates dark zones and empowers radiant effects" },
    { name: "Lunar", color: "#CBD5E1", visual: "silvery-blue crescent mist pulses", source: "Moonstone Tidal Prism", prop: "Flows smoothly with calm stability and low energy drift" },
    { name: "Lightning", color: "#FACC15", visual: "crackling golden-cyan static arcs", source: "Storm-Spire Capacitor Coil", prop: "Chains swift visual jolts between nearby targets" },
    { name: "Frost", color: "#7DD3FC", visual: "glittering glacial diamond mist", source: "Cryo-Crystal Heart Chamber", prop: "Chills target movement and stabilizes core warmth" },
    { name: "Flame", color: "#F97316", visual: "ember-trailed solar flares", source: "Ignis Salamander Rune-Core", prop: "Leaves lingering ember trails in fantasy combat" },
    { name: "Gravity", color: "#818CF8", visual: "bending violet concentric rings", source: "Aether Pendulum Gyro-Core", prop: "Gently pulls or pushes abstract RPG targets across tiles" },
    { name: "Quantum", color: "#22D3EE", visual: "flickering pixel phase echoes", source: "Probability Lattice Cube", prop: "Occasionally triggers bonus echo-waves in RPG turns" },
    { name: "Celestial", color: "#FDE68A", visual: "constellation threads and starlight", source: "Astrolabe Star-Fragment", prop: "Channels radiant sky energy that inspires allies" },
    { name: "Shadow", color: "#7C3AED", visual: "velvet twilight smoke trails", source: "Umbral Eclipse Stone", prop: "Masks visual origin lines amid dim environments" },
    { name: "Pure Energy", color: "#E2E8F0", visual: "crisp silver-white kinetic beams", source: "Balanced Aether Dynamo", prop: "Delivers steady universal output without elemental backlash" },
  ];

  // 10 Fictional RPG Ability Categories
  const ABILITY_CATEGORIES = [
    { name: "Burst", cd: "Short (2 Turns)", rpg: "Releases a rapid triple-pulse wave of fictional energy motes." },
    { name: "Beam", cd: "Medium (3 Turns)", rpg: "Projects a steady luminous line of elemental energy across the arena." },
    { name: "Energy Wave", cd: "Medium (3 Turns)", rpg: "Sweeps a wide crescent arc of light that clears illusion fog." },
    { name: "Area Effect", cd: "Long (4 Turns)", rpg: "Creates a glowing circular rune field pulsing for 2 RPG rounds." },
    { name: "Shield", cd: "Medium (3 Turns)", rpg: "Deploys a hexagonal holographic energy barrier in front of the wielder." },
    { name: "Summoning", cd: "Long (5 Turns)", rpg: "Materializes a miniature hovering energy familiar that assists allies." },
    { name: "Elemental", cd: "Medium (3 Turns)", rpg: "Infuses the next RPG action with heightened elemental resonance." },
    { name: "Transformation", cd: "Long (5 Turns)", rpg: "Unfolds decorative emitter fins into an overcharged winged halo form." },
    { name: "Support", cd: "Medium (3 Turns)", rpg: "Projects a harmonic beacon restoring party stamina and focus." },
    { name: "Ultimate", cd: "Signature Charge", rpg: "Channels the full core into a dazzling horizon-spanning celestial crescendo." },
  ];

  const MANUFACTURERS = [
    "Starless Foundry Guild", "Aurelian Astrolabe Works", "Nebula Crystal Artificers",
    "Chrono-Spire Workshop", "Luminous Horizon Syndicate", "Elder Rune-Smith Collective",
    "Vesper Orbital Atelier", "Ancient Precursor Vaults",
  ];

  const TECH_LEVELS = [
    "Arcane-Crafted Relic", "Clockwork Aether-Tech", "Crystalline Resonance Tier",
    "Starfaring Sci-Fantasy", "Quantum Horizon Prototype", "Transcendent Precursor Era",
  ];

  const THEMES = [
    "Obsidian & Gilded Filigree", "Starlight Astrolabe", "Crystalline Cathedral",
    "Nebula Horizon Sleek", "Ancient Runebound Bronze", "Twilight Prism-Core",
  ];

  const COLOURS = [
    "Obsidian Black", "Muted Gold", "Royal Violet", "Astral Indigo",
    "Prismatic Cyan", "Ivory Pearl", "Crimson Ember", "Burnished Silver",
  ];

  const PREFIXES = [
    "Aurelian", "Astral", "Cinder", "Chrono", "Eclipse", "Gilded", "Harmonic",
    "Hyper", "Luminous", "Nebula", "Obsidian", "Prism", "Quantum", "Radiant",
    "Runebound", "Solar", "Starless", "Tempest", "Twilight", "Void",
  ];

  const CORES = [
    "Aegis", "Arc", "Beacon", "Caller", "Catalyst", "Crest", "Dynamo", "Echo",
    "Emitter", "Focus", "Herald", "Horizon", "Lance", "Loom", "Nova", "Orrery",
    "Prism", "Pulse", "Resonator", "Sovereign", "Spire", "Vanguard",
  ];

  const CUSTOM_DATA = {
    bodyDesigns: ["Sleek Swept Crescent Shell", "Segmented Floating Crystal Plates", "Articulated Gilded Filigree Frame", "Faceted Hexagonal Prism Housing"],
    coreStyles: ["Spinning Miniature Astrolabe Sphere", "Levitating Diamond-Cut Energy Gem", "Twin Orbiting Plasma Rings", "Glowing Starlight Vial"],
    materials: ["Starforged Mythril-Ceramic", "Obsidian Glass-Alloy", "Gilded Celestial Bronze", "Iridescent Moonstone Shell"],
    patterns: ["Constellation Star-Chart Etching", "Geometric Arcane Hex-Lattice", "Flowing Gold Leaf Filigree", "Shimmering Wave-Harmonic Grooves"],
    lightEffects: ["Soft Pulsing Breath-Glow", "Orbiting Pixel Spark Motes", "Prismatic Edge Shimmer", "Synchronized Rhythm Halo"],
    emblems: ["Crescent Moon Crest", "Starless Compass Rose", "Winged Prism Sigil", "Golden Astrolabe Ring", "Radiant Crown Mark"],
    auras: ["Drifting Golden Stardust", "Translucent Violet Rune Mist", "Crisp Cyan Lattice Shimmer", "Warm Solar Halo"],
    upgrades: ["Floating Fin Stabilizers", "Holographic Crest Display", "Crystalline Winged Guard", "Luminous Energy Ribbon Trail"],
    cosmeticEffects: ["Plays a soft musical chime when equipped", "Leaves harmless fading star-trails in motion", "Shifts highlight hue slightly between day and night scenes", "Projects a tiny floating holographic emblem when idle"],
  };

  const STRENGTHS = [
    "High energy efficiency and smooth RPG turn reliability",
    "Clean harmonic focus that resists elemental interference",
    "Impressive synergy with arcane and sci-fi support buffs",
    "Resilient casing built for long frontier expeditions",
  ];

  const WEAKNESSES = [
    "Extended overdrive requires a brief cooling rest window",
    "Dampened slightly inside null-energy anomaly zones",
    "Bright luminous aura reduces stealth in dark corridors",
    "Requires attuned energy crystal calibration after heavy use",
  ];

  const LIMITATIONS = [
    "Purely fictional RPG energy device governed by cooldown cycles",
    "Cannot sustain Ultimate-tier projection continuously without recharge",
    "Attunes to one wielder's resonance signature at a time",
  ];

  window.GunData = {
    RARITIES,
    RANKS,
    CATEGORIES,
    ENERGIES,
    ABILITY_CATEGORIES,
    MANUFACTURERS,
    TECH_LEVELS,
    THEMES,
    COLOURS,
    PREFIXES,
    CORES,
    CUSTOM_DATA,
    STRENGTHS,
    WEAKNESSES,
    LIMITATIONS,
  };
})(window);
