/**
 * RNGHub — Centralized Generator Registry & Collection Renderer (Phase 1)
 * Data is kept separate from internal RNG logic.
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const GENERATOR_REGISTRY = [
    {
      id: "her-rng",
      name: "HER RNG",
      description: "Generate fictional character profiles.",
      category: "Character Generator",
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
      description: "Generate random fantasy character classes.",
      category: "Fantasy RPG",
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
      description: "Generate fictional kingdoms and civilizations.",
      category: "World Generator",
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
      description: "Generate futuristic cyberpunk identities.",
      category: "Cyberpunk",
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
      description: "Generate original fantasy creatures.",
      category: "Fantasy Creature",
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
      description: "Generate fantasy adventurers.",
      category: "Character Generator",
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
      description: "Generate fictional alternative life stories and timelines.",
      category: "Life Scenario",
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
      description: "Generate rare magical artifacts, abilities, and ancient lore.",
      category: "Artifact Generator",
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
      description: "Generate fictional fantasy guilds, ranks, leadership, and lore.",
      category: "Organization Generator",
      folderPath: "../guildRNG/index.html",
      plannedFolder: "guildRNG/",
      status: "available",
      statusLabel: "Available",
      featured: false,
      icon: "⛨",
      accent: "gold",
      thumbnailPath: "../guildRNG/assets/icons/guild-icon.svg",
    },
  ];

  let activeCategory = "All";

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
    const categories = ["All", ...Array.from(new Set(GENERATOR_REGISTRY.map((g) => g.category)))];
    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = cat === activeCategory ? "filter-btn is-active" : "filter-btn";
      btn.textContent = cat.toUpperCase();
      btn.addEventListener("click", () => {
        activeCategory = cat;
        renderFilters(onComingSoon);
        renderCollection(onComingSoon);
      });
      bar.appendChild(btn);
    });
  }

  function renderCollection(onComingSoon) {
    const grid = document.getElementById("collectionGrid");
    if (!grid) return;
    grid.innerHTML = "";
    const items = activeCategory === "All"
      ? GENERATOR_REGISTRY
      : GENERATOR_REGISTRY.filter((g) => g.category === activeCategory);
    items.forEach((gen) => {
      grid.appendChild(buildCard(gen, onComingSoon));
    });
  }

  function renderStats() {
    const totalEl = document.getElementById("statTotal");
    const existingEl = document.getElementById("statExisting");
    if (totalEl) totalEl.textContent = String(GENERATOR_REGISTRY.length);
    if (existingEl) {
      const count = GENERATOR_REGISTRY.filter((g) => g.status === "available").length;
      existingEl.textContent = String(count);
    }
  }

  window.RNGHubCollection = {
    registry: GENERATOR_REGISTRY,
    init(onComingSoon) {
      renderStats();
      renderFeatured(onComingSoon);
      renderFilters(onComingSoon);
      renderCollection(onComingSoon);
    },
  };
})(window, document);
