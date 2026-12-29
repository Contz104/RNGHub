/**
 * QUEST RNG — Procedural RPG Quest Datasets
 * Generator #12 | Phase 14 | Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window) {
  "use strict";

  const RARITIES = [
    { name: "Common", chance: 35, tier: 1, color: "#9A96A6", border: "#6F6B7A", badgeBg: "#1F1E26", rewardMult: 0.9, arcTag: "Local Notice" },
    { name: "Uncommon", chance: 24, tier: 2, color: "#4ADE80", border: "#22C55E", badgeBg: "#10281B", rewardMult: 1.05, arcTag: "Regional Commission" },
    { name: "Rare", chance: 16, tier: 3, color: "#60A5FA", border: "#3B82F6", badgeBg: "#10203A", rewardMult: 1.22, arcTag: "Guild Priority" },
    { name: "Epic", chance: 11, tier: 4, color: "#C084FC", border: "#A855F7", badgeBg: "#241338", rewardMult: 1.42, arcTag: "Realm Decree" },
    { name: "Legendary", chance: 6, tier: 5, color: "#D4AF37", border: "#E5C158", badgeBg: "#2D2410", rewardMult: 1.65, arcTag: "Fabled Chronicle" },
    { name: "Mythical", chance: 4, tier: 6, color: "#F43F5E", border: "#FB7185", badgeBg: "#32101A", rewardMult: 1.9, arcTag: "Mythic Saga" },
    { name: "Ancient", chance: 3, tier: 7, color: "#F59E0B", border: "#FBBF24", badgeBg: "#2C1D0C", rewardMult: 2.15, arcTag: "Forgotten Covenant" },
    { name: "Unknown", chance: 1, tier: 8, color: "#FFF7D6", border: "#E9D5FF", badgeBg: "#271A38", rewardMult: 2.45, arcTag: "Uncharted Destiny" },
  ];

  // Independent Difficulty Ranks (100% total, strictly independent of Rarity)
  const DIFFICULTIES = [
    { name: "Rank F", chance: 16, level: 1, color: "#94A3B8", recLevel: "Lv. 1–5", estTime: "15–25 min", baseXp: 150, baseGold: 60, baseRep: 10 },
    { name: "Rank E", chance: 18, level: 2, color: "#A3E635", recLevel: "Lv. 6–12", estTime: "25–40 min", baseXp: 350, baseGold: 140, baseRep: 20 },
    { name: "Rank D", chance: 18, level: 3, color: "#4ADE80", recLevel: "Lv. 13–22", estTime: "40–60 min", baseXp: 720, baseGold: 300, baseRep: 35 },
    { name: "Rank C", chance: 15, level: 4, color: "#38BDF8", recLevel: "Lv. 23–35", estTime: "1–1.5 hrs", baseXp: 1400, baseGold: 620, baseRep: 55 },
    { name: "Rank B", chance: 12, level: 5, color: "#818CF8", recLevel: "Lv. 36–48", estTime: "1.5–2 hrs", baseXp: 2600, baseGold: 1250, baseRep: 85 },
    { name: "Rank A", chance: 9, level: 6, color: "#C084FC", recLevel: "Lv. 49–62", estTime: "2–3 hrs", baseXp: 4800, baseGold: 2400, baseRep: 130 },
    { name: "Rank S", chance: 6, level: 7, color: "#D4AF37", recLevel: "Lv. 63–78", estTime: "3–4 hrs", baseXp: 8500, baseGold: 4600, baseRep: 200 },
    { name: "Rank SS", chance: 4, level: 8, color: "#F43F5E", recLevel: "Lv. 79–90", estTime: "4–6 hrs", baseXp: 14500, baseGold: 8200, baseRep: 320 },
    { name: "Rank EX", chance: 2, level: 9, color: "#FFF7D6", recLevel: "Lv. 91+", estTime: "6+ hrs (Epic)", baseXp: 24000, baseGold: 15000, baseRep: 500 },
  ];

  const STATUSES = ["Available", "Accepted", "Completed", "Failed"];

  const CATEGORIES = [
    { name: "Main Story Quest", objStyles: ["discover", "relic", "mystery", "defeat", "protect"], tone: "fateful realm-shaping turning point" },
    { name: "Side Quest", objStyles: ["deliver", "locate", "investigate", "relic"], tone: "personal local errand with unexpected heart" },
    { name: "Exploration Quest", objStyles: ["explore", "discover", "trial"], tone: "uncharted frontier cartography expedition" },
    { name: "Hunting Quest", objStyles: ["defeat", "protect", "explore"], tone: "high-stakes tracking contract across wild lands" },
    { name: "Escort Quest", objStyles: ["protect", "deliver", "explore"], tone: "guarded passage across perilous roads" },
    { name: "Collection Quest", objStyles: ["relic", "explore", "deliver"], tone: "specialized gathering of rare curiosities" },
    { name: "Investigation Quest", objStyles: ["investigate", "mystery", "locate"], tone: "methodical inquiry into strange local events" },
    { name: "Rescue Quest", objStyles: ["locate", "protect", "defeat"], tone: "urgent search-and-extraction mission" },
    { name: "Survival Quest", objStyles: ["explore", "protect", "trial"], tone: "endurance trek through harsh frontier anomalies" },
    { name: "Delivery Quest", objStyles: ["deliver", "protect", "explore"], tone: "time-sensitive courier dispatch across borders" },
    { name: "Dungeon Quest", objStyles: ["discover", "relic", "defeat", "trial"], tone: "deep delve into a newly unsealed subterranean vault" },
    { name: "Boss Quest", objStyles: ["defeat", "protect", "trial"], tone: "apex confrontation against a legendary guardian" },
    { name: "Mystery Quest", objStyles: ["mystery", "investigate", "discover"], tone: "enigmatic puzzle wrapped in forgotten history" },
    { name: "Legendary Quest", objStyles: ["relic", "defeat", "discover", "trial"], tone: "once-in-a-generation undertaking whispered in ballads" },
    { name: "Secret Quest", objStyles: ["mystery", "relic", "trial", "discover"], tone: "hidden commission unlocked only by observant wanderers" },
    { name: "World Event Quest", objStyles: ["protect", "defeat", "investigate", "trial"], tone: "continent-wide anomaly rallying guilds across kingdoms" },
  ];

  const ORIGINAL_CAT_ADJ = ["Astral", "Guild", "Chronicle", "Twilight", "Diplomatic", "Sovereign", "Reliquary", "Starless"];
  const ORIGINAL_CAT_NOUN = ["Arbitration", "Pilgrimage", "Reclamation", "Vigil", "Survey", "Accord", "Covenant"];

  const OBJECTIVE_STYLES = {
    defeat: {
      label: "Defeat Fictional Creature",
      primary: (ctx) => `Track and subdue the ${ctx.foe} terrorizing ${ctx.location.locationName}.`,
      secondary: (ctx) => `Inspect the creature's trail to confirm no secondary nest remains nearby.`,
      optional: () => `Preserve an intact shed scale or crest sample for the Scholar Society.`,
      hidden: () => `Discover that the creature was driven from its lair by a deeper magical tremor.`,
      req: () => `Provide field proof or verified witness seal from the local watch captain.`,
      success: (ctx) => `${ctx.location.locationName} returns to safety and travel routes reopen.`,
      failure: () => `The creature retreats deeper into the wilds, forcing roads to remain closed.`,
    },
    discover: {
      label: "Discover Ancient Location",
      primary: (ctx) => `Locate the concealed threshold of ${ctx.landmark} within ${ctx.location.regionName}.`,
      secondary: () => `Sketch an accurate landmark route back to the nearest frontier outpost.`,
      optional: () => `Translate three weathered boundary stones along the approach.`,
      hidden: () => `Uncover a sealed observation chamber predating the founding kingdom.`,
      req: () => `Deliver a completed survey parchment and landmark rubbing to the quest giver.`,
      success: () => `The lost site is formally entered into the Grand Atlas of Wonders.`,
      failure: () => `Shifting fog or seasonal storms obscure the trail until next year.`,
    },
    relic: {
      label: "Recover Lost Relic",
      primary: (ctx) => `Retrieve the ${ctx.relicItem} lost inside ${ctx.location.locationName}.`,
      secondary: () => `Ensure the relic's containment seal remains intact during transit.`,
      optional: () => `Recover the previous expedition's forgotten journal alongside the artifact.`,
      hidden: () => `Awaken a dormant benign echo inside the relic that reveals its true maker.`,
      req: (ctx) => `Return the intact ${ctx.relicItem} directly to the quest giver.`,
      success: () => `The artifact is safely secured and its ancient resonance stabilizes.`,
      failure: () => `A rival treasure syndicate escapes with the relic before sunrise.`,
    },
    investigate: {
      label: "Investigate Mysterious Incident",
      primary: (ctx) => `Investigate the strange nocturnal phenomena reported across ${ctx.location.locationName}.`,
      secondary: () => `Interview at least three local witnesses and compare their accounts.`,
      optional: (ctx) => `Collect residual arcane dust samples near ${ctx.landmark}.`,
      hidden: () => `Identify the quiet benevolent spirit trying to warn the settlement.`,
      req: () => `Present a coherent written report identifying the true cause of the incident.`,
      success: () => `Misunderstandings are resolved and lasting peace returns to the district.`,
      failure: () => `Rumors escalate and travelers avoid the region for another season.`,
    },
    protect: {
      label: "Protect Fictional Settlement",
      primary: (ctx) => `Fortify and defend ${ctx.location.settlement} against incoming ${ctx.foe} raids.`,
      secondary: () => `Reinforce the outer lantern beacons before twilight falls.`,
      optional: () => `Ensure not a single supply wagon or civilian shelter suffers damage.`,
      hidden: () => `Negotiate a lasting truce by returning a stolen territorial marker.`,
      req: () => `Hold the perimeter until dawn and verify the settlement's safety.`,
      success: (ctx) => `${ctx.location.settlement} celebrates the defenders with lasting gratitude.`,
      failure: () => `Outer storehouses are raided and emergency guild aid must be summoned.`,
    },
    locate: {
      label: "Locate Missing NPC",
      primary: (ctx) => `Find and safely escort ${ctx.missingNpc} back from ${ctx.location.locationName}.`,
      secondary: () => `Follow the chalk markers left along the old frontier road.`,
      optional: (ctx) => `Recover ${ctx.missingNpc}'s dropped satchel of irreplaceable research maps.`,
      hidden: (ctx) => `Learn why ${ctx.missingNpc} secretly ventured out without guild clearance.`,
      req: (ctx) => `Escort ${ctx.missingNpc} safely to ${ctx.location.settlement}.`,
      success: (ctx) => `${ctx.missingNpc} returns unharmed and shares vital frontier intelligence.`,
      failure: () => `The trail goes cold at the storm ridge and a larger search party is deployed.`,
    },
    deliver: {
      label: "Deliver Important Item",
      primary: (ctx) => `Deliver the sealed ${ctx.relicItem} safely to ${ctx.location.settlement} via ${ctx.location.locationName}.`,
      secondary: () => `Keep the wax charter seal unbroken and protected from weather.`,
      optional: () => `Arrive before the evening bells without using paid teleport relays.`,
      hidden: () => `Spot a counterfeit swap attempt during the roadside stop.`,
      req: () => `Obtain a countersigned receipt from the chapter steward at destination.`,
      success: () => `The critical dispatch arrives on schedule, cementing a regional accord.`,
      failure: () => `Delays force the recipient council to postpone their summit.`,
    },
    explore: {
      label: "Explore Unknown Region",
      primary: (ctx) => `Chart three unmapped sectors of ${ctx.location.locationName} in ${ctx.location.regionName}.`,
      secondary: () => `Catalog local flora, water sources, and safe camping alcoves.`,
      optional: (ctx) => `Plant a guild wayfinder pennant atop ${ctx.landmark}.`,
      hidden: () => `Discover an undocumented shortcut linking two distant trade valleys.`,
      req: () => `Submit three verified sector sketches and hazard notes.`,
      success: () => `Explorers gain safe passage through a previously impassable frontier.`,
      failure: () => `Harsh weather forces an early retreat with incomplete charts.`,
    },
    mystery: {
      label: "Solve Ancient Mystery",
      primary: (ctx) => `Decode the century-old enigma surrounding ${ctx.landmark} in ${ctx.location.locationName}.`,
      secondary: () => `Cross-reference carved mural symbols with archived village folklore.`,
      optional: () => `Restore the broken star-dial centerpiece without damaging its frame.`,
      hidden: () => `Unlock a forgotten time-capsule message left by the founding archivist.`,
      req: () => `Demonstrate the solution before the quest giver and record the translation.`,
      success: () => `A lost chapter of realm history is restored to public memory.`,
      failure: () => `The mechanism locks into dormancy for another lunar cycle.`,
    },
    trial: {
      label: "Complete Magical Trial",
      primary: (ctx) => `Pass the three ancient guardian trials housed within ${ctx.landmark}.`,
      secondary: () => `Complete each chamber's test of wit, poise, and elemental harmony.`,
      optional: () => `Finish the entire trial sequence without triggering a single alarm glyph.`,
      hidden: () => `Unlock the secret Fourth Trial of Compassion recognized only by ancient wardens.`,
      req: () => `Earn the luminous Trial Sigil from the final plinth.`,
      success: () => `The ancient sanctuary acknowledges the bearer as a sworn worthy champion.`,
      failure: () => `The trial plinth gently teleports challengers outside to prepare anew.`,
    },
  };

  const NAMES = {
    prefixes: [
      "Echoes of", "Shadow over", "Lanterns of", "The Lost", "Secrets of",
      "Trial of", "Watch over", "Chronicle of", "Whispers in", "Oath of",
      "The Shattered", "Journey to", "Relic of", "Beneath", "The Starless",
      "Dawn at", "Bells of", "The Forgotten",
    ],
    nouns: [
      "Sunken Spire", "Ashen Ridge", "Silver Lantern", "Hollow Crown",
      "Whispering Woods", "Cinder Gate", "Frosthaven Pass", "Starlight Vault",
      "Obsidian Bridge", "Amber Dunes", "Sapphire Harbor", "Gilded Archive",
      "Moonlit Ruins", "Glass Horizon", "Silent Bastion", "Emerald Basin",
    ],
    titles: [
      "A Call to Sworn Adventurers",
      "Urgent Guild Commission",
      "Whispers From the Frontier",
      "Charter of the Starless Realm",
      "An Unfinished Legend",
      "Sealed Notice of Inquiry",
      "Chronicle of the Turning Tide",
    ],
    foes: [
      "Ashen-Scale Wyvern", "Obsidian Stalker Pack", "Hollow-Bone Sentinel",
      "Mist-Veil Leviathan", "Cinder-Mane Behemoth", "Starless Rift-Weaver",
      "Frost-Horned Chimera", "Runic Stone Colossus", "Clockwork Marauders",
    ],
    relicItems: [
      "Aether-Thread Astrolabe", "Sovereign Signet Coffer", "Keystone of First Embers",
      "Starless Chronicle Slate", "Gilded Compass of Vaelis", "Lantern of Dawnlight",
      "Runed Treaty Charter", "Crystalline Resonance Prism",
    ],
    missingNpcs: [
      "Apprentice Cartographer Lin", "Archivist Corvus", "Courier Mirella",
      "Botanist Rowan", "Master Lantern-Smith Borin", "Scout Captain Hana",
    ],
  };

  const QUEST_GIVERS = {
    names: ["Aldric Vance", "Lady Seraphina", "Captain Garrick", "Archivist Elowen", "Master Borin", "Steward Nadia", "Elder Talen", "Magus Kaelen", "Broker Vessa", "Warden Isolde"],
    titles: ["Guild Steward", "Royal Archivist", "Harbor Master", "Frontier Watch Captain", "High Artificer", "Village Elder", "Expedition Patron", "Sanctuary Keeper"],
    species: ["Human", "Elf", "Dwarf", "Beastfolk", "Dragonkin", "Spiritborn", "Fae Descendant"],
    occupations: ["Cartographer", "Retired Adventurer", "Chronicle Scholar", "Master Blacksmith", "Diplomatic Envoy", "Alchemist", "Guild Quartermaster"],
    personalities: ["Earnest & Meticulous", "Gruff but Generous", "Quietly Anxious", "Warm & Optimistic", "Sharp-Witted & Cryptic", "Calm & Scholarly"],
    reasons: [
      "Lacks enough able-bodied scouts after recent frontier storms.",
      "Holds a personal vow tied to the history of this place.",
      "Received an anonymous sealed letter warning of imminent danger.",
      "Needs an impartial outsider trusted by all local factions.",
      "Believes a priceless piece of heritage will be lost if nobody acts soon.",
    ],
    relationships: [
      "Direct descendant of the original explorer who mapped the region",
      "Sworn custodian responsible for the local settlement's charter",
      "Former mentor to the missing expedition leader",
      "Official liaison representing the regional Adventurer Guild",
      "Anonymous benefactor quietly funding frontier preservation",
    ],
  };

  const LOCATIONS = [
    { regionName: "Valdorian Highlands", locationName: "Ravencrest Pass", environment: "Mist-Veiled Mountain Gorge", climate: "Crisp & Breezy", features: "Steep basalt cliffs, suspension bridges, watchtowers", settlement: "Highwatch Village", landmark: "The Shattered Bell Arch", desc: "A windswept highland corridor dotted with ancient stone cairns and lantern shrines." },
    { regionName: "Sapphire Coast", locationName: "Sunken Shoals of Thaloria", environment: "Tidal Reef & Sea Caves", climate: "Humid Maritime", features: "Half-submerged marble columns, sea arches, tidal pools", settlement: "Port Aurelia", landmark: "The Tide-Locked Lighthouse", desc: "Where receding low tides expose glittering walkways of a vanished coastal empire." },
    { regionName: "Sylvanor Expanse", locationName: "Whispering Canopy Glades", environment: "Ancient Bioluminescent Forest", climate: "Temperate & Misty", features: "Giant hollow root arches, glowing moss streams, vine bridges", settlement: "Oakhart Hamlet", landmark: "The Hollow World-Tree", desc: "A tranquil primeval woodland bathed in emerald spores and soft evening chimes." },
    { regionName: "Frosthaven Tundra", locationName: "Glacier Spire Valley", environment: "Frozen Alpine Basin", climate: "Arctic & Gale-Swept", features: "Translucent ice walls, frozen waterfalls, buried keeps", settlement: "Winterhearth Outpost", landmark: "The Frostbound Observatory", desc: "A crystalline expanse where aurora reflections shimmer across silent frozen spires." },
    { regionName: "Solmarian Reach", locationName: "Amber Mirage Canyon", environment: "Sun-Baked Sandstone Desert", climate: "Arid & Dry", features: "Carved canyon temples, oasis springs, shifting dunes", settlement: "Suncrest Oasis", landmark: "The Sundial Monolith", desc: "Golden canyon cliffs concealing cool subterranean vaults and forgotten caravansaries." },
    { regionName: "Aetherion Borderlands", locationName: "Starless Rift Basin", environment: "Arcane Ley-Line Crater", climate: "Eerily Still & Static-Charged", features: "Floating stone flagstones, amethyst quartz spires, starlit pools", settlement: "Lanternkeep Bastion", landmark: "The Astral Keystone", desc: "An otherworldly valley where ambient magic turns twilight skies violet and gold." },
  ];

  const STORY = {
    conflicts: [
      "An awakening ancient mechanism has unsettled the surrounding wilds and drawn opportunistic rivals.",
      "Conflicting rumors have split local factions, leaving the true threat unchecked.",
      "A rare celestial alignment temporarily lowered protective seals that held for three centuries.",
      "Rival relic hunters accidentally disturbed a dormant guardian while bypassing warning runes.",
    ],
    events: [
      "Discovering fresh clues left behind by a hurried traveler at the outer trailhead.",
      "Crossing a shifting hazard zone where timing and observation beat brute force.",
      "Encountering a reluctant witness holding the missing piece of the puzzle.",
      "Triggering a resonant echo from the past that reveals the true stakes of the mission.",
    ],
    twists: [
      "The supposed threat is actually defending a fragile ancient seal from collapsing.",
      "A rival party hired by another patron arrives at the exact same landmark with half the map.",
      "The quest item is one half of a paired set—and its twin begins glowing nearby.",
      "The local legend omitted a crucial detail that turns a combat hurdle into a clever riddle.",
    ],
    hiddenInfos: [
      "A tiny maker's sigil links this incident to a much older Guild Concordat pact.",
      "Hidden marginalia on the quest notice reveals a safe back-route avoiding the main hazard.",
      "The quest giver quietly left an emergency lantern charm inside the supply pack.",
    ],
    revelations: [
      "The site was never a fortress of conquest, but a sanctuary built to preserve peace across realms.",
      "The disturbance was a century-old beacon signaling that a forgotten vault is ready for a new steward.",
      "What seemed like random misfortune was actually a carefully woven test for worthy adventurers.",
    ],
    conclusions: [
      "With the truth uncovered and balance restored, bards along the frontier begin weaving the tale into song.",
      "The quest giver stamps the guild ledger in gold wax, opening doors to deeper regional mysteries.",
      "Calm returns to the horizon, though the recovered clue hints at an even grander journey ahead.",
    ],
  };

  const OBSTACLES = {
    env: ["Sudden highland fog banks cutting visibility", "Unstable loose-stone cliff switchbacks", "Rising tidal waters along coastal caves", "Freezing gale drafts across open bridges"],
    creatures: ["Territorial dusk-wolves prowling trail ridges", "Restless stone sentinel constructs guarding runes", "Swarming crystal moths drawn to torchlight", "Cunning ambush stalkers watching bottlenecks"],
    magical: ["Rotating ward barriers requiring elemental harmony", "Illusory trail forks looping hasty travelers", "Arcane static scrambling ordinary compass needles", "Temporary pockets of silent enchanted darkness"],
    puzzles: ["Constellation plinth alignment puzzle", "Resonant chime sequence etched into archway stones", "Three-mirror sunbeam refraction gate", "Ancient dialect inscription cipher"],
    exploration: ["Faded trail markers overgrown with vines", "Collapsed bridge requiring a hidden ravine detour", "Locked gatehouse with a scattered three-part key"],
    unexpected: ["A wandering relic peddler offering an eccentric trade", "An abrupt meteor shower illuminating hidden runes", "A friendly stray hound guiding the party toward a cache"],
    optional: ["Rescuing a stranded merchant cart along the detour", "Cataloging a rare glowing flower for extra guild credit", "Solving a side shrine's riddle without disturbing its peace"],
  };

  const REWARDS = {
    items: ["Elixir of Clear Sight", "Bottled Dawnlight Vial", "Runed Wayfinder Compass", "Alchemical Ember-Cloak Tonic", "Sealed Guild Charter Writ", "Starlight Beacon Crystal"],
    equipment: ["Gilded Scout Bracers", "Obsidian-Trimmed Delver Cloak", "Bastion-Forged Buckler", "Aether-Etched Lantern Staff", "Starweave Boots of Quiet Step", "Sovereign Signet Ring"],
    unlocks: ["Access to Restricted Regional Archives", "Discounted Crafting at Master Guild Forges", "Official Frontier Safe-Passage Charter", "Invitation to the Starless Explorers' Council", "Unlocked Shortcut Route Across the Region"],
    hiddenRewards: ["Concealed Map Fragment to a Secret Vault", "Ancestral Blessing Charm (+Luck Narrative Trait)", "Private Letter of Introduction to the Royal Archivist", "Miniature Clockwork Owl Companion Curio"],
    bonusRewards: ["Extra Guild Treasury Stipend for Zero Casualties", "Commemorative Silver Crest Pin", "Complimentary Lodging & Supplies at Regional Inns", "Rare Bestiary Folio Signed by the Quest Giver"],
  };

  const CHAIN_DATA = {
    arcNames: [
      "Chronicle of the Starless Seal",
      "The Sunken Crown Reckoning",
      "Echoes of the First Dawn",
      "Shadow Over the Five Guilds",
      "The Glass Horizon Expedition",
      "Awakening of the Astral Spire",
    ],
    antagonists: [
      "Arch-Usurper Malcor of the Hollow Crown",
      "The Shattered Syndicate of Ash-Masks",
      "Awakened Sovereign Vaelkor, Warden of Rifts",
      "Rogue Enchanter Nyxara the Veil-Breaker",
      "The Eclipse Conclave of Forbidden Relics",
    ],
    finalRewards: [
      "Title of Realm Pathfinder + Sovereign Relic Chest + Permanent Guild Seat",
      "The Restored Keystone of First Dawn + Royal Charter of Honour",
      "Grandmaster's Starlight Regalia + Legendary Chronicle Entry",
    ],
  };

  window.QuestData = {
    RARITIES,
    DIFFICULTIES,
    STATUSES,
    CATEGORIES,
    ORIGINAL_CAT_ADJ,
    ORIGINAL_CAT_NOUN,
    OBJECTIVE_STYLES,
    NAMES,
    QUEST_GIVERS,
    LOCATIONS,
    STORY,
    OBSTACLES,
    REWARDS,
    CHAIN_DATA,
  };
})(window);
