/**
 * MONSTER RNG — Core Fantasy Monster Datasets
 * Generator #10 | Phase 12 | Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window) {
  "use strict";

  const RARITIES = [
    { name: "Common", chance: 35, tier: 1, color: "#9A96A6", border: "#6F6B7A", badgeBg: "#1F1E26", statMult: 0.86, loreTag: "frequently cataloged by frontier scouts" },
    { name: "Uncommon", chance: 24, tier: 2, color: "#4ADE80", border: "#22C55E", badgeBg: "#10281B", statMult: 0.94, loreTag: "occasionally sighted along wild borderlands" },
    { name: "Rare", chance: 16, tier: 3, color: "#60A5FA", border: "#3B82F6", badgeBg: "#10203A", statMult: 1.03, loreTag: "prized in royal bestiary expeditions" },
    { name: "Epic", chance: 11, tier: 4, color: "#C084FC", border: "#A855F7", badgeBg: "#241338", statMult: 1.12, loreTag: "feared across multiple kingdoms" },
    { name: "Legendary", chance: 6, tier: 5, color: "#D4AF37", border: "#E5C158", badgeBg: "#2D2410", statMult: 1.22, loreTag: "immortalized in centuries-old ballads" },
    { name: "Mythical", chance: 4, tier: 6, color: "#F43F5E", border: "#FB7185", badgeBg: "#32101A", statMult: 1.32, loreTag: "believed by many scholars to be pure myth" },
    { name: "Ancient", chance: 3, tier: 7, color: "#F59E0B", border: "#FBBF24", badgeBg: "#2C1D0C", statMult: 1.4, loreTag: "predating modern human civilization" },
    { name: "Unknown", chance: 1, tier: 8, color: "#FFF7D6", border: "#E9D5FF", badgeBg: "#271A38", statMult: 1.48, loreTag: "defying every established taxonomic record" },
  ];

  // Independent Threat Ranks (probability table independent of Rarity)
  const THREAT_RANKS = [
    { name: "Rank F", chance: 16, level: 1, color: "#94A3B8", label: "Minimal Hazard", statBase: 26, hpBase: 220 },
    { name: "Rank E", chance: 18, level: 2, color: "#A3E635", label: "Novice Hazard", statBase: 36, hpBase: 420 },
    { name: "Rank D", chance: 18, level: 3, color: "#4ADE80", label: "Regional Hazard", statBase: 46, hpBase: 760 },
    { name: "Rank C", chance: 15, level: 4, color: "#38BDF8", label: "Squad Hazard", statBase: 56, hpBase: 1250 },
    { name: "Rank B", chance: 12, level: 5, color: "#818CF8", label: "Veteran Hazard", statBase: 66, hpBase: 1950 },
    { name: "Rank A", chance: 9, level: 6, color: "#C084FC", label: "Kingdom Hazard", statBase: 75, hpBase: 2900 },
    { name: "Rank S", chance: 6, level: 7, color: "#D4AF37", label: "Calamity Class", statBase: 83, hpBase: 4100 },
    { name: "Rank SS", chance: 4, level: 8, color: "#F43F5E", label: "Cataclysm Class", statBase: 90, hpBase: 5600 },
    { name: "Rank EX", chance: 2, level: 9, color: "#FFF7D6", label: "Unmeasured Anomaly", statBase: 95, hpBase: 7500 },
  ];

  const SPECIES = [
    { name: "Beast", classification: "Terrestrial Fauna", bodyBias: ["Quadruped Predator", "Hunched Stalker", "Armored Charger"], statMod: { attack: 10, speed: 8, magic: -10 } },
    { name: "Undead", classification: "Necrotic Revenant", bodyBias: ["Skeletal Biped", "Shrouded Wraith", "Bone-Plated Amalgam"], statMod: { defence: 6, resistance: 12, speed: -4 } },
    { name: "Elemental", classification: "Primal Manifestation", bodyBias: ["Floating Core Entity", "Colossal Golem Frame", "Shifting Vapour Form"], statMod: { magic: 16, resistance: 10, defence: 4 } },
    { name: "Dragonkin", classification: "Draconic Apex", bodyBias: ["Winged Quadruped", "Serpentine Wyrm", "Crested Bipedal Drake"], statMod: { attack: 12, defence: 10, magic: 10 } },
    { name: "Insectoid", classification: "Chitinous Swarmborn", bodyBias: ["Multi-Limbed Mantis", "Armored Carapace Crawler", "Winged Hive Stalker"], statMod: { speed: 12, defence: 8, intelligence: -4 } },
    { name: "Aquatic", classification: "Abyssal Hydrofauna", bodyBias: ["Serpentine Leviathan", "Fin-Crested Amphibian", "Tentacled Pelagic Hunter"], statMod: { speed: 10, resistance: 8, defence: 6 } },
    { name: "Avian", classification: "Skyborne Raptor", bodyBias: ["Great Winged Raptor", "Four-Winged Glider", "Plumed Strider"], statMod: { speed: 16, attack: 6, defence: -6 } },
    { name: "Plant Creature", classification: "Botanical Warden", bodyBias: ["Root-Striding Treant", "Blossom Stalker", "Vine-Woven Colossal"], statMod: { defence: 14, resistance: 10, speed: -10 } },
    { name: "Demon", classification: "Infernal Fiend", bodyBias: ["Horned Biped", "Winged Abyssal Stalker", "Cinder-Clawed Brute"], statMod: { attack: 12, magic: 12, resistance: 6 } },
    { name: "Spirit", classification: "Ethereal Apparition", bodyBias: ["Luminous Wisplike Form", "Lantern-Bound Phantom", "Mask-Bearing Specter"], statMod: { magic: 14, speed: 10, defence: -8, intelligence: 10 } },
    { name: "Construct", classification: "Arcane Automaton", bodyBias: ["Runic Stone Sentinel", "Clockwork Colossus", "Floating Obelisk Frame"], statMod: { defence: 18, resistance: 12, speed: -8 } },
    { name: "Slime", classification: "Amorphous Ooze", bodyBias: ["Gelatinous Core Mass", "Crystalline Ooze", "Shifting Tendril Blob"], statMod: { resistance: 14, defence: 8, intelligence: -6 } },
    { name: "Aberration", classification: "Eldritch Anomaly", bodyBias: ["Asymmetric Multi-Eyed Mass", "Floating Geometric Husk", "Phase-Shifting Stalker"], statMod: { intelligence: 14, magic: 14, resistance: 8 } },
    { name: "Ancient Creature", classification: "Primordial Relic-Beast", bodyBias: ["Monolithic Quadruped", "Moss-Covered Behemoth", "Crown-Horned Elder"], statMod: { defence: 14, attack: 10, intelligence: 10, speed: -6 } },
    { name: "Celestial Creature", classification: "Astral Emissary", bodyBias: ["Six-Winged Starlight Form", "Haloed Stag Entity", "Radiant Constellation Serpent"], statMod: { magic: 14, intelligence: 12, resistance: 12 } },
    { name: "Void Creature", classification: "Starless Riftspawn", bodyBias: ["Shadow-Rift Stalker", "Gravity-Bent Leviathan", "Hollow Star-Eater"], statMod: { magic: 16, attack: 10, speed: 8, defence: -4 } },
  ];

  const ORIGINAL_SPECIES_PREFIXES = [
    "Aether", "Ashen", "Cinder", "Dusk", "Frost", "Gloom", "Hollow",
    "Iron", "Lunar", "Mire", "Obsidian", "Prism", "Rune", "Starless",
    "Storm", "Thorn", "Umbral", "Velvet", "Void", "Whisper",
  ];

  const ORIGINAL_SPECIES_ROOTS = [
    "Maw", "Strider", "Weaver", "Carapace", "Warden", "Lurker", "Hound",
    "Serpent", "Stalker", "Gorger", "Prowler", "Colossus", "Wisp", "Drifter",
    "Mimic", "Sovereign", "Crawler", "Reaver", "Sentinel", "Sprite",
  ];

  const ELEMENTS = [
    { name: "Fire", color: "#F97316", weakness: "Water / Ice", resistance: "Fire & Heat", aura: "smoldering cinder sparks and amber flames", statMod: { attack: 8, magic: 6 } },
    { name: "Water", color: "#38BDF8", weakness: "Lightning / Nature", resistance: "Water & Pressure", aura: "shimmering tidal mist and azure droplets", statMod: { resistance: 8, speed: 4 } },
    { name: "Earth", color: "#D97706", weakness: "Wind / Nature", resistance: "Earth & Physical Impact", aura: "floating basalt pebbles and bronze dust", statMod: { defence: 12, speed: -4 } },
    { name: "Wind", color: "#A7F3D0", weakness: "Ice / Earth", resistance: "Wind & Fall Force", aura: "swirling silver gale currents", statMod: { speed: 12, defence: -4 } },
    { name: "Lightning", color: "#FACC15", weakness: "Earth / Crystal", resistance: "Lightning & Paralysis", aura: "crackling golden-cyan static arcs", statMod: { speed: 10, attack: 8 } },
    { name: "Ice", color: "#7DD3FC", weakness: "Fire / Metal", resistance: "Ice & Frostbite", aura: "drifting glacial prism vapour and rime", statMod: { defence: 6, magic: 8 } },
    { name: "Nature", color: "#4ADE80", weakness: "Fire / Poison", resistance: "Nature & Earth", aura: "glowing emerald spores and living vines", statMod: { resistance: 8, defence: 6 } },
    { name: "Light", color: "#FDE68A", weakness: "Darkness / Void", resistance: "Light & Blindness", aura: "warm golden sunbeams and starlight motes", statMod: { intelligence: 8, resistance: 8 } },
    { name: "Darkness", color: "#8B5CF6", weakness: "Light / Arcane", resistance: "Darkness & Fear", aura: "velvet umbra smoke and violet sparks", statMod: { attack: 6, speed: 6, magic: 6 } },
    { name: "Poison", color: "#A3E635", weakness: "Fire / Light", resistance: "Poison & Acid", aura: "luminous chartreuse mist and venom droplets", statMod: { resistance: 10, attack: 6 } },
    { name: "Arcane", color: "#C084FC", weakness: "Void / Metal", resistance: "Arcane & Mana Drain", aura: "orbiting amethyst rune rings", statMod: { magic: 12, intelligence: 8 } },
    { name: "Void", color: "#A855F7", weakness: "Light / Crystal", resistance: "Void & Gravity", aura: "starless ink-black distortion ripples", statMod: { magic: 12, attack: 8, defence: -4 } },
    { name: "Metal", color: "#CBD5E1", weakness: "Lightning / Fire", resistance: "Slashing & Metal", aura: "gleaming silver alloy plates and sparks", statMod: { defence: 12, attack: 6, speed: -4 } },
    { name: "Crystal", color: "#67E8F9", weakness: "Earth / Sonic Force", resistance: "Crystal & Refracted Magic", aura: "refracting prismatic shards", statMod: { magic: 8, resistance: 10 } },
    { name: "Neutral", color: "#E2E8F0", weakness: "Overwhelming Elemental Force", resistance: "Status Interference", aura: "steady pale silver kinetic shimmer", statMod: { defence: 4, speed: 4, resistance: 4 } },
  ];

  const NAMES = {
    prefixes: [
      "Aether", "Ash", "Blight", "Cinder", "Crimson", "Dusk", "Ebon", "Elder",
      "Frost", "Gilded", "Gloom", "Grim", "Hollow", "Iron", "Krag", "Lumen",
      "Mire", "Moon", "Nether", "Obsidian", "Onyx", "Pyre", "Rift", "Rune",
      "Shadow", "Shatter", "Silver", "Star", "Storm", "Thorn", "Umbra", "Vael",
      "Vex", "Void", "Wraith", "Zephyr",
    ],
    roots: [
      "bane", "claw", "crest", "drake", "fang", "fiend", "gaze", "gnaw",
      "horn", "howl", "jaw", "lash", "maw", "mire", "moth", "scale",
      "shade", "shell", "snare", "spine", "spire", "stalk", "talon", "tooth",
      "veil", "warden", "weaver", "wing", "wurm", "wyrm",
    ],
    titles: [
      "Watcher of the Hollow Ridge",
      "Devourer of Forgotten Lanterns",
      "Silent Sovereign of the Deep",
      "Herald of the Shattered Moon",
      "Keeper of the Sunken Canopy",
      "Phantom of the Starless Pass",
      "Stalker of the Ashen Wastes",
      "Warden of the Crystalline Rift",
      "Terror of the Shifting Mists",
      "Sentinel of the Primordial Vault",
      "Harbinger of the Long Winter",
      "Echo of the Uncharted Abyss",
    ],
    discoveryStatuses: [
      "Confirmed — Documented in Field Registry",
      "Unverified Sightings — Patrol Reports Only",
      "Newly Cataloged Specimen",
      "Restricted Archive — High Caution",
      "Mythic Rumor — Single Witness Sketch",
      "Endangered Ancient Specimen",
    ],
  };

  const PHYSICAL = {
    bodyStructures: [
      "Quadruped Predator", "Serpentine Leviathan", "Armored Hexapod",
      "Winged Apex Frame", "Hunched Bipedal Stalker", "Floating Core Entity",
      "Amorphous Shifting Mass", "Colossal Monolith Frame", "Spindly Arachnid Silhouette",
      "Crested Amphibious Form", "Segmented Wyrm Body", "Crown-Horned Behemoth",
    ],
    sizes: [
      { size: "Tiny", height: "0.3m – 0.8m (Small Familiar)" },
      { size: "Small", height: "0.9m – 1.5m (Hound-Sized)" },
      { size: "Medium", height: "1.6m – 2.6m (Human-Sized)" },
      { size: "Large", height: "2.7m – 5.2m (Wagon-Sized)" },
      { size: "Huge", height: "5.5m – 11.0m (Towering)" },
      { size: "Gargantuan", height: "12.0m – 24.0m (Siege-Scale)" },
      { size: "Colossal", height: "25.0m+ (Living Landmark)" },
    ],
    colours: [
      "Obsidian Black", "Muted Gold", "Royal Violet", "Ashen Grey", "Crimson Red",
      "Glacial Blue", "Emerald Moss", "Bone Ivory", "Rust Bronze", "Midnight Indigo",
      "Tarnished Silver", "Amber Ochre", "Deep Teal", "Pale Pearl", "Charcoal Slate",
    ],
    textures: [
      "Interlocking hexagonal scales", "Cracked volcanic obsidian plating",
      "Moss-veined ancient bark", "Translucent gelatinous membrane",
      "Velvety nocturnal plumage", "Pitted runic stone hide",
      "Iridescent chitinous carapace", "Bristling frost-rimmed fur",
      "Semi-ethereal mist silhouette", "Tarnished metallic alloy ribs",
    ],
    eyes: [
      "Twin vertical amber slits", "Cluster of six luminous violet beads",
      "Single unblinking golden orb", "Hollow sockets filled with swirling stardust",
      "Compound crystalline facets", "Pale bioluminescent cyan rings",
      "No visible eyes — senses vibrations via facial runes",
    ],
    headStructures: [
      "Swept-back twin crystalline horns", "Armored crest plate with mandible jaw",
      "Smooth mask-like bone visage", "Elongated draconic snout with whisker tendrils",
      "Crowned frill of glowing sensory spines", "Split petal-like maw concealing a core gem",
      "Floating halo of fractured stone fragments",
    ],
    limbs: [
      "Four clawed stride-legs with hooked dewclaws",
      "Two heavy forelimbs and twin tattered gliding wings",
      "Six articulated chitinous legs and two grasping pincers",
      "Limbless sinuous tail coiled with dorsal fins",
      "Four spectral ribbon tendrils hovering off the ground",
      "Two pillar-like legs and oversized runic gauntlets",
    ],
    distinctiveFeatures: [
      "Glowing spine ridges that pulse in rhythm with nearby magic",
      "A trailing cloak of floating ash and pale sparks",
      "Ancient broken chain links fused into its shoulders",
      "Orbiting shards of raw crystal hovering around its mane",
      "Bioluminescent territorial markings that shift color with mood",
      "Resonant vocal sacs producing low bell-like chimes in fog",
      "Transparent chest ribcage displaying a slow-beating elemental core",
    ],
  };

  const ABILITIES = {
    main: [
      { name: "Rift Rend", desc: "Lashes forward with concentrated elemental force that carves glowing trenches across stone." },
      { name: "Cinder Barrage", desc: "Launches a volley of condensed energy bolts that burst into luminous sparks on impact." },
      { name: "Crushing Tide", desc: "Surges forward in a shockwave of raw momentum capable of toppling fortified shields." },
      { name: "Gale Fang", desc: "Strikes at blinding speed, trailing razor-thin pressure rings through the air." },
      { name: "Abyssal Grip", desc: "Projects spectral tendrils that snare prey and sap their forward momentum." },
      { name: "Prismatic Lance", desc: "Focuses ambient energy into a piercing beam refracted through its body." },
      { name: "Seismic Stomp", desc: "Slams the ground to unleash concentric shockwaves that shatter unstable footing." },
    ],
    secondary: [
      { name: "Mirage Veil", desc: "Distorts nearby air and light to leave brief decoy afterimages." },
      { name: "Carapace Harden", desc: "Temporarily locks outer plates together to deflect heavy blows." },
      { name: "Resonant Howl", desc: "Emits a deep harmonic cry that disorients unguarded explorers and calls packmates." },
      { name: "Spore Drift", desc: "Releases a drifting cloud of luminous particles that obscure sightlines." },
      { name: "Blink Lunge", desc: "Vanishes for half a heartbeat before reappearing along a flanking angle." },
      { name: "Static Shroud", desc: "Coats its hide in reactive elemental charge that jolts close attackers." },
    ],
    passive: [
      { name: "Ley-Line Sense", desc: "Detects magical tools, potions, and spellcasters from hundreds of paces away." },
      { name: "Adaptive Hide", desc: "Gradually builds resilience against the last elemental damage type it endured." },
      { name: "Silent Stalker", desc: "Dampens footsteps and breathing effortlessly across rocky or forested terrain." },
      { name: "Regenerative Core", desc: "Slowly knits minor fractures while resting inside its preferred climate." },
      { name: "Nocturnal Apex", desc: "Gains heightened reaction speed and visual clarity after twilight." },
    ],
    special: [
      { name: "Domain Pulse", desc: "Temporarily infuses the surrounding clearing with its primary elemental aura." },
      { name: "Echo Mimicry", desc: "Imitates distant birdcalls, lantern chimes, or traveler voices to confuse pursuers." },
      { name: "Gravity Anchor", desc: "Increases local weight around itself, preventing swift retreats or airborne escape." },
      { name: "Phase Slip", desc: "Turns briefly intangible to pass directly through narrow ruin walls or mist." },
      { name: "Crystal Cocoon", desc: "Encloses itself in an armored shell to recover strength during prolonged fights." },
    ],
    ultimate: [
      { name: "Cataclysmic Convergence", desc: "Channels its full internal reserve into a towering elemental vortex that reshapes the battlefield." },
      { name: "Eclipse Dominion", desc: "Dims the surrounding sky in an overwhelming aura wave that tests every adventurer's resolve." },
      { name: "Starless Ruin", desc: "Unleashes a ring of cascading shockwaves leaving crystalline scorch marks across the terrain." },
      { name: "Primordial Awakening", desc: "Enters an overcharged apex state where every crest ignites and speed doubles briefly." },
      { name: "Sovereign Tempest", desc: "Summons a localized storm of its elemental affinity lasting until its core cools." },
    ],
    uniqueTraits: [
      "Leaves faint glowing footprints that linger for ten minutes after passing.",
      "Collects shiny compasses, lanterns, and coins inside its hidden den.",
      "Falls eerily calm when exposed to soft stringed music.",
      "Never hunts the same valley twice within a single lunar cycle.",
      "Sheds translucent crystal scales prized by alchemists and artificers.",
      "Can enter a decades-long hibernation disguised as a weathered boulder.",
    ],
  };

  const BEHAVIOUR = {
    temperaments: ["Territorial", "Curious & Cautious", "Relentlessly Aggressive", "Aloof & Stoic", "Playfully Mischievous", "Protective Sentinel", "Elusive & Paranoid"],
    intelligences: ["Instinctive", "Cunning Animal", "Tactical Pack-Mind", "Near-Human Wit", "Ancient Sapient Intellect", "Alien / Incomprehensible"],
    aggressions: ["Low (Defensive Only)", "Moderate (Provoked)", "High (Apex Predator)", "Volatile (Unpredictable)", "Calculated (Ambush Only)"],
    socials: ["Solitary Wanderer", "Bonded Pair", "Small Hunting Pack (3–6)", "Matriarchal Colony", "Symbiotic Guardian of Lesser Beasts", "Rare Seasonal Gathering"],
    huntingStyles: ["Patient Ambush Stalker", "High-Speed Pursuit", "Trap & Lure Tactician", "Elemental Area Denial", "Nocturnal Aerial Swoop", "Scavenger & Opportunist"],
    activityPeriods: ["Nocturnal (Midnight Peak)", "Crepuscular (Dawn & Dusk)", "Diurnal (High Sun)", "Storm-Active Only", "Eclipse & New Moon Cycles", "Continuous / Sleepless"],
    territorials: ["Marks borders with elemental scorch runes", "Patrols a vast migratory circuit", "Guards a single ancient ruin fiercely", "Avoids settled roads unless disturbed", "Claims high vantage spires"],
    specialBehaviours: [
      "Polishes its claws or scales on mineral veins before twilight.",
      "Watches passing caravans silently from ridge lines without attacking unless approached.",
      "Builds elaborate nests lined with luminescent moss and relic shards.",
      "Retreats gracefully if offered a rare gemstone or clean spring water.",
      "Calls out across valleys at sunset to gauge whether rival apexes are near.",
    ],
  };

  const HABITATS = [
    { name: "Obsidian Volcanic Caldera", climate: "Scorching & Sulfurous", env: "Basalt ridges and cooling magma vents", resources: "Volcanic glass, cinder ore, ember crystals" },
    { name: "Sunken Sapphire Trench", climate: "Abyssal & Cold", env: "Bioluminescent coral caverns and shipwrecks", resources: "Abyssal pearls, tide-stone, deep kelp" },
    { name: "Whispering Ancient Forest", climate: "Temperate & Misty", env: "Towering root arches and mossy glades", resources: "Heartwood resin, moon-herbs, amber sap" },
    { name: "Frosthaven Glacial Peaks", climate: "Arctic & Gale-Swept", env: "Ice-carved crevasses and frozen ruins", resources: "Permafrost shards, silver veins, glacial water" },
    { name: "Crystalline Underground Cavern", climate: "Cool & Echoing", env: "Subterranean prism halls and underground lakes", resources: "Resonant quartz, luminous fungi, mana-salt" },
    { name: "Starless Ruin Citadel", climate: "Dry & Eerie", env: "Collapsed observatories and overgrown courtyards", resources: "Ancient brass, etched tablets, relic dust" },
    { name: "Shifting Twilight Marsh", climate: "Humid & Fog-Bound", env: "Sunken causeways and lantern-lit bogs", resources: "Bog-iron, alchemical peat, willow-oil" },
    { name: "Sun-Bleached Amber Dunes", climate: "Arid Desert", env: "Wind-carved canyons and buried sandstone vaults", resources: "Sun-glass, desert quartz, spice roots" },
    { name: "Sky-Piercing Cloud Spires", climate: "High-Altitude & Tempestuous", env: "Floating stone pillars and storm cliffs", resources: "Sky-iron, storm feathers, condensed cloudwater" },
    { name: "Fractured Void Borderlands", climate: "Unstable Arcane Anomaly", env: "Gravity-tilted monoliths and pale starlight mist", resources: "Null-dust, astral fragments, warped obsidian" },
  ];

  const LORE = {
    origins: [
      "Evolved over millennia near a cracked subterranean ley-line.",
      "Born when a forgotten elemental ritual went unsealed inside an ancient vault.",
      "Descended from primordial guardians left behind by a vanished sky-kingdom.",
      "Shaped by extreme adaptation to harsh frontier anomalies.",
      "First appeared in chronicles immediately after the Great Eclipse.",
      "Rumored to have migrated from beyond the uncharted outer rim.",
    ],
    historicalRecords: [
      "First sketched by Royal Cartographer Maren during the Third Border Survey.",
      "Mentioned in three separate Guild Master warnings archived at Ravencrest.",
      "A single shed scale sold at the Thaloria auction funded an entire academy wing.",
      "Several expedition logs abruptly end after describing its unmistakable silhouette.",
      "Tracked harmlessly for two winters by the Monster Research Guild without incident.",
    ],
    legends: [
      "Villagers believe seeing it on a clear night foretells an abrupt change of seasons.",
      "Old caravan songs warn never to raise a bright torch inside its valley.",
      "Scholars debate whether it guards an unseen treasure or simply prefers solitude.",
      "Hunters claim no two sightings ever show its markings in the exact same pattern.",
    ],
    trivia: [
      "Its low territorial hum can vibrate loose pebbles in a traveler's boot.",
      "Alchemists prize its shed dust as a stabilizer for delicate night-lanterns.",
      "Despite its fearsome reputation, it shows curious restraint toward lost children and small birds.",
      "Compasses spin gently toward it whenever it charges its ultimate ability.",
    ],
    ecologicalRoles: [
      "Apex population regulator keeping invasive cavern swarms in check",
      "Living catalyst that enriches surrounding soil and mineral deposits",
      "Territory custodian deterring reckless ruin-looters from unstable sites",
      "Migratory scavenger that clears residual magical corruption after storms",
    ],
    secrets: [
      "Beneath its outer armor lies an ancient engraved seal suggesting an artificial origin.",
      "All specimens across the continent appear to respond simultaneously during solar eclipses.",
      "Its den invariably sits directly above an undiscovered subterranean ruin.",
      "It remembers individual adventurers who showed it mercy and avoids harming them later.",
      "What scholars assume is an adult form may actually be only its juvenile stage.",
    ],
  };

  window.MonsterData = {
    RARITIES,
    THREAT_RANKS,
    SPECIES,
    ORIGINAL_SPECIES_PREFIXES,
    ORIGINAL_SPECIES_ROOTS,
    ELEMENTS,
    NAMES,
    PHYSICAL,
    ABILITIES,
    BEHAVIOUR,
    HABITATS,
    LORE,
  };
})(window);
