/**
 * DUNGEON RNG — Fantasy Dungeon Procedural Datasets
 * Generator #11 | Phase 13 | Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window) {
  "use strict";

  const RARITIES = [
    { name: "Common", chance: 35, tier: 1, color: "#9A96A6", border: "#6F6B7A", badgeBg: "#1F1E26", floorRange: [2, 3], bonusLoot: 0 },
    { name: "Uncommon", chance: 24, tier: 2, color: "#4ADE80", border: "#22C55E", badgeBg: "#10281B", floorRange: [2, 4], bonusLoot: 1 },
    { name: "Rare", chance: 16, tier: 3, color: "#60A5FA", border: "#3B82F6", badgeBg: "#10203A", floorRange: [3, 4], bonusLoot: 1 },
    { name: "Epic", chance: 11, tier: 4, color: "#C084FC", border: "#A855F7", badgeBg: "#241338", floorRange: [3, 5], bonusLoot: 2 },
    { name: "Legendary", chance: 6, tier: 5, color: "#D4AF37", border: "#E5C158", badgeBg: "#2D2410", floorRange: [4, 5], bonusLoot: 2 },
    { name: "Mythical", chance: 4, tier: 6, color: "#F43F5E", border: "#FB7185", badgeBg: "#32101A", floorRange: [4, 6], bonusLoot: 3 },
    { name: "Ancient", chance: 3, tier: 7, color: "#F59E0B", border: "#FBBF24", badgeBg: "#2C1D0C", floorRange: [4, 6], bonusLoot: 3 },
    { name: "Unknown", chance: 1, tier: 8, color: "#FFF7D6", border: "#E9D5FF", badgeBg: "#271A38", floorRange: [5, 6], bonusLoot: 4 },
  ];

  // Threat Rank rolled independently from Rarity
  const THREAT_RANKS = [
    { name: "Rank F", chance: 16, level: 1, color: "#94A3B8", label: "Novice Delve", popRange: [12, 35], challengeDiff: "Low" },
    { name: "Rank E", chance: 18, level: 2, color: "#A3E635", label: "Scout Hazard", popRange: [25, 65], challengeDiff: "Low–Moderate" },
    { name: "Rank D", chance: 18, level: 3, color: "#4ADE80", label: "Standard Expedition", popRange: [45, 110], challengeDiff: "Moderate" },
    { name: "Rank C", chance: 15, level: 4, color: "#38BDF8", label: "Veteran Delve", popRange: [80, 180], challengeDiff: "Challenging" },
    { name: "Rank B", chance: 12, level: 5, color: "#818CF8", label: "Elite Raid", popRange: [120, 260], challengeDiff: "High" },
    { name: "Rank A", chance: 9, level: 6, color: "#C084FC", label: "Kingdom Threat", popRange: [180, 380], challengeDiff: "Severe" },
    { name: "Rank S", chance: 6, level: 7, color: "#D4AF37", label: "Calamity Vault", popRange: [240, 520], challengeDiff: "Extreme" },
    { name: "Rank SS", chance: 4, level: 8, color: "#F43F5E", label: "Cataclysmic Abyss", popRange: [320, 750], challengeDiff: "Lethal" },
    { name: "Rank EX", chance: 2, level: 9, color: "#FFF7D6", label: "Uncharted Anomaly", popRange: [400, 999], challengeDiff: "Beyond Scale" },
  ];

  const DUNGEON_TYPES = [
    { name: "Ancient Ruins", classification: "Collapsed Megalith", env: "Overgrown Stone Ruins", palette: "mossy slate and muted gold", arch: "crumbling colonnades and vine-wrapped arches" },
    { name: "Abandoned Castle", classification: "Fortified Keep", env: "Highland Keep", palette: "charcoal masonry and tarnished bronze", arch: "vaulted ramparts, portcullises, and spiral stairwells" },
    { name: "Underground Labyrinth", classification: "Subterranean Maze", env: "Deep Stone Tunnels", palette: "obsidian stone and pale lantern amber", arch: "interlocking stone corridors and carved monolith gates" },
    { name: "Forgotten Temple", classification: "Relic Sanctuary", env: "Highland Sanctuary", palette: "weathered sandstone and gilded purple drapes", arch: "pillared inner sanctums and runic mosaic floors" },
    { name: "Haunted Mansion", classification: "Cursed Estate", env: "Mist-Shrouded Manor", palette: "ebony timber and ghostly violet candlelight", arch: "creaking galleries, grand foyers, and secret study doors" },
    { name: "Crystal Cavern", classification: "Prismatic Grotto", env: "Crystalline Underground", palette: "deep indigo rock and glowing cyan-violet quartz", arch: "natural geode domes and luminous crystal bridges" },
    { name: "Volcanic Dungeon", classification: "Magma Forge", env: "Volcanic Caldera", palette: "basalt black and molten ember orange", arch: "obsidian walkways suspended over glowing magma channels" },
    { name: "Frozen Fortress", classification: "Glacial Citadel", env: "Arctic Glacier", palette: "glacial frost blue and steel silver", arch: "ice-sheathed battlements and frozen vaulted halls" },
    { name: "Sunken City", classification: "Abyssal Metropolis", env: "Submerged Reef Ruins", palette: "abyssal teal and bioluminescent pearl", arch: "barnacle-crusted aqueducts and air-sealed marble domes" },
    { name: "Magical Tower", classification: "Arcane Spire", env: "Ley-Line Spire", palette: "midnight violet and floating gold runes", arch: "levitating circular landings and star-charted ceilings" },
    { name: "Underground Prison", classification: "Subterranean Gaol", env: "Bedrock Catacombs", palette: "iron grey and dim torch ochre", arch: "tiered cellblocks, heavy iron grates, and guard watchposts" },
    { name: "Ancient Battlefield", classification: "Hollow Warground", env: "Ashen Trench Fields", palette: "ash grey and ember crimson", arch: "buried siege bunkers, broken standards, and subterranean warrens" },
    { name: "Monster Nest", classification: "Apex Warren", env: "Wild Frontier Caverns", palette: "deep forest umber and bio-amber", arch: "organic resin tunnels, claw-carved dens, and brood chambers" },
    { name: "Corrupted Sanctuary", classification: "Blighted Cloister", env: "Twilight Blightlands", palette: "corrupted plum and sickly pale gold", arch: "fractured meditation halls tangled with shadow-thorns" },
    { name: "Dimensional Rift", classification: "Planar Anomaly", env: "Starless Void Pocket", palette: "void black, electric magenta, and starlight gold", arch: "floating broken flagstones and gravity-bent portals" },
    { name: "Forgotten Civilization", classification: "Lost Empire Vault", env: "Buried Desert Metropolis", palette: "sun-baked ochre, lapis blue, and ancient gold", arch: "colossal stepped pyramids, bronze gears, and mural halls" },
  ];

  const ORIGINAL_TYPE_ADJ = ["Starless", "Clockwork", "Shattered", "Whispering", "Astral", "Gilded", "Mirage", "Obsidian", "Tidal", "Verdant"];
  const ORIGINAL_TYPE_NOUN = ["Necropolis", "Observatory", "Archive", "Foundry", "Catacomb", "Aqueduct", "Reliquary", "Spire", "Bastion", "Chasm"];

  const NAMES = {
    prefixes: [
      "Ashen", "Astral", "Blackthorn", "Cinder", "Crimson", "Dusk", "Ebon",
      "Elder", "Forsaken", "Frostbound", "Gilded", "Gloom", "Hollow", "Iron",
      "Lunar", "Midnight", "Obsidian", "Shattered", "Silent", "Starless",
      "Storm", "Sunken", "Twilight", "Umbral", "Veiled", "Whispering",
    ],
    nouns: [
      "Abyss", "Archive", "Bastion", "Catacombs", "Citadel", "Crypt", "Depths",
      "Forge", "Halls", "Keep", "Labyrinth", "Maw", "Sanctum", "Spire",
      "Stronghold", "Temple", "Tomb", "Undercroft", "Vault", "Warren",
    ],
    suffixes: [
      "of the First Dawn", "of Forgotten Kings", "of Starless Skies",
      "of Shattered Seals", "of the Silent Watch", "of Endless Ash",
      "of the Sunken Crown", "of Whispering Stone", "of the Astral Tide",
      "of Broken Oaths", "of the Glass Horizon", "of Frozen Echoes",
    ],
    discoveryStatuses: [
      "Newly Unsealed — Unmapped Beyond Floor 1",
      "Partially Charted by Guild Scouts",
      "Restricted Delve — High-Risk Notice Posted",
      "Mythic Rumor — Recently Confirmed Entrance",
      "Active Expedition Site",
      "Quarantined by Royal Decree",
    ],
  };

  const ENVIRONMENTS = {
    secondary: [
      "Flooded Sub-Tunnels", "Bioluminescent Fungal Groves", "Collapsed Mine Shafts",
      "Crystalline Ley-Line Fissures", "Wind-Swept Chasm Bridges", "Ancient Aqueduct Drains",
      "Dusty Archival Vaults", "Permafrost Rim Galleries", "Volcanic Steam Vents",
    ],
    climates: [
      "Cold & Damp", "Dry & Dusty", "Humid & Stifling", "Freezing & Gale-Swept",
      "Scorching & Sulfurous", "Eerily Still & Temperate", "Shifting Arcane Static",
    ],
    lightings: [
      "Flickering Ever-Torches", "Bioluminescent Moss & Crystals", "Pitch Black (Darkvision Required)",
      "Pale Starlight Cracks Overhead", "Glowing Runic Braziers", "Dim Violet Arcane Fog",
    ],
    visibilities: [
      "Clear within lantern range (25m)", "Hazy mist limits sight to 12m",
      "Dense gloom — barely 6m ahead", "Shimmering refraction distorts distant halls",
      "Crisp crystalline reflection throughout",
    ],
    ambientSounds: [
      "Distant dripping water and faint wind whistling through cracks",
      "Low resonant hum vibrating from deep beneath the floor",
      "Occasional shifting stone gears and muffled echoes",
      "Whispering drafts that mimic faint distant voices",
      "Crackling frost crystals and groaning subterranean timbers",
    ],
    magicalInfluences: [
      "Dense Ambient Mana — spells echo with bright sparks",
      "Temporal Drift — minutes inside feel like hours outside",
      "Arcane Static — compasses spin unpredictably",
      "Dormant Protective Wards — old seals still shimmer when approached",
      "Elemental Saturation — air tastes faintly of ozone and ash",
      "Minimal Magic — eerily mundane and ancient",
    ],
    hazards: [
      "Loose ceiling masonry and narrow chasm ledges",
      "Drifting pockets of sleep-inducing spore mist",
      "Sudden temperature drops across flooded chambers",
      "Unstable magical discharge near cracked obelisks",
      "Slippery mineral crusts and sudden subterranean drafts",
    ],
  };

  const STRUCTURE = {
    entrances: [
      "Half-buried stone archway behind a waterfall",
      "Collapsed bronze hatch inside an old watchtower cellar",
      "Carved monolith staircase exposed after a mountainside landslide",
      "Sunken spiral shaft revealed only during low tide",
      "Weathered obsidian gate framed by twin unlit braziers",
    ],
    secondaryEntrances: [
      "Narrow ventilation chimney high along the cliff face",
      "Flooded smugglers' culvert connecting to Floor 2",
      "Concealed teleportation plinth linked to a distant ruin",
      "Abandoned quarry tunnel partially blocked by roots",
    ],
    exits: [
      "Ancient return-beacon plinth behind the Boss Arena",
      "Collapsed cliffside balcony overlooking the valley below",
      "Sealed freight lift ascending directly to the surface ridge",
      "Glowing exit portal that activates once the core seal unlocks",
    ],
    floorThemes: [
      { name: "Outer Threshold", desc: "Weathered entry chambers showing signs of past scouts and crumbling outer wards." },
      { name: "Watchers' Galleries", desc: "Long vaulted corridors lined with sentinel alcoves, puzzle gates, and ancient mural halls." },
      { name: "Sunken Workings", desc: "Deeper utilitarian halls containing forgotten workshops, flooded cisterns, and sealed storage vaults." },
      { name: "Resonant Sanctum", desc: "High-mana inner chambers where ancient mechanisms and elemental veins pulse strongly." },
      { name: "Abyssal Reliquary", desc: "Restricted inner vaults built to safeguard forbidden lore, priceless relics, and sleeping guardians." },
      { name: "Heart of the Sovereign", desc: "The deepest monumental chamber housing the dungeon's central power source and presiding boss." },
    ],
    connections: [
      "Broad spiral stone staircases guarded by runic archways",
      "Counterweighted bronze pulley lifts and narrow service stairs",
      "Descending crystal ramps and glowing planar stepping-stones",
      "Steep switchback ledges bridged by weathered chain-walks",
    ],
  };

  const ROOM_TYPES = [
    "Entrance Hall", "Combat Room", "Treasure Room", "Puzzle Room", "Trap Room",
    "Rest Area", "Library", "Prison", "Shrine", "Boss Arena",
    "Hidden Chamber", "Ancient Laboratory", "Storage Room", "Exit Chamber",
  ];

  const CHALLENGES = [
    { type: "Pressure Mechanism", desc: "Weighted flagstones along a narrow gallery trigger ancient stone shutters when stepped on out of sequence.", consequence: "Temporarily seals the nearest exit until the floor pattern is reset." },
    { type: "Magical Seal", desc: "A shimmering geometric barrier locks an inner archway behind three rotating rune rings.", consequence: "Repels forced entry with a harmless concussive push and sounds an arcane chime." },
    { type: "Illusion Chamber", desc: "Mirrored walls and enchanted mist loop corridors back toward the room's entrance.", consequence: "Disorients explorers and drains precious lantern oil until the true doorway is spotted." },
    { type: "Collapsing Passage", desc: "Fractured ceiling arches rumble whenever heavy footsteps or loud spells echo through the hall.", consequence: "Drops rubble that blocks retreat and forces the party onto a deeper detour." },
    { type: "Elemental Barrier", desc: "Rhythmic curtains of frost vapour or amber embers surge across a bridge at timed intervals.", consequence: "Inflicts elemental fatigue if crossed out of rhythm." },
    { type: "Cursed Room", desc: "A heavy aura of ancient melancholy slows reflexes and dims non-magical torchlight.", consequence: "Applies temporary sluggishness until the room's focus crystal is cleansed or bypassed." },
    { type: "Ancient Puzzle", desc: "Four rotating star-dials must align with the mural constellations carved into the dome.", consequence: "Incorrect alignments awaken dormant stone sentinel drones." },
    { type: "Moving Labyrinth", desc: "Subterranean gear-tracks quietly rotate adjoining corridor walls every ten minutes.", consequence: "Alters escape routes and splits unprepared scouting groups." },
    { type: "Magical Darkness", desc: "Ink-black enchanted fog blankets a sunken chamber, swallowing ordinary flames.", consequence: "Reduces sight to arm's length and masks lurking ambushers." },
    { type: "Guardian Trial", desc: "An inscribed plinth challenges intruders to prove courage, wit, or restraint before the vault opens.", consequence: "Failing the riddle summons an arcane trial construct to test the party." },
  ];

  const INHABITANTS = {
    species: [
      "Hollow-Bone Sentinels", "Cinder-Scale Stalkers", "Prism-Shell Crawlers",
      "Mist-Veil Wraiths", "Runic Stone Golems", "Abyssal Tide-Lurkers",
      "Spore-Bloom Treants", "Shadow-Wing Gargoyles", "Clockwork Wardens",
      "Aether-Maw Slimes", "Frost-Mane Hounds", "Starless Rift-Sprites",
    ],
    guardians: [
      "Twin Obsidian Shield-Golems anchored beside inner vault doors",
      "Armored Drake-Hatchlings patrolling the upper galleries",
      "Floating Crystal Obelisks projecting synchronized ward beams",
      "Silent Spectral Knights sworn to defend the inner sanctum",
    ],
    wandering: [
      "Scavenging tunnel-crawlers drawn to lantern light",
      "Restless arcane wisps drifting between cracked ley-pillars",
      "Territorial cavern stalkers prowling side passages",
      "Rival dungeon-delvers' lost clockwork scout drones",
    ],
    neutrals: [
      "Luminous moss-beetles that flee noise and indicate clean air",
      "Curious crystal bats roosting peacefully high above vaults",
      "Ancient stone tortoises slowly grazing on mineral lichen",
      "Harmless echo-moths that flock toward active magic",
    ],
    spirits: [
      "Echoes of the dungeon's original architects repeating silent blueprints",
      "Lantern-bearing archive spirits murmuring forgotten catalogs",
      "Sorrowful watchmen bound to warn travelers of the deepest floor",
    ],
    npcs: [
      "Lost Cartographer Pell, sketching Floor 2 from inside a safe shrine",
      "Wandering Relic Broker Vessa, trading spare torches for ancient rubbings",
      "Retired Guild Scout Bram, camped quietly beside a warm rest brazier",
      "A polite animated brass owl offering cryptic hints for shiny coins",
    ],
  };

  const TREASURES = {
    common: [
      { name: "Tarnished Sovereign Coins", category: "Common Treasure", rarity: "Common", desc: "A heavy leather pouch stamped with the crest of a vanished realm." },
      { name: "Runed Expedition Lantern", category: "Common Treasure", rarity: "Common", desc: "A sturdy brass lantern that burns cleanly for three days per oil vial." },
      { name: "Uncut Cavern Quartz Cluster", category: "Common Treasure", rarity: "Uncommon", desc: "Clear mineral prisms valued by frontier enchanters and jewelers." },
    ],
    rare: [
      { name: "Gilded Cartographer's Astrolabe", category: "Rare Treasure", rarity: "Rare", desc: "An intact astronomical dial etched with hidden trade-sea routes." },
      { name: "Sovereign Signet Coffer", category: "Rare Treasure", rarity: "Rare", desc: "Velvet-lined box containing silver seals and preserved wax charters." },
      { name: "Luminous Wyrm-Scale Mantle", category: "Rare Treasure", rarity: "Epic", desc: "Lightweight ceremonial cloak woven with shimmering mineral thread." },
    ],
    magical: [
      { name: "Aether-Thread Compass", category: "Magical Item", rarity: "Rare", desc: "Gently hums and points toward concealed stone switches or safe exits." },
      { name: "Bottled Dawnlight Vial", category: "Magical Item", rarity: "Epic", desc: "Releases thirty minutes of warm golden sunlight that clears magical darkness." },
      { name: "Ring of Steady Footing", category: "Magical Item", rarity: "Uncommon", desc: "Keeps its wearer balanced across slick frost, rubble, or narrow ledges." },
    ],
    relics: [
      { name: "Keystone of the Sunken Spire", category: "Ancient Relic", rarity: "Legendary", desc: "A faceted amethyst prism humming with pre-cataclysm harmonic energy." },
      { name: "Crown-Shard of First Embers", category: "Ancient Relic", rarity: "Mythical", desc: "A warm gilded crest fragment said to calm elemental storms." },
      { name: "Chronicle Slate of Starless Skies", category: "Ancient Relic", rarity: "Ancient", desc: "An indestructible obsidian tablet displaying shifting star maps." },
    ],
    hidden: [
      { name: "Architect's Master Skeleton Key", category: "Hidden Reward", rarity: "Epic", desc: "Tucked behind a loose mural brick; opens sealed storage doors effortlessly." },
      { name: "Forgotten Explorer's Coded Journal", category: "Hidden Reward", rarity: "Rare", desc: "Contains hand-drawn shortcuts and notes on the boss's rhythmic patterns." },
    ],
    equipment: [
      { name: "Bastion-Forged Buckler", category: "Special Equipment", rarity: "Rare", desc: "Hexagonal bronze shield etched with impact-dampening rune circles." },
      { name: "Obsidian-Edged Delver Blade", category: "Special Equipment", rarity: "Epic", desc: "Balanced short sword that emits a faint violet gleam near traps." },
      { name: "Starweave Explorer Boots", category: "Special Equipment", rarity: "Uncommon", desc: "Muffles footsteps on stone flags and resists mire or frost chill." },
    ],
    completion: [
      { name: "Heart-Core Seal of the Sanctum", category: "Completion Reward", rarity: "Legendary", desc: "Proof of conquering the deepest floor; commands huge bounties and royal prestige." },
      { name: "Sovereign Vault Charter & Trophy Chest", category: "Completion Reward", rarity: "Epic", desc: "Unlocked automatically upon defeating or pacifying the dungeon's guardian boss." },
    ],
  };

  const BOSS = {
    firstNames: ["Vaelkor", "Morvath", "Seraphyx", "Kaelgor", "Aurex", "Nyxara", "Thalorim", "Cinderak", "Ebonis", "Zephryx", "Orvian", "Solmira"],
    titles: [
      "The Eternal Gatekeeper", "Warden of the Shattered Vault", "Sovereign of Deep Echoes",
      "The Sleepless Sentinel", "Herald of the Sunken Crown", "Keeper of the Last Seal",
      "The Obsidian Arbiter", "Architect of the Endless Maze",
    ],
    species: ["Ancient Stone Colossus", "Abyssal Elder Drake", "Spectral Sovereign", "Crystalline Arch-Elemental", "Void-Touched Leviathan", "Runic Astral Chimera"],
    elements: ["Fire", "Ice", "Lightning", "Arcane", "Void", "Earth", "Water", "Shadow", "Crystal", "Light"],
    appearances: [
      "Towering armored silhouette wreathed in orbiting stone slabs and muted-gold runes",
      "Winged serpentine sovereign whose scales refract torchlight into violet arcs",
      "Floating crowned apparition bearing twin luminous lanterns and tattered royal banners",
      "Colossal faceted crystal entity pulsing with a slow-beating starlight core",
    ],
    mainAbilities: [
      "Sovereign Shockwave — slams the arena floor to send concentric energy rings outward",
      "Runic Volley — fires guided arcane lances from orbiting floating monoliths",
      "Calamity Sweep — cleaves across the central platform trailing elemental sparks",
      "Sanctum Surge — floods alternating arena tiles with volatile elemental force",
    ],
    specialAbilities: [
      "Vault Phase-Shift — briefly turns translucent and repositions beside the arena pillars",
      "Awaken Sentinels — animates two lesser stone wardens at half health",
      "Aegis Resonance — raises a crystalline barrier that shatters when struck from behind",
      "Eclipse Dimming — shrouds outer edges in mist, highlighting safe golden glyphs",
    ],
    roles: [
      "Sworn Eternal Custodian of the Deepest Vault",
      "Corrupted Former Protector Twisted by Centuries of Isolation",
      "Living Final Trial Constructed by the Dungeon's Architects",
      "Apex Sovereign That Claimed the Ruin as Its Throne",
    ],
  };

  const LORE = {
    purposes: [
      "Built as a grand arcane vault to safeguard unstable relics from wartime plunder.",
      "Constructed as a ceremonial fortress-monastery guarding a vital mountain pass.",
      "Designed as an underground observatory and archive for a vanished scholarly empire.",
      "Excavated to harvest deep elemental crystals and refine masterwork enchantments.",
      "Served as a royal refuge citadel meant to outlast a century-long winter.",
    ],
    creators: [
      "The High Artificers of the Aurelian Dynasty",
      "An alliance of Seven Archmages from the Starless Conclave",
      "Master Dwarven Stonewrights of Khaz-Dorum",
      "The Forgotten Sea-Kings of Old Thaloria",
      "A secretive pre-mythic order whose name was erased from stone",
    ],
    civilizations: [
      "First Dawn Empire", "Sky-Kingdom of Vaelis", "Sunken Realm of Thaloria",
      "Obsidian Dynasty of Umbrath", "Golden Concordat of Solmaria", "Uncharted Pre-Mythic Culture",
    ],
    abandonment: [
      "Sealed abruptly after a subterranean tremor cracked the central mana reservoir.",
      "Abandoned when shifting trade routes and harsh climates isolated the region.",
      "Evacuated during the Long Eclipse after its protective wards grew overly hostile.",
      "Swallowed by rising waters and volcanic ash over three quiet centuries.",
    ],
    events: [
      "Endured a forty-day siege without its inner vault doors ever yielding.",
      "Hosted a historic summit of guild masters before its lower halls went silent.",
      "Briefly reopened twenty years ago when a bright meteor struck nearby ridges.",
      "Cataloged in the Royal Atlas of Wonders before the original map was lost at sea.",
      "Sparked a brief treasure rush that ended after scouts encountered Floor 3's guardian.",
    ],
    explorers: [
      "Captain Mirella Vance — charted the first two floors before turning back at the Seal Gate.",
      "Scholar Corvus of Ravencrest — translated the entry lintel inscriptions safely.",
      "Veteran Delver Garrick — rescued three lost apprentices from the Illusion Chamber.",
      "The Silver Lantern Company — left supply caches inside the Floor 1 Rest Area.",
    ],
    legends: [
      "Locals swear a golden bell chimes underground whenever a worthy explorer enters.",
      "Tavern tales claim an intact royal airship blueprint rests inside the hidden chamber.",
      "Old maps mark the site with a triple diamond warning: 'Enter with light, leave with humility.'",
    ],
    secrets: [
      "The dungeon's deepest floor connects via a sealed mural tunnel to a forgotten surface valley.",
      "The Boss is actually maintaining a delicate seal that keeps an even older rift asleep.",
      "Speaking the founding civilization's greeting inside the Shrine reveals a secret vault.",
      "Every room's floor tiles form a giant astronomical calendar when viewed together.",
    ],
    conditions: [
      "Structurally sound in upper halls, increasingly fractured in the depths",
      "Preserved in uncanny stillness by lingering maintenance wards",
      "Overgrown with luminescent flora and mineral crusts",
      "Actively shifting as ancient counterweights slowly settle",
    ],
  };

  window.DungeonData = {
    RARITIES,
    THREAT_RANKS,
    DUNGEON_TYPES,
    ORIGINAL_TYPE_ADJ,
    ORIGINAL_TYPE_NOUN,
    NAMES,
    ENVIRONMENTS,
    STRUCTURE,
    ROOM_TYPES,
    CHALLENGES,
    INHABITANTS,
    TREASURES,
    BOSS,
    LORE,
  };
})(window);
