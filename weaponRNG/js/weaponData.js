/**
 * WEAPON RNG — Fictional Fantasy & Sci-Fi RPG Weapon Datasets
 * Generator #13 | Phase 15 | Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window) {
  "use strict";

  // 9 Weighted Rarity Tiers (strictly 100% total)
  const RARITIES = [
    { name: "Common", chance: 32, tier: 1, color: "#9A96A6", border: "#6F6B7A", badgeBg: "#1F1E26", statMult: 0.85, aura: "practical forged finish with subtle etched marks" },
    { name: "Uncommon", chance: 22, tier: 2, color: "#4ADE80", border: "#22C55E", badgeBg: "#10281B", statMult: 0.93, aura: "fine tempered sheen with clean inlay lines" },
    { name: "Rare", chance: 15, tier: 3, color: "#60A5FA", border: "#3B82F6", badgeBg: "#10203A", statMult: 1.02, aura: "crisp arcane filigree pulsing with cobalt light" },
    { name: "Epic", chance: 11, tier: 4, color: "#C084FC", border: "#A855F7", badgeBg: "#241338", statMult: 1.12, aura: "masterwork engraving glowing with royal violet energy" },
    { name: "Legendary", chance: 7, tier: 5, color: "#D4AF37", border: "#E5C158", badgeBg: "#2D2410", statMult: 1.22, aura: "sovereign gilded craftsmanship haloed in warm gold" },
    { name: "Mythical", chance: 5, tier: 6, color: "#F43F5E", border: "#FB7185", badgeBg: "#32101A", statMult: 1.32, aura: "awe-inspiring crimson luminescence charged with myth" },
    { name: "Ancient", chance: 4, tier: 7, color: "#F59E0B", border: "#FBBF24", badgeBg: "#2C1D0C", statMult: 1.4, aura: "primordial bronze-and-amber resonance from lost epochs" },
    { name: "Divine", chance: 3, tier: 8, color: "#FFF7D6", border: "#F5D76E", badgeBg: "#352C16", statMult: 1.48, aura: "radiant ivory-white and celestial gold brilliance" },
    { name: "Unknown", chance: 1, tier: 9, color: "#E9D5FF", border: "#C084FC", badgeBg: "#261436", statMult: 1.54, aura: "impossible prismatic refraction defying known smithing" },
  ];

  // 9 Independent Weapon Ranks (strictly 100% total, independent of rarity)
  const RANKS = [
    { name: "Rank F", chance: 16, level: 1, color: "#94A3B8", recLevel: "Lv. 1–6", statBase: 28 },
    { name: "Rank E", chance: 18, level: 2, color: "#A3E635", recLevel: "Lv. 7–14", statBase: 38 },
    { name: "Rank D", chance: 18, level: 3, color: "#4ADE80", recLevel: "Lv. 15–24", statBase: 48 },
    { name: "Rank C", chance: 15, level: 4, color: "#38BDF8", recLevel: "Lv. 25–36", statBase: 58 },
    { name: "Rank B", chance: 12, level: 5, color: "#818CF8", recLevel: "Lv. 37–50", statBase: 68 },
    { name: "Rank A", chance: 9, level: 6, color: "#C084FC", recLevel: "Lv. 51–65", statBase: 77 },
    { name: "Rank S", chance: 6, level: 7, color: "#D4AF37", recLevel: "Lv. 66–80", statBase: 85 },
    { name: "Rank SS", chance: 4, level: 8, color: "#F43F5E", recLevel: "Lv. 81–92", statBase: 92 },
    { name: "Rank EX", chance: 2, level: 9, color: "#FFF7D6", recLevel: "Lv. 93+", statBase: 97 },
  ];

  // 23 Core Fictional Weapon Categories
  const CATEGORIES = [
    { name: "Sword", type: "One-Handed Blade", cls: "Balanced Martial Arm", shape: "sleek curved saber blade with scalloped fuller", classes: "Knight, Spellblade, Adventurer", bias: { attackPower: 10, speedRating: 8, durability: 6 } },
    { name: "Greatsword", type: "Two-Handed Heavy Blade", cls: "Vanguard Cleaver", shape: "broad tapered obsidian-rimmed greatsword blade", classes: "Knight, Berserker, Warlord", bias: { attackPower: 18, speedRating: -10, durability: 10 } },
    { name: "Dagger", type: "Light Piercing Blade", cls: "Agile Rogue Arm", shape: "curved crescent ritual dirk with hooked spine", classes: "Assassin, Shadow Hunter, Ranger", bias: { criticalRating: 16, speedRating: 16, attackPower: -4 } },
    { name: "Dual Blades", type: "Twin Paired Swords", cls: "Tempest Striker Set", shape: "paired twin crescent falchions etched with mirror runes", classes: "Assassin, Spellblade, Monk", bias: { speedRating: 16, criticalRating: 12, durability: -4 } },
    { name: "Spear", type: "Polearm", cls: "Reach Vanguard Arm", shape: "leaf-bladed fluted spearhead atop an inlaid ashwood shaft", classes: "Knight, Ranger, Guardian", bias: { attackPower: 10, speedRating: 8, criticalRating: 6 } },
    { name: "Lance", type: "Heavy Cavalry Polearm", cls: "Piercing Charger Arm", shape: "spiraled fluted tournament lance with winged collar", classes: "Knight, Paladin, Warlord", bias: { attackPower: 16, durability: 10, speedRating: -6 } },
    { name: "Axe", type: "One-Handed Chopper", cls: "Cleaving Martial Arm", shape: "crescent bearded axehead carved with runic channels", classes: "Berserker, Ranger, Dwarf Warden", bias: { attackPower: 14, criticalRating: 6, speedRating: -2 } },
    { name: "Great Axe", type: "Two-Handed Cleaver", cls: "Colossal Execution Arm", shape: "twin-crescent heavy battleaxe with gilded collar", classes: "Berserker, Warlord, Dark Knight", bias: { attackPower: 20, durability: 8, speedRating: -12 } },
    { name: "Hammer", type: "Crushing Maul", cls: "Fortress Breaker Arm", shape: "hexagonal runic warhammer head inset with amber prism", classes: "Paladin, Artificer, Warlord", bias: { attackPower: 16, durability: 16, speedRating: -10 } },
    { name: "Staff", type: "Arcane Conduit", cls: "High Caster Focus", shape: "twisted elderwood and bronze staff cradling a floating gem", classes: "Mage, Druid, Summoner, Elementalist", bias: { magicPower: 20, elementalPower: 14, attackPower: -10 } },
    { name: "Wand", type: "Precision Spell Focus", cls: "Swift Arcane Channeler", shape: "tapered crystal-cored spiral wand with gold filigree", classes: "Mage, Cleric, Artificer", bias: { magicPower: 14, speedRating: 14, specialEffectRating: 10, attackPower: -12 } },
    { name: "Bow", type: "Recurve Ranged Arm", cls: "Marksman Arc", shape: "ornate recurve horn-and-yew bow with luminous string", classes: "Ranger, Arcane Archer, Shadow Hunter", bias: { criticalRating: 14, speedRating: 12, attackPower: 8 } },
    { name: "Crossbow", type: "Mechanical Arbalest", cls: "Precision Siege Arc", shape: "gilded clockwork arbalest with crystal sight rail", classes: "Artificer, Ranger, Arcane Archer", bias: { attackPower: 14, criticalRating: 12, speedRating: -4 } },
    { name: "Scythe", type: "Reaping Polearm", cls: "Arcane Crescent Arm", shape: "sweeping lunar crescent scythe blade trailing dark mist", classes: "Reaper, Necromancer, Blood Mage", bias: { magicPower: 10, criticalRating: 12, specialEffectRating: 10 } },
    { name: "Shield", type: "Defensive Armament", cls: "Bulwark Aegis", shape: "hexagonal bronze-and-obsidian kite shield with central gem", classes: "Knight, Paladin, Cleric", bias: { durability: 22, elementalPower: 8, attackPower: -6 } },
    { name: "Gauntlet", type: "Armored Fist Weapon", cls: "Close-Quarter Vambrace", shape: "articulated dark-iron war gauntlet studded with knuckle gems", classes: "Monk, Berserker, Artificer", bias: { speedRating: 12, durability: 12, attackPower: 10 } },
    { name: "Whip", type: "Flexible Lash Arm", cls: "Mid-Range Control Arm", shape: "braided metallic ribbon-whip tipped with glowing crystal barbs", classes: "Shadow Hunter, Beast-Tamer, Spellblade", bias: { speedRating: 14, specialEffectRating: 12, durability: -4 } },
    { name: "Musical Weapon", type: "Harmonic Resonance Arm", cls: "Bardic Conduit", shape: "crescent silver-and-ebony battle lyre with shimmering strings", classes: "Bard, Cleric, Summoner", bias: { magicPower: 14, specialEffectRating: 18, attackPower: -8 } },
    { name: "Magical Artifact", type: "Floating Relic Armament", cls: "Esoteric Focus", shape: "levitating interlocking astrolabe rings orbiting a prism core", classes: "Mage, Elementalist, Scholar", bias: { magicPower: 18, elementalPower: 16, specialEffectRating: 14, attackPower: -10 } },
    { name: "Energy Weapon", type: "Sci-Fantasy Plasma Arm", cls: "Luminescent Beam Arm", shape: "sleek dark-alloy emitter hilt projecting a humming plasma crescent", classes: "Artificer, Cyber Specialist, Spellblade", bias: { elementalPower: 16, speedRating: 10, attackPower: 12 } },
    { name: "Arcane Blaster", type: "Mana-Pulse Caster", cls: "Aether Ranged Arm", shape: "ornate crystal-chambered brass mana-caster with cooling fins", classes: "Artificer, Arcane Archer, Mage", bias: { magicPower: 14, elementalPower: 14, speedRating: 8 } },
    { name: "Ancient Relic Weapon", type: "Primordial Armament", cls: "Lost-Epoch Legacy", shape: "weathered bronze-and-amethyst ceremonial halberd humming with runes", classes: "Any Worthy Adventurer", bias: { magicPower: 12, elementalPower: 12, specialEffectRating: 14, durability: 10 } },
    { name: "Transforming Weapon", type: "Dual-Form Trick Arm", cls: "Modular Artificer Arm", shape: "hinged clockwork crescent blade that unfolds into a long glaive", classes: "Artificer, Spellblade, Assassin", bias: { speedRating: 10, specialEffectRating: 16, criticalRating: 8 } },
  ];

  const ORIGINAL_CAT_ADJ = ["Astral", "Resonant", "Chrono", "Starless", "Prismatic", "Clockwork", "Tidal", "Aether"];
  const ORIGINAL_CAT_NOUN = ["Chakram", "Glaive-Fan", "Pendulum", "Lantern-Flail", "Star-Sling", "Rune-Loom", "Mirror-Blade", "Censer"];

  const ELEMENTS = [
    { name: "Fire", color: "#F97316", aura: "flickering amber embers and rising heat ripples", effect: "Applies searing ember resonance on critical strikes", bias: { attackPower: 8, elementalPower: 10 } },
    { name: "Water", color: "#38BDF8", aura: "shimmering azure droplets and tidal mist", effect: "Projects sweeping fluid force that cools overheated defenses", bias: { durability: 6, elementalPower: 8, speedRating: 4 } },
    { name: "Earth", color: "#D97706", aura: "floating basalt fragments and bronze mineral dust", effect: "Delivers staggering seismic weight against armored foes", bias: { durability: 12, attackPower: 8, speedRating: -4 } },
    { name: "Wind", color: "#A7F3D0", aura: "swirling silver gale ribbons", effect: "Accelerates swing recovery with slicing air currents", bias: { speedRating: 12, criticalRating: 6 } },
    { name: "Lightning", color: "#FACC15", aura: "crackling golden-cyan static arcs", effect: "Chains brief arcing jolts to adjacent hostile targets", bias: { speedRating: 10, criticalRating: 8, elementalPower: 8 } },
    { name: "Ice", color: "#7DD3FC", aura: "crystalline frost rime and glacial mist", effect: "Chills target movement and crystallizes lingering strikes", bias: { magicPower: 6, elementalPower: 10, durability: 4 } },
    { name: "Nature", color: "#4ADE80", aura: "luminous emerald spores and golden leaf motes", effect: "Weaves snaring thorn-auras while gently restoring wielder vigor", bias: { durability: 6, specialEffectRating: 10 } },
    { name: "Light", color: "#FDE68A", aura: "warm golden sunbeams and luminous halos", effect: "Dispels illusion fog and illuminates shadowy adversaries", bias: { magicPower: 8, specialEffectRating: 8 } },
    { name: "Darkness", color: "#8B5CF6", aura: "velvet umbra smoke and violet eclipse sparks", effect: "Masks strike angles behind lingering shadow afterimages", bias: { criticalRating: 10, magicPower: 8 } },
    { name: "Poison", color: "#A3E635", aura: "glowing chartreuse venom vapour", effect: "Coats hits with weakening alchemical mire resonance", bias: { specialEffectRating: 12, elementalPower: 6 } },
    { name: "Arcane", color: "#C084FC", aura: "orbiting amethyst glyph rings", effect: "Amplifies channeled spells and pierces mundane barriers", bias: { magicPower: 12, elementalPower: 10 } },
    { name: "Void", color: "#A855F7", aura: "starless ink-black refraction ringed by pale magenta sparks", effect: "Unravels enemy wards through brief gravitational distortion", bias: { magicPower: 10, criticalRating: 8, specialEffectRating: 10 } },
    { name: "Metal", color: "#CBD5E1", aura: "gleaming silver alloy sparks and magnetic hum", effect: "Reinforces edge sharpness and resists shattering impacts", bias: { durability: 14, attackPower: 8 } },
    { name: "Crystal", color: "#67E8F9", aura: "refracting prismatic light shards", effect: "Splits channeled energy into dazzling multi-angle bursts", bias: { elementalPower: 10, magicPower: 8, specialEffectRating: 6 } },
    { name: "Neutral", color: "#E2E8F0", aura: "clean pale silver kinetic shimmer", effect: "Maintains pure balanced handling without elemental backlash", bias: { durability: 8, speedRating: 6, attackPower: 4 } },
  ];

  const NAMES = {
    prefixes: [
      "Ashen", "Astral", "Aurelian", "Cinder", "Crimson", "Dawn", "Dusk", "Ebon",
      "Eclipse", "Ember", "Frost", "Gilded", "Gloom", "Hollow", "Iron", "Lunar",
      "Midnight", "Obsidian", "Prism", "Radiant", "Runebound", "Shadow", "Silver",
      "Solar", "Starless", "Storm", "Tempest", "Twilight", "Umbral", "Void",
    ],
    cores: [
      "Aegis", "Arbiter", "Bane", "Brand", "Caller", "Cleaver", "Crest", "Dirge",
      "Edge", "Fang", "Flame", "Gaze", "Herald", "Lament", "Oath", "Reaver",
      "Reckoning", "Roar", "Seeker", "Shard", "Song", "Sovereign", "Spire",
      "Talon", "Vanguard", "Vow", "Warden", "Whisper",
    ],
    titles: [
      "Bane of the Hollow Vault",
      "Echo of the First Forge",
      "Starlight of the Frontier",
      "Oathkeeper of Fallen Kings",
      "Whisper of the Shattered Moon",
      "Sovereign's Unbroken Edge",
      "Harbinger of the Turning Tide",
      "Relic of the Starless Realm",
    ],
    discoveryStatuses: [
      "Cataloged in Royal Armory Registry",
      "Recently Unearthed from Sealed Vault",
      "Held in Private Guild Collection",
      "Lost in Folklore — Blueprint Reconstructed",
      "Active Field Relic",
      "Restricted Vault Specimen",
    ],
  };

  const APPEARANCE = {
    materials: [
      "Starforged Mythril", "Volcanic Obsidian-Steel", "Gilded Celestial Bronze",
      "Tempered Deep-Iron", "Crystalline Quartz-Alloy", "Petrified World-Tree Heartwood",
      "Aether-Infused Silver", "Void-Tempered Adamant", "Moonstone Ceramic", "Sunken Coral-Brass",
    ],
    colours: [
      "Obsidian Black", "Muted Gold", "Royal Violet", "Burnished Bronze", "Silver Frost",
      "Crimson Ember", "Midnight Indigo", "Emerald Patina", "Pearl Ivory", "Storm Slate",
    ],
    styles: [
      "High-Fantasy Regal Filigree", "Ancient Runic Monolith", "Sleek Astral Geometric",
      "Weathered Frontier Utility", "Ornate Elven Botanical", "Clockwork Artificer Brass",
      "Abyssal Nautical", "Minimalist Shadow-Forged",
    ],
    details: [
      "Micro-etched constellation maps running along the spine",
      "Inset hexagonal amethyst gemstones glowing softly in dark halls",
      "Braided gold-wire collar embossed with geometric wave motifs",
      "Floating runic rings spinning lazily around the core socket",
      "Carved dragon-scale reliefs inlaid with tarnished silver",
    ],
    grips: [
      "Dark-leather wrapped handle with weighted octagonal pommel",
      "Ribbed obsidian-bronze grip balanced for effortless swift swings",
      "Velvet-bound elderwood shaft capped with a glowing compass dial",
      "Ergonomic inlaid silver hilt fitted with twin resonance studs",
    ],
    uniqueFeatures: [
      "Hums a quiet harmonic chord whenever hostile magic is nearby.",
      "Feels weightless in the hands of a disciplined wielder.",
      "Leaves brief golden stardust trails during rapid movement.",
      "Never tarnishes, rusts, or dulls regardless of climate.",
      "Shifts subtle surface sheen between midnight purple and gold at twilight.",
    ],
  };

  const ABILITIES = {
    passive: [
      { name: "Resonant Attunement", desc: "Steadily synchronizes with its wielder's rhythm, sharpening focus during prolonged battles." },
      { name: "Stalwart Frame", desc: "Reinforces structural balance, reducing fatigue and resisting elemental wear." },
      { name: "Hunter's Clarity", desc: "Subtly highlights weak points on armored constructs and elusive foes." },
      { name: "Mana Conduit", desc: "Recycles stray ambient energy to keep elemental enchantments topped up." },
    ],
    primary: [
      { name: "Crescent Surge", desc: "Unleashes a sweeping elemental arc that cuts cleanly across mid-range targets." },
      { name: "Aether Piercer", desc: "Focuses stored energy into a rapid precision strike capable of cracking magical wards." },
      { name: "Tempest Flurry", desc: "Accelerates momentum for three swift chained strikes in a single breath." },
      { name: "Bastion Impact", desc: "Channels heavy kinetic resonance to knock advancing foes off balance." },
    ],
    secondary: [
      { name: "Mirage Parry", desc: "Generates a split-second translucent shimmer that deflects incoming ranged bolts." },
      { name: "Phase Draw", desc: "Allows near-instant weapon readiness and clean disengagement footwork." },
      { name: "Glyph Pulse", desc: "Emits a brief utility flash that reveals hidden doors and clears magical mist." },
      { name: "Echo Guard", desc: "Leaves a hovering elemental wisp behind to watch the wielder's flank." },
    ],
    special: [
      { name: "Starlight Overdrive", desc: "Temporarily ignites the weapon's inlays, elevating elemental power and reach for 10 seconds." },
      { name: "Rift Step", desc: "Bends local space by several paces to close distance or evade hazardous terrain." },
      { name: "Harmonic Shatter", desc: "Resonates at a crystalline frequency that weakens hostile shields and barriers." },
      { name: "Aegis Veil", desc: "Wraps the bearer in a rotating ring of elemental sparks absorbing the next heavy hit." },
    ],
    ultimate: [
      { name: "Sovereign Cataclysm", desc: "Releases the weapon's sealed legend in a monumental elemental wave across the arena." },
      { name: "Eclipse Finale", desc: "Dims surrounding light before executing a dazzling multi-strike constellation finish." },
      { name: "First Dawn Awakening", desc: "Manifests the forge's primordial radiance, empowering both wielder and nearby allies." },
      { name: "Starless Convergence", desc: "Draws ambient energy inward and bursts it outward in a decisive prismatic shockwave." },
    ],
    limitations: [
      "Requires brief cooldown meditation after unleashing its Ultimate Ability.",
      "Resonates sluggishly inside null-magic zones until re-attuned.",
      "Demands calm focus—reckless swings temporarily dim its elemental aura.",
      "Draws curious attention from treasure hunters and arcane scholars in cities.",
    ],
  };

  const LORE = {
    creators: [
      "Grand Runesmith Borin Ironquill of Khaz-Dorum",
      "Arch-Artificer Seraphina of the Starless Spire",
      "Master Forge-Weaver Kaelen of Aurelion",
      "The Seven Star-Smiths of Old Vaelis",
      "A lone coastal bladesmith whose workshop vanished beneath the tide",
    ],
    originalOwners: [
      "Vanguard Captain Mirella Vance", "High Warden Aldric of Frosthaven",
      "Archmage Corvus the Quiet", "Wandering Champion Talen",
      "Queen Isolde of the Shattered Crown", "No recorded mortal wielder — sealed upon forging",
    ],
    civilizations: [
      "First Dawn Empire", "Sky-Kingdom of Vaelis", "Dwarven Holds of Khaz-Dorum",
      "Sunken Realm of Thaloria", "Starless Conclave", "Golden Dynasty of Solmaria",
    ],
    creationMethods: [
      "Tempered inside a starlight prism crucible fueled by ancient ley-line vents.",
      "Shaped through harmonic singing-forging over seven consecutive lunar eclipses.",
      "Grown around a living elemental crystal core until metal and mana fused seamlessly.",
      "Assembled from salvaged celestial fragments using forgotten clockwork runes.",
    ],
    events: [
      "Turned the tide during the Siege of the Shattered Gate without shattering.",
      "Was solemnly sealed inside a highland shrine after ending a century-long feud.",
      "Survived a sunken shipwreck intact for two hundred years before resurfacing.",
      "Won three consecutive Grand Guild Tournaments in the hands of different champions.",
    ],
    achievements: [
      "Shattered the Obsidian Barrier during the Eclipse Expedition.",
      "Defended Highwatch Village through a three-day winter tempest.",
      "Guided the first successful crossing of the Starless Rift Basin.",
      "Calmed an awakened elder drake through pure resonant harmony.",
    ],
    locations: [
      "Resting inside the Obsidian Armory of Valdoria",
      "Rumored to lie beneath the Sunken Shoals of Thaloria",
      "Displayed under warded glass at the Starless Spire Archive",
      "Carried quietly by an anonymous wandering adventurer",
    ],
    secrets: [
      "Rotating the pommel cap reveals a microscopic star-chart etched by the creator.",
      "It resonates in silent harmony when brought near its sister weapons from the same forge.",
      "Its true name appears along the fuller only under direct moonlight.",
      "The weapon refuses to strike an innocent bystander, turning harmlessly aside.",
    ],
    unlockConditions: [
      "Attune calmly beside a natural elemental source for one twilight hour.",
      "Prove tactical discipline by completing a solo guild trial.",
      "Speak the ancient civilization's oath of stewardship while holding the hilt.",
      "No special unlock — ready for immediate standard RPG attunement.",
    ],
    restrictions: [
      "Cannot be paired simultaneously with conflicting opposite-element relics.",
      "Requires basic proficiency in its weapon category to trigger Special Abilities.",
      "Bound to one active wielder at a time until formally relinquished.",
    ],
  };

  window.WeaponData = {
    RARITIES,
    RANKS,
    CATEGORIES,
    ORIGINAL_CAT_ADJ,
    ORIGINAL_CAT_NOUN,
    ELEMENTS,
    NAMES,
    APPEARANCE,
    ABILITIES,
    LORE,
  };
})(window);
