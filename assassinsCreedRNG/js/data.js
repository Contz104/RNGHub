/**
 * ASSASSIN'S CREED RNG — Unofficial Fan-Made Fictional Datasets
 * Generator #22 | Phase 24 | Folder: assassinsCreedRNG/
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 * Unofficial fan-made concept generator inspired by historical-fiction stealth RPGs.
 * No affiliation with Ubisoft. All text, quotes, lore & designs are 100% original.
 *
 * SAFETY: Strictly fictional lore, aesthetics, and narrative concepts only.
 * Zero real-world construction, concealment, modification, attack, or usage guidance.
 */
(function (window) {
  "use strict";

  // 7 Weighted Rarity Tiers (strictly 100% total)
  const RARITIES = [
    { name: "Common", chance: 34, tier: 1, color: "#94A3B8", border: "#64748B", bg: "#171A22" },
    { name: "Uncommon", chance: 24, tier: 2, color: "#4ADE80", border: "#22C55E", bg: "#0E2419" },
    { name: "Rare", chance: 17, tier: 3, color: "#38BDF8", border: "#0EA5E9", bg: "#0E1E32" },
    { name: "Epic", chance: 12, tier: 4, color: "#C084FC", border: "#A855F7", bg: "#201330" },
    { name: "Legendary", chance: 7, tier: 5, color: "#D4AF37", border: "#F5D76E", bg: "#2A2110" },
    { name: "Mythic", chance: 4, tier: 6, color: "#F87171", border: "#DC2626", bg: "#2E1114" },
    { name: "Ancient", chance: 2, tier: 7, color: "#FFF7D6", border: "#F5D76E", bg: "#302816" },
  ];

  // 10 Assassin Archetypes
  const ARCHETYPES = [
    "Master Assassin",
    "Rookie Assassin",
    "Brotherhood Agent",
    "Independent Assassin",
    "Former Templar",
    "Hidden Archivist",
    "Scout",
    "Mentor",
    "Rogue Assassin",
    "Legendary Assassin",
  ];

  // Fictional RPG Ranks
  const RANKS = [
    "Initiate of the Veil",
    "Apprentice Chronicler",
    "Acolyte of Shadows",
    "Field Sentinel",
    "Veteran Operant",
    "Order Keeper",
    "Master of the Hood",
    "Grand Mentor",
  ];

  // Names & Origins (fictional international flavor)
  const FIRST_NAMES_NEUTRAL = ["Avery", "Ezren", "Sora", "Kiran", "Tariq", "Linden", "Noor", "Rowan", "Vesper", "Shadi", "Remy", "Aris"];
  const FIRST_NAMES_FEM = ["Layla", "Camila", "Sofia", "Amira", "Yuki", "Chiara", "Nadia", "Elena", "Amina", "Katerina", "Meera", "Sabine"];
  const FIRST_NAMES_MASC = ["Darius", "Matteo", "Malik", "Henrik", "Kenji", "Rafael", "Farid", "Nikolai", "Soren", "Tomas", "Vikram", "Alvaro"];
  const SURNAMES = [
    "Al-Qamar", "Bellini", "Valmont", "Kuroda", "Castellanos", "Lindqvist",
    "Mansoor", "Ferraro", "Delacroix", "Haddad", "Moretti", "Vargas",
    "Ashcroft", "Takahashi", "Solari", "Navarro", "Rahman", "Kowalski",
  ];
  const CODENAMES = [
    "Silent Lantern", "Night Kestrel", "Obsidian Feather", "Gilded Shadow",
    "Ash Courier", "Silver Quill", "Echoing Hood", "Crimson Compass",
    "Velvet Watch", "Ember Cipher", "Starless Owl", "Twilight Scribe",
  ];
  const ORIGINS = [
    "Coastal port city of merchants and clockmakers",
    "Lantern-lit desert oasis archive town",
    "Misty mountain citadel above pine valleys",
    "Grand canal republic famous for bookbinders",
    "Island crossroads steeped in maritime folklore",
    "Bustling cobblestone capital of guilds and theaters",
  ];
  const CULTURAL_BACKGROUNDS = [
    "Scholarly Guild Family",
    "Maritime Navigator Lineage",
    "Independent Artisan Household",
    "Nomadic Cartographer Circle",
    "Cosmopolitan Merchant Quarter",
    "Quiet Monastic Library Upbringing",
  ];
  const OCCUPATIONS = [
    "Rare Manuscript Restorer",
    "Clocktower Cartographer",
    "City Rooftop Courier",
    "Lantern-Maker & Artisan",
    "Harbor Signal Keeper",
    "Traveling Astronomer",
    "Antique Bookbinder",
    "Diplomatic Translator",
  ];
  const APPEARANCES = [
    "Deep charcoal hooded coat with muted gold geometric trim and crimson sash",
    "Layered dark slate cloak accented by weathered leather bracers and silver hood clasp",
    "Tailored ivory-and-obsidian traveler tunic bearing subtle stitched compass embroidery",
    "Rain-darkened indigo mantle with antique bronze shoulder guard and woven hood scarf",
    "Minimalist midnight-red vest beneath a high-collared linen cloak lined with gold thread",
  ];
  const PERSONALITIES = [
    { name: "Composed & Reflective", strength: "Calm judgment even amid tangled conspiracies", weakness: "Hesitates to share personal doubts with allies" },
    { name: "Sharp & Witty", strength: "Turns tense diplomatic meetings to their advantage with humor", weakness: "Underestimates overly literal rivals" },
    { name: "Steadfast & Compassionate", strength: "Earns deep loyalty from citizens and fellow agents", weakness: "Takes risks to protect every bystander personally" },
    { name: "Curious & Scholarly", strength: "Spots subtle clues hidden inside architecture and old maps", weakness: "Gets absorbed in archival mysteries past midnight" },
    { name: "Bold & Idealistic", strength: "Inspires wavering cells with unbreakable conviction", weakness: "Clashes occasionally with cautious senior mentors" },
    { name: "Quiet & Observant", strength: "Remembers names, voices, and layouts after a single glance", weakness: "Remains distant even inside safe houses" },
  ];
  const SKILLS_POOL = [
    "Rooftop navigation & parkour storytelling",
    "Archival cipher decoding & calligraphy",
    "Multilingual diplomacy & disguise lore",
    "Precision urban cartography & landmark recall",
    "Lantern signaling & coded courier networks",
    "Historical artifact authentication & appraisal",
  ];
  const REPUTATIONS = [
    "Whispered about in tavern folklore as the unseen guardian of lost manuscripts",
    "Known among guildmasters for fair bargains and spotless discretion",
    "Respected by younger initiates for patient mentorship and calm humor",
    "Rumored to have solved a century-old vault riddle without leaving a footprint",
  ];

  // 8 Brotherhood & Faction Archetypes
  const FACTION_ARCHETYPES = [
    "Traditional Brotherhood",
    "Independent Cell",
    "Ancient Order",
    "Secret Network",
    "Reformed Brotherhood",
    "Exiled Brotherhood",
    "Regional Brotherhood",
    "Independent Resistance",
  ];
  const BROTHERHOOD_PREFIXES = ["Veiled", "Crimson", "Obsidian", "Gilded", "Lantern", "Starless", "Ashen", "Silent"];
  const BROTHERHOOD_NOUNS = ["Talon", "Horizon", "Quill", "Archive", "Compass", "Vanguard", "Aegis", "Watch"];
  const FACTION_SYMBOLS = [
    "Minimalist hooded chevron over a rising crescent",
    "Stylized eagle-feather framing an eight-point star",
    "Broken golden chain encircling a wax-sealed scroll",
    "Open astrolabe ring resting above twin obsidian wings",
  ];
  const RIVAL_PREFIXES = ["Iron", "Sovereign", "Eclipse", "Aurelian", "Marble", "Cinder"];
  const RIVAL_NOUNS = ["Directorate", "Syndicate", "Consortium", "Dominion", "Conclave", "Ledger"];

  // 9 Historical-Inspired Eras (strictly fictionalized inspirations, clearly labelled)
  const ERAS = [
    { name: "Ancient Civilizations", approx: "Inspired by Bronze/Early Iron Antiquity (Fictional)", region: "Sun-Baked River Delta & Sand Citadel", culture: "Scribe-guilds, terraced temples & star observatories", arch: "Carved sandstone obelisks & pillared courtyards", clothing: "Draped linen robes with bronze medallions", conflict: "A hidden syndicate hoards forbidden astronomical tablets." },
    { name: "Classical Antiquity", approx: "Inspired by Mediterranean Maritime Leagues (Fictional)", region: "Harbor Archipelago & Marble Acropolis", culture: "Philosophers, dramatists & competitive sea traders", arch: "Fluted colonnades, mosaic plazas & stone aqueducts", clothing: "Layered ivory cloaks pinned with gold clasps", conflict: "Rival councils debate who should guard an ancient sea-chart." },
    { name: "Medieval Period", approx: "Inspired by High Medieval Guild Towns (Fictional)", region: "Walled Timber & Limestone Valley", culture: "Illuminated scriptoria, bell-towers & artisan fairs", arch: "Soaring stone keeps, arched bridges & lantern alleys", clothing: "Heavy wool hooded mantles with stitched guild crests", conflict: "Secret ledgers threaten the autonomy of three free charter towns." },
    { name: "Renaissance", approx: "Inspired by 15th–16th Century Canal & Art Republics (Fictional)", region: "Golden Lagoon Republic & Hilltop Villas", culture: "Painters, clockmakers & daring printing-press scholars", arch: "Domed cathedrals, frescoed loggias & mirrored canals", clothing: "Velvet doublets, silk sashes & embossed hoods", conflict: "A rival banking house attempts to silence the city's independent printers." },
    { name: "Age of Exploration", approx: "Inspired by Oceanic Charting Eras (Fictional)", region: "Monsoon Strait & Spice-Trade Port", culture: "Navigators, cartographers & multilingual dock markets", arch: "Watchtowers, timber piers & coral-stone warehouses", clothing: "Weathered sea-coats, compass belts & brass buckles", conflict: "Two expeditions race to recover a lost star-atlas before monsoon season." },
    { name: "Industrial Revolution", approx: "Inspired by 19th Century Steam & Rail Cities (Fictional)", region: "Foggy Foundry Metropolis & Clockwork Bridges", culture: "Inventors, journalists & rail-union storytellers", arch: "Iron glasshouses, gas-lit alleys & soaring chimneys", clothing: "High-collared greatcoats, tweed caps & gilded pocket watches", conflict: "An unaccountable conglomerate seeks control over the city's telegraph archive." },
    { name: "Early Modern Era", approx: "Inspired by Enlightenment Salon Capitals (Fictional)", region: "Grand Boulevard Capital & Winter Palace Quarter", culture: "Essayists, astronomers & masked opera circles", arch: "Symmetrical courtyards, wrought-iron gates & libraries", clothing: "Trimmed frock coats, tricorn-inspired hoods & embroidered cuffs", conflict: "Encrypted pamphlets expose a secret censorship committee." },
    { name: "Modern-inspired Fiction", approx: "Contemporary Fictional Retro-Tech Setting", region: "Neon-Lit Rooftop Metro & Underground Archive", culture: "Digital historians, indie journalists & puzzle solvers", arch: "Glass towers overlooking preserved historic alleyways", clothing: "Sleek matte-black tech jackets with subtle gold trim", conflict: "A mysterious data vault holds centuries of altered historical records." },
    { name: "Alternate History", approx: "Clockwork-Astrolabe Steampunk-Fantasy Fiction", region: "Sky-Arch Airship Citadel & Brass Observatory", culture: "Aether engineers, guild chroniclers & sky-navigators", arch: "Hanging steel walkways, gilded domes & rotating beacons", clothing: "Aviator-hooded trench coats inlaid with luminous brass dials", conflict: "Disputed sky-routes ignite a quiet war over ancient navigation crystals." },
  ];

  // 10 Mandatory Hidden Blade Types (PURELY FICTIONAL COSMETICS & LORE — ZERO real-world specs/usage!)
  const HIDDEN_BLADE_TYPES = [
    { name: "Classic Hidden Blade", identity: "Iconic ancestral cuff-ornament motif in fictional stealth lore.", visual: "Sleek streamlined matte-steel silhouette framed by a quiet hood-etched cuff." },
    { name: "Dual Hidden Blades", identity: "Symmetrical twin-relic motif symbolizing balance between caution and resolve.", visual: "Paired mirrored heirloom cuffs inlaid with matching twin gold bands." },
    { name: "Phantom Blade", identity: "Slim ornamental fiction piece associated with silent archival legends.", visual: "Feather-light dark alloy finish accented by subtle crescent wing engravings." },
    { name: "Hookblade", identity: "Curved maritime-inspired visual emblem linked to rooftop folklore.", visual: "Sweeping antique bronze contour recalling weathered harbor anchors and sails." },
    { name: "Wrist Blade", identity: "Compact minimalist design favored in retro-RPG character art.", visual: "Clean geometric wrist-guard profile with recessed obsidian seam lines." },
    { name: "Ornate Hidden Blade", identity: "Ceremonial masterpiece crafted strictly for display and story prestige.", visual: "Intricate filigree vinework highlighted with muted gold and crimson enamel." },
    { name: "Ancient Hidden Blade", identity: "Mythic relic attributed in fiction to forgotten precursor archives.", visual: "Weathered star-etched patina glowing faintly with recessed amber runes." },
    { name: "Prototype Hidden Blade", identity: "Experimental artisan sketchbook concept from a fictional workshop.", visual: "Asymmetric brass clockwork casing etched with miniature draft markings." },
    { name: "Legendary Hidden Blade", identity: "Storied heirloom passed down through generations of fictional mentors.", visual: "Polished silver-and-gold ceremonial frame bearing constellation motifs." },
    { name: "Custom Hidden Blade", identity: "Bespoke cosmetic signature reflecting a unique creator's visual style.", visual: "Personalized layered aesthetic blending hood textiles, enamel & emblem trim." },
  ];

  // Fictional Aesthetic Material Themes
  const BLADE_MATERIALS = [
    "Ancient Silver",
    "Dark Steel",
    "Gold-Inlaid Metal",
    "Obsidian",
    "Forgotten Alloy",
    "Mythical Crystal",
    "Ornamental Bronze",
  ];

  // Cosmetic Customization Option Sets (visual only)
  const BLADE_COLOURS = ["Obsidian Black", "Muted Gold", "Deep Crimson", "Antique Bronze", "Midnight Navy", "Moonlit Silver", "Charcoal Slate", "Emerald Velvet"];
  const BLADE_PATTERNS = ["Geometric Chevron", "Constellation Dots", "Florentine Filigree", "Wave & Compass", "Minimalist Clean Seam", "Ancient Runic Border"];
  const BLADE_ENGRAVINGS = ["Subtle Line Etching", "Gilded Relief Scrollwork", "Recessed Crimson Inlay", "Starlight Micro-Engraving", "Weathered Patina Script"];
  const BLADE_EMBLEMS = ["Hooded Chevron", "Soaring Feather", "Astrolabe Ring", "Crescent Compass", "Twin Diamond Crest", "Unmarked Minimal"];
  const BLADE_ORNAMENTS = ["Riveted Leather Trim", "Braided Gold Cord", "Minimalist Clasp", "Crystal Accent Cabochon", "Engraved Scrollwork Guard"];

  // Original Fictional Creeds & Quotes
  const CREED_NAMES = [
    "The Lantern's Promise",
    "Vow of the Unseen Quill",
    "Doctrine of Free Horizons",
    "Oath of the Starless Watch",
    "Accord of Quiet Dawn",
    "Compact of Truth & Mist",
  ];
  const CREED_PRINCIPLES = [
    "Question every certainty; preserve the freedom to ask why.",
    "Guard the stories of the powerless against quiet erasure.",
    "Walk softly through history so tomorrow remains unwritten.",
    "Seek understanding before judgment, and courage before silence.",
  ];
  const CREED_QUOTES = [
    "Where ink endures, no empire can rewrite the dawn.",
    "Listen to the city's quiet bells; truth hides in the pauses between chimes.",
    "A hood is not a wall against the world—it is a lantern kept shielded from the storm.",
    "Every forgotten map still remembers the hands that dared to chart it.",
    "Shadows do not command us; they simply remind us how precious light remains.",
    "Nothing is final while a single curious mind refuses to stop questioning.",
  ];

  // 10 Narrative Mission Categories (ZERO real-world attack/violence/evasion instructions)
  const MISSION_CATEGORIES = [
    "Investigation",
    "Information Gathering",
    "Rescue",
    "Exploration",
    "Diplomacy",
    "Artifact Recovery",
    "Escort",
    "Mystery",
    "Brotherhood Assignment",
    "Historical Discovery",
  ];
  const MISSION_OBJECTIVES = {
    "Investigation": "Examine three sealed guild ledgers inside the old archive to uncover who altered the city charter.",
    "Information Gathering": "Collect coded witness accounts from the harbor lantern-keepers before the council convenes.",
    "Rescue": "Locate a missing cartographer stranded inside the flooded observatory towers and guide them safely home.",
    "Exploration": "Map an unrecorded subterranean aqueduct chamber beneath the merchant plaza.",
    "Diplomacy": "Broker a quiet truce between two feuding artisan guilds before the city festival begins.",
    "Artifact Recovery": "Retrieve a stolen antique star-astrolabe from a private auction hall and return it to the library.",
    "Escort": "Accompany an independent chronicler carrying rare manuscripts across the foggy canal district.",
    "Mystery": "Decode five musical chimes carved into the clocktower steps to reveal a hidden founder's journal.",
    "Brotherhood Assignment": "Deliver an encrypted parchment seal to a distant regional safe house during the autumn storm.",
    "Historical Discovery": "Authenticate an ancient mosaic map recently uncovered beneath the collapsed bell-house.",
  };

  // 8 Legendary Artifact Categories
  const ARTIFACT_CATEGORIES = [
    "Ancient Relic",
    "Memory Fragment",
    "Lost Manuscript",
    "Brotherhood Symbol",
    "Mysterious Device",
    "Historical Treasure",
    "Forgotten Artifact",
    "Legendary Collectible",
  ];
  const ARTIFACT_PREFIXES = ["Astral", "Sunken", "Gilded", "Obsidian", "Forgotten", "Crimson", "Starless", "Chronicle"];
  const ARTIFACT_NOUNS = ["Astrolabe", "Signet", "Codex", "Compass", "Prism", "Medallion", "Chronometer", "Scroll"];

  window.AcData = {
    RARITIES,
    ARCHETYPES,
    RANKS,
    FIRST_NAMES_NEUTRAL,
    FIRST_NAMES_FEM,
    FIRST_NAMES_MASC,
    SURNAMES,
    CODENAMES,
    ORIGINS,
    CULTURAL_BACKGROUNDS,
    OCCUPATIONS,
    APPEARANCES,
    PERSONALITIES,
    SKILLS_POOL,
    REPUTATIONS,
    FACTION_ARCHETYPES,
    BROTHERHOOD_PREFIXES,
    BROTHERHOOD_NOUNS,
    FACTION_SYMBOLS,
    RIVAL_PREFIXES,
    RIVAL_NOUNS,
    ERAS,
    HIDDEN_BLADE_TYPES,
    BLADE_MATERIALS,
    BLADE_COLOURS,
    BLADE_PATTERNS,
    BLADE_ENGRAVINGS,
    BLADE_EMBLEMS,
    BLADE_ORNAMENTS,
    CREED_NAMES,
    CREED_PRINCIPLES,
    CREED_QUOTES,
    MISSION_CATEGORIES,
    MISSION_OBJECTIVES,
    ARTIFACT_CATEGORIES,
    ARTIFACT_PREFIXES,
    ARTIFACT_NOUNS,
  };
})(window);
