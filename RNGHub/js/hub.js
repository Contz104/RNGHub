/**
 * RNGHub — Phase 1 Hub Controller
 * Loads the modular generator catalog, handles category filters,
 * CRT preference persistence, and safe DOM card rendering.
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const PREF_KEY = "rnghub_prefs_v1";

  const FALLBACK_CATALOG = {
    generators: [
      {
        id: "herRNG",
        name: "HER RNG",
        folder: "herRNG",
        href: "../index.html",
        category: "Character",
        status: "available",
        featured: true,
        icon: "♥",
        accent: "gold",
        version: "v1.2.1",
        description: "Generate fictional girlfriend profiles based on your profile, personality synergy, Malaysian names, and optional pixel-art portrait prompts.",
      },
      {
        id: "classRNG",
        name: "CLASS RNG",
        folder: "classRNG",
        href: "",
        category: "Fantasy RPG",
        status: "coming_soon",
        featured: true,
        icon: "⚔",
        accent: "purple",
        version: "Phase 3",
        description: "Roll fantasy RPG classes, origins, elemental affinities, combat specializations, rarity tiers, and stats.",
      },
      {
        id: "kingdomRNG",
        name: "KINGDOM RNG",
        folder: "kingdomRNG",
        href: "",
        category: "World",
        status: "coming_soon",
        featured: true,
        icon: "♛",
        accent: "gold",
        version: "Phase 4",
        description: "Build fictional kingdoms with geography, climate, capital cities, royal houses, military strength, and lore.",
      },
      {
        id: "cyberRNG",
        name: "CYBER RNG",
        folder: "cyberRNG",
        href: "",
        category: "Sci-Fi",
        status: "coming_soon",
        featured: false,
        icon: "◈",
        accent: "purple",
        version: "Phase 5",
        description: "Generate cyberpunk aliases, netrunner professions, factions, cybernetic specializations, and digital identities.",
      },
      {
        id: "creatureRNG",
        name: "CREATURE RNG",
        folder: "creatureRNG",
        href: "",
        category: "Fantasy RPG",
        status: "coming_soon",
        featured: false,
        icon: "✦",
        accent: "gold",
        version: "Phase 6",
        description: "Discover original fantasy creatures with elements, habitats, size classes, rarity tiers, and abilities.",
      },
      {
        id: "adventurerRNG",
        name: "ADVENTURER RNG",
        folder: "adventurerRNG",
        href: "",
        category: "Character",
        status: "coming_soon",
        featured: false,
        icon: "⚑",
        accent: "purple",
        version: "Phase 7",
        description: "Roll fantasy adventurers complete with guild rank, level, race, class, equipment, and skills.",
      },
      {
        id: "lifeRNG",
        name: "LIFE RNG",
        folder: "lifeRNG",
        href: "",
        category: "Character",
        status: "coming_soon",
        featured: false,
        icon: "☀",
        accent: "gold",
        version: "Phase 8",
        description: "Generate fictional life scenarios including hometown, career trajectory, hobbies, and random events.",
      },
      {
        id: "relicRNG",
        name: "RELIC RNG",
        folder: "relicRNG",
        href: "",
        category: "Artifact",
        status: "coming_soon",
        featured: false,
        icon: "◆",
        accent: "purple",
        version: "Phase 9",
        description: "Forge ancient swords, enchanted staves, mystic amulets, and forbidden books with rarities and lore.",
      },
      {
        id: "guildRNG",
        name: "GUILD RNG",
        folder: "guildRNG",
        href: "",
        category: "World",
        status: "coming_soon",
        featured: false,
        icon: "⛨",
        accent: "gold",
        version: "Phase 10",
        description: "Create fantasy guilds with ranks, headquarters, member counts, specializations, leaders, and emblems.",
      },
    ],
  };

  const state = {
    generators: FALLBACK_CATALOG.generators,
    activeCategory: "All",
    toastTimer: null,
  };

  function getPrefs() {
    try {
      const raw = window.localStorage.getItem(PREF_KEY);
      return raw ? JSON.parse(raw) : { scanlines: true };
    } catch (_err) {
      return { scanlines: true };
    }
  }

  function savePrefs(prefs) {
    try {
      window.localStorage.setItem(PREF_KEY, JSON.stringify(prefs));
    } catch (_err) {
      /* ignore */
    }
  }

  function applyScanlines() {
    const overlay = document.getElementById("scanlineOverlay");
    const btn = document.getElementById("toggleScanlinesBtn");
    const on = getPrefs().scanlines !== false;
    if (overlay) overlay.classList.toggle("is-off", !on);
    if (btn) {
      btn.textContent = on ? "CRT: ON" : "CRT: OFF";
      btn.setAttribute("aria-pressed", String(on));
    }
  }

  function showToast(msg) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.remove("hidden");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => toast.classList.add("hidden"), 2200);
  }

  async function loadCatalog() {
    try {
      const res = await fetch("data/generators.json", { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data && Array.isArray(data.generators) && data.generators.length > 0) {
        state.generators = data.generators;
      }
    } catch (_err) {
      state.generators = FALLBACK_CATALOG.generators;
    }
  }

  function createGeneratorCard(gen) {
    const isLive = gen.status === "available" && Boolean(gen.href);
    const card = document.createElement("article");
    card.className = isLive ? "gen-card is-live" : "gen-card";

    const top = document.createElement("div");
    top.className = "gen-card-top";

    const icon = document.createElement("div");
    icon.className = gen.accent === "purple" ? "gen-icon is-purple" : "gen-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = gen.icon || "◆";

    const badge = document.createElement("span");
    badge.className = isLive ? "status-badge is-available" : "status-badge";
    badge.textContent = isLive ? "AVAILABLE" : "COMING SOON";

    top.appendChild(icon);
    top.appendChild(badge);

    const titleWrap = document.createElement("div");
    const name = document.createElement("h3");
    name.className = "gen-name";
    name.textContent = gen.name;

    const meta = document.createElement("div");
    meta.className = "gen-meta";
    const cat = document.createElement("span");
    cat.className = "cat-tag";
    cat.textContent = gen.category;
    const ver = document.createElement("span");
    ver.className = "ver-tag";
    ver.textContent = gen.version || "";
    meta.appendChild(cat);
    if (gen.version) meta.appendChild(ver);

    titleWrap.appendChild(name);
    titleWrap.appendChild(meta);

    const desc = document.createElement("p");
    desc.className = "gen-desc";
    desc.textContent = gen.description;

    let actionEl;
    if (isLive) {
      actionEl = document.createElement("a");
      actionEl.href = gen.href;
      actionEl.className = "btn btn-primary";
      actionEl.textContent = "OPEN GENERATOR";
    } else {
      actionEl = document.createElement("button");
      actionEl.type = "button";
      actionEl.className = "btn btn-disabled";
      actionEl.textContent = `${gen.version || "PLANNED"} — SOON`;
      actionEl.addEventListener("click", () => {
        showToast(`${gen.name} arrives in ${gen.version || "a future phase"}!`);
      });
    }

    card.appendChild(top);
    card.appendChild(titleWrap);
    card.appendChild(desc);
    card.appendChild(actionEl);
    return card;
  }

  function renderStats() {
    const totalEl = document.getElementById("statTotal");
    const liveEl = document.getElementById("statLive");
    if (totalEl) totalEl.textContent = String(state.generators.length);
    if (liveEl) {
      const count = state.generators.filter((g) => g.status === "available").length;
      liveEl.textContent = String(count);
    }
  }

  function renderFeatured() {
    const grid = document.getElementById("featuredGrid");
    if (!grid) return;
    grid.innerHTML = "";
    state.generators
      .filter((g) => g.featured)
      .forEach((gen) => grid.appendChild(createGeneratorCard(gen)));
  }

  function renderFilters() {
    const bar = document.getElementById("filterBar");
    if (!bar) return;
    bar.innerHTML = "";
    const categories = ["All", ...Array.from(new Set(state.generators.map((g) => g.category)))];
    categories.forEach((cat) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = cat === state.activeCategory ? "filter-btn is-active" : "filter-btn";
      btn.textContent = cat.toUpperCase();
      btn.addEventListener("click", () => {
        state.activeCategory = cat;
        renderFilters();
        renderCollection();
      });
      bar.appendChild(btn);
    });
  }

  function renderCollection() {
    const grid = document.getElementById("collectionGrid");
    if (!grid) return;
    grid.innerHTML = "";
    const items = state.activeCategory === "All"
      ? state.generators
      : state.generators.filter((g) => g.category === state.activeCategory);
    items.forEach((gen) => grid.appendChild(createGeneratorCard(gen)));
  }

  function bindNav() {
    const scanBtn = document.getElementById("toggleScanlinesBtn");
    if (scanBtn) {
      scanBtn.addEventListener("click", () => {
        const prefs = getPrefs();
        prefs.scanlines = prefs.scanlines === false;
        savePrefs(prefs);
        applyScanlines();
      });
    }

    const navLinks = Array.from(document.querySelectorAll(".nav-link"));
    navLinks.forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.forEach((l) => l.classList.remove("is-active"));
        link.classList.add("is-active");
      });
    });
  }

  async function init() {
    applyScanlines();
    await loadCatalog();
    renderStats();
    renderFeatured();
    renderFilters();
    renderCollection();
    bindNav();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
