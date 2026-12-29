/**
 * BOSS RNG — Fantasy RPG Boss, Ability, Phase, Arena, Encounter & Relationship Datasets
 * Generator #17 | Phase 19 | Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window) {
  "use strict";

  // 8 Weighted Rarities (strictly 100% total)
  const RARITIES = [
    { name: "Common", chance: 34, tier: 1, color: "#94A3B8", border: "#64748B", badgeBg: "#1A1E2A", statMult: 0.9, aura: "grim iron-bound presence" },
    { name: "Uncommon", chance: 22, tier: 2, color: "#4ADE80", border: "#22C55E", badgeBg: "#0F291B", statMult: 0.98, aura: "sharp emerald battle sheen" },
    { name: "Rare", chance: 15, tier: 3, color: "#38BDF8", border: "#0EA5E9", badgeBg: "#0E2238", statMult: 1.06, aura: "crackling sapphire sovereign halo" },
    { name: "Epic", chance: 11, tier: 4, color: "#C084FC", border: "#A855F7", badgeBg: "#241338", statMult: 1.15, aura: "royal amethyst storm-cloak" },
    { name: "Legendary", chance: 8, tier: 5, color: "#D4AF37", border: "#F5D76E", badgeBg: "#2D2410", statMult: 1.25, aura: "blazing gilded crest of legend" },
    { name: "Mythical", chance: 5, tier: 6, color: "#FB7185", border: "#F43F5E", badgeBg: "#33101D", statMult: 1.35, aura: "crimson-gold eclipse radiance" },
    { name: "Ancient", chance: 3, tier: 7, color: "#F59E0B", border: "#FBBF24", badgeBg: "#2E1C0A", statMult: 1.44, aura: "primordial bronze relic resonance" },
    { name: "Unknown", chance: 2, tier: 8, color: "#E9D5FF", border: "#C084FC", badgeBg: "#261436", statMult: 1.52, aura: "eldritch prismatic distortion" },
  ];

  // 9 Independent Threat Ranks (strictly 100% total)
  const RANKS = [
    { name: "Rank F", chance: 15, level: 1, color: "#94A3B8", abilityCount: 2, phaseMax: 1, baseLvl: 12, statBase: 45 },
    { name: "Rank E", chance: 18, level: 2, color: "#A3E635", abilityCount: 2, phaseMax: 2, baseLvl: 22, statBase: 55 },
    { name: "Rank D", chance: 18, level: 3, color: "#4ADE80", abilityCount: 3, phaseMax: 2, baseLvl: 34, statBase: 65 },
    { name: "Rank C", chance: 15, level: 4, color: "#38BDF8", abilityCount: 3, phaseMax: 2, baseLvl: 46, statBase: 76 },
    { name: "Rank B", chance: 12, level: 5, color: "#818CF8", abilityCount: 4, phaseMax: 3, baseLvl: 58, statBase: 86 },
    { name: "Rank A", chance: 9, level: 6, color: "#C084FC", abilityCount: 4, phaseMax: 3, baseLvl: 72, statBase: 98 },
    { name: "Rank S", chance: 6, level: 7, color: "#D4AF37", abilityCount: 5, phaseMax: 4, baseLvl: 85, statBase: 112 },
    { name: "Rank SS", chance: 4, level: 8, color: "#FB7185", abilityCount: 5, phaseMax: 4, baseLvl: 95, statBase: 126 },
    { name: "Rank EX", chance: 3, level: 9, color: "#FFF7D6", abilityCount: 6, phaseMax: 4, baseLvl: 100, statBase: 140 },
  ];

  // 10 Core Boss Types (extensible)
  const BOSS_TYPES = [
    { name: "Mini-Boss", cls: "Vanguard Enforcer", hpScale: 0.75, phaseBias: 1, lootTier: "Uncommon Frontier Relics" },
    { name: "Dungeon Boss", cls: "Sanctum Floor Warden", hpScale: 1.0, phaseBias: 2, lootTier: "Dungeon Vault Armaments" },
    { name: "Field Boss", cls: "Roaming Region Sovereign", hpScale: 1.15, phaseBias: 2, lootTier: "Wilderness Trophy Gear" },
    { name: "Guardian Boss", cls: "Oathbound Relic Sentinel", hpScale: 1.2, phaseBias: 3, lootTier: "Blessed Guardian Crest" },
    { name: "Ancient Boss", cls: "Awakened First-Age Titan", hpScale: 1.35, phaseBias: 3, lootTier: "Primordial Epoch Artifacts" },
    { name: "Legendary Boss", cls: "Fabled Epic Adversary", hpScale: 1.45, phaseBias: 3, lootTier: "Legendary Mythic Regalia" },
    { name: "Raid Boss", cls: "Multi-Party Colossal Sovereign", hpScale: 1.7, phaseBias: 4, lootTier: "Grand Raid Treasury Cache" },
    { name: "World Boss", cls: "Horizon-Spanning Calamity", hpScale: 1.85, phaseBias: 4, lootTier: "World-Forged Sovereign Crown" },
    { name: "Secret Boss", cls: "Hidden Optional Enigma", hpScale: 1.55, phaseBias: 3, lootTier: "Enigmatic Hidden Grimoire" },
    { name: "Final Boss", cls: "Apex Storyline Climax Entity", hpScale: 2.0, phaseBias: 4, lootTier: "Crown of the Turning Age" },
  ];

  const SPECIES = [
    "Fallen Obsidian Knight", "Elder Astral Dragon", "Clockwork Colossus", "Abyssal Tide-Leviathan",
    "Crystalline Arch-Lich", "Primordial Forest Warden", "Shattered-Crown Monarch", "Void-Forged Automaton",
    "Eclipse Seraph Construct", "Volcanic Stone Behemoth", "Spectral Sand Sovereign", "Storm-Crowned Hydra",
  ];

  const SIZES = ["Human-Sized Sovereign", "Towering (4–7m)", "Giant (10–18m)", "Colossal (25–50m)", "Horizon-Spanning Titan"];

  const ELEMENTS = [
    { name: "Fire", color: "#F97316", weak: "Ice / Water", resist: "Fire & Heat", hazard: "Searing Ember Tiles" },
    { name: "Ice", color: "#7DD3FC", weak: "Fire / Lightning", resist: "Frost & Slow", hazard: "Slick Glacial Rime Zones" },
    { name: "Lightning", color: "#FACC15", weak: "Earth / Grounding", resist: "Shock & Paralysis", hazard: "Arcing Storm Pylons" },
    { name: "Shadow", color: "#8B5CF6", weak: "Light / Radiant", resist: "Darkness & Fear", hazard: "Shifting Eclipse Fog" },
    { name: "Light", color: "#FDE68A", weak: "Shadow / Void", resist: "Blinding & Illusion", hazard: "Refracting Solar Mirrors" },
    { name: "Arcane", color: "#C084FC", weak: "Void / Null-Mana", resist: "Raw Spellcraft", hazard: "Unstable Ley-Line Circles" },
    { name: "Void", color: "#A855F7", weak: "Celestial Light", resist: "Gravity & Space", hazard: "Drifting Gravity Wells" },
    { name: "Earth", color: "#D97706", weak: "Wind / Nature", resist: "Physical Impact", hazard: "Falling Pillar Debris" },
    { name: "Water", color: "#38BDF8", weak: "Lightning / Frost", resist: "Fire & Pushback", hazard: "Surging Tidal Currents" },
    { name: "Crystal", color: "#67E8F9", weak: "Sonic / Blunt Force", resist: "Elemental Beams", hazard: "Resonant Prism Spires" },
    { name: "Nature", color: "#4ADE80", weak: "Fire / Frost", resist: "Poison & Mire", hazard: "Snaring Root Vines" },
    { name: "Time", color: "#F5D76E", weak: "Spatial Distortion", resist: "Haste & Stasis", hazard: "Chrono-Slow Pendulum Fields" },
  ];

  // 9 Ability Categories
  const ABILITY_CATEGORIES = [
    { name: "Physical", cd: "Short (1–2 Turns)", hint: "Time a side-step dodge or raise a sturdy shield guard during the wind-up." },
    { name: "Elemental", cd: "Medium (3 Turns)", hint: "Reposition behind terrain pillars or equip matching elemental resistance." },
    { name: "Magical", cd: "Medium (3 Turns)", hint: "Interrupt the glowing floor sigil before the incantation ring completes." },
    { name: "Defensive", cd: "Medium (4 Turns)", hint: "Focus stagger effects or opposing elemental spells to crack the ward." },
    { name: "Summoning", cd: "Long (5 Turns)", hint: "Clear summoned minions quickly before they empower the boss's next attack." },
    { name: "Transformation", cd: "Phase Trigger", hint: "Observe the new attack cadence carefully before committing heavy bursts." },
    { name: "Support", cd: "Medium (4 Turns)", hint: "Dispel buffing aura pylons or redirect boss attention across the arena." },
    { name: "Ultimate", cd: "Long (Signature Charge)", hint: "Seek safe glowing sanctuary zones or trigger party-wide defensive wards." },
    { name: "Passive", cd: "Always Active", hint: "Adapt your party loadout and positioning to work cleanly around this rule." },
  ];

  const ABILITY_NAMES = {
    prefixes: ["Aurelian", "Ashen", "Astral", "Cataclysm", "Cinder", "Eclipse", "Elder", "Gilded", "Hollow", "Obsidian", "Prism", "Runic", "Sovereign", "Starless", "Tempest"],
    nouns: ["Aegis", "Barrage", "Breaker", "Cascade", "Cleave", "Domain", "Edict", "Gale", "Lament", "Nova", "Oath", "Pulse", "Reckoning", "Seal", "Vortex"],
  };

  const PHASE_TEMPLATES = [
    { title: "The Sleeping Guardian", desc: "Tests challengers with measured, rhythmic strikes while surveying their resolve.", vis: "Ancient armor plates creak awake as pale runes ignite along the shoulders.", beh: "Defensive and methodical; telegraphs heavy swings cleanly.", mod: "1.0x Baseline Pace", mech: "Sanctuary Pillars remain intact and provide clean shelter." },
    { title: "Awakened Fury", desc: "Shatters its restraint, chaining sweeping elemental waves across the battlefield.", vis: "Outer shell fractures to reveal a glowing core radiating luminous sparks.", beh: "Faster combos with sweeping gap-closers and arena-wide pulses.", mod: "1.25x Tempo & Power", mech: "Arena floor rings pulse periodically, rewarding agile repositioning." },
    { title: "Ancient Revelation", desc: "Calls upon forgotten sealcraft and summons echoing spectral silhouettes.", vis: "Twin orbiting rune halos crown the boss as the sky shifts to deep eclipse violet.", beh: "Tactical spell-weaving paired with periodic defensive shields.", mod: "1.45x Complexity", mech: "Interactive arena crystals must be attuned to shatter temporary invulnerability." },
    { title: "Final Ascension", desc: "Unleashes its full mythical majesty in a climactic high-stakes finale.", vis: "Ascends into a radiant gilded-and-void silhouette floating above the shattered throne.", beh: "Relentless alternating elemental crescendos interspersed with brief recovery windows.", mod: "1.7x Climax Intensity", mech: "All arena mechanics harmonize; victory comes from mastering every prior telegraph." },
  ];

  const ARENAS = [
    { name: "Forgotten Throne", env: "Shattered Royal Keep", theme: "Gilded Ruin & Drifting Ash", terrain: "Circular marble dais ringed by six cracked obsidian columns", atmo: "Golden twilight rays slicing through collapsed vault arches", objects: "Cracked Marble Pillars & Ancient Brazier Sconces", mech: "Lighting all 3 braziers weakens the boss's shadow armor for 2 rounds.", palette: { bg: "#110C1A", floor: "#221933", accent: "#D4AF37", hazard: "#F97316", obj: "#60A5FA" } },
    { name: "Eclipse Cathedral", env: "High-Altitude Sanctuary", theme: "Astral Twilight & Stained Prism-Glass", terrain: "Long terraced nave opening into an octagonal moonlit rotunda", atmo: "Violet eclipse light casting shifting geometric patterns across stone", objects: "Resonant Prism Mirrors & Hanging Bell Pendulums", mech: "Striking a Resonant Bell disrupts channeled arcane castings.", palette: { bg: "#0B0816", floor: "#1D1536", accent: "#C084FC", hazard: "#A855F7", obj: "#F5D76E" } },
    { name: "Abyssal Core", env: "Subterranean Rift Cavern", theme: "Deep Void & Floating Basalt", terrain: "Three suspended obsidian platforms joined by luminous energy bridges", atmo: "Silent humming void beneath floating amber crystal clusters", objects: "Gravity Anchor Pylons & Floating Crystal Shards", mech: "Activating Anchor Pylons stabilizes floating bridges during knockback waves.", palette: { bg: "#070612", floor: "#17142C", accent: "#818CF8", hazard: "#F43F5E", obj: "#38BDF8" } },
    { name: "Crystal Wasteland", env: "Prismatic Mineral Basin", theme: "Refractive Quartz & Starlight", terrain: "Wide hexagonal crystal flats bordered by towering amethyst spires", atmo: "Crisp wind chiming softly through transparent mineral pillars", objects: "Refractive Crystal Geodes & Resonant Tuning Obelisks", mech: "Elemental beams ricochet off unshattered geodes to create counter-angles.", palette: { bg: "#090B1A", floor: "#1A223B", accent: "#67E8F9", hazard: "#C084FC", obj: "#FDE68A" } },
    { name: "Ancient Dragon Sanctuary", env: "Volcanic Cloud-Peak Eyrie", theme: "First-Age Sky Summit", terrain: "Broad carved caldera rim overlooking a sea of twilight clouds", atmo: "Warm updrafts carrying golden embers and distant thunder echoes", objects: "Carved Dragon Statues & Wind-Current Vents", mech: "Stepping onto Wind Vents launches challengers cleanly over ground shockwaves.", palette: { bg: "#12090E", floor: "#281722", accent: "#F59E0B", hazard: "#F97316", obj: "#34D399" } },
  ];

  // 5 Encounter Difficulty Presets
  const DIFFICULTY_PRESETS = {
    Easy: { name: "Easy", statMult: 0.78, phaseCap: 1, rewardBonus: "Standard Archive Bounty", desc: "Forgiving telegraph windows and streamlined single-phase encounter." },
    Normal: { name: "Normal", statMult: 1.0, phaseCap: 2, rewardBonus: "Balanced Expedition Spoils", desc: "Classic RPG boss pacing with fair challenge and clear counterplay." },
    Hard: { name: "Hard", statMult: 1.22, phaseCap: 3, rewardBonus: "Enhanced Rare Treasure Cache", desc: "Tighter ability cycles, active arena hazards, and multi-phase shifts." },
    Nightmare: { name: "Nightmare", statMult: 1.48, phaseCap: 4, rewardBonus: "Masterwork Sovereign Chest", desc: "Punishing multi-phase symphony demanding sharp coordination and elemental prep." },
    Legendary: { name: "Legendary", statMult: 1.72, phaseCap: 4, rewardBonus: "Mythic Hall-of-Legends Regalia", desc: "Ultimate four-phase mythic spectacle designed for veteran fantasy parties." },
  };

  // 8 Fictional Boss Relationship Types
  const RELATIONSHIP_TYPES = [
    "Ancient Rival",
    "Former Guardian",
    "Master and Creation",
    "Sibling Entities",
    "Sealed Enemy",
    "Fallen King",
    "Forgotten Ally",
    "Creator and Destroyer",
  ];

  const NAMES = {
    prefixes: ["Aure", "Bael", "Cinder", "Drak", "Ebon", "Gala", "Kael", "Mal", "Mor", "Nyx", "Obsi", "Rhaeg", "Sola", "Thal", "Umbr", "Val", "Vesper", "Xylo"],
    suffixes: ["ion", "os", "ar", "eth", "or", "is", "vex", "us", "ael", "oth", "en", "yr", "al", "on"],
    titles: [
      "The Hollow Sovereign",
      "Warden of the Starless Gate",
      "Architect of Shattered Crowns",
      "Echo of the First Eclipse",
      "Keeper of the Unbroken Oath",
      "Harbinger of the Turning Age",
      "The Silent Colossus",
      "Crown of the Forgotten Spire",
    ],
    personalities: ["Solemn & Honorable", "Coldly Calculating", "Proud & Theatrical", "Weary Yet Unyielding", "Enigmatic & Detached", "Fiercely Protective of Ancient Vows"],
    motivations: [
      "Guards a sealed vault to ensure only worthy challengers claim its relic",
      "Seeks a rival strong enough to break its centuries-long stasis oath",
      "Preserves the ruins of a vanished empire against careless plunderers",
      "Attempts to rekindle a dormant celestial beacon atop its sanctuary",
    ],
    origins: [
      "Forged during the twilight of the First Dynasty as an eternal sentinel.",
      "Awakened when an uncharted eclipse fractured the seals of an underground citadel.",
      "Once a celebrated champion who accepted an ancient pact to protect the frontier.",
      "Born from condensed ley-line energy accumulating inside an abandoned observatory.",
    ],
    traits: [
      "Unyielding Poise: resists minor stagger until its guard gauge is broken",
      "Adaptive Stance: shifts elemental resonance between battle phases",
      "Regal Presence: commands the arena atmosphere with dramatic visual cues",
      "Relic Core: carries an exposed glowing prism that takes bonus critical damage",
    ],
  };

  window.BossData = {
    RARITIES,
    RANKS,
    BOSS_TYPES,
    SPECIES,
    SIZES,
    ELEMENTS,
    ABILITY_CATEGORIES,
    ABILITY_NAMES,
    PHASE_TEMPLATES,
    ARENAS,
    DIFFICULTY_PRESETS,
    RELATIONSHIP_TYPES,
    NAMES,
  };
})(window);
