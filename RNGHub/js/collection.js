/**
 * RNGHub — Centralized Generator Registry & Collection Renderer (Phase 1)
 * Data is kept separate from internal RNG logic.
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const GENERATOR_REGISTRY = [
    {
      id: "herRNG",
      name: "HER RNG",
      description: "Generate fictional character profiles.",
      category: "Character Generator",
      folderPath: "../index.html",
      plannedFolder: "herRNG/",
      status: "existing_pending",
      statusLabel: "Existing Project / Integration Pending",
      featured: true,
      icon: "♥",
      accent: "gold",
      thumbnailPath: "../assets/placeholders/logo-placeholder.svg",
    },
    {
      id: "classRNG",
      name: "CLASS RNG",
      description: "Generate random fantasy character classes.",
      category: "Fantasy RPG",
      folderPath: "",
      plannedFolder: "classRNG/",
      status: "coming_soon",
      statusLabel: "Coming Soon",
      featured: true,
      icon: "⚔",
      accent: "purple",
      thumbnailPath: "",
    },
    {
      id: "kingdomRNG",
      name: "KINGDOM RNG",
      description: "Generate fictional kingdoms and civilizations.",
      category: "World Generator",
      folderPath: "",
      plannedFolder: "kingdomRNG/",
      status: "coming_soon",
      statusLabel: "Coming Soon",
      featured: true,
      icon: "♛",
      accent: "gold",
      thumbnailPath: "",
    },
    {
      id: "cyberRNG",
      name: "CYBER RNG",
      description: "Generate futuristic cyberpunk identities.",
      category: "Cyberpunk",
      folderPath: "",
      plannedFolder: "cyberRNG/",
      status: "coming_soon",
      statusLabel: "Coming Soon",
      featured: false,
      icon: "◈",
      accent: "purple",
      thumbnailPath: "",
    },
    {
      id: "creatureRNG",
      name: "CREATURE RNG",
      description: "Generate original fantasy creatures.",
      category: "Fantasy Creature",
      folderPath: "",
      plannedFolder: "creatureRNG/",
      status: "coming_soon",
      statusLabel: "Coming Soon",
      featured: false,
      icon: "✦",
      accent: "gold",
      thumbnailPath: "",
    },
    {
      id: "adventurerRNG",
      name: "ADVENTURER RNG",
      description: "Generate fantasy adventurers.",
      category: "Character Generator",
      folderPath: "",
      plannedFolder: "adventurerRNG/",
      status: "coming_soon",
      statusLabel: "Coming Soon",
      featured: false,
      icon: "⚑",
      accent: "purple",
      thumbnailPath: "",
    },
    {
      id: "lifeRNG",
      name: "LIFE RNG",
      description: "Generate fictional life scenarios.",
      category: "Life Scenario",
      folderPath: "",
      plannedFolder: "lifeRNG/",
      status: "coming_soon",
      statusLabel: "Coming Soon",
      featured: false,
      icon: "☀",
      accent: "gold",
      thumbnailPath: "",
    },
    {
      id: "relicRNG",
      name: "RELIC RNG",
      description: "Generate magical artifacts and relics.",
      category: "Artifact Generator",
      folderPath: "",
      plannedFolder: "relicRNG/",
      status: "coming_soon",
      statusLabel: "Coming Soon",
      featured: false,
      icon: "◆",
      accent: "purple",
      thumbnailPath: "",
    },
    {
      id: "guildRNG",
      name: "GUILD RNG",
      description: "Generate fictional fantasy guilds.",
      category: "Organization Generator",
      folderPath: "",
      plannedFolder: "guildRNG/",
      status: "coming_soon",
      statusLabel: "Coming Soon",
      featured: false,
      icon: "⛨",
      accent: "gold",
      thumbnailPath: "",
    },
  ];

  let activeCategory = "All";

  function buildCard(gen, onComingSoon) {
    const isExisting = gen.status === "existing_pending" && Boolean(gen.folderPath);

    const card = document.createElement("article");
    card.className = isExisting ? "gen-card is-existing" : "gen-card";
    card.dataset.generatorId = gen.id;

    const top = document.createElement("div");
    top.className = "gen-card-top";

    const icon = document.createElement("div");
    icon.className = gen.accent === "purple" ? "gen-icon is-purple" : "gen-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = gen.icon || "◆";

    const badge = document.createElement("span");
    badge.className = isExisting ? "status-badge is-pending" : "status-badge";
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
    if (isExisting) {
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
      const count = GENERATOR_REGISTRY.filter((g) => g.status === "existing_pending").length;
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
