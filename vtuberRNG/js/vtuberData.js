/**
 * VTUBER RNG — Original Fictional Virtual Creator Datasets
 * Generator #19 | Phase 21 | Folder: vtuberRNG/
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window) {
  "use strict";

  // 9 Weighted Rarities (total strictly 100%)
  const RARITIES = [
    { name: "Common", chance: 30, tier: 1, color: "#94A3B8", border: "#64748B", badgeBg: "#1A1E2A" },
    { name: "Uncommon", chance: 21, tier: 2, color: "#4ADE80", border: "#22C55E", badgeBg: "#0F291B" },
    { name: "Rare", chance: 15, tier: 3, color: "#38BDF8", border: "#0EA5E9", badgeBg: "#0E2238" },
    { name: "Epic", chance: 11, tier: 4, color: "#C084FC", border: "#A855F7", badgeBg: "#241338" },
    { name: "Legendary", chance: 8, tier: 5, color: "#D4AF37", border: "#F5D76E", badgeBg: "#2D2410" },
    { name: "Mythic", chance: 6, tier: 6, color: "#FB7185", border: "#F43F5E", badgeBg: "#33101D" },
    { name: "Radiant", chance: 4, tier: 7, color: "#F59E0B", border: "#FBBF24", badgeBg: "#2E1C0A" },
    { name: "Celestial", chance: 3, tier: 8, color: "#FFF7D6", border: "#F5D76E", badgeBg: "#352C16" },
    { name: "Iconic", chance: 2, tier: 9, color: "#E9D5FF", border: "#C084FC", badgeBg: "#261436" },
  ];

  // 19 VTuber Archetypes (all 17 requested + 2 bonus original archetypes)
  const ARCHETYPES = [
    { name: "Human", classification: "Virtual Creator", defaultTheme: "Casual", traits: "relatable charm and expressive reactions", motif: "floating pixel hearts and headset ribbons" },
    { name: "Catgirl / Catboy", classification: "Kemonomimi Virtual Talent", defaultTheme: "Streetwear", traits: "twitching feline ears and playful pounces", motif: "neon paw prints and bell charms" },
    { name: "Kitsune", classification: "Spirit Fox Virtual Talent", defaultTheme: "Traditional-inspired", traits: "shimmering multi-tail glow and mischievous wit", motif: "floating foxfire lanterns and golden bells" },
    { name: "Dragon", classification: "Draconic Virtual Sovereign", defaultTheme: "Fantasy", traits: "crystalline horns and warm protective presence", motif: "ember scales and starlight crests" },
    { name: "Vampire", classification: "Nocturnal Virtual Aristocrat", defaultTheme: "Gothic", traits: "velvet elegance and late-night cozy banter", motif: "crimson roses, crescent moons, and lace" },
    { name: "Demon", classification: "Underworld Virtual Trickster", defaultTheme: "Gothic", traits: "curved obsidian horns and teasing bravado", motif: "violet flames and diamond sigils" },
    { name: "Angelic Fantasy", classification: "Skyborne Virtual Herald", defaultTheme: "Royal", traits: "feathered light-wings and uplifting warmth", motif: "radiant golden halos and starlight plumes" },
    { name: "Elf", classification: "Sylvan Virtual Storyteller", defaultTheme: "Fantasy", traits: "pointed ears and graceful melodic cadence", motif: "luminous leaves and woven silver vines" },
    { name: "Android", classification: "Synthetic Virtual Companion", defaultTheme: "Sci-fi", traits: "holographic pupils and cheerful precision", motif: "circuit halos and floating data diamonds" },
    { name: "Cyborg", classification: "Cyber-Augmented Streamer", defaultTheme: "Cyberpunk", traits: "neon prosthetic sleeves and high-energy reflexes", motif: "glitch grids and neon visor sparks" },
    { name: "Robot", classification: "Retro Mecha Virtual Host", defaultTheme: "Sci-fi", traits: "LED visor expressions and endearing sound effects", motif: "pixel equalizer bars and glowing gears" },
    { name: "Ghost", classification: "Spectral Cozy Entertainer", defaultTheme: "Gothic", traits: "translucent floating hem and gentle spooky humor", motif: "wisp lanterns and pastel stardust" },
    { name: "Slime", classification: "Gelatinous Fantasy Mascot", defaultTheme: "Original", traits: "bouncy translucent hair and bubbly enthusiasm", motif: "iridescent bubbles and star jelly drops" },
    { name: "Magical Girl", classification: "Starlight Virtual Heroine", defaultTheme: "Magical", traits: "sparkling transformation wand and unstoppable hope", motif: "constellation ribbons and crystal brooches" },
    { name: "Space Traveler", classification: "Orbital Virtual Explorer", defaultTheme: "Sci-fi", traits: "zero-gravity cape and boundless curiosity", motif: "ringed planets and comet trails" },
    { name: "Ancient Entity", classification: "Timeless Astral Archivist", defaultTheme: "Royal", traits: "cosmic eye patterns and dry centuries-old humor", motif: "astrolabe rings and eclipse runes" },
    { name: "Original Species", classification: "Bespoke Fantasy Virtual Persona", defaultTheme: "Original", traits: "crystalline antennae and bioluminescent freckles", motif: "prismatic shards and aurora spirals" },
    { name: "Cyber Fox", classification: "Holo-Kitsune Netcaster", defaultTheme: "Cyberpunk", traits: "holographic pixel tails and synthwave flair", motif: "neon origami foxes and synth waves" },
    { name: "Star Spirit", classification: "Constellation Virtual Muse", defaultTheme: "Idol", traits: "glowing stardust hair tips and dreamy vocals", motif: "twinkling eight-point stars and crescent chimes" },
  ];

  // 13 Outfit Themes
  const OUTFIT_THEMES = [
    { name: "Casual", outfit: "oversized star-knit cardigan over a graphic tee and pleated skirt/shorts", headwear: "pastel cat-ear gaming headphones", accessories: "enamel charm lanyard and pixel wristwatch" },
    { name: "Fantasy", outfit: "gold-trimmed adventurer cloak layered over an embroidered tunic and belted boots", headwear: "jeweled circlet with floating crystal gem", accessories: "runic satchel and glowing lantern charm" },
    { name: "Cyberpunk", outfit: "cropped neon techwear jacket with glowing fiber-optic seams and utility straps", headwear: "translucent holographic HUD visor", accessories: "wrist holo-deck and neon choker" },
    { name: "Gothic", outfit: "velvet ruffled coat-dress with layered lace cuffs and silver star buckles", headwear: "miniature velvet top hat with ribbon bows", accessories: "pocket watch chain and crescent moon brooch" },
    { name: "School-inspired", outfit: "tailored academy blazer with muted gold piping, ribbon tie, and plaid trim", headwear: "gold star hairpins and beret", accessories: "vintage leather bookbag and fountain pen charm" },
    { name: "Royal", outfit: "regal velvet capelet, gilded shoulder pauldrons, and celestial sash", headwear: "delicate crescent tiara", accessories: "signet ring and jeweled sceptre microphone" },
    { name: "Streetwear", outfit: "cropped varsity bomber jacket, layered hoodie, and holographic sneaker kicks", headwear: "retro bucket hat with pixel pins", accessories: "chunky chain necklace and fingerless gloves" },
    { name: "Idol", outfit: "sparkling stage costume with tiered starlight skirts, ribbon bows, and shimmering gloves", headwear: "miniature stage crown with mic headset", accessories: "glowstick bracelet and holographic star earrings" },
    { name: "Sci-fi", outfit: "sleek orbital flight suit with luminous cyan/gold conduit stripes and zero-g cape", headwear: "floating telemetry ear-cuff antenna", accessories: "holo-tablet gauntlet and gravity orb pendant" },
    { name: "Traditional-inspired", outfit: "modernized layered kimono-jacket with celestial wave embroidery and wide obi sash", headwear: "blossom kanzashi hair ornament", accessories: "folding painted fan and braided tassel charm" },
    { name: "Adventure", outfit: "weathered expedition vest, compass belt, flowing scarf, and sturdy travel boots", headwear: "brass aviator goggles perched on forehead", accessories: "star-chart scroll case and spyglass charm" },
    { name: "Magical", outfit: "star-patterned spellcaster dress with billowing sheer sleeves and crystal waist ribbon", headwear: "pointed astral hat with dangling moon charms", accessories: "floating spellbook companion and wand mic" },
    { name: "Original", outfit: "asymmetric pixel-couture coat blending iridescent ribbons with glowing floating cuffs", headwear: "levitating geometric prism halo", accessories: "floating mini-mascot drone and starlight rings" },
  ];

  // 10 Lore World Presets
  const LORE_WORLDS = [
    { name: "Fantasy Kingdom", theme: "Royal Adventure & Cozy Folklore", previous: "Apprentice Royal Chronicler who discovered a glowing broadcast mirror", became: "accidentally tuned an ancient scrying crystal into the modern internet", detail: "Keeps a tiny plush dragon perched beside their virtual desk" },
    { name: "Cyberpunk City", theme: "Neon Underground & Synthwave Dreams", previous: "Midnight Rooftop Radio DJ in Sector-09", became: "rebuilt an abandoned holo-billboard relay to stream music and games worldwide", detail: "Broadcasts from a rain-streaked high-rise studio powered by neon coffee" },
    { name: "Magical Academy", theme: "Whimsical Spellcraft & Study Sessions", previous: "Honor Student of the Astral Illumination Department", became: "created a broadcast familiar to share late-night study and gaming sessions", detail: "Their floating quill still takes chat notes automatically during streams" },
    { name: "Space Colony", theme: "Orbital Discovery & Starlight Chill", previous: "Deep-Space Communications Officer aboard Station Aurora-7", became: "started streaming across light-years to beat cosmic loneliness", detail: "Tracks real-time fictional meteor showers outside their cockpit window" },
    { name: "Ancient World", theme: "Mythic Relics & Gentle Nostalgia", previous: "Keeper of a Forgotten Moonlit Library", became: "awakened after a thousand-year nap and fell in love with retro pixel games", detail: "Still refers to modern keyboards as 'clicky rune-boards'" },
    { name: "Modern City", theme: "Cozy Cafe & Everyday Creativity", previous: "Late-night indie pixel artist and rhythm game enthusiast", became: "crafted an original virtual avatar to share cozy art and gaming nights", detail: "Always brews a themed virtual drink before pressing Go Live" },
    { name: "Digital Dimension", theme: "Glitch Wonderland & Pixel Magic", previous: "Friendly Sprite born inside an unfinished retro RPG cartridge", became: "found a Wi-Fi portal leading straight into viewers' screens", detail: "Leaves tiny shimmering pixel sparkles whenever they laugh" },
    { name: "Monster Realm", theme: "Wholesome Chaos & Cryptid Comfort", previous: "Tea-Shop Host in the Twilight Crossroads Market", became: "decided to show humans that fantasy monsters are great gaming teammates", detail: "Collects quirky souvenir mugs from every dimension they visit" },
    { name: "Mystery World", theme: "Enigmatic Puzzles & Midnight Stories", previous: "Curator of the Unsolved Riddles Archive", became: "began livestreaming interactive puzzle nights to crowdsource cosmic clues", detail: "Hides subtle lore anagrams inside their stream overlay borders" },
    { name: "Original Universe", theme: "Starless Multiverse & Boundless Wonder", previous: "Wandering Dream-Weaver between painted constellations", became: "built a floating studio nebula to meet creative souls across worlds", detail: "Every community milestone adds a brand-new pixel star to their skybox" },
  ];

  // 14 Personality Presets
  const PERSONALITIES = [
    { name: "Energetic", energy: "High Voltage (9/10)", humour: "Fast-paced slapstick & hype reactions", comm: "Enthusiastic rapid-fire banter with constant chat check-ins", reaction: "Gasps loudly and bounces across the screen when anything shiny happens", catchphrase: "Power up, Starlight Squad—let's make tonight legendary!" },
    { name: "Shy", energy: "Gentle & Soft (4/10)", humour: "Endearing accidental puns & tiny squeaks", comm: "Warm, polite, and increasingly playful once comfortable", reaction: "Hides behind their virtual mic for two seconds before giggling", catchphrase: "U-um, welcome in everyone... I saved you a cozy front-row seat!" },
    { name: "Calm", energy: "Serene & Steady (5/10)", humour: "Dry observational wit & soothing deadpan", comm: "Unrushed, comforting, and deeply attentive to chat stories", reaction: "Takes a slow sip of tea while calmly surviving pure boss chaos", catchphrase: "Breathe easy, settle in—the night is ours to enjoy." },
    { name: "Chaotic", energy: "Unpredictable Spark (10/10)", humour: "Absurd tangents & comedic self-sabotage", comm: "Playfully unhinged improv with hilarious soundboard timing", reaction: "Accidentally triggers three confetti cannons while claiming total control", catchphrase: "Trust the plan! Wait—we had a plan, right?!" },
    { name: "Mysterious", energy: "Measured & Intriguing (6/10)", humour: "Cryptic riddles & cheeky plot twists", comm: "Poetic, smooth, and playfully teasing with hidden hints", reaction: "Smiles knowingly as if every lucky roll was foretold centuries ago", catchphrase: "Curious... fate has brought you right back to my broadcast." },
    { name: "Cheerful", energy: "Bright & Sunny (8/10)", humour: "Wholesome wordplay & infectious laughter", comm: "Upbeat, encouraging, and quick to celebrate viewer wins", reaction: "Claps happily with sparkling star effects orbiting their head", catchphrase: "Hey hey! Ready to turn today into our brightest memory?" },
    { name: "Sarcastic", energy: "Sharp & Witty (7/10)", humour: "Playful roasting & clever callbacks", comm: "Quick-witted back-and-forth teasing with a heart of gold", reaction: "Raises one eyebrow and delivers a perfectly timed slow clap", catchphrase: "Oh, brilliant move—let's definitely pretend that was intentional." },
    { name: "Dramatic", energy: "Theatrical Flair (9/10)", humour: "Grandiose monologues over tiny inconveniences", comm: "Expressive voice-acting with operatic flair", reaction: "Declares a minor puzzle setback 'the greatest betrayal of the era'", catchphrase: "Behold! Curtain rises on tonight's grand spectacle!" },
    { name: "Elegant", energy: "Poised & Graceful (6/10)", humour: "Refined irony & charming noble quirks", comm: "Articulate, courteous, and unexpectedly goofy during games", reaction: "Adjusts an imaginary monocle while narrowly dodging a boss attack", catchphrase: "Good evening, esteemed guests—shall we begin in style?" },
    { name: "Sleepy", energy: "Cozy Lo-Fi (3/10)", humour: "Dreamy non-sequiturs & comfy sighs", comm: "Soft-spoken, reassuring, and wonderfully relaxing", reaction: "Yawns mid-victory and celebrates with a tiny thumbs-up", catchphrase: "Mnn... welcome to the blanket fort, everyone..." },
    { name: "Competitive", energy: "Focused Fire (9/10)", humour: "Playful rivalry & triumphant trash-talk", comm: "Locked-in callouts mixed with hype celebratory speeches", reaction: "Leans dramatically toward the camera for 'Pro Gamer Mode'", catchphrase: "No holding back—tonight we shatter the high score!" },
    { name: "Wholesome", energy: "Warm Hearth (7/10)", humour: "Heartfelt dad jokes & cozy storytelling", comm: "Supportive, kind, and genuinely celebratory of community creativity", reaction: "Turns into a cheering squad whenever chat shares good news", catchphrase: "You made it through today, and I'm super proud of you!" },
    { name: "Mischievous", energy: "Playful Trickster (8/10)", humour: "Cheeky pranks & clever bait-and-switch jokes", comm: "Teasing, nimble, and full of playful polls for chat", reaction: "Grins smugly after pulling off an unexpected stealth play", catchphrase: "Hehe, let's see what trouble we can stir up tonight~" },
    { name: "Serious", energy: "Composed & Sharp (6/10)", humour: "Unexpected deadpan comedy during serious moments", comm: "Clear, thoughtful, and deeply analytical about lore and mechanics", reaction: "Briefly breaks composure to laugh at an absurd physics glitch", catchphrase: "Systems calibrated. Let's analyze the objective and execute." },
  ];

  // 13 Content Categories
  const CONTENT_CATEGORIES = [
    { name: "Gaming", activity: "Retro pixel RPG marathons & indie boss rushes", special: "Chat-Controlled Challenge Run", atmosphere: "Hype arcade cabinet glow with animated scoreboard" },
    { name: "Just Chatting", activity: "Cozy late-night storytelling & community Q&A", special: "Midnight Cafe Confession & Advice Night", atmosphere: "Warm desk lamp, rain window, and floating lo-fi notes" },
    { name: "Art", activity: "Live pixel-art sprites & character design commissions", special: "Speed-Design Chat's Fictional Mascots", atmosphere: "Clean studio easel overlay with palette swatches" },
    { name: "Music", activity: "Live synthwave beatmaking & retro chiptune jams", special: "Composing a Theme Song from Chat Prompts", atmosphere: "Glowing audio visualizer & neon studio pads" },
    { name: "Singing", activity: "Acoustic karaoke nights & original virtual concerts", special: "Starlight Unplugged Live Showcase", atmosphere: "Concert stage spotlights & animated glowstick crowd" },
    { name: "Creative", activity: "Worldbuilding workshops & interactive lore crafting", special: "Build-a-Fantasy-Realm Together Stream", atmosphere: "Parchment desk map & floating golden rune pins" },
    { name: "Educational", activity: "Fun deep dives into game design, folklore, and space", special: "5-Minute Mystery Slideshow Night", atmosphere: "Retro chalkboard & pixel presentation slides" },
    { name: "Technology", activity: "Creative coding showcases & pixel shader experiments", special: "Building a Mini Browser Toy Live", atmosphere: "Dark terminal grid with gold syntax highlights" },
    { name: "Storytelling", activity: "Interactive choose-your-own-adventure narration", special: "Branching Mystery Radio Drama", atmosphere: "Candlelit library vignette & animated chapter cards" },
    { name: "Reaction", activity: "Reviewing community art, fan trailers, and retro gems", special: "Community Talent Showcase Festival", atmosphere: "Dual-frame theater screen with gold marquee lights" },
    { name: "Challenge", activity: "Timed creative sprints & hilarious self-imposed rules", special: "Zero-Retry Pixel Speedrun Gauntlet", atmosphere: "High-contrast timer HUD & milestone progress bar" },
    { name: "Variety", activity: "Spin-the-wheel mix of games, doodles, and quizzes", special: "RNG Roulette Mystery Stream", atmosphere: "Colorful game-show studio with pixel wheel" },
    { name: "ASMR-style fictional concept", activity: "Soft fictional soundscapes (starship hum, magic rain, page turns)", special: "Enchanted Library Ambient Soundscape Session", atmosphere: "Dim twilight glow with gentle drifting stardust" },
  ];

  // 8 Complete Profile Presets
  const PROFILE_PRESETS = [
    { name: "Fantasy VTuber", archetypes: ["Dragon", "Elf", "Kitsune", "Angelic Fantasy", "Slime"], themes: ["Fantasy", "Royal", "Adventure", "Magical"], worlds: ["Fantasy Kingdom", "Magical Academy", "Ancient World"], personalities: ["Cheerful", "Elegant", "Wholesome", "Dramatic"], categories: ["Gaming", "Storytelling", "Creative", "Art"] },
    { name: "Cyberpunk VTuber", archetypes: ["Cyborg", "Android", "Cyber Fox", "Robot"], themes: ["Cyberpunk", "Streetwear", "Sci-fi"], worlds: ["Cyberpunk City", "Digital Dimension"], personalities: ["Sarcastic", "Competitive", "Energetic", "Serious"], categories: ["Gaming", "Technology", "Music", "Challenge"] },
    { name: "Gaming VTuber", archetypes: ["Human", "Catgirl / Catboy", "Cyborg", "Demon"], themes: ["Casual", "Streetwear", "Cyberpunk"], worlds: ["Modern City", "Digital Dimension", "Cyberpunk City"], personalities: ["Energetic", "Competitive", "Chaotic", "Sarcastic"], categories: ["Gaming", "Challenge", "Variety", "Reaction"] },
    { name: "Idol VTuber", archetypes: ["Star Spirit", "Magical Girl", "Angelic Fantasy", "Catgirl / Catboy", "Human"], themes: ["Idol", "Magical", "School-inspired", "Royal"], worlds: ["Modern City", "Magical Academy", "Original Universe"], personalities: ["Cheerful", "Energetic", "Wholesome", "Dramatic"], categories: ["Singing", "Music", "Just Chatting", "Variety"] },
    { name: "Mystery VTuber", archetypes: ["Vampire", "Ghost", "Ancient Entity", "Demon"], themes: ["Gothic", "Royal", "Traditional-inspired"], worlds: ["Mystery World", "Ancient World", "Monster Realm"], personalities: ["Mysterious", "Calm", "Elegant", "Serious"], categories: ["Storytelling", "Just Chatting", "ASMR-style fictional concept", "Educational"] },
    { name: "Monster VTuber", archetypes: ["Dragon", "Demon", "Slime", "Ghost", "Vampire", "Kitsune"], themes: ["Fantasy", "Gothic", "Original", "Adventure"], worlds: ["Monster Realm", "Fantasy Kingdom", "Ancient World"], personalities: ["Mischievous", "Chaotic", "Wholesome", "Sleepy"], categories: ["Gaming", "Variety", "Art", "Just Chatting"] },
    { name: "Sci-fi VTuber", archetypes: ["Space Traveler", "Android", "Robot", "Star Spirit"], themes: ["Sci-fi", "Cyberpunk", "Original"], worlds: ["Space Colony", "Digital Dimension", "Original Universe"], personalities: ["Calm", "Serious", "Cheerful", "Mysterious"], categories: ["Technology", "Educational", "Gaming", "Music"] },
    { name: "Original VTuber", archetypes: ["Original Species", "Star Spirit", "Cyber Fox", "Slime", "Ancient Entity"], themes: ["Original", "Magical", "Traditional-inspired", "Casual"], worlds: ["Original Universe", "Digital Dimension", "Mystery World"], personalities: ["Wholesome", "Mischievous", "Sleepy", "Dramatic"], categories: ["Creative", "Art", "Variety", "Storytelling"] },
  ];

  // 6 Fictional Channel Progression Milestones
  const GROWTH_MILESTONES = [
    { name: "Newcomer", tier: 1, desc: "Freshly debuted talent building a cozy core community of early supporters." },
    { name: "Rising Creator", tier: 2, desc: "Rapidly gaining momentum through memorable clips, fan art, and recurring collabs." },
    { name: "Established Creator", tier: 3, desc: "Trusted staple of the virtual scene with signature weekly shows and loyal regulars." },
    { name: "Popular Creator", tier: 4, desc: "Celebrated entertainer hosting packed special events, original songs, and community festivals." },
    { name: "Major Virtual Star", tier: 5, desc: "Headline virtual creator inspiring fan projects, themed merchandise concepts, and cross-world collabs." },
    { name: "Legendary Virtual Icon", tier: 6, desc: "Timeless virtual pioneer remembered across generations for unforgettable debut lore and warmth." },
  ];

  // 11 VTuber Asset Categories
  const ASSET_CATEGORIES = [
    "All Assets",
    "Profile Picture Concept",
    "Channel Banner Concept",
    "Stream Overlay Concept",
    "Starting Soon Screen",
    "Ending Screen",
    "Offline Screen",
    "Chat Box Design",
    "Subscriber Badge Concept",
    "Emote Concepts",
    "Membership Badge Concepts",
    "Signature Background",
  ];

  const FIRST_NAMES = [
    "Lumina", "Kira", "Sora", "Yuki", "Nova", "Mika", "Aurelia", "Ren",
    "Vesper", "Tali", "Hana", "Zeph", "Nyx", "Kael", "Airi", "Ciel",
    "Lyra", "Mori", "Riku", "Seraphina", "Ori", "Koko", "Elara", "Sable",
    "Nori", "Vivi", "Astra", "Juno", "Haru", "Faye", "Eris", "Milo",
  ];

  const SURNAMES = [
    "Starweaver", "Valkyrie", "Kurogane", "Mooncrest", "Pixelis", "Aether", "Solstice", "Nocturne",
    "Kitsunebi", "Cinder", "Nebula", "Chroma", "Velvet", "Vortex", "Hoshino", "Glitchmore",
    "Prism", "Frostbloom", "Dawnspire", "Mirage", "Kaguya", "Lumen", "Arcadia", "Stardrift",
  ];

  const STAGE_TITLES = [
    "Ch.", "Live", "VT", "Studio", "Broadcast", "Arc", "Starlight", "Nexus",
  ];

  const AGE_CATEGORIES = ["Young Adult (18–22)", "Adult (23–28)", "Timeless Adult", "Ageless Virtual Persona", "Centuries-Old (Adult Presentation)"];
  const GENDER_PRESENTATIONS = ["Feminine", "Masculine", "Androgynous", "Fluid / Expressive", "Not Specified"];
  const PRONOUNS_MAP = {
    "Feminine": ["she/her", "she/they"],
    "Masculine": ["he/him", "he/they"],
    "Androgynous": ["they/them", "any pronouns"],
    "Fluid / Expressive": ["she/they", "he/they", "they/them"],
    "Not Specified": ["they/them", "any pronouns"],
  };

  const HAIR_STYLES = [
    "long twin-tails with floating ribbon bows",
    "layered wolf-cut bob with asymmetrical bangs",
    "wavy waist-length hair fading into stardust tips",
    "messy fluffy short crop with glowing accent strand",
    "high braided ponytail with golden hair cuffs",
    "fluffy side-swept curls with pixel hairclips",
    "sleek hime-cut framing the cheeks with inner highlights",
    "twin space buns with dangling star ornaments",
  ];

  const HAIR_COLOURS = [
    "Midnight Indigo with Muted Gold tips",
    "Silver-White with Amethyst gradient",
    "Obsidian Black with Neon Violet streaks",
    "Rose Quartz Pink with Champagne highlights",
    "Starlight Lavender with Cyan shimmer",
    "Crimson Berry with Warm Gold inner layer",
    "Mint Teal with Soft Pearl accents",
    "Honey Blonde with Sunset Coral tips",
  ];

  const EYE_COLOURS = [
    "Glowing Muted Gold with starlight pupils",
    "Amethyst Violet with crescent highlights",
    "Heterochromia (Sapphire Blue & Warm Amber)",
    "Ruby Crimson with diamond-shaped catchlights",
    "Emerald Mint with shimmering pixel rings",
    "Electric Cyan with subtle HUD reticle gleam",
    "Sunset Peach fading into Deep Plum",
  ];

  const COLOUR_PALETTES = [
    { name: "Starless Sovereign", main: "#D4AF37", secondary: "#6D28D9", accent: "#F5D76E", desc: "Deep Obsidian, Muted Gold & Royal Purple" },
    { name: "Neon Prism", main: "#38BDF8", secondary: "#A855F7", accent: "#F472B6", desc: "Midnight Ink, Electric Cyan & Violet Pink" },
    { name: "Moonlit Velvet", main: "#C084FC", secondary: "#FB7185", accent: "#FDE68A", desc: "Velvet Plum, Soft Rose & Candlelight Gold" },
    { name: "Emerald Starlight", main: "#34D399", secondary: "#7C3AED", accent: "#F5D76E", desc: "Abyssal Slate, Mint Emerald & Gilded Aura" },
    { name: "Solar Kitsune", main: "#F59E0B", secondary: "#EF4444", accent: "#FFF7D6", desc: "Charcoal Night, Lantern Amber & Warm Ivory" },
    { name: "Frost Nebula", main: "#60A5FA", secondary: "#818CF8", accent: "#E9D5FF", desc: "Cosmic Navy, Glacial Blue & Pearl Lilac" },
  ];

  const ANIMATION_STYLES = [
    "Crisp 2D Live2D-inspired pixel-shaded rig with bouncy physics",
    "Retro 16-bit animated portrait sprite with expressive frame swaps",
    "Smooth anime-cel 2D avatar with floating stardust idle particles",
    "Stylized chibi-toggle dual mode (Full Avatar + Mini Pixel Desk Buddy)",
    "Holographic cyber-cel rig with subtle neon edge shimmer",
  ];

  const POSITIVE_TRAITS = [
    "Warm hospitality", "Creative improvisation", "Infectious optimism", "Quick comedic timing",
    "Thoughtful listener", "Fearless curiosity", "Supportive team player", "Unshakeable patience",
    "Artistic eye for detail", "Sincere gratitude toward fans",
  ];

  const QUIRKS = [
    "Names every NPC and puzzle crate they encounter",
    "Counts down from 3 before opening any mystery chest",
    "Draws tiny doodles on-screen whenever explaining a plan",
    "Celebrates minor victories with an imaginary fanfare",
    "Keeps an ever-growing tier list of fictional snacks",
    "Talks to their animated desk mascot as a co-host",
  ];

  const HABITS = [
    "Taps rhythmically to background music between rounds",
    "Hydration check reminders every 45 minutes",
    "Hums chiptune melodies while concentrating",
    "Reads chat theories aloud in dramatic detective voice",
    "Saves screenshots of funny glitches in a 'Hall of Fame' folder",
  ];

  const STRENGTHS = [
    "Effortlessly turns quiet moments into memorable stories",
    "Natural synergy in both solo chill streams and chaotic collabs",
    "Strong visual storytelling and consistent brand atmosphere",
    "Keeps chat welcoming, inclusive, and full of inside jokes",
  ];

  const WEAKNESSES = [
    "Easily distracted by shiny side quests and collectibles",
    "Terrible sense of direction inside fantasy mazes",
    "Occasionally loses track of time during lore tangents",
    "Over-commits to hilarious chat dares during variety nights",
  ];

  const FAV_ACTIVITIES = [
    "Late-night retro RPGs", "Sketching fan-inspired mascots", "Collecting cozy synthwave tracks",
    "Exploring indie puzzle mysteries", "Hosting community trivia nights", "Brewing whimsical themed teas",
  ];

  const DISLIKES = [
    "Unskippable escort puzzles", "Cold tea left off-screen", "Accidental mic-mute monologues",
    "Running out of inventory slots", "Jump-scare doors in peaceful games",
  ];

  const STREAM_LENGTHS = ["2–3 Hours (Cozy Session)", "3–4 Hours (Standard Show)", "4–6 Hours (Marathon Event)", "90–120 Minutes (Focused Showcase)"];
  const STREAM_FREQUENCIES = ["3× Weekly (Tue / Thu / Sat)", "4× Weekly + Sunday Community Night", "2× Weekly Spotlight Shows + Pop-up Chill Streams", "5× Weekly Retro Arcade Schedule"];
  const INTERACTION_STYLES = [
    "High-touch conversational chat reading with live polls and community prompts",
    "Co-op audience minigames, chat-voted choices, and collaborative checklists",
    "Relaxed storytelling circle with viewer spotlight segments at the end",
    "Playful banter, custom channel-point redeems, and mascot reactions",
  ];

  const COMMUNITY_SUFFIXES = ["Stars", "Crew", "Sprites", "Keepers", "Dreamers", "Squad", "Guild", "Lanterns", "Orbiters", "Motes"];
  const COMMUNITY_THEMES = [
    "Cozy midnight travelers gathered around a glowing pixel campfire",
    "Cheerful arcade regulars swapping tips, doodles, and fan theories",
    "Starlight archivists collecting lore clues and celebratory milestones",
    "Creative dreamers cheering each other on across worlds",
  ];

  const DEBUT_THEMES = [
    "Grand Starlight Broadcast Premiere",
    "Midnight Portal Awakening Showcase",
    "Retro Cartridge Boot-Up Festival",
    "Enchanted Studio Grand Opening",
    "Neon Horizon Signal Launch",
  ];

  const COLLAB_THEMES = [
    "Co-op Boss Rush & Friendly Banter",
    "Dual Pixel-Art Mascot Swap Challenge",
    "Midnight Acoustic & Chiptune Duet Night",
    "Mystery Puzzle Escape Room Teamwork",
    "Cross-World Lore Interview & Trivia Show",
    "RNG Roulette Variety Game Showdown",
  ];

  window.VtuberData = {
    RARITIES,
    ARCHETYPES,
    OUTFIT_THEMES,
    LORE_WORLDS,
    PERSONALITIES,
    CONTENT_CATEGORIES,
    PROFILE_PRESETS,
    GROWTH_MILESTONES,
    ASSET_CATEGORIES,
    FIRST_NAMES,
    SURNAMES,
    STAGE_TITLES,
    AGE_CATEGORIES,
    GENDER_PRESENTATIONS,
    PRONOUNS_MAP,
    HAIR_STYLES,
    HAIR_COLOURS,
    EYE_COLOURS,
    COLOUR_PALETTES,
    ANIMATION_STYLES,
    POSITIVE_TRAITS,
    QUIRKS,
    HABITS,
    STRENGTHS,
    WEAKNESSES,
    FAV_ACTIVITIES,
    DISLIKES,
    STREAM_LENGTHS,
    STREAM_FREQUENCIES,
    INTERACTION_STYLES,
    COMMUNITY_SUFFIXES,
    COMMUNITY_THEMES,
    DEBUT_THEMES,
    COLLAB_THEMES,
  };
})(window);
