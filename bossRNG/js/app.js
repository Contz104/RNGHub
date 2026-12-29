/**
 * BOSS RNG — Main Boss & Encounter Archive UI Controller
 * Coordinates all 10 navigation sections, individual phase rerolls, Canvas arena
 * preview, Difficulty Presets, Evolution, Relationships, 4-tab Hall of Legends,
 * Comparison, AI Art (Boss or Arena) & PNG/PDF Exports.
 */
(function (window, document) {
  "use strict";

  const DATA = window.BossData;
  const STORE = window.BossStorage;
  const GEN = window.BossGenerator;
  const ARENA_VIEW = window.BossArenaPreview;
  const CMP = window.BossComparison;
  const HALL = window.BossHallOfLegends;
  const IMG = window.BossImageGenerator;
  const EXP = window.BossExport;

  const state = {
    currentBoss: null,
    currentArena: null,
    currentEncounter: null,
    currentEvolution: null,
    currentRelationship: null,
    currentArtSrc: IMG.DEFAULT_PLACEHOLDER,
    currentArtMode: "placeholder",
    activeTab: "bosses",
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

  function kvRow(label, value) {
    return `<div class="kv-row"><span class="kv-label">${escapeHtml(label)}</span><span class="kv-val">${escapeHtml(value)}</span></div>`;
  }

  function tileCell(label, value) {
    return `<div class="tele-tile"><span class="kv-label">${escapeHtml(label)}</span><div class="kv-val">${escapeHtml(value)}</div></div>`;
  }

  function updateDashboardCounts() {
    const c = STORE.getTotalCounts();
    el("dashBossCount").textContent = String(c.bosses);
    el("dashEncounterCount").textContent = String(c.encounters);
    el("dashEvoCount").textContent = String(c.evolutions);
    el("dashRelCount").textContent = String(c.relationships);
  }

  function populateDropdowns() {
    const btOpts = DATA.BOSS_TYPES.map((t) => `<option value="${escapeHtml(t.name)}">${escapeHtml(t.name)}</option>`).join("");
    const elOpts = DATA.ELEMENTS.map((e) => `<option value="${escapeHtml(e.name)}">${escapeHtml(e.name)}</option>`).join("");
    const abOpts = DATA.ABILITY_CATEGORIES.map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join("");
    const rarOpts = DATA.RARITIES.map((r) => `<option value="${escapeHtml(r.name)}">${escapeHtml(r.name)}</option>`).join("");
    const rkOpts = DATA.RANKS.map((rk) => `<option value="${escapeHtml(rk.name)}">${escapeHtml(rk.name)}</option>`).join("");

    el("bossTypeFilter").innerHTML = '<option value="Any">Any Boss Type (10)</option>' + btOpts;
    el("bossTypeFilter").value = state.settings.typeFilter || "Any";

    el("bossElementFilter").innerHTML = '<option value="Any">Any Element (12)</option>' + elOpts;
    el("bossElementFilter").value = state.settings.elementFilter || "Any";

    el("abilityCategoryFilter").innerHTML = '<option value="Any">Any Category (9)</option>' + abOpts;

    el("hallTypeFilter").innerHTML = '<option value="All">All Boss Types</option>' + btOpts;
    el("hallRarityFilter").innerHTML = '<option value="All">All Rarities</option>' + rarOpts;
    el("hallRankFilter").innerHTML = '<option value="All">All Ranks</option>' + rkOpts;

    el("batchCount").value = String(state.settings.batchCount || 3);
    el("difficultyPresetSelect").value = state.settings.difficultyPreset || "Normal";
    state.activeTab = state.settings.hallTab || "bosses";

    const lockMap = {
      lockBossType: "bossType",
      lockSpecies: "species",
      lockElement: "element",
      lockRarity: "rarity",
      lockRank: "rank",
      lockHabitat: "habitat",
    };
    Object.entries(lockMap).forEach(([id, key]) => {
      const cb = el(id);
      if (cb) cb.checked = Boolean(state.settings.locks && state.settings.locks[key]);
    });
  }

  function readSettingsFromUI() {
    const locks = {
      bossType: Boolean(el("lockBossType") && el("lockBossType").checked),
      species: Boolean(el("lockSpecies") && el("lockSpecies").checked),
      element: Boolean(el("lockElement") && el("lockElement").checked),
      rarity: Boolean(el("lockRarity") && el("lockRarity").checked),
      rank: Boolean(el("lockRank") && el("lockRank").checked),
      habitat: Boolean(el("lockHabitat") && el("lockHabitat").checked),
    };
    state.settings = {
      typeFilter: (el("bossTypeFilter") && el("bossTypeFilter").value) || "Any",
      elementFilter: (el("bossElementFilter") && el("bossElementFilter").value) || "Any",
      batchCount: Number((el("batchCount") && el("batchCount").value) || 3),
      difficultyPreset: (el("difficultyPresetSelect") && el("difficultyPresetSelect").value) || "Normal",
      hallTab: state.activeTab || "bosses",
      locks,
    };
    STORE.saveSettings(state.settings);
    return state.settings;
  }

  function updateUploadQuotaUI() {
    el("uploadQuotaText").textContent = `${STORE.getUploadCount()} / ${STORE.MAX_UPLOADS}`;
  }

  function setDisplayedArt(src, mode, statusMsg) {
    state.currentArtSrc = src || IMG.DEFAULT_PLACEHOLDER;
    state.currentArtMode = mode || "placeholder";
    el("bossArtImg").src = state.currentArtSrc;
    const labels = { placeholder: "PLACEHOLDER", ai: "AI PIXEL ART", uploaded: "LOCAL UPLOAD" };
    el("artModeBadge").textContent = labels[state.currentArtMode] || "PLACEHOLDER";
    if (statusMsg) el("artStatusText").textContent = statusMsg;

    const hasSaved = Boolean(state.currentBoss && STORE.getUpload(state.currentBoss.id));
    el("btnRemoveUpload").classList.toggle("hidden", !hasSaved);
    renderBossCardPreview();
  }

  function updatePromptForMode(preserveArt) {
    const mode = (el("aiSubjectSelect") && el("aiSubjectSelect").value) || "boss";
    el("artPromptText").value = IMG.buildPrompt(state.currentBoss, state.currentArena, mode);
    el("corsFallbackBox").classList.add("hidden");

    const saved = state.currentBoss && mode === "boss" ? STORE.getUpload(state.currentBoss.id) : null;
    if (saved && saved.src) {
      setDisplayedArt(saved.src, "uploaded", "Loaded saved local boss artwork.");
    } else if (!preserveArt) {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Showing default pixel-art boss placeholder.");
    }
    updateUploadQuotaUI();
  }

  function renderAbilities(boss) {
    const host = el("abilitiesGrid");
    if (!host || !boss) return;
    host.innerHTML = (boss.abilities || [])
      .map(
        (ab) => `
        <article class="ability-card" style="border-left-color:${escapeHtml(ab.elementColor || "#C084FC")}">
          <div class="card-badge-row">
            <span class="mini-badge">${escapeHtml(ab.category.toUpperCase())}</span>
            <span class="mini-badge" style="color:${escapeHtml(ab.elementColor)};border-color:${escapeHtml(ab.elementColor)}">${escapeHtml(ab.element.toUpperCase())}</span>
            <span class="mini-badge rank-mini">${escapeHtml(ab.cooldownCategory)}</span>
          </div>
          <h4 class="ability-name">${escapeHtml(ab.name)} <small class="ab-id">${escapeHtml(ab.id)}</small></h4>
          <p class="ability-desc">${escapeHtml(ab.description)}</p>
          <p class="ability-meta"><strong>RPG Effect:</strong> ${escapeHtml(ab.rpgEffect)}</p>
          <p class="ability-meta"><strong>Visual:</strong> ${escapeHtml(ab.visualEffect)}</p>
          <p class="ability-meta"><strong>Limitation:</strong> ${escapeHtml(ab.limitation)}</p>
          <p class="ability-hint"><strong>Counterplay Hint:</strong> ${escapeHtml(ab.counterplayHint)}</p>
        </article>
      `
      )
      .join("");
  }

  function renderPhases(boss) {
    const host = el("phasesGrid");
    if (!host || !boss) return;
    const phases = boss.phases || [];
    el("phaseCountSelect").value = String(Math.max(1, Math.min(4, phases.length)));

    host.innerHTML = phases
      .map(
        (ph, idx) => `
        <article class="phase-card">
          <div class="phase-head">
            <div>
              <span class="mini-badge rank-mini">${escapeHtml(ph.difficultyModifier)}</span>
              <h4 class="phase-title">${escapeHtml(ph.phaseName)}</h4>
            </div>
            <button type="button" class="btn btn-xs btn-ghost" data-reroll-phase="${idx}">REROLL PHASE ${ph.phaseNumber}</button>
          </div>
          <p class="phase-desc">${escapeHtml(ph.description)}</p>
          <div class="phase-meta">
            <div><strong>Visual Transformation:</strong> ${escapeHtml(ph.visualTransformation)}</div>
            <div><strong>New Abilities:</strong> ${escapeHtml((ph.newAbilities || []).join(" · "))}</div>
            <div><strong>Behaviour Change:</strong> ${escapeHtml(ph.behaviourChange)}</div>
            <div><strong>Special Mechanic:</strong> ${escapeHtml(ph.specialMechanic)}</div>
            <div><strong>Transition:</strong> ${escapeHtml(ph.transitionDescription)}</div>
          </div>
        </article>
      `
      )
      .join("");

    host.querySelectorAll("button[data-reroll-phase]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-reroll-phase"));
        state.currentBoss.phases = GEN.rerollSinglePhase(
          state.currentBoss.phases,
          idx,
          state.currentBoss._elemObj,
          state.currentBoss.name
        );
        STORE.saveCurrentBoss(state.currentBoss);
        renderPhases(state.currentBoss);
        showStatus(`Rerolled Phase ${idx + 1} independently (other phases preserved).`, "info");
      });
    });
  }

  function renderArena(arena) {
    openDrawerFor("arenaGenSection");
    if (!arena) return;
    state.currentArena = arena;
    ARENA_VIEW.renderArenaPreview(el("arenaPreviewCanvas"), arena);
    el("arenaDetailsGrid").innerHTML = [
      tileCell("Arena Name", arena.name),
      tileCell("Environment", arena.environment),
      tileCell("Arena Theme", arena.theme),
      tileCell("Terrain Characteristics", arena.terrainCharacteristics),
      tileCell("Visual Atmosphere", arena.visualAtmosphere),
      tileCell("Environmental Hazards", arena.environmentalHazards),
      tileCell("Interactive Objects", arena.interactiveObjects),
      tileCell("Arena Special Mechanic", arena.specialMechanic),
      tileCell("Background Lore", arena.backgroundLore),
      tileCell("Entrance Description", arena.entranceDescription),
    ].join("");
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

  function renderBoss(boss, opts) {
    revealMainResults();
    if (!boss) return;
    const preserveArt = Boolean(opts && opts.preserveArt);
    state.currentBoss = boss;
    STORE.saveCurrentBoss(boss);

    const rar = boss.rarity;
    const rnk = boss.rank;
    el("bossGenSection").style.setProperty("--rarity-border", rar.border || rar.color);

    el("bossTitleHeading").textContent = boss.name;
    el("bossSubtitle").textContent = `${boss.title} — ${boss.bossType} (${boss.species})`;

    const rBadge = el("rarityBadge");
    rBadge.textContent = rar.name.toUpperCase();
    rBadge.style.color = rar.color;
    rBadge.style.borderColor = rar.border || rar.color;
    rBadge.style.backgroundColor = rar.badgeBg || "#1A1228";

    const rkBadge = el("rankBadge");
    rkBadge.textContent = rnk.name.toUpperCase();
    rkBadge.style.color = rnk.color || "#F5D76E";

    const eBadge = el("elementBadge");
    eBadge.textContent = boss.element.toUpperCase();
    eBadge.style.color = boss.elementColor;
    eBadge.style.borderColor = boss.elementColor;

    el("levelBadge").textContent = `LV. ${boss.level}`;
    el("bossIdBadge").textContent = boss.id;

    el("bossStatsBar").innerHTML = `
      <div class="stat-pill"><span>HP</span><strong>${boss.stats.hp.toLocaleString()}</strong></div>
      <div class="stat-pill"><span>DEFENSE</span><strong>${boss.stats.defense}</strong></div>
      <div class="stat-pill"><span>SPEED</span><strong>${boss.stats.speed}</strong></div>
      <div class="stat-pill"><span>POWER</span><strong>${boss.stats.power}</strong></div>
    `;

    el("bossIdentityBody").innerHTML = [
      kvRow("Boss Name & Title", `${boss.name} — ${boss.title}`),
      kvRow("Boss Type & Classification", `${boss.bossType} · ${boss.classification}`),
      kvRow("Species & Size", `${boss.species} (${boss.sizeCategory})`),
      kvRow("Personality", boss.personality),
      kvRow("Appearance", boss.appearance),
      kvRow("Origin", boss.origin),
      kvRow("Backstory", boss.backstory),
      kvRow("Motivation", boss.motivation),
      kvRow("Habitat", boss.habitat),
    ].join("");

    el("bossTraitsBody").innerHTML = [
      kvRow("Signature Ability", boss.signatureAbility),
      kvRow("Weaknesses", boss.weaknesses),
      kvRow("Resistances", boss.resistances),
      kvRow("Special Traits", (boss.specialTraits || []).join(" · ")),
      kvRow("Loot / Rewards", boss.lootRewards),
    ].join("");

    renderAbilities(boss);
    renderPhases(boss);
    updatePromptForMode(preserveArt);
    renderBossCardPreview();
  }

  function renderBossCardPreview() {
    const host = el("bossCardPreview");
    const b = state.currentBoss;
    if (!host || !b) return;
    host.style.borderColor = b.rarity.border || b.rarity.color;
    host.innerHTML = `
      <div class="pcard-top">
        <span class="pcard-id">BOSS RNG // ${escapeHtml(b.id)} &middot; LV. ${b.level}</span>
        <div class="pcard-pills">
          <span class="mini-badge" style="color:${escapeHtml(b.rarity.color)};border-color:${escapeHtml(b.rarity.color)}">${escapeHtml(b.rarity.name.toUpperCase())}</span>
          <span class="mini-badge rank-mini">${escapeHtml(b.rank.name.toUpperCase())}</span>
        </div>
      </div>
      <h3 class="pcard-title">${escapeHtml(b.name)}</h3>
      <p class="pcard-sub">${escapeHtml(b.title)} &middot; ${escapeHtml(b.bossType)} &middot; <span style="color:${escapeHtml(b.elementColor)}">${escapeHtml(b.element)}</span></p>
      <div class="pcard-body">
        <div class="pcard-art-col">
          <img src="${escapeHtml(state.currentArtSrc)}" alt="${escapeHtml(b.name)} artwork" class="pcard-art-img" />
          <div class="pcard-meta-mini">
            <div><strong>Species:</strong> ${escapeHtml(b.species)}</div>
            <div><strong>Size:</strong> ${escapeHtml(b.sizeCategory)}</div>
            <div><strong>Phases:</strong> ${(b.phases || []).length} Phase(s)</div>
          </div>
        </div>
        <div class="pcard-info-col">
          <div class="rpg-stats-row rpg-stats-mini">
            <div class="stat-pill"><span>HP</span><strong>${b.stats.hp.toLocaleString()}</strong></div>
            <div class="stat-pill"><span>DEF</span><strong>${b.stats.defense}</strong></div>
            <div class="stat-pill"><span>SPD</span><strong>${b.stats.speed}</strong></div>
            <div class="stat-pill"><span>PWR</span><strong>${b.stats.power}</strong></div>
          </div>
          <div class="pcard-facts">
            <div><strong>Signature Ability:</strong> ${escapeHtml(b.signatureAbility)}</div>
            <div><strong>Weaknesses:</strong> ${escapeHtml(b.weaknesses)}</div>
            <div><strong>Resistances:</strong> ${escapeHtml(b.resistances)}</div>
            <div><strong>Loot:</strong> ${escapeHtml(b.lootRewards)}</div>
          </div>
          <p class="pcard-lore">${escapeHtml(b.backstory)}</p>
        </div>
      </div>
      <div class="pcard-footer">RNGHUB &diams; BOSS RNG v1.0.0 &diams; CONTZ104 &middot; STARLESS STUDIO</div>
    `;
  }

  function renderEncounter(enc) {
    openDrawerFor("encounterGenSection");
    if (!enc) return;
    state.currentEncounter = enc;
    renderArena(enc.arena);
    const phasesTxt = enc.boss.phases.map((p) => `${p.phaseName} (${p.difficultyModifier})`).join(" → ");
    el("encounterContainer").innerHTML = `
      <div class="special-card" style="border-color:${escapeHtml(enc.rarity.color)}">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(enc.difficultyPreset.toUpperCase())} PRESET</span>
          <span class="mini-badge" style="color:${escapeHtml(enc.rarity.color)};border-color:${escapeHtml(enc.rarity.color)}">${escapeHtml(enc.rarity.name.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(enc.id)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(enc.name)}</h3>
        <p class="phase-desc">${escapeHtml(enc.encounterIntro)}</p>
        <div class="telemetry-grid">
          ${tileCell("Difficulty Rating", `${enc.difficultyRating} — ${enc.difficultyDescription}`)}
          ${tileCell("Scaled Boss Stats", `HP ${enc.boss.stats.hp.toLocaleString()} | DEF ${enc.boss.stats.defense} | SPD ${enc.boss.stats.speed} | PWR ${enc.boss.stats.power}`)}
          ${tileCell("Battle Conditions", enc.battleConditions)}
          ${tileCell("Encounter Phases", phasesTxt)}
          ${tileCell("Arena & Mechanic", `${enc.arena.name}: ${enc.arena.specialMechanic}`)}
          ${tileCell("Victory Conditions", enc.victoryConditions)}
          ${tileCell("Defeat Outcome", enc.defeatOutcome)}
          ${tileCell("Rewards", enc.rewards)}
          ${tileCell("Post-Battle Story Event", enc.postBattleStory)}
        </div>
      </div>
    `;
  }

  function renderEvolution(evo) {
    openDrawerFor("evolutionSection");
    if (!evo) return;
    state.currentEvolution = evo;
    el("evolutionContainer").innerHTML = `
      <div class="special-card" style="border-color:${escapeHtml(evo.rarity.color)}">
        <div class="card-badge-row">
          <span class="mini-badge">ORIGINAL PRESERVED: ${escapeHtml(evo.originalBoss.name)}</span>
          <span class="mini-badge" style="color:${escapeHtml(evo.rarity.color)};border-color:${escapeHtml(evo.rarity.color)}">${escapeHtml(evo.rarity.name.toUpperCase())}</span>
          <span class="mini-badge rank-mini">${escapeHtml(evo.rank.name.toUpperCase())}</span>
        </div>
        <h3 class="special-title">${escapeHtml(evo.evolvedName)} — ${escapeHtml(evo.newTitle)}</h3>
        <div class="telemetry-grid">
          ${tileCell("New Elemental Affinity", evo.newElement)}
          ${tileCell("Updated Stats", `HP ${evo.updatedStats.hp.toLocaleString()} | DEF ${evo.updatedStats.defense} | SPD ${evo.updatedStats.speed} | PWR ${evo.updatedStats.power}`)}
          ${tileCell("New Appearance", evo.newAppearance)}
          ${tileCell("Enhanced Abilities", evo.enhancedAbilities.map((a) => `${a.name} (${a.category})`).join(" · "))}
          ${tileCell("New Battle Phase", `${evo.newPhase.phaseName} — ${evo.newPhase.specialMechanic}`)}
          ${tileCell("Evolution Lore", evo.evolutionLore)}
        </div>
      </div>
    `;
  }

  function renderRelationship(rel) {
    openDrawerFor("relationshipSection");
    if (!rel) return;
    state.currentRelationship = rel;
    el("relationshipContainer").innerHTML = `
      <div class="special-card">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(rel.relationshipType.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(rel.id)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(rel.bossA.name)} &harr; ${escapeHtml(rel.bossB.name)}</h3>
        <div class="telemetry-grid">
          ${tileCell("Connected Boss A", `${rel.bossA.name} (${rel.bossA.bossType} · ${rel.bossA.element})`)}
          ${tileCell("Connected Boss B", `${rel.bossB.name} (${rel.bossB.bossType} · ${rel.bossB.element})`)}
          ${tileCell("Shared History", rel.sharedHistory)}
          ${tileCell("Conflict", rel.conflict)}
          ${tileCell("Connection Lore", rel.connectionLore)}
        </div>
      </div>
    `;
  }

  function renderComparison(bA, bB) {
    openDrawerFor("comparisonSection");
    const host = el("comparisonContainer");
    if (!host || !bA || !bB) return;
    state.compareA = bA;
    state.compareB = bB;
    const res = CMP.compareBosses(bA, bB);
    if (!res) return;

    const sim = res.similarities.map((x) => `<li>${escapeHtml(x)}</li>`).join("");
    const dif = res.differences.map((x) => `<li>${escapeHtml(x)}</li>`).join("");
    host.innerHTML = `
      <div class="cmp-table-wrap">
        <table class="cmp-table">
          <thead>
            <tr>
              <th>ATTRIBUTE</th>
              <th>SLOT A: ${escapeHtml(bA.name)}</th>
              <th>SLOT B: ${escapeHtml(bB.name)}</th>
            </tr>
          </thead>
          <tbody>
            ${res.rows.map((r) => `<tr><td class="cmp-attr">${escapeHtml(r.label)}</td><td>${escapeHtml(r.a)}</td><td>${escapeHtml(r.b)}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div class="sys-lists-grid">
        <div class="cmp-summary"><strong>Similarities:</strong><ul>${sim}</ul></div>
        <div class="cmp-summary"><strong>Differences:</strong><ul>${dif}</ul></div>
      </div>
      <p class="cmp-note">${escapeHtml(res.note)}</p>
    `;
  }

  function renderBatch(list) {
    el("batchPanel").classList.remove("hidden");
    const host = el("batchList");
    host.innerHTML = list
      .map(
        (b, idx) => `
        <article class="hall-card" style="border-color:${escapeHtml(b.rarity.color)}55">
          <div class="card-badge-row">
            <span class="mini-badge" style="color:${escapeHtml(b.rarity.color)};border-color:${escapeHtml(b.rarity.color)}">${escapeHtml(b.rarity.name)}</span>
            <span class="mini-badge rank-mini">${escapeHtml(b.rank.name)}</span>
          </div>
          <h4 class="hall-card-name">${escapeHtml(b.name)}</h4>
          <p class="hall-card-sub">${escapeHtml(b.bossType)} &middot; ${escapeHtml(b.element)} &middot; Lv. ${b.level}</p>
          <div class="hall-card-actions">
            <button type="button" class="btn btn-xs btn-primary" data-batch-act="open" data-idx="${idx}">OPEN</button>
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
        const b = list[idx];
        if (!b) return;
        if (act === "open") renderBoss(b);
        else if (act === "save") handleSaveEntry("bosses", b);
        else if (act === "compare") {
          renderComparison(state.currentBoss || list[0], b);
          el("comparisonSection").scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  function getHallFilters() {
    return {
      search: (el("hallSearch") && el("hallSearch").value) || "",
      bossType: (el("hallTypeFilter") && el("hallTypeFilter").value) || "All",
      rarity: (el("hallRarityFilter") && el("hallRarityFilter").value) || "All",
      rank: (el("hallRankFilter") && el("hallRankFilter").value) || "All",
      sort: (el("hallSort") && el("hallSort").value) || "newest",
      favouritesOnly: Boolean(el("hallFavOnly") && el("hallFavOnly").checked),
    };
  }

  function refreshHall() {
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-tab") === state.activeTab);
    });
    HALL.renderHallTab(el("hallList"), el("hallCountBadge"), state.activeTab, getHallFilters(), {
      onOpen(tab, entry) {
        if (tab === "bosses") {
          renderBoss(entry);
          el("bossGenSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "encounters") {
          renderEncounter(entry);
          el("encounterGenSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "evolutions") {
          renderEvolution(entry);
          el("evolutionSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "relationships") {
          renderRelationship(entry);
          el("relationshipSection").scrollIntoView({ behavior: "smooth" });
        }
        showStatus(`Loaded "${entry.name}" from Hall of Legends.`, "info");
      },
      onCompare(boss) {
        renderComparison(state.currentBoss || GEN.generateBoss(), boss);
        el("comparisonSection").scrollIntoView({ behavior: "smooth" });
        showStatus(`Loaded "${boss.name}" into Comparison Slot B.`, "info");
      },
      onToggleFav(tab, id) {
        const next = STORE.toggleFavourite(tab, id);
        refreshHall();
        showStatus(next ? "Starred in Hall of Legends (★)." : "Removed Favourite star.", "info");
      },
      onDelete(tab, id) {
        STORE.deleteFromCollection(tab, id);
        refreshHall();
        updateDashboardCounts();
        showStatus("Entry removed from Hall of Legends.", "warn");
      },
    });
    updateDashboardCounts();
  }

  function handleSaveEntry(tab, entry) {
    if (!entry) return showStatus("Generate an entry first before saving.", "warn");
    const res = STORE.saveToCollection(tab, entry);
    if (res.ok) {
      refreshHall();
      showStatus(`Saved "${entry.name}" to Hall of Legends!`, "success");
    } else if (res.reason === "duplicate") {
      showStatus(`"${entry.name}" is already recorded in Hall of Legends.`, "info");
    } else {
      showStatus("Unable to save (storage limit reached).", "warn");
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
        if (b1) { b1.disabled = false; b1.textContent = "GENERATE ARTWORK"; }
        if (b2) { b2.disabled = false; b2.textContent = "REGENERATE ARTWORK"; }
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
    const mode = (el("aiSubjectSelect") && el("aiSubjectSelect").value) || "boss";
    const rem = IMG.getCooldownRemaining();
    if (rem > 0) {
      showStatus(`Pollinations.ai free cooldown active: please wait ${rem}s.`, "warn");
      return;
    }
    const prompt = IMG.buildPrompt(state.currentBoss, state.currentArena, mode);
    el("artPromptText").value = prompt;
    const url = IMG.generateAiImageUrl(prompt);
    IMG.markCooldownNow();
    startCooldownTicker();

    el("artStatusText").textContent = "Generating AI pixel artwork... (boss & arena data unchanged)";
    showStatus("Requesting free AI artwork...", "info");

    const loader = new window.Image();
    loader.onload = () => {
      setDisplayedArt(url, "ai", `AI artwork ready (${mode === "arena" ? "Boss Arena" : "Boss Form"}).`);
      showStatus("AI pixel artwork generated!", "success");
    };
    loader.onerror = () => {
      if (state.currentArtMode !== "uploaded") {
        setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "AI server busy — default placeholder kept. Copy prompt or upload your own image.");
      }
      showStatus("Free AI image server unavailable. Boss profile untouched.", "warn");
    };
    loader.src = url;
  }

  async function handleExportBossPng(allowFallback) {
    if (!state.currentBoss) return;
    showStatus("Rendering 900x1280 PNG Boss Profile Card...", "info");
    const src = allowFallback ? IMG.DEFAULT_PLACEHOLDER : state.currentArtSrc;
    const res = await EXP.exportBossCardPng(state.currentBoss, src, { allowPlaceholderFallback: Boolean(allowFallback) });
    if (res.ok) {
      el("corsFallbackBox").classList.add("hidden");
      showStatus("Boss Profile Card PNG downloaded!", "success");
    } else if (res.corsBlocked) {
      el("corsFallbackBox").classList.remove("hidden");
      showStatus(res.message, "warn");
    } else {
      showStatus(res.message || "PNG export failed.", "warn");
    }
  }

  function bindEvents() {
    const rollBoss = (ignoreLocks) => {
      const cfg = readSettingsFromUI();
      const b = GEN.generateBoss(
        { typeFilter: cfg.typeFilter, elementFilter: cfg.elementFilter },
        ignoreLocks ? {} : cfg.locks,
        state.currentBoss
      );
      renderBoss(b);
      showStatus(`Summoned ${b.rarity.name} ${b.bossType}: "${b.name}" (${b.rank.name}).`, "success");
    };

    // Dashboard CTAs
    el("btnHeroBoss").addEventListener("click", () => {
      rollBoss(false);
      el("bossGenSection").scrollIntoView({ behavior: "smooth" });
    });
    if (el("btnHeroEncounter")) el("btnHeroEncounter").addEventListener("click", () => {
      const preset = el("difficultyPresetSelect").value;
      renderEncounter(GEN.generateEncounter(preset, state.currentBoss));
      el("encounterGenSection").scrollIntoView({ behavior: "smooth" });
      showStatus(`Assembled ${preset} Boss Encounter!`, "success");
    });
    if (el("btnHeroArena")) el("btnHeroArena").addEventListener("click", () => {
      renderArena(GEN.generateArena(state.currentBoss && state.currentBoss._elemObj));
      el("arenaGenSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Generated a new Boss Arena!", "success");
    });

    // Boss Generator
    el("btnGenerateBoss").addEventListener("click", () => rollBoss(false));
    el("btnRerollBoss").addEventListener("click", () => rollBoss(true));
    el("btnGenerateBatch").addEventListener("click", () => {
      const cfg = readSettingsFromUI();
      const list = GEN.generateBossBatch(cfg.batchCount, { typeFilter: cfg.typeFilter, elementFilter: cfg.elementFilter }, cfg.locks, state.currentBoss);
      renderBatch(list);
      showStatus(`Generated ${list.length} Bosses!`, "success");
    });
    el("btnClearBatch").addEventListener("click", () => el("batchPanel").classList.add("hidden"));
    el("btnSaveBoss").addEventListener("click", () => handleSaveEntry("bosses", state.currentBoss));
    el("btnCardSaveHall").addEventListener("click", () => handleSaveEntry("bosses", state.currentBoss));
    el("btnCopyBoss").addEventListener("click", () => {
      const b = state.currentBoss;
      if (!b) return;
      copyText(
        `=== BOSS RNG (${b.id}) ===\n${b.name} — ${b.title}\n${b.bossType} | ${b.species} | ${b.rarity.name} | ${b.rank.name} | Lv.${b.level} | ${b.element}\nStats: HP ${b.stats.hp}, DEF ${b.stats.defense}, SPD ${b.stats.speed}, PWR ${b.stats.power}\nSignature: ${b.signatureAbility}\nWeaknesses: ${b.weaknesses} | Resistances: ${b.resistances}\nHabitat: ${b.habitat}\nLoot: ${b.lootRewards}\nBackstory: ${b.backstory}`,
        "Boss profile copied!"
      );
    });
    el("btnResetBoss").addEventListener("click", () => {
      el("bossTypeFilter").value = "Any";
      el("bossElementFilter").value = "Any";
      el("batchCount").value = "3";
      ["lockBossType", "lockSpecies", "lockElement", "lockRarity", "lockRank", "lockHabitat"].forEach((id) => {
        if (el(id)) el(id).checked = false;
      });
      el("batchPanel").classList.add("hidden");
      readSettingsFromUI();
      rollBoss(true);
      showStatus("Boss Generator reset.", "info");
    });

    // Individual Section Rerolls
    [
      ["btnRandIdentity", "identity", "Identity"],
      ["btnRandStats", "stats", "RPG Stats"],
      ["btnRandLore", "lore", "Appearance & Lore"],
      ["btnRandTraits", "traits", "Weaknesses & Traits"],
      ["btnRandLoot", "loot", "Abilities & Loot"],
      ["btnRandHabitat", "habitat", "Habitat"],
    ].forEach(([id, key, label]) => {
      el(id).addEventListener("click", () => {
        const cfg = readSettingsFromUI();
        const upd = GEN.randomizeBossSection(state.currentBoss, key, cfg.locks, {
          typeFilter: cfg.typeFilter,
          elementFilter: cfg.elementFilter,
        });
        renderBoss(upd, { preserveArt: true });
        showStatus(`Rerolled ${label} section (locked sections preserved).`, "info");
      });
    });

    // Abilities
    el("btnAddSingleAbility").addEventListener("click", () => {
      if (!state.currentBoss) return;
      const cat = el("abilityCategoryFilter").value;
      const ab = GEN.generateAbility(state.currentBoss._elemObj, cat);
      state.currentBoss.abilities.unshift(ab);
      if (state.currentBoss.abilities.length > 6) state.currentBoss.abilities.length = 6;
      STORE.saveCurrentBoss(state.currentBoss);
      renderAbilities(state.currentBoss);
      showStatus(`Added ${ab.category} ability: "${ab.name}".`, "success");
    });
    el("btnRerollAllAbilities").addEventListener("click", () => {
      if (!state.currentBoss) return;
      state.currentBoss.abilities = GEN.generateAbilitiesForBoss(state.currentBoss.rank, state.currentBoss._elemObj);
      state.currentBoss.signatureAbility = state.currentBoss.abilities[0].name;
      STORE.saveCurrentBoss(state.currentBoss);
      renderBoss(state.currentBoss, { preserveArt: true });
      showStatus("Rerolled full boss ability kit!", "info");
    });

    // Phases
    el("btnGeneratePhases").addEventListener("click", () => {
      if (!state.currentBoss) return;
      const count = Number(el("phaseCountSelect").value || 3);
      state.currentBoss.phases = GEN.generatePhases(count, state.currentBoss._elemObj, state.currentBoss.name);
      STORE.saveCurrentBoss(state.currentBoss);
      renderPhases(state.currentBoss);
      renderBossCardPreview();
      showStatus(`Generated ${count}-phase battle sequence!`, "success");
    });

    // Arena
    el("btnGenerateArena").addEventListener("click", () => {
      renderArena(GEN.generateArena(state.currentBoss && state.currentBoss._elemObj));
      updatePromptForMode(true);
      showStatus("Generated a new conceptual Boss Arena!", "success");
    });
    el("btnArtForArena").addEventListener("click", () => {
      el("aiSubjectSelect").value = "arena";
      updatePromptForMode(true);
      el("aiSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Switched AI Art prompt to Boss Arena mode.", "info");
    });

    // Encounter
    el("btnGenerateEncounter").addEventListener("click", () => {
      const preset = el("difficultyPresetSelect").value;
      readSettingsFromUI();
      renderEncounter(GEN.generateEncounter(preset, state.currentBoss));
      showStatus(`Generated ${preset} Boss Encounter!`, "success");
    });
    el("btnSaveEncounter").addEventListener("click", () => handleSaveEntry("encounters", state.currentEncounter));
    el("btnExportEncounterPng").addEventListener("click", async () => {
      if (!state.currentEncounter) return showStatus("Generate a Boss Encounter first.", "warn");
      const res = await EXP.exportEncounterReportPng(state.currentEncounter);
      showStatus(res.ok ? "Encounter Report PNG downloaded!" : res.message, res.ok ? "success" : "warn");
    });
    el("btnCopyEncounter").addEventListener("click", () => {
      const e = state.currentEncounter;
      if (!e) return showStatus("Generate an encounter first.", "warn");
      copyText(
        `=== ENCOUNTER REPORT (${e.id}) ===\n${e.name} [${e.difficultyPreset}]\nIntro: ${e.encounterIntro}\nConditions: ${e.battleConditions}\nVictory: ${e.victoryConditions}\nRewards: ${e.rewards}\nPost-Battle: ${e.postBattleStory}`,
        "Encounter Report copied!"
      );
    });

    // Evolution & Relationship
    el("btnGenerateEvolution").addEventListener("click", () => {
      renderEvolution(GEN.generateEvolution(state.currentBoss));
      showStatus("Generated Evolved Boss form (original boss profile preserved).", "success");
    });
    el("btnSaveEvolution").addEventListener("click", () => handleSaveEntry("evolutions", state.currentEvolution));
    el("btnGenerateRelationship").addEventListener("click", () => {
      renderRelationship(GEN.generateRelationship(state.currentBoss));
      showStatus("Generated Boss Relationship chronicle!", "success");
    });
    el("btnSaveRelationship").addEventListener("click", () => handleSaveEntry("relationships", state.currentRelationship));

    // AI Image Controls
    el("aiSubjectSelect").addEventListener("change", () => updatePromptForMode(true));
    el("btnGenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnRegenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnUploadArt").addEventListener("click", () => el("uploadArtInput").click());
    el("uploadArtInput").addEventListener("change", async (evt) => {
      const file = evt.target.files && evt.target.files[0];
      evt.target.value = "";
      if (!file || !state.currentBoss) return;
      try {
        const dataUrl = await IMG.compressUploadedFile(file);
        STORE.saveUpload(state.currentBoss.id, { mode: "uploaded", src: dataUrl });
        setDisplayedArt(dataUrl, "uploaded", "Uploaded & compressed local artwork.");
        updateUploadQuotaUI();
        showStatus("Local artwork uploaded and saved!", "success");
      } catch (err) {
        showStatus(err.message || "Upload failed.", "warn");
      }
    });
    el("btnRestoreDefaultArt").addEventListener("click", () => {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Restored default pixel-art boss placeholder.");
      showStatus("Default placeholder restored.", "info");
    });
    el("btnRemoveUpload").addEventListener("click", () => {
      if (!state.currentBoss) return;
      STORE.removeUpload(state.currentBoss.id);
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Removed saved local upload.");
      updateUploadQuotaUI();
      showStatus("Saved local upload removed.", "info");
    });
    el("btnCopyPrompt").addEventListener("click", () =>
      copyText(el("artPromptText").value, "AI prompt copied!")
    );

    // Export & CORS
    el("btnExportBossPng").addEventListener("click", () => handleExportBossPng(false));
    el("btnExportPdf").addEventListener("click", () => EXP.printPdf());
    el("btnCorsUsePdf").addEventListener("click", () => EXP.printPdf());
    el("btnCorsUsePlaceholder").addEventListener("click", () => handleExportBossPng(true));

    // Hall of Legends Tabs & Filters
    ["tabBosses", "tabEncounters", "tabEvolutions", "tabRelationships"].forEach((id) => {
      el(id).addEventListener("click", () => {
        state.activeTab = el(id).getAttribute("data-tab");
        readSettingsFromUI();
        refreshHall();
      });
    });
    ["hallSearch", "hallTypeFilter", "hallRarityFilter", "hallRankFilter", "hallSort", "hallFavOnly"].forEach((id) => {
      const node = el(id);
      if (!node) return;
      const ev = node.tagName === "INPUT" && node.type === "search" ? "input" : "change";
      node.addEventListener(ev, refreshHall);
    });
    el("btnClearHallTab").addEventListener("click", () => {
      if (STORE.getCollection(state.activeTab).length === 0) {
        showStatus("This Hall of Legends tab is already empty.", "info");
        return;
      }
      const ok = typeof window.confirm === "function"
        ? window.confirm(`Clear ALL records in the "${state.activeTab.toUpperCase()}" tab?`)
        : true;
      if (!ok) return;
      STORE.clearCollection(state.activeTab);
      refreshHall();
      showStatus("Hall of Legends tab cleared.", "warn");
    });

    // Comparison
    el("btnCompareSaved").addEventListener("click", () => {
      const saved = STORE.getCollection("bosses");
      if (saved.length < 2) {
        showStatus("Save at least 2 Bosses in Hall of Legends first (or use CURRENT VS RANDOM).", "warn");
        return;
      }
      renderComparison(saved[0], saved[1]);
      showStatus("Comparing your two most recently saved Bosses.", "info");
    });
    el("btnCompareCurrentRandom").addEventListener("click", () => {
      renderComparison(state.currentBoss || GEN.generateBoss(), GEN.generateBoss());
      showStatus("Comparing active boss against a newly summoned rival.", "info");
    });
    el("btnSwapCompare").addEventListener("click", () => {
      if (!state.compareA || !state.compareB) return showStatus("Generate a comparison first.", "warn");
      renderComparison(state.compareB, state.compareA);
      showStatus("Swapped Slot A and Slot B.", "info");
    });
  }

  function init() {
    populateDropdowns();
    bindEvents();
    bindDrawerLinks();
    refreshHall();
    updateUploadQuotaUI();
    startCooldownTicker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
