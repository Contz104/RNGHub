/**
 * MAGIC RNG — Fantasy Magic, Spell, Hybrid, System & Evolution Datasets
 * Generator #16 | Phase 18 | Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window) {
  "use strict";

  // 8 Weighted Rarities (strictly 100% total)
  const RARITIES = [
    { name: "Common", chance: 34, tier: 1, color: "#94A3B8", border: "#64748B", badgeBg: "#1A1E2A", aura: "steady pale lantern glow" },
    { name: "Uncommon", chance: 22, tier: 2, color: "#4ADE80", border: "#22C55E", badgeBg: "#0F291B", aura: "crisp emerald glyph trails" },
    { name: "Rare", chance: 15, tier: 3, color: "#38BDF8", border: "#0EA5E9", badgeBg: "#0E2238", aura: "luminous sapphire sigil rings" },
    { name: "Epic", chance: 11, tier: 4, color: "#C084FC", border: "#A855F7", badgeBg: "#241338", aura: "cascading royal violet spell-sparks" },
    { name: "Legendary", chance: 8, tier: 5, color: "#D4AF37", border: "#F5D76E", badgeBg: "#2D2410", aura: "sovereign gilded arcane corona" },
    { name: "Mythical", chance: 5, tier: 6, color: "#FB7185", border: "#F43F5E", badgeBg: "#33101D", aura: "crimson-gold mythic star-runes" },
    { name: "Ancient", chance: 3, tier: 7, color: "#F59E0B", border: "#FBBF24", badgeBg: "#2E1C0A", aura: "primordial bronze-amber echo rings" },
    { name: "Unknown", chance: 2, tier: 8, color: "#E9D5FF", border: "#C084FC", badgeBg: "#261436", aura: "impossible prismatic refraction beyond modern schools" },
  ];

  // 9 Independent Magic Ranks (strictly 100% total)
  const RANKS = [
    { name: "Rank F", chance: 15, level: 1, color: "#94A3B8", mastery: "Beginner" },
    { name: "Rank E", chance: 18, level: 2, color: "#A3E635", mastery: "Initiate" },
    { name: "Rank D", chance: 18, level: 3, color: "#4ADE80", mastery: "Apprentice" },
    { name: "Rank C", chance: 15, level: 4, color: "#38BDF8", mastery: "Adept" },
    { name: "Rank B", chance: 12, level: 5, color: "#818CF8", mastery: "Magister" },
    { name: "Rank A", chance: 9, level: 6, color: "#C084FC", mastery: "Archmage" },
    { name: "Rank S", chance: 6, level: 7, color: "#D4AF37", mastery: "Grand Sovereign" },
    { name: "Rank SS", chance: 4, level: 8, color: "#FB7185", mastery: "Mythic Sage" },
    { name: "Rank EX", chance: 3, level: 9, color: "#FFF7D6", mastery: "Legendary Mastery" },
  ];

  const MASTERY_LADDER = [
    "Beginner",
    "Initiate",
    "Apprentice",
    "Adept",
    "Magister",
    "Archmage",
    "Grand Sovereign",
    "Mythic Sage",
    "Legendary Mastery",
  ];

  // 15 Core Magic Categories (extensible via data structure)
  const CATEGORIES = [
    { name: "Elemental Magic", school: "Evocation & Primal Weaving", defaultElem: "Fire", color: "#F97316", motif: "swirling embers, frost shards, and storm arcs" },
    { name: "Arcane Magic", school: "High Astral Geometry", defaultElem: "Arcane", color: "#C084FC", motif: "rotating violet rune circles and crystalline filaments" },
    { name: "Nature Magic", school: "Verdant Communion", defaultElem: "Nature", color: "#4ADE80", motif: "blooming emerald vines, golden spores, and sunlit mist" },
    { name: "Divine Magic", school: "Radiant Covenant", defaultElem: "Light", color: "#FDE68A", motif: "warm golden halos, ivory chimes, and serene sunbeams" },
    { name: "Shadow Magic", school: "Umbral Loom", defaultElem: "Shadow", color: "#8B5CF6", motif: "velvet twilight ribbons and silent eclipse smoke" },
    { name: "Time Magic", school: "Chronomancy Archive", defaultElem: "Time", color: "#F5D76E", motif: "floating golden astrolabe rings and drifting hourglass dust" },
    { name: "Space Magic", school: "Horizon Folding", defaultElem: "Space", color: "#818CF8", motif: "shimmering indigo starlight seams and geometric portals" },
    { name: "Illusion Magic", school: "Miragecraft", defaultElem: "Illusion", color: "#F472B6", motif: "prism-tinted mirror petals and shifting aurora veils" },
    { name: "Gravity Magic", school: "Aether Weightcraft", defaultElem: "Gravity", color: "#A78BFA", motif: "orbiting dark-stone pebbles and bending purple light rings" },
    { name: "Sound Magic", school: "Harmonic Resonance", defaultElem: "Sound", color: "#38BDF8", motif: "pulsing silver wave-rings and luminous chime ripples" },
    { name: "Crystal Magic", school: "Prismatic Lattice", defaultElem: "Crystal", color: "#67E8F9", motif: "faceted cyan-and-amethyst crystal shards refracting light" },
    { name: "Void Magic", school: "Starless Abyssal Study", defaultElem: "Void", color: "#A855F7", motif: "ink-black refraction rimmed with pale magenta sparks" },
    { name: "Bloodless Curse Magic", school: "Hex-Binding & Sealcraft", defaultElem: "Hex", color: "#FB7185", motif: "glowing amber-violet seal chains and drifting parchment glyphs" },
    { name: "Celestial Magic", school: "Star-Weaving Observatory", defaultElem: "Celestial", color: "#FACC15", motif: "constellation threads linking miniature glowing moons" },
    { name: "Ancient Magic", school: "First-Age Primordial Lore", defaultElem: "Primordial", color: "#D4AF37", motif: "weathered bronze monolith runes glowing with amber fire" },
  ];

  const ELEMENTS = [
    { name: "Fire", color: "#F97316", trait: "radiant kinetic heat and ember momentum" },
    { name: "Water", color: "#38BDF8", trait: "fluid adaptability and cleansing pressure" },
    { name: "Wind", color: "#A7F3D0", trait: "swift slipstream precision and silent reach" },
    { name: "Earth", color: "#D97706", trait: "unyielding stone fortitude and seismic stability" },
    { name: "Ice", color: "#7DD3FC", trait: "crystalline stillness and sharp frost patterns" },
    { name: "Lightning", color: "#FACC15", trait: "instantaneous arcing speed and magnetic charge" },
    { name: "Nature", color: "#4ADE80", trait: "living botanical renewal and symbiotic resilience" },
    { name: "Light", color: "#FDE68A", trait: "clarifying dawn brilliance and ward integrity" },
    { name: "Shadow", color: "#8B5CF6", trait: "concealing eclipse depth and elusive angles" },
    { name: "Arcane", color: "#C084FC", trait: "pure structured mana geometry and spell amplification" },
    { name: "Crystal", color: "#67E8F9", trait: "refractive lens focus and resonant reflection" },
    { name: "Gravity", color: "#A78BFA", trait: "orbital pull control and spatial anchoring" },
    { name: "Sound", color: "#60A5FA", trait: "harmonic vibration waves and rhythmic cadence" },
    { name: "Time", color: "#F5D76E", trait: "measured temporal pacing and echo preservation" },
    { name: "Space", color: "#818CF8", trait: "distance folding and dimensional awareness" },
    { name: "Void", color: "#A855F7", trait: "nullifying quietude and barrier unraveling" },
    { name: "Celestial", color: "#FDE047", trait: "astral starlight alignment and lunar tide flow" },
    { name: "Hex", color: "#FB7185", trait: "symbolic debuff seals and tactical constraint" },
    { name: "Illusion", color: "#F472B6", trait: "sensory mirage weaving and perceptual misdirection" },
    { name: "Primordial", color: "#D4AF37", trait: "first-age resonant authority across raw ley-lines" },
  ];

  // Curated Hybrid Magic Dictionary (order-independent) + procedural fallback
  const CURATED_HYBRIDS = {
    "Fire|Wind": { name: "Solar Tempest", cat: "Atmospheric Flamecraft", ability: "Weaves spiraling golden fire-gales that clear fog and propel aerial leaps." },
    "Ice|Shadow": { name: "Frozen Eclipse", cat: "Umbral Cryomancy", ability: "Blankets an area in silent frost-twilight that slows hostile tracking." },
    "Crystal|Gravity": { name: "Gravitational Prism", cat: "Orbital Latticecraft", ability: "Suspends refracting crystal lenses in orbit to redirect spell beams." },
    "Fire|Water": { name: "Geyser Alchemics", cat: "Thermal Mistcraft", ability: "Generates pressurized luminous steam veils and soothing mineral springs." },
    "Light|Shadow": { name: "Twilight Equilibrium", cat: "Dusk-Weaving", ability: "Balances radiant wards with concealing dusk afterimages." },
    "Time|Space": { name: "Astral Continuum", cat: "Chrono-Spatial Art", ability: "Creates brief bookmark-anchors in space to step back safely." },
    "Lightning|Sound": { name: "Thunder Symphony", cat: "Resonant Stormcraft", ability: "Turns rolling thunder-chimes into synchronized rhythmic shockwaves." },
    "Nature|Crystal": { name: "Verdant Geode", cat: "Crystalline Botanics", ability: "Grows luminous quartz-bark sanctuaries that store ambient sunlight." },
    "Arcane|Void": { name: "Starless Loom", cat: "Null-Weave Arcana", ability: "Unravels unstable enemy enchantments into harmless floating stardust." },
    "Celestial|Time": { name: "Equinox Orrery", cat: "Astrolabe Sorcery", ability: "Aligns overhead starlight to hasten party recovery and foresight." },
  };

  const SPELL_TYPES = [
    { name: "Offensive", target: "Single Target or Cone", range: "Medium – Long (30–90m)", duration: "Instantaneous", cast: "Crisp hand-seal followed by focused chant" },
    { name: "Defensive", target: "Self or Allied Area", range: "Self – Close (0–15m)", duration: "Sustained (30s – 5 min)", cast: "Circular glyph traced in the air" },
    { name: "Support", target: "Allied Party (Up to 6)", range: "Medium (25m)", duration: "Extended (5 – 15 min)", cast: "Harmonic resonance chime & sigil pulse" },
    { name: "Healing", target: "Wounded Ally or Sanctuary Ring", range: "Touch – Medium (20m)", duration: "Instant + Gentle Regen", cast: "Calm breath focus & warm palm luminescence" },
    { name: "Summoning", target: "Unoccupied Summoning Point", range: "Close – Medium (20m)", duration: "Bound (10 min – 1 hr)", cast: "Etched geometric circle and pact invocation" },
    { name: "Transformation", target: "Self or Willing Vessel", range: "Self / Touch", duration: "Channeled (3 – 20 min)", cast: "Layered aura mantle enveloping the caster" },
    { name: "Illusion", target: "Sensory Field / Area", range: "Long (60m)", duration: "Concentration (Up to 30 min)", cast: "Subtle finger-snap releasing prism dust" },
    { name: "Utility", target: "Object, Path, or Terrain", range: "Variable (5–120m)", duration: "Situational / Persistent", cast: "Quick scholarly shorthand rune" },
    { name: "Ultimate", target: "Battlefield Horizon", range: "Extreme (150m+)", duration: "Grand Finale (10–30s)", cast: "Multi-ring high-circle incantation requiring deep poise" },
  ];

  const MAGIC_PREFIXES = [
    "Aurelian", "Astral", "Cinder", "Crystalline", "Dusk", "Eclipse", "Elder",
    "Gilded", "Harmonic", "Hollow", "Luminous", "Midnight", "Obsidian", "Prism",
    "Runebound", "Serene", "Silver", "Solar", "Starless", "Tempest", "Twilight", "Velvet",
  ];

  const MAGIC_NOUNS = [
    "Aegis", "Arcana", "Cadence", "Cascade", "Covenant", "Crown", "Echo", "Flux",
    "Glyph", "Horizon", "Labyrinth", "Lantern", "Loom", "Mirage", "Orrery", "Pulse",
    "Resonance", "Sanctum", "Sigil", "Sovereignty", "Spire", "Thread", "Veil", "Weave",
  ];

  const SPELL_VERBS = [
    "Awakening", "Barrier", "Beam", "Bloom", "Call", "Chime", "Crest", "Curtain",
    "Edict", "Flare", "Fold", "Gale", "Halo", "Lance", "Mantle", "Nova", "Oath",
    "Prism", "Rift", "Seal", "Song", "Step", "Tide", "Ward",
  ];

  const ORIGINS = [
    "Codified inside the floating Starless Observatory during the Third Equinox.",
    "Passed down by nomadic mountain scholars who listened to ley-line harmonies.",
    "Recovered from bronze astrolabe tablets buried beneath a sunken library.",
    "Born spontaneously when twin elemental currents met atop a crystal caldera.",
    "Refined over four centuries by rival academy guilds seeking balanced spellcraft.",
    "Preserved in the silent margins of an ancient cartographer's grimoire.",
  ];

  const PROPERTIES = [
    "Leaves faint harmonic chimes echoing in the air for several seconds after casting",
    "Amplifies clarity under starlight or near natural crystal formations",
    "Adapts smoothly between precision utility and broad battlefield shaping",
    "Stores residual charge in inscribed foci to reduce fatigue on repeat casts",
    "Self-corrects minor incantation slips through geometric rune stabilization",
    "Resonates harmlessly with allied wards to reinforce protective barriers",
  ];

  const STRENGTHS = [
    "High tactical versatility across exploration, defense, and combat",
    "Clean mana efficiency once the caster masters its core geometric cadence",
    "Bypasses mundane physical obstructions through ambient resonance",
    "Strong synergy with allied elemental or support enchantments",
    "Rapid deployment when paired with a tuned crystal focus or grimoire",
  ];

  const WEAKNESSES = [
    "Disrupted inside null-mana dead zones or anti-resonance chambers",
    "Requires unbroken concentration during complex multi-ring castings",
    "Opposing elemental affinities can dampen or refract its output",
    "Prolonged overdrive causes temporary sensory fatigue and mana chill",
    "Audible or luminous sigils make stealthy casting challenging",
  ];

  const LIMITATIONS = [
    "Cannot create permanent living souls or rewrite fixed historical events",
    "Bound by line-of-sight or previously charted spatial anchors",
    "Maximum potency scales strictly with caster discipline and rest",
    "Cannot be chained back-to-back without brief harmonic cooldown pauses",
    "Requires physical grounding or an attuned catalyst for grand-scale effects",
  ];

  const SYSTEM_SOURCES = [
    "Ambient Planetary Ley-Lines humming beneath mountain ranges and seas",
    "Constellation Starlight filtered through crystal astrolabes and foci",
    "Resonant Acoustic Harmonics woven from spoken ancient languages",
    "Internal Spirit-Lantern Reserves nurtured through meditation and study",
    "Crystallized Aether-Dew harvested from high-altitude cloud sanctuaries",
  ];

  const SYSTEM_MECHANICS = [
    "Casters draw raw energy through geometric sigil-diagrams, shaping intent via cadence, posture, and a stabilizing focus.",
    "Magic operates on strict conservation of resonance: every spell trades stamina, ambient heat, or light for structured effects.",
    "Practitioners attune to three foundational pillars—Weave, Anchor, and Release—balancing power with discipline.",
    "Spells are inscribed into personal Grimoires as living formulas that unlock deeper layers as the mage's comprehension grows.",
  ];

  const SYSTEM_ACCESS = [
    "Open to anyone with years of disciplined study, geometric literacy, and harmonic sensitivity",
    "Awakened through academy attunement trials using resonant prism-stones",
    "Inherited through regional exposure to ley-line basins or lifelong apprenticeship",
    "Requires crafting a personally calibrated focus (staff, ring, lantern, or grimoire)",
  ];

  const SYSTEM_RISKS = [
    "Mana Exhaustion: pushing beyond stamina limits induces temporary lethargy and spell-fizzle.",
    "Resonance Backlash: sloppy rune geometry disperses harmlessly as dazzling static sparks and minor recoil.",
    "Echo Drift: overuse of high-tier spells temporarily tints the caster's eyes or surroundings with ambient glow.",
    "Focus Fracture: overcharging a low-tier catalyst cracks the gem, forcing careful recalibration.",
  ];

  const SYSTEM_CULTURE = [
    "Mages serve as civic architects, weather-watchers, healers, and academy archivists.",
    "Guild charters regulate public spellcraft, honoring scholars who advance safe utility magic.",
    "Festival evenings feature grand illusion-and-light symphonies celebrating each season's turning.",
    "Frontier explorers rely on licensed spell-cartographers to chart safe sky and sea passages.",
  ];

  const SYSTEM_FORBIDDEN = [
    "Unbound Chrono-Reversal (strictly sealed by the Archivist Council for narrative stability)",
    "Hollow Rift-Siphoning (restricted to prevent draining regional ley-line aquifers)",
    "Silent Mind-Weaving (outlawed by international guild treaties to protect autonomy)",
    "Primordial World-Shatter Seals (preserved only as locked historical warnings)",
  ];

  window.MagicData = {
    RARITIES,
    RANKS,
    MASTERY_LADDER,
    CATEGORIES,
    ELEMENTS,
    CURATED_HYBRIDS,
    SPELL_TYPES,
    MAGIC_PREFIXES,
    MAGIC_NOUNS,
    SPELL_VERBS,
    ORIGINS,
    PROPERTIES,
    STRENGTHS,
    WEAKNESSES,
    LIMITATIONS,
    SYSTEM_SOURCES,
    SYSTEM_MECHANICS,
    SYSTEM_ACCESS,
    SYSTEM_RISKS,
    SYSTEM_CULTURE,
    SYSTEM_FORBIDDEN,
  };
})(window);
