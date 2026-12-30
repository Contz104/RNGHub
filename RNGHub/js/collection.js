/**
 * RNGHub — Centralized Generator Registry, Search, Category Filter & Random Launcher
 * All 24 independent generators live & available (v2.4.0 Expansion Release).
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const FILTER_CATEGORIES = [
    "All",
    "Characters",
    "Fantasy World",
    "Creatures",
    "Artifacts & Gear",
    "Organizations",
    "Alternative Life",
  ];

  const GENERATOR_REGISTRY = [
    {
      id: "her-rng",
      name: "HER RNG",
      description: "Generate Malaysian-inspired fictional girlfriend character profiles with compatibility scoring, AI pixel portraits & card export.",
      category: "Character Generator",
      filterGroup: "Characters",
      folderPath: "../herRNG/index.html",
      plannedFolder: "herRNG/",
      status: "available",
      statusLabel: "Available",
      featured: true,
      icon: "♥",
      accent: "gold",
      thumbnailPath: "../herRNG/assets/placeholders/logo-placeholder.svg",
    },
    {
      id: "class-rng",
      name: "CLASS RNG",
      description: "Generate random fantasy RPG character classes, races, elements, stats, abilities, AI portraits & PNG/PDF cards.",
      category: "Fantasy RPG",
      filterGroup: "Characters",
      folderPath: "../classRNG/index.html",
      plannedFolder: "classRNG/",
      status: "available",
      statusLabel: "Available",
      featured: true,
      icon: "⚔",
      accent: "purple",
      thumbnailPath: "../classRNG/assets/portraits/class-placeholder.svg",
    },
    {
      id: "kingdom-rng",
      name: "KINGDOM RNG",
      description: "Generate complete fictional kingdoms with geography, climate, royal families, military, economy, diplomacy & AI pixel maps.",
      category: "World Generator",
      filterGroup: "Fantasy World",
      folderPath: "../kingdomRNG/index.html",
      plannedFolder: "kingdomRNG/",
      status: "available",
      statusLabel: "Available",
      featured: true,
      icon: "♛",
      accent: "gold",
      thumbnailPath: "../kingdomRNG/assets/maps/kingdom-emblem.svg",
    },
    {
      id: "cyber-rng",
      name: "CYBER RNG",
      description: "Generate futuristic cyberpunk identities with factions, cybernetic tech, narrative abilities, AI portraits & terminal cards.",
      category: "Cyberpunk",
      filterGroup: "Characters",
      folderPath: "../cyberRNG/index.html",
      plannedFolder: "cyberRNG/",
      status: "available",
      statusLabel: "Available",
      featured: false,
      icon: "◈",
      accent: "purple",
      thumbnailPath: "../cyberRNG/assets/cyber-emblem.svg",
    },
    {
      id: "creature-rng",
      name: "CREATURE RNG",
      description: "Generate original fantasy creatures across 16 families and 15 elements with lore, AI pixel sprites & bestiary cards.",
      category: "Fantasy Creature",
      filterGroup: "Creatures",
      folderPath: "../creatureRNG/index.html",
      plannedFolder: "creatureRNG/",
      status: "available",
      statusLabel: "Available",
      featured: false,
      icon: "✦",
      accent: "gold",
      thumbnailPath: "../creatureRNG/assets/icons/creature-icon.svg",
    },
    {
      id: "adventurer-rng",
      name: "ADVENTURER RNG",
      description: "Generate fantasy adventurers with 16 races, 20 classes, compatible gear, F–SSS ranks, quests, AI art & collectible cards.",
      category: "Character Generator",
      filterGroup: "Characters",
      folderPath: "../adventurerRNG/index.html",
      plannedFolder: "adventurerRNG/",
      status: "available",
      statusLabel: "Available",
      featured: false,
      icon: "⚑",
      accent: "purple",
      thumbnailPath: "../adventurerRNG/assets/icons/adventurer-icon.svg",
    },
    {
      id: "life-rng",
      name: "LIFE RNG",
      description: "Generate coherent alternative-life journeys with chronological 8–15 event timelines, careers, outcomes, AI scenes & chronicle cards.",
      category: "Life Scenario",
      filterGroup: "Alternative Life",
      folderPath: "../lifeRNG/index.html",
      plannedFolder: "lifeRNG/",
      status: "available",
      statusLabel: "Available",
      featured: false,
      icon: "☀",
      accent: "gold",
      thumbnailPath: "../lifeRNG/assets/icons/life-icon.svg",
    },
    {
      id: "relic-rng",
      name: "RELIC RNG",
      description: "Generate rare magical artifacts across 20 relic types and 16 elements with weighted rarity, lore, AI art & relic cards.",
      category: "Artifact Generator",
      filterGroup: "Artifacts & Gear",
      folderPath: "../relicRNG/index.html",
      plannedFolder: "relicRNG/",
      status: "available",
      statusLabel: "Available",
      featured: false,
      icon: "◆",
      accent: "purple",
      thumbnailPath: "../relicRNG/assets/icons/relic-icon.svg",
    },
    {
      id: "guild-rng",
      name: "GUILD RNG",
      description: "Generate fictional fantasy guilds with 20 guild types, rank structures, leadership rosters, AI crests, cards & wide banners.",
      category: "Organization Generator",
      filterGroup: "Organizations",
      folderPath: "../guildRNG/index.html",
      plannedFolder: "guildRNG/",
      status: "available",
      statusLabel: "Available",
      featured: false,
      icon: "⛨",
      accent: "gold",
      thumbnailPath: "../guildRNG/assets/icons/guild-icon.svg",
    },
    {
      id: "monster-rng",
      name: "MONSTER RNG",
      description: "Discover original fictional monsters across 16 species and 15 elements with threat ranks, RPG stats, bestiary archive & AI sprites.",
      category: "Monster Bestiary",
      filterGroup: "Creatures",
      folderPath: "../monsterRNG/index.html",
      plannedFolder: "monsterRNG/",
      status: "available",
      statusLabel: "Available",
      featured: false,
      icon: "❖",
      accent: "purple",
      thumbnailPath: "../monsterRNG/assets/icons/monster-icon.svg",
    },
    {
      id: "dungeon-rng",
      name: "DUNGEON RNG",
      description: "Procedurally generate multi-floor fantasy dungeons with room maps, inhabitants, puzzles, treasures, bosses & AI pixel maps.",
      category: "Dungeon Builder",
      filterGroup: "Fantasy World",
      folderPath: "../dungeonRNG/index.html",
      plannedFolder: "dungeonRNG/",
      status: "available",
      statusLabel: "Available",
      featured: false,
      icon: "▣",
      accent: "gold",
      thumbnailPath: "../dungeonRNG/assets/icons/dungeon-icon.svg",
    },
    {
      id: "quest-rng",
      name: "QUEST RNG",
      description: "Create original RPG quests with NPC quest givers, branching objectives, twists, scaled rewards, endings & quest cards.",
      category: "Quest Generator",
      filterGroup: "Fantasy World",
      folderPath: "../questRNG/index.html",
      plannedFolder: "questRNG/",
      status: "available",
      statusLabel: "Available",
      featured: false,
      icon: "★",
      accent: "purple",
      thumbnailPath: "../questRNG/assets/icons/quest-icon.svg",
    },
    {
      id: "weapon-rng",
      name: "WEAPON RNG",
      description: "Forge legendary fantasy & sci-fi RPG weapons across 23 categories and 15 elements with stats, abilities, lore & armory cards.",
      category: "Fantasy Equipment",
      filterGroup: "Artifacts & Gear",
      folderPath: "../weaponRNG/index.html",
      plannedFolder: "weaponRNG/",
      status: "available",
      statusLabel: "Available",
      featured: false,
      icon: "⚡",
      accent: "gold",
      thumbnailPath: "../weaponRNG/assets/icons/weapon-icon.svg",
    },
    {
      id: "planet-rng",
      name: "PLANET RNG",
      description: "Explore procedurally generated sci-fi worlds with star systems, climates, biomes, resources, civilizations, moons & planetary art.",
      category: "Sci-Fi World",
      filterGroup: "Fantasy World",
      folderPath: "../planetRNG/index.html",
      plannedFolder: "planetRNG/",
      status: "available",
      statusLabel: "Available",
      featured: false,
      icon: "◎",
      accent: "purple",
      thumbnailPath: "../planetRNG/assets/icons/planet-icon.svg",
    },
    {
      id: "dragon-rng",
      name: "DRAGON RNG",
      description: "Generate legendary dragons across 18 species and 18 elements with breath abilities, age/size scaling, hoards & dragon cards.",
      category: "Dragon Bestiary",
      filterGroup: "Creatures",
      folderPath: "../dragonRNG/index.html",
      plannedFolder: "dragonRNG/",
      status: "available",
      statusLabel: "Available",
      featured: false,
      icon: "☄",
      accent: "gold",
      thumbnailPath: "../dragonRNG/assets/icons/dragon-icon.svg",
    },
    {
      id: "magic-rng",
      name: "MAGIC RNG",
      description: "Craft original fantasy magic systems, spells, hybrid magic combinations, arcane evolutions & Grimoire Archive cards.",
      category: "Magic & Spells",
      filterGroup: "Artifacts & Gear",
      folderPath: "../magicRNG/index.html",
      plannedFolder: "magicRNG/",
      status: "available",
      statusLabel: "Available",
      featured: false,
      icon: "✧",
      accent: "purple",
      thumbnailPath: "../magicRNG/assets/icons/magic-icon.svg",
    },
    {
      id: "boss-rng",
      name: "BOSS RNG",
      description: "Design multi-phase RPG boss encounters with arenas, custom phases, abilities, loot tables, Boss Archive & encounter cards.",
      category: "Boss Encounters",
      filterGroup: "Creatures",
      folderPath: "../bossRNG/index.html",
      plannedFolder: "bossRNG/",
      status: "available",
      statusLabel: "Available",
      featured: false,
      icon: "☠",
      accent: "gold",
      thumbnailPath: "../bossRNG/assets/icons/boss-icon.svg",
    },
    {
      id: "backstory-rng",
      name: "BACKSTORY RNG",
      description: "Build rich character histories with chronological timelines, relationships, conflicts, story arcs, full biography sheets & Chronicle Archive.",
      category: "Character Lore",
      filterGroup: "Characters",
      folderPath: "../backstoryRNG/index.html",
      plannedFolder: "backstoryRNG/",
      status: "available",
      statusLabel: "Available",
      featured: false,
      icon: "✎",
      accent: "purple",
      thumbnailPath: "../backstoryRNG/assets/icons/backstory-icon.svg",
    },
    {
      id: "gun-rng",
      name: "GUN RNG",
      description: "Generate purely fictional sci-fi & fantasy energy equipment, power cores, cosmetic skins, themed sets, 3-slot RPG loadouts & Galactic Armory cards.",
      category: "Sci-Fi Energy Gear",
      filterGroup: "Artifacts & Gear",
      folderPath: "../gunRNG/index.html",
      plannedFolder: "gunRNG/",
      status: "available",
      statusLabel: "Available",
      featured: true,
      icon: "◉",
      accent: "gold",
      thumbnailPath: "../gunRNG/assets/icons/gun-icon.svg",
    },
    {
      id: "vtuber-rng",
      name: "VTUBER RNG",
      description: "Create original fictional VTuber identities, alternate avatar outfits, lore, branding, 11 asset concepts, debut plans, collabs & creator sheets.",
      category: "Virtual Creator",
      filterGroup: "Characters",
      folderPath: "../vtuberRNG/index.html",
      plannedFolder: "vtuberRNG/",
      status: "available",
      statusLabel: "Available",
      featured: true,
      icon: "♫",
      accent: "purple",
      thumbnailPath: "../vtuberRNG/assets/icons/vtuber-icon.svg",
    },
    {
      id: "hogwarts-rng",
      name: "HOGWARTS RNG",
      description: "Unofficial fan-made wizarding-school generator: student profiles, 4 houses, bespoke wands, Patronuses, original spells, magical creatures & parchment cards.",
      category: "Wizarding Fantasy",
      filterGroup: "Fantasy World",
      folderPath: "../hogwartsRNG/index.html",
      plannedFolder: "hogwartsRNG/",
      status: "available",
      statusLabel: "Available",
      featured: true,
      icon: "✩",
      accent: "gold",
      thumbnailPath: "../hogwartsRNG/assets/icons/hogwarts-icon.svg",
    },
    {
      id: "assassins-creed-rng",
      name: "ASSASSIN'S CREED RNG",
      description: "Unofficial fan-made historical-fiction concept generator with Brotherhoods, eras, creeds, narrative missions & cosmetic Hidden Blade System.",
      category: "Historical Stealth Fiction",
      filterGroup: "Characters",
      folderPath: "../assassinsCreedRNG/index.html",
      plannedFolder: "assassinsCreedRNG/",
      status: "available",
      statusLabel: "Available",
      featured: true,
      icon: "▲",
      accent: "purple",
      thumbnailPath: "../assassinsCreedRNG/assets/icons/ac-icon.svg",
    },
    {
      id: "pc-rng",
      name: "PC RNG",
      description: "RM-budgeted desktop PC build randomizer with 7-point hardware compatibility checks, locks, per-part rerolls, multi-build comparison & 3 PNG/PDF cards.",
      category: "PC Build Generator",
      filterGroup: "Artifacts & Gear",
      folderPath: "../pcRNG/index.html",
      plannedFolder: "pcRNG/",
      status: "available",
      statusLabel: "Available",
      featured: true,
      icon: "⚙",
      accent: "gold",
      thumbnailPath: "../pcRNG/assets/icons/pc-icon.svg",
    },
    {
      id: "academy-rng",
      name: "ACADEMY RNG",
      description: "Complete fictional academy generator across 12 genres with curriculum, staff, student demographics, facilities, clubs, factions, comparison & 3 PNG/PDF cards.",
      category: "Academy Generator",
      filterGroup: "Organizations",
      folderPath: "../academyRNG/index.html",
      plannedFolder: "academyRNG/",
      status: "available",
      statusLabel: "Available",
      featured: true,
      icon: "♜",
      accent: "purple",
      thumbnailPath: "../academyRNG/assets/icons/academy-icon.svg",
    },
  ];

  let activeCategory = "All";
  let searchQuery = "";

  function getAvailableGenerators() {
    return GENERATOR_REGISTRY.filter((g) => g.status === "available" && Boolean(g.folderPath));
  }

  function pickRandomAvailable() {
    const pool = getAvailableGenerators();
    if (!pool.length) return null;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function buildCard(gen, onComingSoon) {
    const isAvailable = gen.status === "available" && Boolean(gen.folderPath);

    const card = document.createElement("article");
    card.className = isAvailable ? "gen-card is-existing" : "gen-card";
    card.dataset.generatorId = gen.id;

    const top = document.createElement("div");
    top.className = "gen-card-top";

    const icon = document.createElement("div");
    icon.className = gen.accent === "purple" ? "gen-icon is-purple" : "gen-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = gen.icon || "◆";

    const badge = document.createElement("span");
    badge.className = isAvailable ? "status-badge is-available" : "status-badge";
    badge.textContent = gen.statusLabel;

    top.appendChild(icon);
    top.appendChild(badge);

    const info = document.createElement("div");
    const name = document.createElement("h3");
    name.className = "gen-name";
    name.textContent = gen.name;

    const meta = document.createElement("div");
    meta.className = "gen-meta";
    const cat = document.createElement("span");
    cat.className = "cat-tag";
    cat.textContent = gen.category;
    meta.appendChild(cat);

    info.appendChild(name);
    info.appendChild(meta);

    const desc = document.createElement("p");
    desc.className = "gen-desc";
    desc.textContent = gen.description;

    let btn;
    if (isAvailable) {
      btn = document.createElement("a");
      btn.href = gen.folderPath;
      btn.className = "btn btn-primary";
      btn.textContent = "OPEN GENERATOR";
    } else {
      btn = document.createElement("button");
      btn.type = "button";
      btn.className = "btn btn-disabled";
      btn.textContent = "COMING SOON";
      btn.addEventListener("click", () => {
        if (typeof onComingSoon === "function") {
          onComingSoon(gen);
        }
      });
    }

    card.appendChild(top);
    card.appendChild(info);
    card.appendChild(desc);
    card.appendChild(btn);
    return card;
  }

  function renderFeatured(onComingSoon) {
    const grid = document.getElementById("featuredGrid");
    if (!grid) return;
    grid.innerHTML = "";
    GENERATOR_REGISTRY.filter((g) => g.featured).forEach((gen) => {
      grid.appendChild(buildCard(gen, onComingSoon));
    });
  }

  function renderFilters(onComingSoon) {
    const bar = document.getElementById("filterBar");
    if (!bar) return;
    bar.innerHTML = "";
    FILTER_CATEGORIES.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = cat === activeCategory ? "filter-btn is-active" : "filter-btn";
      btn.textContent = cat.toUpperCase();
      btn.setAttribute("aria-pressed", String(cat === activeCategory));
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderFilters(onComingSoon);
        renderCollection(onComingSoon);
      });
      bar.appendChild(btn);
    });
  }

  function filterGenerators(category, query) {
    const q = String(query || "").trim().toLowerCase();
    return GENERATOR_REGISTRY.filter((gen) => {
      const catMatch = category === "All" || gen.filterGroup === category || gen.category === category;
      if (!catMatch) return false;
      if (!q) return true;
      const haystack = `${gen.name} ${gen.description} ${gen.category} ${gen.filterGroup}`.toLowerCase();
      return haystack.includes(q);
    });
  }

  function renderCollection(onComingSoon) {
    const grid = document.getElementById("collectionGrid");
    const countEl = document.getElementById("searchResultCount");
    if (!grid) return;

    const items = filterGenerators(activeCategory, searchQuery);
    grid.innerHTML = "";

    if (countEl) {
      countEl.textContent = `Showing ${items.length} of ${GENERATOR_REGISTRY.length} generators`;
    }

    if (!items.length) {
      const empty = document.createElement("div");
      empty.className = "collection-empty";
      empty.innerHTML = `<p>No generators matched <strong>"${searchQuery.replace(/[<>&"]/g, "")}"</strong> in <strong>${activeCategory}</strong>.</p>`;
      const resetBtn = document.createElement("button");
      resetBtn.type = "button";
      resetBtn.className = "btn btn-secondary";
      resetBtn.textContent = "RESET FILTERS";
      resetBtn.addEventListener("click", () => {
        activeCategory = "All";
        searchQuery = "";
        const input = document.getElementById("generatorSearchInput");
        const clearBtn = document.getElementById("clearSearchBtn");
        if (input) input.value = "";
        if (clearBtn) clearBtn.classList.add("hidden");
        renderFilters(onComingSoon);
        renderCollection(onComingSoon);
      });
      empty.appendChild(resetBtn);
      grid.appendChild(empty);
      return;
    }

    items.forEach((gen) => {
      grid.appendChild(buildCard(gen, onComingSoon));
    });
  }

  function bindSearch(onComingSoon) {
    const input = document.getElementById("generatorSearchInput");
    const clearBtn = document.getElementById("clearSearchBtn");
    if (!input) return;

    const handleUpdate = () => {
      searchQuery = input.value || "";
      if (clearBtn) {
        clearBtn.classList.toggle("hidden", !searchQuery.trim());
      }
      renderCollection(onComingSoon);
    };

    input.addEventListener("input", handleUpdate);
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        input.value = "";
        handleUpdate();
        input.focus();
      });
    }
  }

  function renderStats() {
    const totalEl = document.getElementById("statTotal");
    const existingEl = document.getElementById("statExisting");
    if (totalEl) totalEl.textContent = String(GENERATOR_REGISTRY.length);
    if (existingEl) {
      existingEl.textContent = String(getAvailableGenerators().length);
    }
  }

  window.RNGHubCollection = {
    categories: FILTER_CATEGORIES,
    registry: GENERATOR_REGISTRY,
    filterGenerators,
    pickRandomAvailable,
    init(onComingSoon) {
      renderStats();
      renderFeatured(onComingSoon);
      renderFilters(onComingSoon);
      bindSearch(onComingSoon);
      renderCollection(onComingSoon);
    },
  };
})(window, document);
