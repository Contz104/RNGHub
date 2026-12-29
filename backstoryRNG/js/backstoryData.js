/**
 * BACKSTORY RNG — Multi-Genre Character Lore, Origin, Timeline, Arc & Narrative Datasets
 * Generator #18 | Phase 20 | Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window) {
  "use strict";

  // 8 Weighted Rarities (strictly 100% total)
  const RARITIES = [
    { name: "Common", chance: 34, tier: 1, color: "#94A3B8", border: "#64748B", badgeBg: "#1A1E2A" },
    { name: "Uncommon", chance: 22, tier: 2, color: "#4ADE80", border: "#22C55E", badgeBg: "#0F291B" },
    { name: "Rare", chance: 15, tier: 3, color: "#38BDF8", border: "#0EA5E9", badgeBg: "#0E2238" },
    { name: "Epic", chance: 11, tier: 4, color: "#C084FC", border: "#A855F7", badgeBg: "#241338" },
    { name: "Legendary", chance: 8, tier: 5, color: "#D4AF37", border: "#F5D76E", badgeBg: "#2D2410" },
    { name: "Mythical", chance: 5, tier: 6, color: "#FB7185", border: "#F43F5E", badgeBg: "#33101D" },
    { name: "Ancient", chance: 3, tier: 7, color: "#F59E0B", border: "#FBBF24", badgeBg: "#2E1C0A" },
    { name: "Unknown", chance: 2, tier: 8, color: "#E9D5FF", border: "#C084FC", badgeBg: "#261436" },
  ];

  // 7 World Settings with internally consistent species, occupations, locations & naming styles
  const SETTINGS = [
    {
      name: "Fantasy RPG",
      namingStyle: "High Fantasy",
      species: ["Human", "High Elf", "Dwarf", "Beastkin", "Dragonkin", "Fae-Touched"],
      occupations: ["Guild Cartographer", "Spellblade Scout", "Runesmith Apprentice", "Relic Archivist", "Wandering Alchemist", "Sky-Harbor Navigator"],
      homelands: ["Kingdom of Aurelia", "Starless Highlands", "Emerald Vale", "Sunken Spire Coast"],
      birthplaces: ["Lanternkeep Market", "Silverpine Village", "Highwatch Citadel", "Moonbrook Crossing"],
      visualCue: "ornate fantasy adventurer attire, cloak, and subtle magical lantern accents",
    },
    {
      name: "Medieval Fantasy",
      namingStyle: "Medieval",
      species: ["Human", "Half-Elf", "Mountain Dwarf", "Highland Folk"],
      occupations: ["Squire-Errant", "Royal Chronicler", "Master Falconer", "Apothecary", "Siege Engineer", "Traveling Minstrel"],
      homelands: ["Duchy of Valdoria", "Ironcrest Marches", "Amberfield Crownlands", "Northern Keep Barony"],
      birthplaces: ["Oakhaven Abbey", "Blackstone Hamlet", "King's Harbor", "Frostford Bridge"],
      visualCue: "layered medieval wool tunic, leather satchel, and weathered iron clasps",
    },
    {
      name: "Dark Fantasy",
      namingStyle: "Gothic",
      species: ["Human", "Hollow-Touched", "Dusk Elf", "Cinderborn", "Oathbound Revenant"],
      occupations: ["Lantern Warden", "Relic Hunter", "Grave-Bell Scholar", "Ashen Knight", "Eclipse Seer", "Ruin Delver"],
      homelands: ["The Ashen Reach", "Veiled Duchy of Morvath", "Shattered Moon Basin", "Gloomspire Frontier"],
      birthplaces: ["Bellhollow", "Cinderwatch", "Duskfen Monastery", "Silent Keep"],
      visualCue: "weathered dark-fantasy coat, bronze lantern talisman, and brooding twilight lighting",
    },
    {
      name: "Sci-Fi",
      namingStyle: "Sci-Fi",
      species: ["Human Colonist", "Orbital-Born", "Synthetic Android", "Star-Kin Diplomat", "Bio-Adapted Explorer"],
      occupations: ["Exoplanet Cartographer", "Warp-Drive Mechanic", "Deep-Space Archivist", "Xeno-Linguist", "Orbital Pilot", "Terraforming Botanist"],
      homelands: ["Helios Frontier Sector", "Kepler Orbital Ring", "New Meridian Colony", "Starless Rim Federation"],
      birthplaces: ["Station Vesper-7", "Aurelia Dome", "Driftport Delta", "Cygnus Habitat"],
      visualCue: "sleek retro sci-fi explorer flightsuit with glowing cyan telemetry collar",
    },
    {
      name: "Cyberpunk",
      namingStyle: "Cyberpunk",
      species: ["Human", "Cyber-Augmented Human", "Full-Frame Synth", "Bio-Mod Courier"],
      occupations: ["Data Archivist", "Neon Courier", "Drone Artificer", "Street Medic", "Synth Musician", "Holo-Cartographer"],
      homelands: ["Neo-Veridia Megacity", "Sector 9 Sprawl", "Chrome Harbor District", "Skyline Arcology"],
      birthplaces: ["Lower Rain-Market", "Mid-Tier Grid 14", "Old Rail Sub-Level", "Glass-Spire Terrace"],
      visualCue: "high-collar techwear jacket, glowing optic visor, and neon-violet rain reflections",
    },
    {
      name: "Modern Fiction",
      namingStyle: "Modern",
      species: ["Human"],
      occupations: ["Investigative Journalist", "Museum Conservator", "Indie Game Designer", "Botanical Illustrator", "Night-Shift Paramedic", "Maritime Photographer"],
      homelands: ["Port Halcyon", "Westbay Metro", "Cedar Ridge", "Clearwater Province"],
      birthplaces: ["Old Harbor District", "Maplecrest Town", "Lakeside Ward", "Northbridge"],
      visualCue: "stylish contemporary layered jacket, notebook satchel, and warm golden-hour street lighting",
    },
    {
      name: "Original Character (OC)",
      namingStyle: "Hybrid Mythic",
      species: ["Human", "Star-Touched", "Clockwork-Hearted", "Spirit-Bound", "Crystal-Veined", "Hybrid Wanderer"],
      occupations: ["Dream-Map Weaver", "Timepiece Restorer", "Cloud-Ship Scribe", "Boundary Keeper", "Echo Collector", "Starlight Artisan"],
      homelands: ["The Shifting Archipelago", "City of Hanging Lanterns", "Prism Valley", "Horizon Commons"],
      birthplaces: ["Windmill Terrace", "Mirror-Lake Hamlet", "Bell-Tower Quarter", "Lantern Pier"],
      visualCue: "expressive original fantasy-meets-modern attire with distinctive scarf and personal keepsake",
    },
  ];

  // Multi-style Naming Pools
  const NAME_STYLES = {
    "High Fantasy": {
      first: ["Aeloria", "Caelum", "Elowen", "Faelan", "Kaelen", "Lyra", "Orin", "Seraphina", "Theron", "Vaelen"],
      last: ["Starweaver", "Dawncrest", "Silverleaf", "Ashford", "Moonvale", "Brightspire", "Windhollow"],
    },
    Medieval: {
      first: ["Aldric", "Beatrice", "Cedric", "Eleanor", "Gareth", "Isolde", "Rowan", "Willem", "Maren", "Roland"],
      last: ["of Oakhaven", "Blackwood", "Fairfax", "Hawthorne", "Stonebridge", "Redmayne", "Ashworth"],
    },
    Gothic: {
      first: ["Corvus", "Draven", "Lenore", "Malakor", "Nyxia", "Soren", "Vespera", "Lucian", "Morwen", "Cinder"],
      last: ["Duskborne", "Hollowmere", "Ravenshroud", "Grimveil", "Nightwatch", "Ashenvale", "Thornkeep"],
    },
    "Sci-Fi": {
      first: ["Aya", "Cassian", "Dax", "Juno", "Kira", "Nova", "Orion", "Sora", "Talin", "Zara"],
      last: ["Vance", "Kestrel", "Solis", "Veyra", "Mercer", "Halcyon", "Reyes", "Kowalski"],
    },
    Cyberpunk: {
      first: ["Akira", "Echo", "Jett", "Kairo", "Mina", "Nadia", "Ren", "Vex", "Yuki", "Zane"],
      last: ["Sato", "Kuroda", "Voss", "Chen", "Mercer", "Tanaka", "Vega", "Kaine"],
    },
    Modern: {
      first: ["Amira", "Daniel", "Farah", "Hannah", "Irfan", "Maya", "Noah", "Siti", "Liam", "Nadia"],
      last: ["Rahman", "Hartono", "Lim", "Alvarez", "Bennett", "Iskandar", "Sato", "Morgan"],
    },
    "Hybrid Mythic": {
      first: ["Aurelia", "Bram", "Calyx", "Hana", "Idris", "Lumi", "Riven", "Sable", "Talia", "Zephyr"],
      last: ["Loomwright", "Starless", "Bellkeeper", "Tidewalker", "Quillborne", "Prismvale"],
    },
  };

  const AGE_CATEGORIES = [
    { name: "Young Adult (18–24)", maxAge: 23, stageCaps: [7, 13, 17, 21] },
    { name: "Adult (25–34)", maxAge: 32, stageCaps: [8, 15, 22, 29] },
    { name: "Seasoned (35–48)", maxAge: 44, stageCaps: [9, 17, 27, 39] },
    { name: "Veteran Elder (50+)", maxAge: 60, stageCaps: [10, 19, 34, 52] },
  ];

  const GENDERS = ["Unspecified", "Female", "Male", "Non-Binary"];
  const ALIGNMENTS = ["Lawful Good", "Neutral Good", "Chaotic Good", "Lawful Neutral", "True Neutral", "Chaotic Neutral"];
  const NICKNAMES = ["Lantern-Keeper", "Quiet Compass", "Silver Quill", "Drift-Walker", "Ash-Step", "Star-Watcher", "Clockwork Mind", "Echo"];
  const TITLES = [
    "Seeker of Forgotten Maps",
    "Keeper of the Unbroken Vow",
    "Wanderer of the Outer Rim",
    "Chronicler of Quiet Storms",
    "Heir to a Lost Lantern",
    "Voice of the Frontier",
  ];

  // 10 Origin Presets
  const ORIGIN_PRESETS = [
    { name: "Orphan", social: "Self-Reliant Ward", family: "Raised in a bustling community hearth with found-family siblings", childEnv: "Crowded market alleys and attic rooftops" },
    { name: "Noble Family", social: "High Aristocracy", family: "Old-house lineage renowned for diplomacy and extensive libraries", childEnv: "Sunlit estate gardens and strict tutoring halls" },
    { name: "Commoner", social: "Working Artisan Class", family: "Warm household of craftspeople valuing honest skill and hospitality", childEnv: "Lively neighborhood workshops and harvest festivals" },
    { name: "Royal Bloodline", social: "Sovereign Dynasty (Hidden or Known)", family: "Ceremonial royal court steeped in ancient duty and watchful eyes", childEnv: "Vaulted palace corridors and private observatory towers" },
    { name: "Exiled Family", social: "Displaced Former Nobles", family: "Once-respected house forced to rebuild quietly far from their homeland", childEnv: "Modest frontier lodgings filled with salvaged heirlooms" },
    { name: "Forgotten Tribe", social: "Remote Frontier Kin", family: "Close-knit ancestral clan preserving oral star-songs and craft", childEnv: "Misty highland camps beneath vast open skies" },
    { name: "Wandering Nomad", social: "Caravan Wayfarer", family: "Multi-generational merchant and storyteller caravan", childEnv: "Canvas wagons rolling between distant trading outposts" },
    { name: "Former Apprentice", social: "Guild-Trained Scholar", family: "Entrusted early to an eccentric master artisan or academy mentor", childEnv: "Cluttered study filled with maps, blueprints, and brass tools" },
    { name: "Mysterious Origin", social: "Unrecorded Lineage", family: "Found carrying only an engraved compass with no written surname", childEnv: "Quiet borderland sanctuary beside sympathetic caretakers" },
    { name: "Ancient Bloodline", social: "Heir of Old Chronicles", family: "Quiet custodians of a centuries-old legacy few outsiders recognize", childEnv: "Stone watchtower lined with weather-worn genealogies" },
  ];

  // 12 Event Categories
  const EVENT_CATEGORIES = [
    "Discovery", "Friendship", "Family", "Achievement", "Betrayal", "Rivalry",
    "Mystery", "Exploration", "Failure", "Personal Growth", "Turning Point", "Revelation",
  ];

  const EVENT_TEMPLATES = {
    Discovery: { name: "Uncovered a Hidden Archive", desc: "Stumbled upon a sealed journal whose margin notes reshaped their worldview.", emo: "Breathless wonder", long: "Sparked a lifelong habit of questioning official histories." },
    Friendship: { name: "Oath Beneath the Rain", desc: "Formed an unshakable bond with an unlikely ally while stranded during a sudden storm.", emo: "Quiet gratitude", long: "Learned that strength grows when shared with trusted companions." },
    Family: { name: "The Keepsake Handover", desc: "Received a weathered heirloom along with an unfinished promise from an elder relative.", emo: "Bittersweet resolve", long: "Carries the keepsake as a moral compass during hard choices." },
    Achievement: { name: "First Public Triumph", desc: "Solved a crisis everyone else deemed impossible using patient observation.", emo: "Grounded pride", long: "Earned early respect—and caught the eye of ambitious rivals." },
    Betrayal: { name: "The Broken Pact", desc: "A confidant traded away vital plans for personal advancement, leaving them to take the blame.", emo: "Sharp disillusionment", long: "Made them slower to trust, yet fiercely loyal once trust is earned." },
    Rivalry: { name: "The First Deadlock", desc: "Clashed intellectually and practically with a talented peer whose methods mirrored their own.", emo: "Competitive spark", long: "Pushed them to refine their craft far beyond comfort." },
    Mystery: { name: "The Unanswered Signal", desc: "Encountered a strange repeating symbol matching a childhood sketch no one else remembered.", emo: "Lingering curiosity", long: "Set them quietly collecting clues across every place they visit." },
    Exploration: { name: "Beyond the Charted Rim", desc: "Crossed into an unmapped region and returned with accurate routes that saved future travelers.", emo: "Exhilarated freedom", long: "Refused to settle for narrow horizons ever again." },
    Failure: { name: "The Costly Misjudgment", desc: "Overconfidence caused an important mission to collapse at the final step.", emo: "Humbling regret", long: "Taught them to prepare backup plans and listen carefully to dissent." },
    "Personal Growth": { name: "Season of Quiet Discipline", desc: "Spent months away from spotlight rebuilding fundamentals from scratch.", emo: "Calm clarity", long: "Replaced reckless impulse with steady, adaptable poise." },
    "Turning Point": { name: "Crossroads of Departure", desc: "Walked away from a comfortable expected path to pursue a harder, truer calling.", emo: "Steadfast courage", long: "Irrevocably altered their future trajectory and alliances." },
    Revelation: { name: "Truth Behind the Crest", desc: "Learned that a long-held belief about their origin concealed a far deeper story.", emo: "Startled awakening", long: "Realigned their ambitions toward uncovering the full truth." },
  };

  // 12 Primary Motivations
  const MOTIVATIONS = [
    "Revenge", "Redemption", "Freedom", "Knowledge", "Survival", "Recognition",
    "Protection", "Discovery", "Justice", "Personal Growth", "Legacy", "Unknown Purpose",
  ];

  const PERSONALITIES = {
    main: ["Observant Strategist", "Warm-Hearted Idealist", "Stoic Protector", "Witty Free Spirit", "Methodical Scholar", "Quietly Determined Rebel", "Empathetic Peacemaker"],
    positive: ["Patient Listener", "Resourceful Under Pressure", "Fiercely Loyal", "Inventive Problem-Solver", "Unflinching Honesty", "Generous Mentor"],
    negative: ["Overthinks Quiet Choices", "Stubbornly Self-Reliant", "Guards Vulnerability Tightly", "Restless in Routine", "Harsh Self-Critic", "Takes on Others' Burdens Alone"],
    strengths: ["Reads subtle body language and room dynamics swiftly", "Remains calm when carefully laid plans collapse", "Remembers routes, faces, and spoken promises accurately"],
    weaknesses: ["Struggles to ask allies for help before exhaustion hits", "Easily drawn off-course by unsolved puzzles or injustice", "Holds onto past missteps longer than necessary"],
    habits: ["Sketches tiny maps in notebook margins while thinking", "Taps their keepsake twice before entering new rooms", "Brewing warm tea at midnight to organize scattered notes", "Counts exits automatically upon arriving anywhere new"],
    fears: ["Failing someone who placed quiet faith in them", "Losing their memories or sense of self", "Being trapped in a life chosen by someone else", "Repeating the mistakes of their predecessor"],
    dreams: ["Founding an open sanctuary library welcoming travelers from every background", "Completing the uncharted map their mentor began decades ago", "Seeing their homeland reconciled in lasting peace", "Mastering their craft well enough to inspire the next generation"],
    ambitions: ["Uncover the missing chapter of their family chronicle", "Earn full independence without compromising personal ethics", "Unite fractured factions around a shared discovery"],
    values: ["Kept Promises & Quiet Integrity", "Curiosity Guided by Empathy", "Freedom Paired with Responsibility", "Preserving Forgotten Voices"],
    beliefs: ["Every closed door hides a story worth understanding before judging.", "True strength is measured by whom you protect, not whom you overpower.", "History belongs to those brave enough to question comforting myths."],
    regrets: ["Leaving a dear friend without saying a proper goodbye on the night they departed.", "Staying silent during a critical council vote years ago.", "Destroying an old letter in frustration before reading the final page."],
    internalConflicts: ["Desire for belonging versus fear of letting people get close enough to be hurt", "Duty to inherited expectations versus hunger to forge an authentic path", "Compassion for flawed people versus strict personal standards"],
    externalConflicts: ["Targeted by an influential faction eager to suppress the truth they uncovered", "Caught between two rival mentors demanding opposing loyalties", "Racing against a closing seasonal window before vital evidence vanishes"],
  };

  // 10 Relationship Types
  const RELATIONSHIP_TYPES = [
    "Family Member", "Childhood Friend", "Mentor", "Rival", "Former Teammate",
    "Trusted Companion", "Mysterious Stranger", "Former Enemy", "Guardian", "Important Acquaintance",
  ];

  // 10 Conflict Types
  const CONFLICT_TYPES = [
    "Family Conflict", "Personal Rivalry", "Political Conflict", "Social Conflict", "Moral Dilemma",
    "Mystery", "Lost Legacy", "Identity Crisis", "Quest for Truth", "Redemption",
  ];

  // 10 Arc Presets & 6 Endings
  const ARC_PRESETS = [
    { name: "Hero's Journey", start: "Uncertain & Untested", inciting: "Answers an unexpected call that pulls them beyond familiar borders", growth: "Learns to trust both allies and hard-won inner judgment", endPers: "Steadfast & Wise" },
    { name: "Tragic Hero", start: "Brilliant & Proud", inciting: "Pursued a noble goal through increasingly uncompromising means", growth: "Confronts the cost of pride too late to spare everything", endPers: "Humbled & Hauntingly Noble" },
    { name: "Redemption Arc", start: "Guilt-Burdened & Guarded", inciting: "Encounters someone harmed by the system they once served", growth: "Replaces self-punishment with accountable restorative action", endPers: "Reconciled & Grounded" },
    { name: "Fallen Hero", start: "Idealistic Champion", inciting: "Witnessed an institution they revered betray its founding oath", growth: "Questions whether order and justice can still coexist", endPers: "Hardened & Uncompromising" },
    { name: "Coming of Age", start: "Sheltered & Curious", inciting: "Steps into sudden responsibility when their protector departs", growth: "Discovers personal identity separate from childhood myths", endPers: "Confident & Self-Possessed" },
    { name: "Reluctant Hero", start: "Cautious & Detached", inciting: "Drawn into a regional crisis despite wanting only a quiet life", growth: "Accepts that neutrality ceases to exist when friends are endangered", endPers: "Resolute & Dependable" },
    { name: "Anti-Hero", start: "Pragmatic & Cynical", inciting: "Takes a risky job purely for survival before uncovering deeper stakes", growth: "Retains sharp pragmatism while discovering lines they refuse to cross", endPers: "Sharp-Edged Protector" },
    { name: "Mysterious Wanderer", start: "Aloof & Secretive", inciting: "Arrives in a troubled frontier carrying knowledge from afar", growth: "Slowly opens old vaults of memory to help strangers endure", endPers: "Enigmatic Yet Compassionate" },
    { name: "Legacy Seeker", start: "Ambitious & Restless", inciting: "Discovers a fragmented trail left by an acclaimed ancestor", growth: "Realizes legacy is built through present choices, not borrowed titles", endPers: "Fulfilled Architect of New Lore" },
    { name: "Custom Arc", start: "Adaptable & Open-Minded", inciting: "Triggered by an unusual coincidence linking personal history to a broader mystery", growth: "Balances intellect, empathy, and resilience through unexpected turns", endPers: "Evolved & Unpredictable" },
  ];

  const ENDINGS = [
    { name: "Happy Ending", desc: "Resolves the central crisis, reunites with cherished allies, and begins a peaceful chapter on their own terms." },
    { name: "Bittersweet Ending", desc: "Achieves their core goal and saves what mattered most, though the journey permanently changes who can walk beside them." },
    { name: "Tragic Ending", desc: "Pays a steep personal sacrifice to seal the conflict, leaving behind a quiet legend honored for generations." },
    { name: "Open Ending", desc: "Closes one chapter cleanly while stepping toward a newly discovered horizon with compass in hand." },
    { name: "Redemption Ending", desc: "Makes genuine amends for past mistakes and earns quiet forgiveness from those who mattered most." },
    { name: "Unexpected Ending", desc: "Uncovers a surprising truth that reframes the entire rivalry, forging an alliance no chronicler predicted." },
  ];

  // 10 Mystery Categories
  const MYSTERY_CATEGORIES = [
    "Forgotten Past", "Hidden Identity", "Lost Heritage", "Secret Achievement", "Unknown Connection",
    "Family Mystery", "Ancient Legacy", "Unexplained Ability", "Forgotten Promise", "Mysterious Memory",
  ];

  // 7 Writing Styles
  const WRITING_STYLES = [
    "Short Biography",
    "Detailed Biography",
    "Novel Style",
    "RPG Character Profile",
    "Dark Fantasy Narrative",
    "Adventure Narrative",
    "Mystery Narrative",
  ];

  // 9 Story Connection Types
  const CONNECTION_TYPES = [
    "Childhood Friends", "Old Rivals", "Mentor and Student", "Former Allies",
    "Family Connection", "Shared Secret", "Unexpected Acquaintances", "Opposing Ideals", "Forgotten Promise",
  ];

  window.BackstoryData = {
    RARITIES,
    SETTINGS,
    NAME_STYLES,
    AGE_CATEGORIES,
    GENDERS,
    ALIGNMENTS,
    NICKNAMES,
    TITLES,
    ORIGIN_PRESETS,
    EVENT_CATEGORIES,
    EVENT_TEMPLATES,
    MOTIVATIONS,
    PERSONALITIES,
    RELATIONSHIP_TYPES,
    CONFLICT_TYPES,
    ARC_PRESETS,
    ENDINGS,
    MYSTERY_CATEGORIES,
    WRITING_STYLES,
    CONNECTION_TYPES,
  };
})(window);
