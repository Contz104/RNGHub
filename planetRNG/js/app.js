/**
 * PLANET RNG — Main Space Exploration Database UI Controller
 * Coordinates all 16 sections, locks, section randomizers, procedural 2D pixel map,
 * Solar System Generator, Alien Civilization Generator, AI artwork, Comparison,
 * Galaxy Database, and PNG / PDF exports.
 */
(function (window, document) {
  "use strict";

  const DATA = window.PlanetData;
  const STORE = window.PlanetStorage;
  const GEN = window.PlanetGenerator;
  const CIV = window.PlanetCivilization;
  const SOLAR = window.PlanetSolarSystem;
  const MAP = window.PlanetMapGenerator;
  const CMP = window.PlanetComparison;
  const DB = window.PlanetGalaxyDatabase;
  const IMG = window.PlanetImageGenerator;
  const EXP = window.PlanetExport;

  const state = {
    currentPlanet: null,
    currentArtSrc: IMG.DEFAULT_PLACEHOLDER,
    currentArtMode: "placeholder",
    currentMapMode: "overview",
    currentSolarSystem: null,
    currentAlienCiv: null,
    compareA: null,
    compareB: null,
    settings: STORE.getSettings(),
    cooldownTimer: null,
  };

  function el(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showStatus(msg, tone) {
    const box = el("statusMessage");
    if (!box) return;
    box.textContent = msg;
    box.className = `status-banner no-print visible tone-${tone || "info"}`;
  }

  function copyText(text, successMsg) {
    const str = String(text || "");
    if (window.navigator && window.navigator.clipboard && window.navigator.clipboard.writeText) {
      window.navigator.clipboard
        .writeText(str)
        .then(() => showStatus(successMsg || "Copied to clipboard!", "success"))
        .catch(() => fallbackCopy(str, successMsg));
    } else {
      fallbackCopy(str, successMsg);
    }
  }

  function fallbackCopy(str, successMsg) {
    try {
      const ta = document.createElement("textarea");
      ta.value = str;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showStatus(successMsg || "Copied to clipboard!", "success");
    } catch (_err) {
      showStatus("Unable to copy automatically.", "warn");
    }
  }

  function formatPlanetPlainText(p) {
    if (!p) return "";
    return [
      `=== PLANET RNG SURVEY (${p.id}) ===`,
      `Name: ${p.identity.name} (${p.identity.designation})`,
      `Nickname: "${p.identity.nickname}"`,
      `Classification: ${p.identity.classification} | Rarity: ${p.rarity.name} | Rank: ${p.rank.name}`,
      `Age: ${p.identity.planetAge} | Discovered: ${p.identity.discoveryYear} (${p.identity.discoveryStatus})`,
      ``,
      `[ASTRONOMY]`,
      `  Star System: ${p.astronomy.starSystemName} (${p.astronomy.hostStarType})`,
      `  Orbit: ${p.astronomy.orbitalPosition} | Period: ${p.astronomy.orbitalPeriod} | Day: ${p.astronomy.rotationPeriod}`,
      `  Gravity: ${p.astronomy.gravityLevel} | Radius: ${p.astronomy.radiusCategory} | Mass: ${p.astronomy.massCategory}`,
      `  Atmosphere: ${p.astronomy.atmosphericComposition} | Magnetosphere: ${p.astronomy.magneticField}`,
      `  Moons: ${p.astronomy.numberOfMoons} | Rings: ${p.astronomy.ringSystem}`,
      ``,
      `[ENVIRONMENT & GEOGRAPHY]`,
      `  Environment: ${p.environment.mainEnvironment} / ${p.environment.secondaryEnvironment}`,
      `  Climate: ${p.environment.climateClassification} (${p.environment.averageTemperature})`,
      `  Weather: ${p.environment.weatherConditions} | Oxygen: ${p.environment.oxygenAvailability}`,
      `  Overview: ${p.geography.overview}`,
      `  Landmarks: ${(p.geography.majorLandmarks || []).join(", ")}`,
      ``,
      `[RESOURCES & ECOSYSTEM]`,
      `  Unique Material: ${p.resources.uniquePlanetaryMaterials} | Abundance: ${p.resources.resourceAbundance}`,
      `  Minerals: ${p.resources.commonMinerals}; ${p.resources.rareMinerals}; ${p.resources.preciousMaterials}`,
      `  Dominant Species: ${p.ecosystem.dominantSpecies} | Apex: ${p.ecosystem.apexSpecies}`,
      `  Food Chain: ${p.ecosystem.foodChainDescription}`,
      ``,
      `[CIVILIZATION]`,
      `  ${p.civilization.name} (${p.civilization.category}) — ${p.civilization.technologyLevel}`,
      `  Settlements: ${(p.civilization.mainSettlements || []).join(", ")} | Status: ${p.civilization.currentStatus}`,
      ``,
      `[HISTORY & MYSTERY]`,
      `  Lore: ${p.history.shortLore}`,
      `  Ruins: ${p.history.ancientRuins}`,
      `  Mystery: ${p.history.uniquePlanetaryMystery}`,
      `  Secret: ${p.history.hiddenSecrets}`,
      `— Generated with PLANET RNG (RNGHub · CONTZ104 / STARLESS STUDIO)`,
    ].join("\n");
  }

  function kvRow(label, value) {
    return `<div class="kv-row"><span class="kv-label">${escapeHtml(label)}</span><span class="kv-val">${escapeHtml(value)}</span></div>`;
  }

  function tileCell(label, value) {
    return `<div class="tele-tile"><span class="kv-label">${escapeHtml(label)}</span><div class="kv-val">${escapeHtml(value)}</div></div>`;
  }

  function populateDropdowns() {
    const tSel = el("typeFilter");
    const dbType = el("dbTypeFilter");
    const dbRar = el("dbRarityFilter");
    const dbRank = el("dbRankFilter");
    const dbClim = el("dbClimateFilter");
    const dbCiv = el("dbCivFilter");

    if (tSel) {
      tSel.innerHTML =
        '<option value="Any">Any Planet Type (All 17+)</option>' +
        '<option value="Original">Original Fictional Classification</option>' +
        DATA.PLANET_TYPES.map((t) => `<option value="${escapeHtml(t.name)}">${escapeHtml(t.name)}</option>`).join("");
      tSel.value = state.settings.typeFilter || "Any";
    }

    if (dbType) {
      dbType.innerHTML =
        '<option value="All">All Planet Types</option><option value="Original">Original Only</option>' +
        DATA.PLANET_TYPES.map((t) => `<option value="${escapeHtml(t.name)}">${escapeHtml(t.name)}</option>`).join("");
    }
    if (dbRar) {
      dbRar.innerHTML =
        '<option value="All">All Rarities</option>' +
        DATA.RARITIES.map((r) => `<option value="${escapeHtml(r.name)}">${escapeHtml(r.name)}</option>`).join("");
    }
    if (dbRank) {
      dbRank.innerHTML =
        '<option value="All">All Ranks</option>' +
        DATA.RANKS.map((rk) => `<option value="${escapeHtml(rk.name)}">${escapeHtml(rk.name)}</option>`).join("");
    }
    if (dbClim) {
      const climateKeywords = ["Temperate", "Arid", "Glacial", "Cryo", "Tropical", "Pelagic", "Volcanic", "Magma", "Acidic", "Engineered", "Quantum", "Night", "Storm", "Canopy", "Prismatic"];
      dbClim.innerHTML =
        '<option value="All">All Climates</option>' +
        climateKeywords.map((c) => `<option value="${escapeHtml(c)}">${escapeHtml(c)}</option>`).join("");
    }
    if (dbCiv) {
      dbCiv.innerHTML =
        '<option value="All">All Civilizations</option>' +
        DATA.CIVILIZATION_TYPES.map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join("");
    }

    const bSel = el("batchCount");
    if (bSel) bSel.value = String(state.settings.batchCount || 3);

    const imgSel = el("imageTypeSelect");
    if (imgSel) imgSel.value = state.settings.imageType || "overview";

    state.currentMapMode = state.settings.mapMode || "overview";

    const lockMap = {
      lockType: "type",
      lockRarity: "rarity",
      lockRank: "rank",
      lockStar: "star",
      lockClimate: "climate",
      lockCivilization: "civilization",
    };
    Object.entries(lockMap).forEach(([id, key]) => {
      const cb = el(id);
      if (cb) cb.checked = Boolean(state.settings.locks && state.settings.locks[key]);
    });
  }

  function readOptionsFromUI() {
    const locks = {
      type: Boolean(el("lockType") && el("lockType").checked),
      rarity: Boolean(el("lockRarity") && el("lockRarity").checked),
      rank: Boolean(el("lockRank") && el("lockRank").checked),
      star: Boolean(el("lockStar") && el("lockStar").checked),
      climate: Boolean(el("lockClimate") && el("lockClimate").checked),
      civilization: Boolean(el("lockCivilization") && el("lockCivilization").checked),
    };
    state.settings = {
      typeFilter: (el("typeFilter") && el("typeFilter").value) || "Any",
      batchCount: Number((el("batchCount") && el("batchCount").value) || 3),
      imageType: (el("imageTypeSelect") && el("imageTypeSelect").value) || "overview",
      mapMode: state.currentMapMode || "overview",
      locks,
    };
    STORE.saveSettings(state.settings);
    return state.settings;
  }

  function updateMapButtons() {
    const modes = {
      overview: "btnMapOverview",
      surface: "btnMapSurface",
      civilization: "btnMapCivilization",
      resource: "btnMapResource",
    };
    Object.entries(modes).forEach(([mode, id]) => {
      const btn = el(id);
      if (!btn) return;
      btn.className = mode === state.currentMapMode ? "btn btn-xs btn-cyan" : "btn btn-xs btn-ghost";
    });
  }

  function renderMap() {
    if (!state.currentPlanet) return;
    const canvas = el("planetMapCanvas");
    const legendEl = el("mapLegend");
    updateMapButtons();
    const items = MAP.renderPlanetMap(canvas, state.currentPlanet, state.currentMapMode);
    if (legendEl) {
      legendEl.innerHTML = items
        .map(
          (it) => `<span class="legend-item"><i class="legend-swatch" style="background:${escapeHtml(it.color)}"></i>${escapeHtml(it.label)}</span>`
        )
        .join("");
    }
  }

  function updateUploadQuotaUI() {
    const q = el("uploadQuotaText");
    if (q) q.textContent = `${STORE.getUploadCount()} / ${STORE.MAX_UPLOADS}`;
  }

  function setDisplayedArt(src, mode, statusMsg) {
    state.currentArtSrc = src || IMG.DEFAULT_PLACEHOLDER;
    state.currentArtMode = mode || "placeholder";

    const imgEl = el("planetArtImg");
    if (imgEl) imgEl.src = state.currentArtSrc;

    const badge = el("artModeBadge");
    if (badge) {
      const labels = { placeholder: "PLACEHOLDER", ai: "AI PIXEL ART", uploaded: "LOCAL UPLOAD" };
      badge.textContent = labels[state.currentArtMode] || "PLACEHOLDER";
    }

    const st = el("artStatusText");
    if (st && statusMsg) st.textContent = statusMsg;

    const rmBtn = el("btnRemoveUpload");
    if (rmBtn) {
      const hasSaved = Boolean(state.currentPlanet && STORE.getUpload(state.currentPlanet.id));
      rmBtn.classList.toggle("hidden", !hasSaved);
    }

    renderProfileCardPreview();
  }

  function updateArtForPlanet(planet, preserveArt) {
    const promptEl = el("artPromptText");
    const imgType = (el("imageTypeSelect") && el("imageTypeSelect").value) || state.settings.imageType || "overview";
    if (promptEl && planet) promptEl.value = IMG.buildPrompt(planet, imgType);

    const corsBox = el("corsFallbackBox");
    if (corsBox) corsBox.classList.add("hidden");

    const saved = planet ? STORE.getUpload(planet.id) : null;
    if (saved && saved.src) {
      setDisplayedArt(saved.src, "uploaded", "Loaded saved local planetary artwork.");
    } else if (!preserveArt) {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Showing default pixel-art planet placeholder.");
    }
    updateUploadQuotaUI();
  }

  
  function revealMainResults() {
    const empty = el("emptyState");
    if (empty) empty.classList.add("hidden");
    document.querySelectorAll(".requires-result").forEach((node) => node.classList.remove("hidden"));
  }

  function openDrawerFor(nodeOrId) {
    const target = typeof nodeOrId === "string" ? el(nodeOrId) : nodeOrId;
    if (!target) return;
    let cur = target;
    while (cur && cur !== document.body) {
      if (cur.tagName === "DETAILS") cur.open = true;
      cur = cur.parentElement;
    }
  }

  function bindDrawerLinks() {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", () => {
        const id = a.getAttribute("href").slice(1);
        if (id) openDrawerFor(id);
      });
    });
  }

  function renderPlanet(planet, opts) {
    revealMainResults();
    if (!planet) return;
    const preserveArt = Boolean(opts && opts.preserveArt);
    state.currentPlanet = planet;
    STORE.saveCurrentPlanet(planet);

    const rar = planet.rarity || { name: "Common", color: "#94A3B8", border: "#64748B", badgeBg: "#1A202C" };
    const rnk = planet.rank || { name: "Rank C", color: "#38BDF8" };

    const ovSec = el("overviewSection");
    if (ovSec) {
      ovSec.style.setProperty("--rarity-color", rar.color);
      ovSec.style.setProperty("--rarity-border", rar.border || rar.color);
    }

    el("planetTitleHeading").textContent = planet.identity.name;
    el("planetSubtitle").textContent = `${planet.identity.classification} — "${planet.identity.nickname}" (${planet.identity.designation})`;

    const rBadge = el("rarityBadge");
    rBadge.textContent = rar.name.toUpperCase();
    rBadge.style.color = rar.color;
    rBadge.style.borderColor = rar.border || rar.color;
    rBadge.style.backgroundColor = rar.badgeBg || "#1A202C";

    const rkBadge = el("rankBadge");
    rkBadge.textContent = rnk.name.toUpperCase();
    rkBadge.style.color = rnk.color || "#F5D76E";

    el("climateBadge").textContent = planet.environment.climateClassification.toUpperCase();
    el("planetIdBadge").textContent = planet.id;

    // 3. Overview: Identity & History
    const idn = planet.identity;
    el("identityBody").innerHTML = [
      kvRow("Planet Name", idn.name),
      kvRow("Planet ID", planet.id),
      kvRow("Planet Designation", idn.designation),
      kvRow("Planetary Nickname", idn.nickname),
      kvRow("Classification", idn.classification + (idn.isOriginalType ? " (Original)" : "")),
      kvRow("Rarity / Exploration Rank", `${rar.name} · ${rnk.name} (${rnk.difficulty})`),
      kvRow("Discovery Status", idn.discoveryStatus),
      kvRow("Planet Age", idn.planetAge),
      kvRow("Discovery Year", idn.discoveryYear),
    ].join("");

    const hi = planet.history;
    const evList = (hi.ancientEvents || []).map((e) => `<li>${escapeHtml(e)}</li>`).join("");
    el("historyBody").innerHTML =
      [
        kvRow("Formation History", hi.formation),
        kvRow("Extinction Events", hi.extinctionEvents),
        kvRow("Historical Discoveries", hi.historicalDiscoveries),
        kvRow("Ancient Ruins", hi.ancientRuins),
        kvRow("Unexplained Phenomena", hi.unexplainedPhenomena),
        kvRow("Hidden Secrets", hi.hiddenSecrets),
        kvRow("Current Status", hi.currentPlanetaryStatus),
        kvRow("Unique Planetary Mystery", hi.uniquePlanetaryMystery),
      ].join("") +
      `<div class="lore-events"><strong>Ancient Events:</strong><ul>${evList}</ul></div>`;

    // 4. Astronomy
    const a = planet.astronomy;
    el("starSystemTag").textContent = a.starSystemName.toUpperCase();
    el("astronomyGrid").innerHTML = [
      tileCell("Star System", a.starSystemName),
      tileCell("Host Star Type", a.hostStarType),
      tileCell("Orbital Position", a.orbitalPosition),
      tileCell("Orbital Period", a.orbitalPeriod),
      tileCell("Rotation Period", a.rotationPeriod),
      tileCell("Gravity Level", a.gravityLevel),
      tileCell("Radius Category", a.radiusCategory),
      tileCell("Mass Category", a.massCategory),
      tileCell("Atmosphere", a.atmosphericComposition),
      tileCell("Magnetic Field", a.magneticField),
      tileCell("Number of Moons", `${a.numberOfMoons} Detected`),
      tileCell("Ring System", a.ringSystem),
      tileCell("Solar Exposure", a.solarExposure),
    ].join("");

    // 5. Environment, Geography & Resources
    const env = planet.environment;
    el("environmentBody").innerHTML = [
      kvRow("Main Environment", env.mainEnvironment),
      kvRow("Secondary Environment", env.secondaryEnvironment),
      kvRow("Average Temperature", env.averageTemperature),
      kvRow("Climate Classification", env.climateClassification),
      kvRow("Weather Conditions", env.weatherConditions),
      kvRow("Atmospheric Density", env.atmosphericDensity),
      kvRow("Oxygen Availability", env.oxygenAvailability),
      kvRow("Natural Disasters", env.naturalDisasters),
      kvRow("Seasonal Patterns", env.seasonalPatterns),
      kvRow("Environmental Hazards", env.environmentalHazards),
    ].join("");

    const g = planet.geography;
    el("geographyBody").innerHTML = [
      kvRow("Geographical Overview", g.overview),
      kvRow("Continents", g.continents),
      kvRow("Oceans", g.oceans),
      kvRow("Mountain Ranges", g.mountainRanges),
      kvRow("Deserts", g.deserts),
      kvRow("Forests", g.forests),
      kvRow("Frozen Regions", g.frozenRegions),
      kvRow("Volcanic Regions", g.volcanicRegions),
      kvRow("Caves", g.caves),
      kvRow("Major Landmarks", (g.majorLandmarks || []).join(" · ")),
      kvRow("Unexplored Territories", g.unexploredTerritories),
    ].join("");

    const res = planet.resources;
    el("resourcesBody").innerHTML = [
      kvRow("Common Minerals", res.commonMinerals),
      kvRow("Rare Minerals", res.rareMinerals),
      kvRow("Precious Materials", res.preciousMaterials),
      kvRow("Energy Sources", res.energySources),
      kvRow("Organic Resources", res.organicResources),
      kvRow("Unique Planetary Material", res.uniquePlanetaryMaterials),
      kvRow("Resource Abundance", res.resourceAbundance),
      kvRow("Resource Locations", res.resourceLocations),
    ].join("");

    // 6. Lifeforms & Ecosystem
    const eco = planet.ecosystem;
    el("ecosystemTypeTag").textContent = eco.ecosystemType.toUpperCase();
    el("ecosystemGrid").innerHTML = [
      tileCell("Dominant Species", eco.dominantSpecies),
      tileCell("Native Creatures", eco.nativeCreatures),
      tileCell("Plant Life", eco.plantLife),
      tileCell("Aquatic Life", eco.aquaticLife),
      tileCell("Flying Creatures", eco.flyingCreatures),
      tileCell("Apex Species", eco.apexSpecies),
      tileCell("Microbial Life", eco.microbialLife),
      tileCell("Ecosystem Type", eco.ecosystemType),
      tileCell("Food Chain", eco.foodChainDescription),
      tileCell("Unique Biological Features", eco.uniqueBiologicalFeatures),
    ].join("");

    // 7. Civilization Explorer
    const civ = planet.civilization;
    el("civCategoryTag").textContent = civ.category.toUpperCase();
    el("civilizationGrid").innerHTML = [
      tileCell("Civilization Name", civ.name),
      tileCell("Civilization Tier", civ.category),
      tileCell("Dominant Species", civ.dominantSpecies),
      tileCell("Population Category", civ.populationCategory),
      tileCell("Technology Level", civ.technologyLevel),
      tileCell("Government Type", civ.governmentType),
      tileCell("Cultural Identity", civ.culturalIdentity),
      tileCell("Architecture Style", civ.architectureStyle),
      tileCell("Main Settlements", (civ.mainSettlements || []).join(" · ")),
      tileCell("Social Structure", civ.socialStructure),
      tileCell("Communication Method", civ.communicationMethod),
      tileCell("Major Achievements", civ.majorAchievements),
      tileCell("Current Status", civ.currentStatus),
    ].join("");

    // 8. Moon Explorer
    const moons = planet.moons || [];
    el("moonCountTag").textContent = `${planet.astronomy.numberOfMoons} MOONS (${moons.length} CHARTED)`;
    const moonsHost = el("moonsGrid");
    if (moons.length === 0) {
      moonsHost.innerHTML =
        '<div class="empty-state">No major natural satellites detected orbiting this planet. Click <strong>Moons</strong> in the Randomize Section bar to scan for a companion moon.</div>';
    } else {
      moonsHost.innerHTML = moons
        .map(
          (m) => `
          <article class="moon-card">
            <div class="card-badge-row"><span class="mini-badge cyan-mini">${escapeHtml(m.type)}</span></div>
            <h4>${escapeHtml(m.name)}</h4>
            <p><strong>Appearance:</strong> ${escapeHtml(m.appearance)}</p>
            <p><strong>Environment:</strong> ${escapeHtml(m.environment)}</p>
            <p><strong>Surface:</strong> ${escapeHtml(m.surfaceFeatures)}</p>
            <p><strong>Special:</strong> ${escapeHtml(m.specialCharacteristics)}</p>
            <p class="moon-rel">${escapeHtml(m.relationship)}</p>
          </article>
        `
        )
        .join("");
    }

    renderMap();
    updateArtForPlanet(planet, preserveArt);
    renderProfileCardPreview();
  }

  function renderProfileCardPreview() {
    const host = el("profileCardPreview");
    const p = state.currentPlanet;
    if (!host || !p) return;

    host.style.borderColor = p.rarity.border || p.rarity.color;
    host.innerHTML = `
      <div class="pcard-top">
        <span class="pcard-id">PLANET RNG // ${escapeHtml(p.identity.designation)} (${escapeHtml(p.id)})</span>
        <div class="pcard-pills">
          <span class="mini-badge" style="color:${escapeHtml(p.rarity.color)};border-color:${escapeHtml(p.rarity.color)}">${escapeHtml(p.rarity.name.toUpperCase())}</span>
          <span class="mini-badge rank-mini">${escapeHtml(p.rank.name.toUpperCase())}</span>
        </div>
      </div>
      <h3 class="pcard-title">${escapeHtml(p.identity.name)}</h3>
      <p class="pcard-sub">${escapeHtml(p.identity.classification)} &middot; &ldquo;${escapeHtml(p.identity.nickname)}&rdquo;</p>
      <div class="pcard-body">
        <div class="pcard-art-col">
          <img src="${escapeHtml(state.currentArtSrc)}" alt="${escapeHtml(p.identity.name)} illustration" class="pcard-art-img" />
          <div class="pcard-meta-mini">
            <div><strong>Host Star:</strong> ${escapeHtml(p.astronomy.hostStarType)}</div>
            <div><strong>Moons:</strong> ${escapeHtml(p.astronomy.numberOfMoons)} (${escapeHtml(p.astronomy.ringSystem)})</div>
            <div><strong>Gravity:</strong> ${escapeHtml(p.astronomy.gravityLevel)}</div>
          </div>
        </div>
        <div class="pcard-info-col">
          <div class="pcard-facts">
            <div><strong>Environment:</strong> ${escapeHtml(p.environment.mainEnvironment)}</div>
            <div><strong>Climate:</strong> ${escapeHtml(p.environment.climateClassification)} (${escapeHtml(p.environment.averageTemperature)})</div>
            <div><strong>Dominant Species:</strong> ${escapeHtml(p.ecosystem.dominantSpecies)}</div>
            <div><strong>Civilization:</strong> ${escapeHtml(p.civilization.category)} — ${escapeHtml(p.civilization.currentStatus)}</div>
            <div><strong>Unique Material:</strong> ${escapeHtml(p.resources.uniquePlanetaryMaterials)}</div>
          </div>
          <p class="pcard-lore">${escapeHtml(p.history.shortLore)}</p>
          <p class="pcard-mystery"><strong>Mystery:</strong> ${escapeHtml(p.history.uniquePlanetaryMystery)}</p>
        </div>
      </div>
      <div class="pcard-footer">RNGHUB &diams; PLANET RNG v1.0.0 &diams; CONTZ104 &middot; STARLESS STUDIO</div>
    `;
  }

  function renderSolarSystem(sys) {
    openDrawerFor("solarSystemSection");
    const host = el("solarSystemContainer");
    if (!host || !sys) return;
    state.currentSolarSystem = sys;
    host.innerHTML = `
      <div class="sys-banner">
        <span class="mini-badge cyan-mini">${escapeHtml(sys.id)}</span>
        <span class="mini-badge rank-mini">${escapeHtml(sys.numberOfPlanets)} PLANETS</span>
        <h3 class="sys-title">${escapeHtml(sys.starName)}</h3>
        <p class="sys-sub">${escapeHtml(sys.starClassification)}</p>
        <div class="sys-meta-grid">
          <div><strong>Asteroid Belts:</strong> ${escapeHtml(sys.asteroidBelts)}</div>
          <div><strong>Comets:</strong> ${escapeHtml(sys.comets)}</div>
          <div><strong>Special Feature:</strong> ${escapeHtml(sys.specialFeatures)}</div>
          <div><strong>System History:</strong> ${escapeHtml(sys.systemHistory)}</div>
        </div>
      </div>
      <div class="sys-planets-grid">
        ${sys.planetaryOrder
          .map(
            (p, idx) => `
          <article class="db-card" style="border-color:${escapeHtml(p.rarity.color)}66">
            <div class="card-badge-row">
              <span class="mini-badge cyan-mini">ORBIT #${idx + 1}</span>
              <span class="mini-badge" style="color:${escapeHtml(p.rarity.color)};border-color:${escapeHtml(p.rarity.color)}">${escapeHtml(p.rarity.name)}</span>
              <span class="mini-badge rank-mini">${escapeHtml(p.rank.name)}</span>
            </div>
            <h4 class="db-card-name">${escapeHtml(p.identity.name)}</h4>
            <p class="db-card-sub">${escapeHtml(p.identity.classification)}</p>
            <p class="db-card-meta">${escapeHtml(p.environment.climateClassification)} &middot; ${escapeHtml(p.astronomy.numberOfMoons)} Moons</p>
            <div class="db-card-actions">
              <button type="button" class="btn btn-xs btn-cyan" data-sys-act="open" data-idx="${idx}">INSPECT</button>
              <button type="button" class="btn btn-xs btn-emerald" data-sys-act="save" data-idx="${idx}">SAVE TO DB</button>
            </div>
          </article>
        `
          )
          .join("")}
      </div>
    `;

    host.querySelectorAll("button[data-sys-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx"));
        const act = btn.getAttribute("data-sys-act");
        const target = sys.planetaryOrder[idx];
        if (!target) return;
        if (act === "open") {
          renderPlanet(target);
          el("overviewSection").scrollIntoView({ behavior: "smooth" });
          showStatus(`Inspecting ${target.identity.name} (${sys.starName}).`, "info");
        } else if (act === "save") {
          handleSavePlanet(target);
        }
      });
    });
  }

  function renderAlienCiv(civObj) {
    const host = el("alienCivContainer");
    if (!host || !civObj) return;
    state.currentAlienCiv = civObj;
    const histHtml = (civObj.historicalEvents || []).map((e) => `<li>${escapeHtml(e)}</li>`).join("");
    host.innerHTML = `
      <div class="alien-card">
        <div class="card-badge-row">
          <span class="mini-badge cyan-mini">${escapeHtml(civObj.id)}</span>
          <span class="mini-badge rank-mini">${escapeHtml(civObj.civilizationCategory)}</span>
        </div>
        <h3 class="sys-title">${escapeHtml(civObj.speciesName)}</h3>
        <p class="sys-sub">Homeworld: <strong>${escapeHtml(civObj.homePlanet)}</strong> &middot; Status: ${escapeHtml(civObj.currentStatus)}</p>
        <div class="telemetry-grid">
          ${tileCell("Physical Characteristics", civObj.physicalCharacteristics)}
          ${tileCell("Technology Level", civObj.technologyLevel)}
          ${tileCell("Government", civObj.government)}
          ${tileCell("Culture", civObj.culture)}
          ${tileCell("Architecture", civObj.architecture)}
          ${tileCell("Language Concept", civObj.languageConcept)}
        </div>
        <div class="lore-events"><strong>Historical Chronicles:</strong><ul>${histHtml}</ul></div>
      </div>
    `;
  }

  function renderComparison(planetA, planetB) {
    const host = el("comparisonContainer");
    if (!host || !planetA || !planetB) return;
    state.compareA = planetA;
    state.compareB = planetB;
    const res = CMP.comparePlanets(planetA, planetB);
    if (!res) return;

    host.innerHTML = `
      <div class="cmp-table-wrap">
        <table class="cmp-table">
          <thead>
            <tr>
              <th>ATTRIBUTE</th>
              <th>SLOT A: ${escapeHtml(planetA.identity.name)}</th>
              <th>SLOT B: ${escapeHtml(planetB.identity.name)}</th>
            </tr>
          </thead>
          <tbody>
            ${res.rows
              .map(
                (r) => `
              <tr>
                <td class="cmp-attr">${escapeHtml(r.label)}</td>
                <td>${escapeHtml(r.a)}</td>
                <td>${escapeHtml(r.b)}</td>
              </tr>
            `
              )
              .join("")}
          </tbody>
        </table>
      </div>
      <div class="cmp-summary">
        <p><strong>Slot A:</strong> ${escapeHtml(res.summaryA)}</p>
        <p><strong>Slot B:</strong> ${escapeHtml(res.summaryB)}</p>
        <p class="cmp-note">${escapeHtml(res.note)}</p>
      </div>
    `;
  }

  function renderBatch(list) {
    const panel = el("batchPanel");
    const host = el("batchList");
    if (!panel || !host) return;
    panel.classList.remove("hidden");
    host.innerHTML = list
      .map(
        (p, idx) => `
        <article class="db-card" style="border-color:${escapeHtml(p.rarity.color)}55">
          <div class="card-badge-row">
            <span class="mini-badge" style="color:${escapeHtml(p.rarity.color)};border-color:${escapeHtml(p.rarity.color)}">${escapeHtml(p.rarity.name)}</span>
            <span class="mini-badge rank-mini">${escapeHtml(p.rank.name)}</span>
          </div>
          <h4 class="db-card-name">${escapeHtml(p.identity.name)}</h4>
          <p class="db-card-sub">${escapeHtml(p.identity.classification)}</p>
          <p class="db-card-meta">${escapeHtml(p.environment.climateClassification)} &middot; ${escapeHtml(p.astronomy.numberOfMoons)} Moons</p>
          <div class="db-card-actions">
            <button type="button" class="btn btn-xs btn-cyan" data-batch-act="open" data-idx="${idx}">OPEN</button>
            <button type="button" class="btn btn-xs btn-emerald" data-batch-act="save" data-idx="${idx}">SAVE</button>
            <button type="button" class="btn btn-xs btn-secondary" data-batch-act="compare" data-idx="${idx}">COMPARE B</button>
          </div>
        </article>
      `
      )
      .join("");

    host.querySelectorAll("button[data-batch-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx"));
        const act = btn.getAttribute("data-batch-act");
        const p = list[idx];
        if (!p) return;
        if (act === "open") {
          renderPlanet(p);
          el("overviewSection").scrollIntoView({ behavior: "smooth" });
        } else if (act === "save") {
          handleSavePlanet(p);
        } else if (act === "compare") {
          renderComparison(state.currentPlanet || list[0], p);
          el("comparisonSection").scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  function getDbFilters() {
    return {
      search: (el("dbSearch") && el("dbSearch").value) || "",
      type: (el("dbTypeFilter") && el("dbTypeFilter").value) || "All",
      rarity: (el("dbRarityFilter") && el("dbRarityFilter").value) || "All",
      rank: (el("dbRankFilter") && el("dbRankFilter").value) || "All",
      climate: (el("dbClimateFilter") && el("dbClimateFilter").value) || "All",
      civilization: (el("dbCivFilter") && el("dbCivFilter").value) || "All",
      sort: (el("dbSort") && el("dbSort").value) || "newest",
      favouritesOnly: Boolean(el("dbFavOnly") && el("dbFavOnly").checked),
    };
  }

  function refreshGalaxyDb() {
    DB.renderGalaxyList(el("galaxyList"), el("galaxyCountBadge"), getDbFilters(), {
      onOpen(planet) {
        renderPlanet(planet);
        el("overviewSection").scrollIntoView({ behavior: "smooth" });
        showStatus(`Loaded "${planet.identity.name}" from Galaxy Database.`, "info");
      },
      onCompare(planet) {
        const slotA = state.currentPlanet || GEN.generatePlanet();
        renderComparison(slotA, planet);
        el("comparisonSection").scrollIntoView({ behavior: "smooth" });
        showStatus(`Comparing "${slotA.identity.name}" vs "${planet.identity.name}".`, "info");
      },
      onToggleFav(id) {
        const next = STORE.toggleFavourite(id);
        refreshGalaxyDb();
        showStatus(next ? "Starred world as Favourite (★)." : "Removed Favourite mark.", "info");
      },
      onDelete(id) {
        STORE.deleteFromGalaxy(id);
        refreshGalaxyDb();
        showStatus("Planet deleted from Galaxy Database.", "warn");
      },
    });
  }

  function handleSavePlanet(planet) {
    const target = planet || state.currentPlanet;
    if (!target) return;
    const res = STORE.saveToGalaxy(target);
    if (res.ok) {
      refreshGalaxyDb();
      showStatus(`Saved "${target.identity.name}" to Galaxy Database!`, "success");
    } else if (res.reason === "duplicate") {
      showStatus(`"${target.identity.name}" is already in your Galaxy Database.`, "info");
    } else {
      showStatus("Could not save planet (storage limit reached).", "warn");
    }
  }

  function startCooldownTicker() {
    if (state.cooldownTimer) window.clearInterval(state.cooldownTimer);
    const tick = () => {
      const rem = IMG.getCooldownRemaining();
      const b1 = el("btnGenAiArt");
      const b2 = el("btnRegenAiArt");
      if (rem > 0) {
        if (b1) { b1.disabled = true; b1.textContent = `WAIT ${rem}s`; }
        if (b2) { b2.disabled = true; b2.textContent = `WAIT ${rem}s`; }
      } else {
        if (b1) { b1.disabled = false; b1.textContent = "GENERATE IMAGE"; }
        if (b2) { b2.disabled = false; b2.textContent = "REGENERATE IMAGE"; }
        if (state.cooldownTimer) {
          window.clearInterval(state.cooldownTimer);
          state.cooldownTimer = null;
        }
      }
    };
    tick();
    state.cooldownTimer = window.setInterval(tick, 1000);
  }

  function handleGenerateAiArt() {
    if (!state.currentPlanet) return;
    const rem = IMG.getCooldownRemaining();
    if (rem > 0) {
      showStatus(`Pollinations.ai free cooldown active: please wait ${rem}s.`, "warn");
      return;
    }
    const imgType = (el("imageTypeSelect") && el("imageTypeSelect").value) || "overview";
    readOptionsFromUI();
    const prompt = IMG.buildPrompt(state.currentPlanet, imgType);
    el("artPromptText").value = prompt;

    const url = IMG.generateAiImageUrl(prompt);
    IMG.markCooldownNow();
    startCooldownTicker();

    el("artStatusText").textContent = "Generating AI planetary pixel artwork... (planet data unchanged)";
    showStatus("Requesting free AI planetary artwork...", "info");

    const loader = new window.Image();
    loader.onload = () => {
      setDisplayedArt(url, "ai", `AI artwork ready (${IMG.getImageType(imgType).label}).`);
      showStatus("AI planetary pixel artwork generated!", "success");
    };
    loader.onerror = () => {
      if (state.currentArtMode !== "uploaded") {
        setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "AI image service busy — default placeholder kept. Copy prompt or upload your own image.");
      }
      showStatus("AI image provider unavailable or timed out. Planet data unaffected.", "warn");
    };
    loader.src = url;
  }

  async function handleExportPng(allowFallback) {
    if (!state.currentPlanet) return;
    showStatus("Rendering 900x1280 PNG Planet Profile Card...", "info");
    const src = allowFallback ? IMG.DEFAULT_PLACEHOLDER : state.currentArtSrc;
    const res = await EXP.exportCardPng(state.currentPlanet, src, { allowPlaceholderFallback: Boolean(allowFallback) });
    const corsBox = el("corsFallbackBox");
    if (res.ok) {
      if (corsBox) corsBox.classList.add("hidden");
      showStatus("Planet Profile Card PNG downloaded!", "success");
    } else if (res.corsBlocked) {
      if (corsBox) corsBox.classList.remove("hidden");
      showStatus(res.message, "warn");
    } else {
      showStatus(res.message || "PNG export failed.", "warn");
    }
  }

  function bindEvents() {
    const chartPlanet = (ignoreLocks) => {
      const cfg = readOptionsFromUI();
      const p = GEN.generatePlanet(
        { typeFilter: cfg.typeFilter },
        ignoreLocks ? {} : cfg.locks,
        state.currentPlanet
      );
      renderPlanet(p);
      showStatus(`Charted ${p.rarity.name} ${p.identity.classification}: "${p.identity.name}" (${p.rank.name}).`, "success");
    };

    el("btnHeroGenerate").addEventListener("click", () => {
      chartPlanet(false);
      el("overviewSection").scrollIntoView({ behavior: "smooth" });
    });
    if (el("btnHeroSolar")) el("btnHeroSolar").addEventListener("click", () => {
      renderSolarSystem(SOLAR.generateSolarSystem());
      el("solarSystemSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Charted a complete Solar System!", "success");
    });
    if (el("btnHeroAlien")) el("btnHeroAlien").addEventListener("click", () => {
      renderAlienCiv(CIV.generateAlienCivilization(state.currentPlanet && state.currentPlanet.identity.name));
      el("alienCivSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Generated an original Alien Civilization!", "success");
    });

    el("btnGenerate").addEventListener("click", () => chartPlanet(false));
    el("btnRegenerateAll").addEventListener("click", () => chartPlanet(true));

    el("btnGenerateBatch").addEventListener("click", () => {
      const cfg = readOptionsFromUI();
      const list = GEN.generateBatch(cfg.batchCount, { typeFilter: cfg.typeFilter }, cfg.locks, state.currentPlanet);
      renderBatch(list);
      showStatus(`Generated ${list.length} planets in survey batch!`, "success");
    });
    el("btnClearBatch").addEventListener("click", () => el("batchPanel").classList.add("hidden"));

    el("btnSaveGalaxy").addEventListener("click", () => handleSavePlanet(state.currentPlanet));
    el("btnCardSaveGalaxy").addEventListener("click", () => handleSavePlanet(state.currentPlanet));

    el("btnCopyProfile").addEventListener("click", () =>
      copyText(formatPlanetPlainText(state.currentPlanet), "Full planet profile copied!")
    );
    el("btnCardCopyProfile").addEventListener("click", () =>
      copyText(formatPlanetPlainText(state.currentPlanet), "Full planet profile copied!")
    );

    el("btnResetGenerator").addEventListener("click", () => {
      el("typeFilter").value = "Any";
      el("batchCount").value = "3";
      ["lockType", "lockRarity", "lockRank", "lockStar", "lockClimate", "lockCivilization"].forEach((id) => {
        if (el(id)) el(id).checked = false;
      });
      el("batchPanel").classList.add("hidden");
      readOptionsFromUI();
      chartPlanet(true);
      showStatus("Generator reset and charted a fresh world.", "info");
    });

    // 9 Section Randomizers
    [
      ["btnRandIdentity", "identity", "Identity"],
      ["btnRandAstronomy", "astronomy", "Astronomy"],
      ["btnRandEnvironment", "environment", "Environment"],
      ["btnRandGeography", "geography", "Geography"],
      ["btnRandResources", "resources", "Resources"],
      ["btnRandEcosystem", "ecosystem", "Ecosystem"],
      ["btnRandCivilization", "civilization", "Civilization"],
      ["btnRandMoons", "moons", "Moons"],
      ["btnRandHistory", "history", "History & Mystery"],
    ].forEach(([id, key, label]) => {
      el(id).addEventListener("click", () => {
        const cfg = readOptionsFromUI();
        const upd = GEN.randomizeSection(state.currentPlanet, key, cfg.locks, { typeFilter: cfg.typeFilter });
        renderPlanet(upd, { preserveArt: true });
        showStatus(`Rerolled ${label} section (locked attributes preserved).`, "info");
      });
    });

    // 4 Map Mode buttons
    [
      ["btnMapOverview", "overview"],
      ["btnMapSurface", "surface"],
      ["btnMapCivilization", "civilization"],
      ["btnMapResource", "resource"],
    ].forEach(([id, mode]) => {
      el(id).addEventListener("click", () => {
        state.currentMapMode = mode;
        readOptionsFromUI();
        renderMap();
      });
    });

    // Solar System & Alien Civ
    el("btnGenerateSolarSystem").addEventListener("click", () => {
      renderSolarSystem(SOLAR.generateSolarSystem());
      showStatus("Generated a complete Solar System!", "success");
    });
    el("btnGenerateAlienCiv").addEventListener("click", () => {
      renderAlienCiv(CIV.generateAlienCivilization());
      showStatus("Generated a new Alien Civilization!", "success");
    });
    el("btnCopyAlienCiv").addEventListener("click", () => {
      if (!state.currentAlienCiv) {
        showStatus("Generate an Alien Civilization first.", "warn");
        return;
      }
      const c = state.currentAlienCiv;
      const txt = [
        `=== ALIEN CIVILIZATION (${c.id}) ===`,
        `Species: ${c.speciesName} (${c.civilizationCategory})`,
        `Home Planet: ${c.homePlanet} | Status: ${c.currentStatus}`,
        `Physiology: ${c.physicalCharacteristics}`,
        `Tech: ${c.technologyLevel} | Gov: ${c.government}`,
        `Culture: ${c.culture} | Architecture: ${c.architecture}`,
        `Language: ${c.languageConcept}`,
        `History: ${(c.historicalEvents || []).join(" / ")}`,
      ].join("\n");
      copyText(txt, "Alien Civilization profile copied!");
    });

    // AI Image controls
    el("imageTypeSelect").addEventListener("change", () => {
      readOptionsFromUI();
      if (state.currentPlanet) {
        el("artPromptText").value = IMG.buildPrompt(state.currentPlanet, el("imageTypeSelect").value);
      }
    });
    el("btnGenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnRegenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnUploadArt").addEventListener("click", () => el("uploadArtInput").click());
    el("uploadArtInput").addEventListener("change", async (evt) => {
      const file = evt.target.files && evt.target.files[0];
      evt.target.value = "";
      if (!file || !state.currentPlanet) return;
      try {
        const dataUrl = await IMG.compressUploadedFile(file);
        STORE.saveUpload(state.currentPlanet.id, { mode: "uploaded", src: dataUrl });
        setDisplayedArt(dataUrl, "uploaded", "Uploaded & compressed local planet image.");
        updateUploadQuotaUI();
        showStatus("Local planetary artwork uploaded and saved!", "success");
      } catch (err) {
        showStatus(err.message || "Upload failed.", "warn");
      }
    });
    el("btnRestoreDefaultArt").addEventListener("click", () => {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Restored default pixel-art planet placeholder.");
      showStatus("Default planet placeholder restored.", "info");
    });
    el("btnRemoveUpload").addEventListener("click", () => {
      if (!state.currentPlanet) return;
      STORE.removeUpload(state.currentPlanet.id);
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Removed saved local upload.");
      updateUploadQuotaUI();
      showStatus("Saved local upload removed.", "info");
    });
    el("btnCopyPrompt").addEventListener("click", () =>
      copyText(el("artPromptText").value, "AI planet prompt copied!")
    );

    // Export & CORS
    el("btnExportPng").addEventListener("click", () => handleExportPng(false));
    el("btnExportPdf").addEventListener("click", () => EXP.printPdf());
    el("btnCorsUsePdf").addEventListener("click", () => EXP.printPdf());
    el("btnCorsUsePlaceholder").addEventListener("click", () => handleExportPng(true));

    // Comparison
    el("btnCompareCurrentRandom").addEventListener("click", () => {
      const a = state.currentPlanet || GEN.generatePlanet();
      renderComparison(a, GEN.generatePlanet());
      showStatus("Comparing current world against a newly charted world.", "info");
    });
    el("btnCompareTwoRandom").addEventListener("click", () => {
      renderComparison(GEN.generatePlanet(), GEN.generatePlanet());
      showStatus("Comparing two randomly charted planets.", "info");
    });
    el("btnSwapCompare").addEventListener("click", () => {
      if (!state.compareA || !state.compareB) {
        showStatus("Start a comparison before swapping slots.", "warn");
        return;
      }
      renderComparison(state.compareB, state.compareA);
      showStatus("Swapped Slot A and Slot B.", "info");
    });

    // Galaxy Database Filters
    ["dbSearch", "dbTypeFilter", "dbRarityFilter", "dbRankFilter", "dbClimateFilter", "dbCivFilter", "dbSort", "dbFavOnly"].forEach((id) => {
      const node = el(id);
      if (!node) return;
      const ev = node.tagName === "INPUT" && node.type === "search" ? "input" : "change";
      node.addEventListener(ev, refreshGalaxyDb);
    });
    el("btnClearGalaxy").addEventListener("click", () => {
      if (STORE.getGalaxy().length === 0) {
        showStatus("Galaxy Database is already empty.", "info");
        return;
      }
      const ok = typeof window.confirm === "function"
        ? window.confirm("Clear ALL saved planets from your local PLANET RNG Galaxy Database?")
        : true;
      if (!ok) return;
      STORE.clearGalaxy();
      refreshGalaxyDb();
      showStatus("Galaxy Database cleared.", "warn");
    });
  }

  function init() {
    populateDropdowns();
    bindEvents();
    bindDrawerLinks();
    refreshGalaxyDb();
    updateUploadQuotaUI();
    startCooldownTicker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
