/**
 * DRAGON RNG — Fictional Fantasy RPG Dragon Datasets
 * Generator #15 | Phase 17 | Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window) {
  "use strict";

  // 9 Weighted Dragon Rarities (strictly 100% total)
  const RARITIES = [
    { name: "Common", chance: 32, tier: 1, color: "#94A3B8", border: "#64748B", badgeBg: "#1A1E2A", statMult: 0.86, aura: "natural rugged draconic presence" },
    { name: "Uncommon", chance: 22, tier: 2, color: "#4ADE80", border: "#22C55E", badgeBg: "#0F291B", statMult: 0.94, aura: "keen territorial shimmer around horns and spines" },
    { name: "Rare", chance: 15, tier: 3, color: "#38BDF8", border: "#0EA5E9", badgeBg: "#0E2238", statMult: 1.03, aura: "luminous elemental motes trailing every wingbeat" },
    { name: "Epic", chance: 11, tier: 4, color: "#C084FC", border: "#A855F7", badgeBg: "#241338", statMult: 1.12, aura: "commanding royal violet corona rippling across scales" },
    { name: "Legendary", chance: 7, tier: 5, color: "#D4AF37", border: "#F5D76E", badgeBg: "#2D2410", statMult: 1.22, aura: "sovereign gilded radiance remembered in ancient epics" },
    { name: "Mythical", chance: 5, tier: 6, color: "#FB7185", border: "#F43F5E", badgeBg: "#33101D", statMult: 1.32, aura: "awe-inspiring crimson-gold sky aura stirring distant storms" },
    { name: "Ancient", chance: 4, tier: 7, color: "#F59E0B", border: "#FBBF24", badgeBg: "#2E1C0A", statMult: 1.4, aura: "primordial bronze-amber resonance from the First Age" },
    { name: "Divine", chance: 3, tier: 8, color: "#FFF7D6", border: "#F5D76E", badgeBg: "#352C16", statMult: 1.48, aura: "celestial ivory-and-gold halo illuminating clouds" },
    { name: "Unknown", chance: 1, tier: 9, color: "#E9D5FF", border: "#C084FC", badgeBg: "#261436", statMult: 1.54, aura: "unfathomable prismatic distortion defying draconic scholars" },
  ];

  // 9 Independent Dragon Power Ranks (strictly 100% total)
  const RANKS = [
    { name: "Rank F", chance: 16, level: 1, color: "#94A3B8", statBase: 28 },
    { name: "Rank E", chance: 18, level: 2, color: "#A3E635", statBase: 38 },
    { name: "Rank D", chance: 18, level: 3, color: "#4ADE80", statBase: 48 },
    { name: "Rank C", chance: 15, level: 4, color: "#38BDF8", statBase: 58 },
    { name: "Rank B", chance: 12, level: 5, color: "#818CF8", statBase: 68 },
    { name: "Rank A", chance: 9, level: 6, color: "#C084FC", statBase: 77 },
    { name: "Rank S", chance: 6, level: 7, color: "#D4AF37", statBase: 85 },
    { name: "Rank SS", chance: 4, level: 8, color: "#FB7185", statBase: 92 },
    { name: "Rank EX", chance: 2, level: 9, color: "#FFF7D6", statBase: 97 },
  ];

  // 7 Compatible Age Categories mapped to allowed Size Categories
  const AGES = [
    { name: "Hatchling", years: "0–15 Years", sizes: ["Tiny", "Small"], statMod: -14 },
    { name: "Juvenile", years: "16–75 Years", sizes: ["Small", "Medium"], statMod: -6 },
    { name: "Young Adult", years: "76–240 Years", sizes: ["Medium", "Large"], statMod: 2 },
    { name: "Adult", years: "241–750 Years", sizes: ["Large", "Colossal"], statMod: 8 },
    { name: "Elder", years: "751–2,500 Years", sizes: ["Large", "Colossal", "Gigantic"], statMod: 13 },
    { name: "Ancient", years: "2,501–9,000 Years", sizes: ["Colossal", "Gigantic"], statMod: 17 },
    { name: "Primordial", years: "10,000+ Years (First Epoch)", sizes: ["Gigantic", "World-Sized"], statMod: 21 },
  ];

  const SIZES = {
    Tiny: { name: "Tiny", wingspan: "1.5 – 3 m", hpMod: -12, speedMod: 14, defMod: -8 },
    Small: { name: "Small", wingspan: "4 – 9 m", hpMod: -6, speedMod: 10, defMod: -4 },
    Medium: { name: "Medium", wingspan: "12 – 22 m", hpMod: 2, speedMod: 5, defMod: 2 },
    Large: { name: "Large", wingspan: "26 – 45 m", hpMod: 8, speedMod: 0, defMod: 6 },
    Colossal: { name: "Colossal", wingspan: "55 – 95 m", hpMod: 15, speedMod: -6, defMod: 12 },
    Gigantic: { name: "Gigantic", wingspan: "110 – 220 m", hpMod: 20, speedMod: -10, defMod: 16 },
    "World-Sized": { name: "World-Sized", wingspan: "Horizon-Spanning (500+ m)", hpMod: 24, speedMod: -14, defMod: 20 },
  };

  // 18 Distinct Dragon Species
  const SPECIES = [
    { name: "Western Dragon", cls: "Four-Limbed Winged Sovereign", body: "muscular quadrupedal frame with broad armored chest", wings: "Broad Leathery Bat-Like Wings", move: "Soaring Sky-Dive Flight", bias: { hp: 10, attack: 12, defence: 10 } },
    { name: "Eastern Dragon", cls: "Serpentine Sky-Lung", body: "long sinuous serpentine torso with flowing dorsal mane", wings: "Wingless Cloud-Levitation (Ribbon-Fins)", move: "Effortless Cloud-Step Levitation", bias: { magic: 14, intelligence: 12, speed: 10 } },
    { name: "Wyvern", cls: "Two-Legged Aerial Hunter", body: "agile bipedal frame with clawed fore-wings", wings: "Sweeping Razor-Tipped Forewings", move: "Supersonic Thermal Swoop", bias: { speed: 16, attack: 10, defence: -6 } },
    { name: "Drake", cls: "Wingless Heavy Vanguard", body: "low-slung heavily plated quadrupedal frame", wings: "Vestigial Armored Shoulder Ridges (Wingless)", move: "Seismic Canyon Charge", bias: { defence: 18, hp: 14, stamina: 12, speed: -4 } },
    { name: "Wyrm", cls: "Limbless Burrowing Leviathan", body: "colossal limbless coiled serpent silhouette", wings: "None — Ribbed Tunneling Crest Plates", move: "Subterranean Mantle Burrowing", bias: { hp: 16, defence: 14, stamina: 10, speed: -6 } },
    { name: "Sea Dragon", cls: "Abyssal Pelagic Monarch", body: "streamlined aquatic frame with luminescent fin-frills", wings: "Hydrodynamic Manta-Fin Sail Wings", move: "Jet-Current Deep-Trench Glide", bias: { stamina: 14, elementalPower: 12, speed: 8 } },
    { name: "Sky Dragon", cls: "Stratosphere Wind-Weaver", body: "slender aerodynamic frame with iridescent plumage-scales", wings: "Double-Span Feathered Gale Wings", move: "Stratosphere Slipstream Dash", bias: { speed: 18, elementalPower: 10, magic: 8, defence: -6 } },
    { name: "Amphithere", cls: "Feathered Winged Serpent", body: "graceful legless serpentine body adorned with gilded feathers", wings: "Radiant Multi-Plumed Seraphic Wings", move: "Silent Horizon Gliding", bias: { speed: 14, magic: 12, intelligence: 10 } },
    { name: "Hydra", cls: "Multi-Headed Sovereign", body: "massive reptilian torso crowned with three to five sinuous necks", wings: "Heavy Frilled Crest-Mantle (Wingless)", move: "Relentless Marsh-Striding Surge", bias: { hp: 20, attack: 14, resistance: 12, speed: -8 } },
    { name: "Ancient Dragon", cls: "Elder Lorekeeper Wyrm", body: "weathered scarred titan body inlaid with runic horn crowns", wings: "Tattered Yet Majestic Vaulted Wings", move: "Thunderous Elder Wing-Beat", bias: { intelligence: 16, magic: 14, hp: 12, defence: 10 } },
    { name: "Celestial Dragon", cls: "Starlight Astral Envoy", body: "luminous constellation-etched silhouette trailing star-dust", wings: "Translucent Nebular Light Wings", move: "Starlight Phase-Glide", bias: { magic: 18, elementalPower: 16, intelligence: 14 } },
    { name: "Shadow Dragon", cls: "Umbral Eclipse Stalker", body: "lithe obsidian-scaled predator wreathed in silent dusk mist", wings: "Smoky Tattered Eclipse-Membrane Wings", move: "Shadow-Meld Horizon Blink", bias: { speed: 14, attack: 12, magic: 10, defence: -4 } },
    { name: "Crystal Dragon", cls: "Prismatic Mineral Sovereign", body: "faceted gemstone-armored frame refracting ambient light", wings: "Floating Shimmering Prism-Shard Wings", move: "Harmonic Resonance Levitation", bias: { defence: 16, resistance: 16, elementalPower: 12 } },
    { name: "Undead Dragon", cls: "Spectral Bone-Wyrm", body: "weathered ivory skeletal frame bound by violet soul-fire", wings: "Ethereal Soul-Flame Ribbed Wings", move: "Silent Spectral Drift", bias: { resistance: 16, magic: 12, attack: 10, stamina: 12 } },
    { name: "Mechanical Dragon", cls: "Clockwork Aether-Automaton", body: "articulated gilded-brass and dark-alloy plated dragon chassis", wings: "Foldable Solar-Sail & Jet-Fin Wings", move: "Aether-Turbine Boost Flight", bias: { defence: 18, stamina: 16, attack: 10, magic: -4 } },
    { name: "Primordial Dragon", cls: "First-Age World Shaper", body: "cathedral-scaled ancient form pulsing with tectonic fissures", wings: "Colossal Storm-Carrying Titan Wings", move: "Horizon-Cleaving Ascent", bias: { hp: 18, elementalPower: 18, magic: 14, speed: -6 } },
    { name: "Void Dragon", cls: "Starless Rift Sovereign", body: "sleek ink-black silhouette framed by drifting violet starlight", wings: "Rift-Torn Gravity-Veil Wings", move: "Dimensional Rift Fold-Step", bias: { magic: 16, elementalPower: 16, intelligence: 12, hp: -4 } },
    { name: "Original Hybrid Dragon", cls: "Rare Cross-Lineage Sovereign", body: "unusual hybrid draconic anatomy blending two distinct dragon families", wings: "Dual-Form Shifting Elemental Wings", move: "Adaptive Hybrid Wing-Surge", bias: { elementalPower: 14, magic: 12, speed: 10, intelligence: 10 } },
  ];

  // 18 Elemental Affinities
  const ELEMENTS = [
    { name: "Fire", color: "#F97316", scales: "Obsidian-Crimson", wings: "Molten Amber", eyes: "Blazing Gold", habitat: "Volcanic Caldera Peaks", climate: "Scorching Geothermal", breath: "Cinder-Nova Flame Breath", weakness: "Deep Glacial Frost", aura: "rising volcanic embers and shimmering heat haze" },
    { name: "Water", color: "#38BDF8", scales: "Deep Sapphire", wings: "Cerulean Mist", eyes: "Tidal Turquoise", habitat: "Abyssal Coral Trenches", climate: "Oceanic Monsoon", breath: "High-Pressure Abyssal Torrent", weakness: "High-Voltage Lightning", aura: "orbiting luminous water ribbons and sea-spray" },
    { name: "Earth", color: "#D97706", scales: "Basalt Bronze", wings: "Sandstone Ochre", eyes: "Warm Amber", habitat: "Granite Spire Canyons", climate: "Arid Highland", breath: "Petrifying Basalt Shard-Storm", weakness: "Resonant Wind Erosion", aura: "levitating basalt pebbles and golden mineral dust" },
    { name: "Wind", color: "#A7F3D0", scales: "Silver-Jade", wings: "Translucent Pearl", eyes: "Pale Emerald", habitat: "Cloud-Piercing Sky Pillars", climate: "Breezy Alpine", breath: "Cyclone Gale-Shear Roar", weakness: "Heavy Gravity Anchors", aura: "swirling translucent slipstream currents" },
    { name: "Lightning", color: "#FACC15", scales: "Storm Indigo", wings: "Crackling Gold", eyes: "Electric Cyan", habitat: "Perpetual Thunder-Spire Crags", climate: "Hyper-Charged Tempest", breath: "Arc-Cascade Thunder Beam", weakness: "Grounded Earth Insulation", aura: "dancing static arcs humming with ozone" },
    { name: "Ice", color: "#7DD3FC", scales: "Glacial Ivory", wings: "Frost-Glass Blue", eyes: "Pale Diamond", habitat: "Northern Aurora Ice-Shelves", climate: "Sub-Zero Glacial", breath: "Absolute-Zero Rime Breath", weakness: "Sustained Magma Heat", aura: "drifting diamond-dust frost crystals" },
    { name: "Nature", color: "#4ADE80", scales: "Emerald Moss", wings: "Autumn-Leaf Gold", eyes: "Verdant Jade", habitat: "Ancient Canopy World-Woods", climate: "Lush Temperate Rain", breath: "Blooming Thorn-Spore Tempest", weakness: "Corrosive Blight & Wildfire", aura: "floating emerald spores and golden pollen" },
    { name: "Light", color: "#FDE68A", scales: "Radiant Ivory-Gold", wings: "Sunbeam Pearl", eyes: "Solar Gold", habitat: "Sunlit Cloud-Sanctuary Peaks", climate: "Bright Alpine Clear", breath: "Prismatic Dawn-Ray Cascade", weakness: "Deep Abyssal Umbra", aura: "warm sunlit halos refracting gentle rainbows" },
    { name: "Darkness", color: "#8B5CF6", scales: "Velvet Midnight", wings: "Smoky Eclipse", eyes: "Glowing Violet", habitat: "Moonless Obsidian Caverns", climate: "Perpetual Twilight", breath: "Eclipse Shadow-Veil Exhale", weakness: "Focused Solar Radiance", aura: "curling velvet umbra mist and violet sparks" },
    { name: "Poison", color: "#A3E635", scales: "Venomous Viridian", wings: "Mire Chartreuse", eyes: "Acid Yellow", habitat: "Bioluminescent Sulfur Marshes", climate: "Humid Caustic Bog", breath: "Corrosive Alchemical Mire Cloud", weakness: "Purifying Wind & Light", aura: "glowing emerald vapour trails" },
    { name: "Arcane", color: "#C084FC", scales: "Amethyst Star-Scale", wings: "Glyph-Woven Violet", eyes: "Luminous Magenta", habitat: "Floating Ley-Line Ruins", climate: "Mana-Charged Temperate", breath: "Runic Star-Weave Beam", weakness: "Null-Mana Void Fields", aura: "slowly rotating translucent arcane glyph rings" },
    { name: "Void", color: "#A855F7", scales: "Starless Pitch-Black", wings: "Nebula-Rift Indigo", eyes: "Hollow White-Violet", habitat: "Shattered Rim Chasms", climate: "Silent Thin-Air Twilight", breath: "Singularity Gravity-Pulse Breath", weakness: "Harmonized Celestial Light", aura: "soft gravitational lensing dotted with tiny star-motes" },
    { name: "Metal", color: "#CBD5E1", scales: "Tempered Mythril-Silver", wings: "Burnished Brass-Steel", eyes: "Molten Copper", habitat: "Magnetic Iron-Vein Mountains", climate: "Crisp Metallic Highland", breath: "Superheated Shrapnel-Forge Stream", weakness: "Corrosive Acid & Lightning", aura: "floating magnetized silver filings" },
    { name: "Crystal", color: "#67E8F9", scales: "Faceted Opal-Quartz", wings: "Prism-Shard Cyan", eyes: "Refractive Prism", habitat: "Singing Crystal Cathedral Caves", climate: "Dry Resonant Cool", breath: "Refracting Diamond-Beam Volley", weakness: "Sonic Shatter Vibrations", aura: "shimmering prismatic light shards" },
    { name: "Plasma", color: "#F472B6", scales: "Charcoal-Magenta", wings: "Ionized Rose-Cyan", eyes: "White-Hot Pink", habitat: "Upper Ionosphere Storm-Ridges", climate: "Electrified High-Altitude", breath: "Superheated Ion-Plasma Lance", weakness: "Cryo-Dampening Fields", aura: "flickering magenta-and-cyan plasma corona" },
    { name: "Time", color: "#F5D76E", scales: "Antique Sand-Gold", wings: "Clockwork Amber-Mist", eyes: "Silver-Gold", habitat: "Frozen-Moment Desert Monoliths", climate: "Timeless Dry Calm", breath: "Chrono-Stasis Echo Wave", weakness: "Chaotic Spatial Rifts", aura: "drifting golden sand-motes moving gently backward" },
    { name: "Space", color: "#818CF8", scales: "Deep Cosmos Indigo", wings: "Starfield Translucent", eyes: "Nebula Cyan", habitat: "High-Altitude Astral Summits", climate: "Thin Starlit Alpine", breath: "Astral Horizon Warp-Pulse", weakness: "Temporal Anchor Seals", aura: "miniature orbiting constellation sparks" },
    { name: "Neutral", color: "#E2E8F0", scales: "Slate Silver-Grey", wings: "Weathered Ash-Gold", eyes: "Steady Amber", habitat: "Wind-Swept Frontier Plateaus", climate: "Balanced Four-Season", breath: "Concussive Sonic Roar-Wave", weakness: "Extreme Dual-Element Combos", aura: "clean rippling kinetic air distortion" },
  ];

  const NAMES = {
    prefixes: [
      "Aure", "Bael", "Cinder", "Drak", "Elys", "Fael", "Gala", "Hesp",
      "Ignis", "Kael", "Lumi", "Mal", "Nyx", "Obsi", "Pyra", "Rhaeg",
      "Sola", "Thal", "Umbr", "Val", "Vesper", "Vyrm", "Xylo", "Zeph",
    ],
    suffixes: [
      "rion", "ax", "ion", "oth", "arys", "en", "or", "is", "vex", "on",
      "ael", "yra", "us", "ir", "al", "eth", "os", "ian",
    ],
    titles: [
      "Sovereign of the Starless Peaks",
      "Keeper of the First Ember",
      "The Winged Eclipse",
      "Warden of Shattered Horizons",
      "Echo of the Elder Skies",
      "Crown of the Astral Spire",
      "Whisper of the Deep Vault",
      "Herald of the Turning Age",
      "The Unbroken Scale",
      "Watcher Beyond the Clouds",
    ],
    discoveryStatuses: [
      "Confirmed in Royal Draconic Archive",
      "Sighted Once Over Frontier Ridges",
      "Mythologized in Ancient Tapestries",
      "Tracked by Sky-Cartographer Guild",
      "Dormant — Sanctuary Protected",
      "Newly Cataloged Anomaly",
    ],
  };

  const PERSONALITY = {
    temperaments: ["Regal & Measured", "Fiercely Territorial", "Playfully Curious", "Serene & Philosophical", "Proud & Noble", "Aloof & Enigmatic", "Protective & Vigilant"],
    intelligence: ["Cunning Predator Instinct", "Sharp Strategic Mind", "Scholarly Polyglot Intellect", "Ancient Transcendent Wisdom"],
    aggression: ["Low — Avoids Unneeded Conflict", "Moderate — Defends Territory Firmly", "High — Challenges Rivals Quickly", "Measured — Strikes Only When Provoked"],
    loyalty: ["Fiercely Independent", "Devoted to Bloodline Kin", "Honors Ancient Sworn Oaths", "Loyal Only to Worthy Seekers"],
    curiosity: ["Fascinated by Mortal Music & Craft", "Collects Star-Charts & Rare Minerals", "Indifferent to Smaller Civilizations", "Observes Travellers from High Ridges"],
    social: ["Solitary Monarch", "Bonded Pair Guardian", "Elder of a Regional Flight", "Secretive Mountain Hermit"],
    territorial: ["Patrols a 300-League Sky-Ring Weekly", "Marks Borders with Elemental Runes", "Permits Peaceful Pilgrims Along Marked Trails", "Closes Its Peak During Solstice Storms"],
    sleeping: ["Slumbers Months at a Time Beneath Warm Crystal Shelves", "Rests Lightly Perched Atop High Spires at Noon", "Enters Multi-Decade Meditative Hibernation", "Sleeps Amid Swirling Cloud Banks"],
    hunting: ["High-Altitude Thermal Swoop", "Patient Ambush from Mist or Trench", "Absorbs Ambient Elemental Energy Primarily", "Hunts Colossal Frontier Beasts at Dusk"],
    relations: ["Respected from Afar by Coastal Kingdoms", "Trades Ancient Lore for Artisanal Goldwork", "Wary of Airships Crossing Its Peak", "Acts as Silent Guardian Over Nearby Valleys"],
  };

  const LORE = {
    origins: [
      "Hatched during a rare twin-moon eclipse atop an elemental ley-line convergence.",
      "Descended from the First Flight that charted the high continents before mortal kingdoms rose.",
      "Awakened inside a sealed crystal geode deep beneath a sunken mountain citadel.",
      "Born when a falling comet fractured across an ancient draconic sanctuary.",
    ],
    achievements: [
      "Calmed a century-long tempest by reshaping a shattered mountain ridge.",
      "Preserved an entire library of vanished star-maps inside its highland vault.",
      "Fended off an ancient abyssal incursion to keep the frontier skies open.",
      "Guided lost explorers safely through an eternal blizzard with its luminous aura.",
    ],
    battles: [
      "The Sky-Duel of Ashen Crown — fought a rival colossus for three sleepless nights before declaring an honorable truce.",
      "Siege of the Obsidian Spire — shattered a rogue automaton fleet attempting to strip its mountain veins.",
      "Battle of the Shattered Sea — drove a primordial deep-trench leviathan back below the abyssal shelf.",
      "Never defeated in single sky-combat across four recorded centuries.",
    ],
    civRelations: [
      "Revered as a living symbol of wisdom by mountain scholars.",
      "Maintains a strict non-interference pact with neighboring trade republics.",
      "Occasionally invites worthy guild bards to recite chronicles at its threshold.",
      "Regarded with cautious awe; airship routes curve respectfully around its valley.",
    ],
    records: [
      "Recorded in Folio IV of the Starless Compendium with gilded marginalia.",
      "First sketched by Royal Cartographer Lyra Veyne during the Amber Equinox.",
      "Mentioned only in fragmented bardic ballads and weathered stone steles.",
    ],
    secrets: [
      "Hides a clutch of dormant crystalline eggs inside an inaccessible sub-glacial grotto.",
      "Its scales subtly change hue to mirror approaching planar weather days in advance.",
      "Can speak every mortal tongue fluently, yet chooses silence before arrogant visitors.",
      "Guards a sleeping primordial compass pointing toward a lost floating archipelago.",
    ],
    prophecies: [
      "When three moons align above its peak, its roar will awaken a forgotten sky-bridge.",
      "Scrolls foretell it will lend a single shed scale to forge an era-defining relic.",
      "Ancient verses claim its final flight will unveil an uncharted starlit continent.",
      "No formal prophecy — its legend is still being written across the clouds.",
    ],
    statuses: [
      "Active — Roaming Its Sovereign Territory",
      "Slumbering in Deep Sanctuary",
      "Wandering High-Altitude Migratory Currents",
      "Observed Guarding Ancient Ruins",
    ],
  };

  window.DragonData = {
    RARITIES,
    RANKS,
    AGES,
    SIZES,
    SPECIES,
    ELEMENTS,
    NAMES,
    PERSONALITY,
    LORE,
  };
})(window);
