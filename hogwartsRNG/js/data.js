/**
 * HOGWARTS RNG — Unofficial Fan-Made Wizarding-School Fantasy Datasets
 * Generator #21 | Phase 23 | Folder: hogwartsRNG/
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 * Note: Unofficial fan-made project inspired by wizarding-school fantasy.
 * All descriptions, lore, spells, and creatures are 100% original fan-made content.
 */
(function (window) {
  "use strict";

  // 7 Weighted Rarities (strictly 100% total)
  const RARITIES = [
    { name: "Common", chance: 34, tier: 1, color: "#94A3B8", border: "#64748B", bg: "#171B26" },
    { name: "Uncommon", chance: 24, tier: 2, color: "#4ADE80", border: "#22C55E", bg: "#0E261B" },
    { name: "Rare", chance: 17, tier: 3, color: "#38BDF8", border: "#0EA5E9", bg: "#0D2036" },
    { name: "Epic", chance: 12, tier: 4, color: "#C084FC", border: "#A855F7", bg: "#221236" },
    { name: "Legendary", chance: 7, tier: 5, color: "#D4AF37", border: "#F5D76E", bg: "#2B220F" },
    { name: "Mythic", chance: 4, tier: 6, color: "#FB7185", border: "#F43F5E", bg: "#31101C" },
    { name: "Ancient", chance: 2, tier: 7, color: "#FFF7D6", border: "#F5D76E", bg: "#332A14" },
  ];

  // Four Wizarding Houses (original fan-made summaries & distinct palettes)
  const HOUSES = [
    {
      name: "Gryffindor",
      colours: "Crimson & Burnished Gold",
      primaryHex: "#DC2626",
      accentHex: "#F5D76E",
      bgHex: "#260D12",
      emblemShape: "Radiant Lion Crest",
      personality: "Bold, warm-hearted, and unafraid to stand up for companions in moments of trial.",
      dominantTrait: "Steadfast Courage",
      secondaryTrait: "Chivalrous Resolve",
      strength: "Acts decisively under pressure and rallies allies with unwavering optimism.",
      weakness: "Occasionally leaps into mysterious corridors before checking for hidden riddles.",
      reputation: "Admired across the castle for daring deeds, loyal friendships, and spirited rivalries.",
      description: "An original fan-made house portrait celebrating fearless curiosity, fiery loyalty, and students whose lanterns burn brightest on stormy castle nights.",
    },
    {
      name: "Slytherin",
      colours: "Deep Emerald & Moonlit Silver",
      primaryHex: "#10B981",
      accentHex: "#CBD5E1",
      bgHex: "#0B241B",
      emblemShape: "Coiled Serpent Crest",
      personality: "Resourceful, composed, and quietly strategic with a sharp eye for hidden opportunities.",
      dominantTrait: "Focused Ambition",
      secondaryTrait: "Tactical Wit",
      strength: "Reads complex situations effortlessly and turns clever planning into lasting triumph.",
      weakness: "Can become overly guarded or fiercely competitive when pride is tested.",
      reputation: "Known in the stone dungeons for polished composure, intricate schemes, and fierce protection of their own circle.",
      description: "An original fan-made house portrait honoring foresight, self-mastery, and ambitious scholars who chart their own destiny beneath lantern-lit lake waters.",
    },
    {
      name: "Ravenclaw",
      colours: "Starlight Sapphire & Antique Bronze",
      primaryHex: "#3B82F6",
      accentHex: "#D97706",
      bgHex: "#0D1A33",
      emblemShape: "Soaring Eagle Crest",
      personality: "Inquisitive, inventive, and endlessly fascinated by riddles, star-charts, and forgotten lore.",
      dominantTrait: "Boundless Curiosity",
      secondaryTrait: "Original Insight",
      strength: "Solves impossible enchantments through lateral thinking and creative experimentation.",
      weakness: "May lose track of dinner time while buried beneath towers of annotated parchment.",
      reputation: "Respected in the high wind-swept towers for brilliant debates, quirky inventions, and artistic flair.",
      description: "An original fan-made house portrait celebrating imaginative thinkers, midnight astronomers, and curious minds who treat every mystery as an invitation.",
    },
    {
      name: "Hufflepuff",
      colours: "Harvest Amber & Warm Obsidian",
      primaryHex: "#F59E0B",
      accentHex: "#FDE68A",
      bgHex: "#261E0A",
      emblemShape: "Golden Badger Crest",
      personality: "Grounded, generous, and quietly unstoppable through patience, fairness, and dedication.",
      dominantTrait: "Enduring Loyalty",
      secondaryTrait: "Steady Perseverance",
      strength: "Builds unbreakable bonds and masters difficult crafts through patient daily practice.",
      weakness: "Sometimes shoulders everyone else's burdens before asking for a helping hand.",
      reputation: "Beloved near the warm kitchens for welcoming hospitality, fair play, and dependable grit.",
      description: "An original fan-made house portrait celebrating kind-hearted craftsmanship, honest teamwork, and resilient spirits who make the castle feel like home.",
    },
  ];

  // Student Profile Data
  const FIRST_NAMES_NEUTRAL = ["Rowan", "Avery", "Quinn", "Sage", "Morgan", "Ellis", "wren", "Robin", "Linden", "Ash", "Skylar", "Bryn"].map((n) => n[0].toUpperCase() + n.slice(1));
  const FIRST_NAMES_FEM = ["Evelyn", "Clara", "Beatrice", "Lyra", "Isolde", "Mabel", "Seraphina", "Imogen", "Freya", "Gwendolyn", "Sylvie", "Nora"];
  const FIRST_NAMES_MASC = ["Arthur", "Julian", "Cedric", "Alistair", "Felix", "Gideon", "Tobias", "Sebastian", "Oliver", "Edmund", "Bram", "Cassian"];
  const SURNAMES = [
    "Blackthorne", "Whitmore", "Ashford", "Pemberton", "Ravenscroft", "Alderidge", "Starling", "Hawthorne",
    "Fairchild", "Vane", "Bramblewood", "Hallowell", "Nightingale", "Sterling", "Cromwell", "Waverly",
    "Everhart", "Dunmore", "Pendleton", "Silverton", "Holloway", "Thistlebrook", "Aurelius", "Galloway",
  ];
  const ALIAS_PREFIXES = ["The Starlight", "The Lantern", "The Midnight", "The Parchment", "The Whispering", "The Silver", "The Rune", "The Clockwork"];
  const ALIAS_SUFFIXES = ["Scribe", "Seeker", "Alchemist", "Duelist", "Stargazer", "Keeper", "Warden", "Chronicle"];

  const BIRTH_MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  const HERITAGES = ["Pure-Blood", "Half-Blood", "Muggle-Born", "Ancient Magical Lineage", "Unknown Heritage"];
  const BLOODLINE_CLASS = {
    "Pure-Blood": "Generational Wizarding Family",
    "Half-Blood": "Blended Magical & Non-Magical Roots",
    "Muggle-Born": "First-Generation Awakened Spark",
    "Ancient Magical Lineage": "Rare Pre-Founding Arcane Ancestry",
    "Unknown Heritage": "Enigmatic Unrecorded Magical Origin",
  };
  const STUDENT_RANKS = [
    "First-Year Student",
    "Intermediate Student",
    "Advanced Student",
    "Prefect",
    "Head Student",
    "Exceptional Talent",
  ];
  const SUBJECTS = [
    "Charms & Illumination",
    "Potions & Herbal Alchemy",
    "Astral Astronomy",
    "Protective Spellcraft",
    "Transfiguration Arts",
    "Ancient Runes & Glyphs",
    "Magical Botanical Studies",
    "Care of Enchanted Creatures",
    "History of Arcane Realms",
    "Wandlore & Theory",
  ];
  const PERSONALITIES = [
    { name: "Inquisitive & Warm", strength: "Notices subtle magical clues others overlook", weakness: "Gets sidetracked by fascinating library footnotes" },
    { name: "Spirited & Fearless", strength: "Stays composed when enchantments go sideways", weakness: "Volunteers for risky demonstrations a bit too quickly" },
    { name: "Calm & Methodical", strength: "Executes intricate wandwork with crystal precision", weakness: "Can overthink spontaneous improvisation" },
    { name: "Witty & Mischievous", strength: "Turns tense study halls into lively creative sessions", weakness: "Occasionally tests harmless prank charms near prefects" },
    { name: "Dreamy & Poetic", strength: "Intuitively senses magical currents and starlight cycles", weakness: "Frequently misplaces quills inside stacked textbooks" },
    { name: "Driven & Disciplined", strength: "Masters advanced spell theory well ahead of schedule", weakness: "Struggles to take a quiet afternoon off" },
    { name: "Kind & Steadfast", strength: "Unites students from rival houses around shared goals", weakness: "Takes small mistakes far too much to heart" },
    { name: "Mysterious & Observant", strength: "Reads shifting magical auras with uncanny accuracy", weakness: "Keeps personal theories secret until the last possible moment" },
  ];
  const MAGICAL_TALENTS = [
    "Non-verbal lantern and ward casting",
    "Intuitive potion aroma balancing",
    "Empathic communication with shy castle creatures",
    "Rapid glyph decoding on ancient tapestries",
    "Harmonic resonance that steadies unstable charms",
    "Precision broomflight maneuvering through mist",
  ];
  const SPECIAL_SKILLS = [
    "Brewing starlight focus tea that calms exam nerves",
    "Sketching moving ink-maps of shifting staircases",
    "Repairing antique enchanted pocket-watches",
    "Transcribing whispered echoes from stone statues",
    "Folding paper owls that always find the right window",
  ];
  const REPUTATIONS = [
    "Quietly respected by professors for thoughtful classroom questions",
    "Famous in the common room for rescuing lost first-years from moving stairs",
    "Known as the go-to student whenever a parchment puzzle stumps the library",
    "Rumored to have discovered a cozy secret study alcove behind an astral portrait",
    "Celebrated for creative sportsmanship and fair play during house tournaments",
  ];

  // Wand Generator Data
  const WAND_WOODS = [
    { name: "Oak", affinity: "Protective & Elemental Magic", lore: "Sturdy woodland timber famed for enduring loyalty and steady casting." },
    { name: "Ash", affinity: "Charms & Wardcraft", lore: "Clings faithfully to one true owner and refuses to lose its bright spark." },
    { name: "Willow", affinity: "Healing & Restoration", lore: "Graceful riverside wood drawn to students with quiet depth and potential." },
    { name: "Maple", affinity: "Exploration & Utility Spells", lore: "Thrives in the hands of curious travelers who seek fresh horizons." },
    { name: "Elder", affinity: "Ancient & Complex Enchantments", lore: "Rare storied wood demanding patience, wisdom, and clear intent." },
    { name: "Rowan", affinity: "Defensive Barriers", lore: "Historically prized for crafting clear, dependable protective shields." },
    { name: "Yew", affinity: "Transformative & High-Focus Magic", lore: "Dramatic dark-grained timber that amplifies fierce determination." },
    { name: "Cherry", affinity: "Expressive Illusions & Starlight", lore: "Blossom-scented wood balancing refined elegance with surprising power." },
    { name: "Ebony", affinity: "Precision Spellcraft", lore: "Jet-black polished grain favored by composed, independent casters." },
    { name: "Hazel", affinity: "Empathic & Detection Magic", lore: "Sensitive timber that reflects its wielder's emotional clarity." },
    { name: "Cypress", affinity: "Noble & Courageous Charms", lore: "Resonates with selfless guardians and steadfast defenders." },
    { name: "Silver Lime", affinity: "Divination & Astral Insight", lore: "Luminous pale wood cherished by seers and midnight stargazers." },
  ];

  const WAND_CORES = [
    { name: "Phoenix Feather", trait: "Wide magical versatility and dramatic initiative", strengthBase: 86 },
    { name: "Dragon Heartstring", trait: "Bold output and swift spell responsiveness", strengthBase: 88 },
    { name: "Unicorn Hair", trait: "Unmatched consistency and gentle harmony", strengthBase: 80 },
    { name: "Moonlight Crystal", trait: "Luminous lunar precision and calm focus", strengthBase: 84 },
    { name: "Ancient Forest Essence", trait: "Organic vitality and flourishing nature charms", strengthBase: 82 },
    { name: "Celestial Thread", trait: "Star-woven resonance ideal for astral illusions", strengthBase: 90 },
    { name: "Starlight Filament", trait: "Crisp harmonic clarity for intricate runes", strengthBase: 85 },
  ];

  const WAND_FLEXIBILITIES = [
    "Supple & Expressive",
    "Pliant & Balanced",
    "Reasonably Springy",
    "Slightly Yielding",
    "Swishy & Responsive",
    "Firm & Steadfast",
    "Unyielding & Focused",
  ];

  const WAND_APPEARANCES = [
    "Spiral-carved grip inlaid with muted gold star-pins",
    "Sleek tapered shaft wrapped in dark purple velvet cord",
    "Twisted botanical handle crowned with a tiny luminous moonstone",
    "Octagonal antique finish etched with geometric constellation rings",
    "Smooth lacquer-sheen shaft with twin brass resonance bands",
    "Fluted ivory-toned ferrule framing natural woodland bark grain",
  ];

  // Patronus Generator Data
  const PATRONUS_ANIMALS = [
    { name: "Stag", form: "Antlered Silver Guardian", element: "Starlight", symbol: "Noble leadership, sanctuary, and steadfast protection" },
    { name: "Wolf", form: "Mist-Running Pack Warden", element: "Moonlight", symbol: "Devoted loyalty, keen intuition, and fearless kinship" },
    { name: "Fox", form: "Luminous Ember-Tailed Scout", element: "Aether", symbol: "Clever resourcefulness, agility, and playful wit" },
    { name: "Owl", form: "Silent Winged Nightwatcher", element: "Wind", symbol: "Quiet wisdom, sharp foresight, and scholarly calm" },
    { name: "Eagle", form: "Soaring Sky-Crest Sentinel", element: "Storm", symbol: "Lofty vision, independence, and inspiring clarity" },
    { name: "Hare", form: "Fleet-Footed Silver Leaper", element: "Light", symbol: "Quick reflexes, joyful optimism, and clever evasion" },
    { name: "Horse", form: "Radiant Galloping Steed", element: "Wind", symbol: "Boundless freedom, determination, and heartfelt grace" },
    { name: "Deer", form: "Gentle Forest Spirit", element: "Nature", symbol: "Compassion, serene awareness, and restorative peace" },
    { name: "Cat", form: "Poised Midnight Watcher", element: "Twilight", symbol: "Self-assurance, curiosity, and poised mystery" },
    { name: "Astral Phoenix-Spirit", form: "Radiant Plumed Mythic Bird", element: "Solar Flame", symbol: "Renewal, unbreakable hope, and luminous rebirth" },
    { name: "Starlight Wyrm-Drake", form: "Winged Mythic Guardian", element: "Cosmic Aether", symbol: "Ancient resilience, wonder, and awe-inspiring resolve" },
    { name: "Silver Otter", form: "Playful River-Dancer", element: "Water", symbol: "Creative joy, curiosity, and warm camaraderie" },
  ];

  // Spell Generator Data (100% original fictional spells across 9 categories)
  const SPELL_CATEGORIES = [
    { name: "Defensive", colour: "Warm Muted Gold", energy: "Ward Aether", prefix: ["Aegis", "Vallis", "Scuto", "Custos", "Bastio"], effect: "Manifests a shimmering hexagonal prism barrier that gently deflects incoming sparks and gusts." },
    { name: "Utility", colour: "Lantern Amber", energy: "Kinetic Spark", prefix: ["Ordo", "Lumen", "Clavis", "Vecto", "Manus"], effect: "Tidies floating quills, illuminates dim stone corridors, or guides lost objects smoothly back to hand." },
    { name: "Healing", colour: "Mint Emerald", energy: "Vitality Mist", prefix: ["Sana", "Vireo", "Mendia", "Solis", "Cura"], effect: "Releases a soothing emerald shimmer that eases weariness, mends minor scrapes, and restores calm breath." },
    { name: "Illusion", colour: "Amethyst Violet", energy: "Mirage Veil", prefix: ["Phanta", "Specu", "Umbra", "Velum", "Chroma"], effect: "Paints drifting starlight mirages, floating paper butterflies, or gentle harmless visual decoys." },
    { name: "Elemental", colour: "Sapphire & Ember", energy: "Primal Flux", prefix: ["Glacio", "Ventus", "Ignia", "Terra", "Fulgur"], effect: "Channels controlled miniature whirlwinds, frosty snowflakes, or warm floating ember orbs." },
    { name: "Transformation", colour: "Iridescent Indigo", energy: "Morph Arcana", prefix: ["Forma", "Muta", "Altera", "Verto", "Novus"], effect: "Temporarily reshapes ordinary parchment, teacups, or pebbles into charming animated clockwork curios." },
    { name: "Detection", colour: "Silver Cyan", energy: "Seer Pulse", prefix: ["Revela", "Senso", "Ocula", "Veri", "Tracio"], effect: "Sends out a quiet silver ripple that highlights hidden doorways, invisible ink, and ancient enchantments." },
    { name: "Enchantment", colour: "Royal Gold", energy: "Rune Harmonics", prefix: ["Canto", "Sigil", "Bene", "Fidel", "Charmo"], effect: "Imbues notebooks, cloaks, or lanterns with lasting self-warming, weatherproof, or musical properties." },
    { name: "Ancient Magic", colour: "Starless Prismatic", energy: "Astral Resonance", prefix: ["Aetern", "Astral", "Chrono", "Primor", "Caelum"], effect: "Awakens an archaic constellation circle that harmonizes surrounding spells and pauses drifting dust in midair." },
  ];
  const SPELL_SUFFIXES = ["lux", "alis", "ora", "ium", "enos", "aris", "um", "estra", "ion", "ela"];
  const SPELL_DIFFICULTIES = ["Beginner (Year 1–2)", "Intermediate (Year 3–4)", "Advanced (Year 5–6)", "Mastery (Year 7 / Honors)", "Archival Ancient Tier"];

  // Magical Creature Generator Data (100% original wizard-school creatures across 6 categories)
  const CREATURE_CATEGORIES = [
    { name: "Forest Creatures", habitat: "Whispering Pine Woods & Moonlit Glades", speciesPool: ["Mossback Lantern-Fox", "Briar-Winged Owlet", "Velvet Antler-Sprite", "Dewdrop Badgerkin"] },
    { name: "Aquatic Creatures", habitat: "Castle Black Lake & Silver Underground Grottoes", speciesPool: ["Ripple-Scale Koi-Drake", "Pearl-Fin Kelp-Otter", "Tideglass Salamander", "Luminous Moon-Newt"] },
    { name: "Flying Creatures", habitat: "Astral Bell-Towers & High Cloud Spires", speciesPool: ["Starfeather Kestrel", "Gilded Moth-Gryphon", "Cloud-Chime Swallow", "Aurora-Winged Owlkin"] },
    { name: "Mythical Beasts", habitat: "Forbidden Starlight Peaks & Ancient Sanctuaries", speciesPool: ["Crystalline Stag-Phoenix", "Nebula-Maned Chimera", "Opal-Horned Kirin", "Obsidian Feather-Drake"] },
    { name: "Magical Companions", habitat: "Warm Dormitory Hearthstones & Library Alcoves", speciesPool: ["Ink-Paws Library Cat", "Clockwork Pocket-Toad", "Teacup Ember-Hedgehog", "Star-Spotted Ferret"] },
    { name: "Ancient Creatures", habitat: "Sunken Runestone Vaults & Forgotten Observatories", speciesPool: ["Astrolabe Stone-Tortoise", "Primordial Mist-Serpent", "Chronicle Crown-Stag", "Starless Vault-Owl"] },
  ];
  const CREATURE_SIZES = ["Pocket-Sized (15–25 cm)", "Small Companion (30–50 cm)", "Medium Woodland (0.8–1.4 m)", "Large Majestic (2–3.5 m)", "Towering Sanctuary Guardian (5+ m)"];
  const CREATURE_DANGERS = ["I — Completely Harmless", "II — Gentle & Shy", "III — Spirited (Requires Trained Handling)", "IV — Formidable (Advanced Care Only)", "V — Mythic Sanctuary Ward"];
  const CREATURE_ABILITIES = [
    "Emits a calming lantern glow whenever a friendly wizard approaches",
    "Shifts its fur or feather patterns to mirror the current night sky",
    "Purifies cloudy potion water with a single gentle wing-beat",
    "Senses hidden parchment ink and points its nose toward secret alcoves",
    "Leaves tiny harmless trails of sparkling gold pollen while gliding",
    "Produces soothing chime-like hums that speed up botanical growth",
  ];
  const CREATURE_BEHAVIOURS = [
    "Curiously collects shiny brass buttons and forgotten quill nibs",
    "Naps atop warm enchanted spellbooks during afternoon rainstorms",
    "Greets polite visitors with an elaborate bow before accepting treats",
    "Playfully chases floating luminous sparks across stone courtyards",
  ];

  // School Life Generator Data
  const SCHOOL_YEARS = ["Year 1", "Year 2", "Year 3", "Year 4", "Year 5", "Year 6", "Year 7"];
  const TEACHER_ARCHETYPES = [
    "Eccentric Astronomy Sage who speaks in joyful riddles",
    "Strict yet deeply caring Potions Master with immaculate robes",
    "Warm-hearted Charms Professor who rewards creative mistakes",
    "Adventurous Creature-Care Keeper with pockets full of magical treats",
    "Calm Runes Historian who remembers every secret corridor in the castle",
  ];
  const SCHOOL_CLUBS = [
    "Midnight Stargazers Society",
    "Friendly Duelling & Wardcraft Circle",
    "Antique Parchment & Puzzle Club",
    "Enchanted Creatures Care Guild",
    "Castle Choir & Chime Ensemble",
    "Botanical Greenhouse Explorers",
    "Broomflight Aerobatics Squad",
  ];
  const EXTRACURRICULARS = [
    "Organizing house study-tea nights before term exams",
    "Sketching illustrated guides to harmless castle curiosities",
    "Helping tend baby lantern-owls in the high owlery",
    "Practicing precision flight drills at sunrise",
    "Curating the student parchment chronicle newsletter",
  ];
  const SCHOOL_ACHIEVEMENTS = [
    "Earned 50 House Points for solving the Moving Observatory Riddle",
    "Brewed a spotless golden-sheen Elixir of Clarity on the first try",
    "Guided a lost group of first-years safely through a shifting stairwell",
    "Won the Friendly Autumn Spell-Craft Showcase with an original illumination charm",
    "Befriended a notoriously shy Moonlit Lake creature during field studies",
  ];
  const SCHOOL_EVENTS = [
    "The Starlight Winter Yule Lantern Ball",
    "The Grand Four-House Broomflight Cup",
    "The Autumn Harvest Enchantment Fair",
    "The Midnight Comet Observatory Watch",
    "The Annual Founders' Riddle Hunt",
  ];
  const FRIENDLY_RIVALS = [
    "A perfectionist top-of-class rival from another house who secretly respects your style",
    "A witty broomflight captain who constantly challenges you to friendly timed laps",
    "An enthusiastic trivia champion who races you to answer every professor's question",
    "A charming alchemy prodigy who trades playful banter over cauldron timing",
  ];
  const SCHOOL_MOMENTS = [
    "Accidentally turning the whole library table's teacups into singing porcelain frogs—earning laughs even from the librarian",
    "Watching a rare golden meteor shower from the highest turret with friends after finishing term exams",
    "Discovering a friendly talking portrait who shares the best warm cocoa recipes in the castle",
    "Casting a flawless shimmering Patronus for the very first time during a twilight practice session",
  ];
  const SCHOOL_GOALS = [
    "Earn top honors in Magical Theory and publish a student guide to original charms",
    "Represent their house in the Friendly Championship Cup and foster cross-house unity",
    "Master ancient rune translation to uncover the castle's oldest harmless mysteries",
    "Become a respected magical creature guardian and sanctuary scholar after graduation",
  ];

  window.HogwartsData = {
    RARITIES,
    HOUSES,
    FIRST_NAMES_NEUTRAL,
    FIRST_NAMES_FEM,
    FIRST_NAMES_MASC,
    SURNAMES,
    ALIAS_PREFIXES,
    ALIAS_SUFFIXES,
    BIRTH_MONTHS,
    HERITAGES,
    BLOODLINE_CLASS,
    STUDENT_RANKS,
    SUBJECTS,
    PERSONALITIES,
    MAGICAL_TALENTS,
    SPECIAL_SKILLS,
    REPUTATIONS,
    WAND_WOODS,
    WAND_CORES,
    WAND_FLEXIBILITIES,
    WAND_APPEARANCES,
    PATRONUS_ANIMALS,
    SPELL_CATEGORIES,
    SPELL_SUFFIXES,
    SPELL_DIFFICULTIES,
    CREATURE_CATEGORIES,
    CREATURE_SIZES,
    CREATURE_DANGERS,
    CREATURE_ABILITIES,
    CREATURE_BEHAVIOURS,
    SCHOOL_YEARS,
    TEACHER_ARCHETYPES,
    SCHOOL_CLUBS,
    EXTRACURRICULARS,
    SCHOOL_ACHIEVEMENTS,
    SCHOOL_EVENTS,
    FRIENDLY_RIVALS,
    SCHOOL_MOMENTS,
    SCHOOL_GOALS,
  };
})(window);
