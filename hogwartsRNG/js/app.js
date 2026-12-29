/**
 * HOGWARTS RNG — Main Magical Student Terminal UI Controller
 * Coordinates all 9 navigation sections, Complete Wizard Profile (with partial rerolls),
 * House Sorting + All 4 Houses viewer, Wand (partial rerolls + comparison), Patronus,
 * Spells (multi + search/filter + comparison), Magical Creatures (search/filter + comparison),
 * School Life & Year Summary, Wizard Archive (JSON export/import validation),
 * AI Pixel-Art Image Generator, 5 PNG Card Exports, PDF Print & Persistent Settings.
 */
(function (window, document) {
  "use strict";

  const DATA = window.HogwartsData;
  const GEN = window.HogwartsGenerator;
  const ARC = window.HogwartsArchive;
  const IMG = window.HogwartsImageGenerator;
  const EXP = window.HogwartsExport;

  const state = {
    complete: null,
    activeHouse: null,
    activeWand: null,
    compareWandB: null,
    activePatronus: null,
    activeSpell: null,
    spellBatch: [],
    compareSpellB: null,
    activeCreature: null,
    compareCreatureB: null,
    activeSchoolLife: null,
    artSrc: IMG.DEFAULT_PLACEHOLDER,
    artMode: "placeholder",
    settings: ARC.getSettings(),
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

  function playChime(freq) {
    if (!state.settings || !state.settings.soundEffects) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq || 528;
      gain.gain.value = 0.04;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.12);
    } catch (_err) {
      // ignore audio restrictions
    }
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

  function applySettingsToDOM() {
    const s = state.settings;
    document.body.dataset.theme = s.theme || "castle-midnight";
    document.body.classList.toggle("no-anim", !s.animations || s.reduceMotion);
    el("setSoundToggle").checked = Boolean(s.soundEffects);
    el("setAnimToggle").checked = Boolean(s.animations);
    el("setReduceMotionToggle").checked = Boolean(s.reduceMotion);
    el("setThemeSelect").value = s.theme || "castle-midnight";
  }

  function populateDropdowns() {
    const opts = (list, key) =>
      list.map((x) => {
        const val = typeof x === "string" ? x : x[key || "name"];
        return `<option value="${escapeHtml(val)}">${escapeHtml(val)}</option>`;
      }).join("");

    el("wizardHeritageFilter").innerHTML = '<option value="Any">Any Magical Heritage</option>' + opts(DATA.HERITAGES);
    el("wizardRankFilter").innerHTML = '<option value="Any">Any Student Rank</option>' + opts(DATA.STUDENT_RANKS);
    el("wandWoodFilter").innerHTML = '<option value="Any">Any Wand Wood (12)</option>' + opts(DATA.WAND_WOODS);
    el("wandCoreFilter").innerHTML = '<option value="Any">Any Wand Core (7)</option>' + opts(DATA.WAND_CORES);
    el("patronusAnimalFilter").innerHTML = '<option value="Any">Any Guardian Animal (12)</option>' + opts(DATA.PATRONUS_ANIMALS);
    el("spellCategoryFilter").innerHTML = '<option value="Any">Any Spell Category (9)</option>' + opts(DATA.SPELL_CATEGORIES);
    el("spellColFilter").innerHTML = '<option value="All">All Categories</option>' + opts(DATA.SPELL_CATEGORIES);
    el("creatureCategoryFilter").innerHTML = '<option value="Any">Any Creature Category (6)</option>' + opts(DATA.CREATURE_CATEGORIES);
    el("creatureColFilter").innerHTML = '<option value="All">All Categories</option>' + opts(DATA.CREATURE_CATEGORIES);
  }

  function updateUploadQuotaUI() {
    el("uploadQuotaText").textContent = `${ARC.getUploadCount()} / ${ARC.MAX_UPLOADS}`;
  }

  function setDisplayedArt(src, mode, statusMsg) {
    state.artSrc = src || IMG.DEFAULT_PLACEHOLDER;
    state.artMode = mode || "placeholder";
    el("wizardArtImg").src = state.artSrc;
    const labels = { placeholder: "PLACEHOLDER", ai: "AI PIXEL ART", uploaded: "LOCAL UPLOAD" };
    el("artModeBadge").textContent = labels[state.artMode] || "PLACEHOLDER";
    if (statusMsg) el("artStatusText").textContent = statusMsg;
    const hasSaved = Boolean(state.complete && ARC.getUpload(state.complete.id));
    el("btnRemoveUpload").classList.toggle("hidden", !hasSaved);
    renderPrintableSheet();
  }

  function syncArtPrompt(preserveArt) {
    const mode = el("aiSubjectSelect").value || "wizard";
    el("artPromptText").value = IMG.buildPrompt(state.complete, mode);
    el("corsFallbackBox").classList.add("hidden");
    const saved = mode === "wizard" && state.complete ? ARC.getUpload(state.complete.id) : null;
    if (saved && saved.src) {
      setDisplayedArt(saved.src, "uploaded", "Loaded saved local wizard artwork.");
    } else if (!preserveArt) {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Showing default pixel-art magical student placeholder.");
    }
    updateUploadQuotaUI();
  }

  // Dashboard Recent Profiles
  function renderRecentProfiles() {
    const list = ARC.getRecentProfiles();
    const host = el("recentProfilesGrid");
    if (!list.length) {
      host.innerHTML = '<div class="empty-state">No recently generated wizards yet. Press <strong>GENERATE COMPLETE WIZARD</strong> to begin!</div>';
      return;
    }
    host.innerHTML = list
      .map(
        (p, idx) => `
      <article class="mini-card" style="border-color:${escapeHtml((p.house && p.house.primaryHex) || "#D4AF37")}">
        <div class="card-badge-row">
          <span class="mini-badge" style="color:${escapeHtml((p.house && p.house.primaryHex) || "#F5D76E")}">${escapeHtml((p.house && p.house.assignedHouse) || "Wizard")}</span>
          <span class="mini-badge">${escapeHtml(p.id)}</span>
        </div>
        <h4 class="mini-card-title">${escapeHtml((p.wizard && p.wizard.fullName) || p.name)}</h4>
        <p class="mini-card-sub">${escapeHtml((p.wand && p.wand.wandName) || "")}</p>
        <button type="button" class="btn btn-xs btn-primary" data-recent-idx="${idx}">OPEN PROFILE</button>
      </article>
    `
      )
      .join("");

    host.querySelectorAll("button[data-recent-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const p = list[Number(btn.getAttribute("data-recent-idx"))];
        if (p) {
          loadCompleteProfile(p, false);
          el("wizardSection").scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  // Complete Wizard Profile + Student Profile + School Life
  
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

  function renderCompleteWizardView() {
    revealMainResults();
    const c = state.complete;
    if (!c) return;
    const w = c.wizard;
    const h = c.house;
    const wnd = c.wand;
    const pat = c.patronus;
    const spl = c.spell;
    const crt = c.creature;
    const sch = c.schoolLife;

    el("wizardSection").style.setProperty("--house-accent", h.primaryHex || "#D4AF37");
    el("completeWizardName").textContent = w.fullName;
    el("completeWizardSub").textContent = `"${w.alias}" — ${h.assignedHouse} · ${w.studentRank} · ${w.heritage}`;
    el("completeHouseBadge").textContent = h.assignedHouse.toUpperCase();
    el("completeHouseBadge").style.color = h.primaryHex;
    el("completeHouseBadge").style.borderColor = h.primaryHex;
    el("completeRankBadge").textContent = w.studentRank.toUpperCase();
    el("completeRarityBadge").textContent = w.rarity.name.toUpperCase();
    el("completeRarityBadge").style.color = w.rarity.color;
    el("completeIdBadge").textContent = c.id;

    el("studentProfileBody").innerHTML = [
      kvRow("Full Name & Alias", `${w.fullName} ("${w.alias}")`),
      kvRow("Age, Gender & Birth Month", `Age ${w.age} · ${w.gender} · Born in ${w.birthMonth}`),
      kvRow("Magical Heritage & Bloodline", `${w.heritage} — ${w.bloodlineClassification}`),
      kvRow("Personality", `${w.personality} (Strength: ${w.personalityStrength} | Weakness: ${w.personalityWeakness})`),
      kvRow("Favourite / Least Subject", `${w.favouriteSubject} / ${w.leastFavouriteSubject}`),
      kvRow("Magical Talent & Special Skill", `${w.magicalTalent} · ${w.specialSkill}`),
      kvRow("Reputation & Rank", `${w.studentRank} — ${w.reputation}`),
      kvRow("Personal Backstory", w.backstory),
    ].join("");

    el("completeCompanionBody").innerHTML = [
      kvRow("Sorted House", `${h.assignedHouse} (${h.colours}) — ${h.dominantTrait} & ${h.secondaryTrait}`),
      kvRow("Assigned Wand", `${wnd.wandName} (${wnd.length}, ${wnd.flexibility}) — Affinity: ${wnd.magicalAffinity}`),
      kvRow("Guardian Patronus", `${pat.patronusName} (${pat.magicalForm}) — ${pat.symbolicMeaning}`),
      kvRow("Favourite Spell", `${spl.spellName} [${spl.category}] — ${spl.magicalEffect}`),
      kvRow("Magical Creature Companion", `${crt.creatureName} (${crt.category}) — ${crt.magicalAbility}`),
      kvRow("School Life Summary", sch.yearSummary),
    ].join("");

    renderSchoolLifeCard(sch);
    renderPrintableSheet();
  }

  function renderSchoolLifeCard(sch) {
    state.activeSchoolLife = sch;
    el("schoolLifeContainer").innerHTML = `
      <div class="parchment-card">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(sch.academicYear)}</span>
          <span class="mini-badge">${escapeHtml(sch.house.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(sch.id)}</span>
        </div>
        <h4 class="sub-heading">${escapeHtml(sch.schoolEvent)} — Year Chronicle</h4>
        <p class="lore-prose">${escapeHtml(sch.yearSummary)}</p>
        <div class="telemetry-grid">
          ${tileCell("Favourite Class & Teacher", `${sch.favouriteClass} · ${sch.favouriteTeacherArchetype}`)}
          ${tileCell("Class Schedule", (sch.classSchedule || []).join(" | "))}
          ${tileCell("Club & Extracurricular", `${sch.schoolClub} — ${sch.extracurricularActivity}`)}
          ${tileCell("Magical Achievement", sch.magicalAchievement)}
          ${tileCell("Friendly Rival", sch.friendlyRival)}
          ${tileCell("Memorable Moment & Goal", `${sch.memorableMoment} | Goal: ${sch.personalGoal}`)}
        </div>
      </div>
    `;
  }

  // House Sorting Section
  function renderHouseSorting(h) {
    state.activeHouse = h;
    el("houseResultCard").innerHTML = `
      <div class="house-card" style="border-color:${escapeHtml(h.primaryHex)};background:linear-gradient(160deg,${escapeHtml(h.bgHex)} 0%,#0b0a16 100%)">
        <div class="card-badge-row">
          <span class="mini-badge" style="color:${escapeHtml(h.primaryHex)};border-color:${escapeHtml(h.primaryHex)}">${escapeHtml(h.assignedHouse.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(h.colours)}</span>
          <span class="mini-badge">${escapeHtml(h.emblemShape)}</span>
        </div>
        <h3 class="house-title" style="color:${escapeHtml(h.accentHex)}">${escapeHtml(h.assignedHouse)}</h3>
        <p class="lore-prose">${escapeHtml(h.description)}</p>
        <div class="telemetry-grid">
          ${tileCell("House Personality", h.housePersonality)}
          ${tileCell("Dominant & Secondary Trait", `${h.dominantTrait} · ${h.secondaryTrait}`)}
          ${tileCell("Strength", h.strength)}
          ${tileCell("Weakness", h.weakness)}
          ${tileCell("House Reputation", h.houseReputation)}
        </div>
      </div>
    `;

    const hist = ARC.getHouseHistory();
    el("houseHistoryList").innerHTML = hist.length
      ? hist.map((item) => `<span class="mini-badge" style="color:${escapeHtml(item.primaryHex)};border-color:${escapeHtml(item.primaryHex)}">${escapeHtml(item.assignedHouse)} (${escapeHtml(item.id)})</span>`).join("")
      : '<span class="muted-note">No sorting history yet.</span>';
  }

  function renderAllFourHouses() {
    el("allHousesGrid").innerHTML = DATA.HOUSES.map(
      (h) => `
      <article class="mini-card" style="border-color:${escapeHtml(h.primaryHex)};background:${escapeHtml(h.bgHex)}">
        <h4 class="mini-card-title" style="color:${escapeHtml(h.accentHex)}">${escapeHtml(h.name)}</h4>
        <p class="mini-card-sub">${escapeHtml(h.colours)} · ${escapeHtml(h.dominantTrait)}</p>
        <p class="muted-note">${escapeHtml(h.description)}</p>
      </article>
    `
    ).join("");
  }

  // Wand Section
  function renderWandCard(wnd) {
    state.activeWand = wnd;
    el("wandResultCard").innerHTML = `
      <div class="parchment-card" style="border-color:${escapeHtml(wnd.rarity.border)}">
        <div class="card-badge-row">
          <span class="mini-badge" style="color:${escapeHtml(wnd.rarity.color)};border-color:${escapeHtml(wnd.rarity.color)}">${escapeHtml(wnd.rarity.name.toUpperCase())}</span>
          <span class="mini-badge rank-mini">STRENGTH ${wnd.magicalStrength} / 100</span>
          <span class="mini-badge">${escapeHtml(wnd.id)}</span>
        </div>
        <h3 class="sub-heading">${escapeHtml(wnd.wandName)}</h3>
        <p class="lore-prose">${escapeHtml(wnd.description)}</p>
        <div class="telemetry-grid">
          ${tileCell("Wood Type", wnd.woodType)}
          ${tileCell("Core Type", wnd.coreType)}
          ${tileCell("Length & Flexibility", `${wnd.length} · ${wnd.flexibility}`)}
          ${tileCell("Appearance", wnd.appearance)}
          ${tileCell("Magical Affinity", wnd.magicalAffinity)}
          ${tileCell("Personality Compatibility", wnd.personalityCompatibility)}
          ${tileCell("Wand Lore", wnd.wandLore)}
        </div>
      </div>
    `;
  }

  function renderComparisonTable(containerId, cmp, labelA, labelB) {
    if (!cmp) return;
    el(containerId).innerHTML = `
      <div class="cmp-table-wrap">
        <table class="cmp-table">
          <thead><tr><th>ATTRIBUTE</th><th>${escapeHtml(labelA)}</th><th>${escapeHtml(labelB)}</th></tr></thead>
          <tbody>${cmp.rows.map((r) => `<tr><td class="cmp-attr">${escapeHtml(r.label)}</td><td>${escapeHtml(r.a)}</td><td>${escapeHtml(r.b)}</td></tr>`).join("")}</tbody>
        </table>
      </div>
      <p class="cmp-note">${escapeHtml(cmp.note)}</p>
    `;
  }

  // Patronus Section
  function renderPatronusCard(pat) {
    state.activePatronus = pat;
    el("patronusResultCard").innerHTML = `
      <div class="parchment-card" style="border-color:#38BDF8">
        <div class="card-badge-row">
          <span class="mini-badge" style="color:${escapeHtml(pat.rarity.color)};border-color:${escapeHtml(pat.rarity.color)}">${escapeHtml(pat.rarity.name.toUpperCase())}</span>
          <span class="mini-badge rank-mini">${escapeHtml(pat.elementalAssociation.toUpperCase())}</span>
          <span class="mini-badge">STRENGTH ${pat.magicalStrength} / 100</span>
          <span class="mini-badge">${escapeHtml(pat.id)}</span>
        </div>
        <h3 class="sub-heading">${escapeHtml(pat.patronusName)}</h3>
        <p class="lore-prose">${escapeHtml(pat.lore)}</p>
        <div class="telemetry-grid">
          ${tileCell("Patronus Animal & Form", `${pat.animal} — ${pat.magicalForm}`)}
          ${tileCell("Symbolic Meaning", pat.symbolicMeaning)}
          ${tileCell("Personality Connection", pat.personalityConnection)}
        </div>
      </div>
    `;
    renderPatronusCollection();
  }

  function renderPatronusCollection() {
    const saved = ARC.queryArchive({ category: "patronus" });
    el("patronusCollectionList").innerHTML = saved.length
      ? saved
          .map(
            (p) => `
          <article class="mini-card">
            <div class="card-badge-row"><span class="mini-badge">${escapeHtml(p.animal)}</span><span class="mini-badge">${escapeHtml(p.elementalAssociation)}</span></div>
            <h4 class="mini-card-title">${escapeHtml(p.patronusName)}</h4>
            <p class="muted-note">${escapeHtml(p.symbolicMeaning)}</p>
          </article>
        `
          )
          .join("")
      : '<div class="empty-state">Save a Patronus to build your Guardian Collection.</div>';
  }

  // Spell Section
  function renderSpellCard(spl) {
    state.activeSpell = spl;
    el("spellResultCard").innerHTML = `
      <div class="parchment-card" style="border-color:${escapeHtml(spl.rarity.border)}">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(spl.category.toUpperCase())}</span>
          <span class="mini-badge" style="color:${escapeHtml(spl.rarity.color)};border-color:${escapeHtml(spl.rarity.color)}">${escapeHtml(spl.rarity.name.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(spl.difficulty)}</span>
          <span class="mini-badge">${escapeHtml(spl.id)}</span>
        </div>
        <h3 class="sub-heading">${escapeHtml(spl.spellName)}</h3>
        <div class="telemetry-grid">
          ${tileCell("Magical Effect", spl.magicalEffect)}
          ${tileCell("Visual Appearance", spl.visualAppearance)}
          ${tileCell("Colour Theme & Energy", `${spl.colourTheme} · ${spl.magicalEnergyType}`)}
          ${tileCell("Required Skill Level", spl.requiredSkillLevel)}
          ${tileCell("Original Spell History", spl.spellHistory)}
        </div>
      </div>
    `;
    renderSpellCollection();
  }

  function renderSpellBatch() {
    const host = el("spellBatchList");
    if (!state.spellBatch.length) {
      host.innerHTML = "";
      return;
    }
    host.innerHTML = state.spellBatch
      .map(
        (s, idx) => `
      <article class="mini-card">
        <div class="card-badge-row"><span class="mini-badge rank-mini">${escapeHtml(s.category)}</span><span class="mini-badge">${escapeHtml(s.rarity.name)}</span></div>
        <h4 class="mini-card-title">${escapeHtml(s.spellName)}</h4>
        <p class="muted-note">${escapeHtml(s.magicalEffect)}</p>
        <div class="btn-row-tight">
          <button type="button" class="btn btn-xs btn-primary" data-sbatch-open="${idx}">INSPECT</button>
          <button type="button" class="btn btn-xs btn-emerald" data-sbatch-save="${idx}">SAVE</button>
        </div>
      </article>
    `
      )
      .join("");
    host.querySelectorAll("button[data-sbatch-open]").forEach((b) => {
      b.addEventListener("click", () => renderSpellCard(state.spellBatch[Number(b.getAttribute("data-sbatch-open"))]));
    });
    host.querySelectorAll("button[data-sbatch-save]").forEach((b) => {
      b.addEventListener("click", () => handleSaveEntry(state.spellBatch[Number(b.getAttribute("data-sbatch-save"))]));
    });
  }

  function renderSpellCollection() {
    const q = (el("spellColSearch").value || "").trim().toLowerCase();
    const cat = el("spellColFilter").value || "All";
    const list = ARC.queryArchive({ category: "spell" }).filter((s) => {
      if (cat !== "All" && s.category !== cat) return false;
      if (q && !`${s.spellName} ${s.category} ${s.magicalEffect}`.toLowerCase().includes(q)) return false;
      return true;
    });
    el("spellCollectionList").innerHTML = list.length
      ? list
          .map(
            (s) => `
          <article class="mini-card">
            <div class="card-badge-row"><span class="mini-badge rank-mini">${escapeHtml(s.category)}</span><span class="mini-badge">${escapeHtml(s.rarity.name)}</span></div>
            <h4 class="mini-card-title">${escapeHtml(s.spellName)}</h4>
            <p class="muted-note">${escapeHtml(s.magicalEffect)}</p>
          </article>
        `
          )
          .join("")
      : '<div class="empty-state">No saved spells match your search/filter yet.</div>';
  }

  // Creature Section
  function renderCreatureCard(crt) {
    state.activeCreature = crt;
    el("creatureResultCard").innerHTML = `
      <div class="parchment-card" style="border-color:${escapeHtml(crt.rarity.border)}">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(crt.category.toUpperCase())}</span>
          <span class="mini-badge" style="color:${escapeHtml(crt.rarity.color)};border-color:${escapeHtml(crt.rarity.color)}">${escapeHtml(crt.rarity.name.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(crt.dangerRating)}</span>
          <span class="mini-badge">${escapeHtml(crt.id)}</span>
        </div>
        <h3 class="sub-heading">${escapeHtml(crt.creatureName)}</h3>
        <p class="lore-prose">${escapeHtml(crt.lore)}</p>
        <div class="telemetry-grid">
          ${tileCell("Species & Classification", `${crt.species} (${crt.classification})`)}
          ${tileCell("Appearance & Size", `${crt.size} — ${crt.appearance}`)}
          ${tileCell("Magical Ability", crt.magicalAbility)}
          ${tileCell("Habitat", crt.habitat)}
          ${tileCell("Behaviour & Personality", `${crt.personality} · ${crt.behaviour}`)}
        </div>
      </div>
    `;
    renderCreatureCollection();
  }

  function renderCreatureCollection() {
    const q = (el("creatureColSearch").value || "").trim().toLowerCase();
    const cat = el("creatureColFilter").value || "All";
    const list = ARC.queryArchive({ category: "creature" }).filter((c) => {
      if (cat !== "All" && c.category !== cat) return false;
      if (q && !`${c.creatureName} ${c.species} ${c.habitat}`.toLowerCase().includes(q)) return false;
      return true;
    });
    el("creatureCollectionList").innerHTML = list.length
      ? list
          .map(
            (c) => `
          <article class="mini-card">
            <div class="card-badge-row"><span class="mini-badge rank-mini">${escapeHtml(c.category)}</span><span class="mini-badge">${escapeHtml(c.rarity.name)}</span></div>
            <h4 class="mini-card-title">${escapeHtml(c.creatureName)}</h4>
            <p class="muted-note">${escapeHtml(c.habitat)}</p>
          </article>
        `
          )
          .join("")
      : '<div class="empty-state">No saved magical creatures match your search/filter yet.</div>';
  }

  // Printable Parchment Sheet Preview
  function renderPrintableSheet() {
    const c = state.complete;
    if (!c) return;
    const w = c.wizard;
    const h = c.house;
    const wnd = c.wand;
    const pat = c.patronus;
    const spl = c.spell;
    const crt = c.creature;
    const sch = c.schoolLife;

    el("printSheetPreview").innerHTML = `
      <div class="print-sheet-head">
        <div>
          <span class="pcard-id">HOGWARTS RNG // ${escapeHtml(c.id)} · UNOFFICIAL FAN-MADE ARCHIVE</span>
          <h3 class="sub-heading">${escapeHtml(w.fullName)} — ${escapeHtml(h.assignedHouse)}</h3>
          <p class="muted-note">"${escapeHtml(w.alias)}" · ${escapeHtml(w.studentRank)} · Age ${w.age} · ${escapeHtml(w.heritage)}</p>
        </div>
        <img src="${escapeHtml(state.artSrc)}" alt="${escapeHtml(w.fullName)} portrait" class="print-sheet-art" />
      </div>
      <div class="sheet-grid">
        <div class="sheet-block"><h4>STUDENT IDENTITY</h4><p>${escapeHtml(w.backstory)}</p><p><strong>Subjects:</strong> Fav ${escapeHtml(w.favouriteSubject)} | Least ${escapeHtml(w.leastFavouriteSubject)}</p></div>
        <div class="sheet-block"><h4>HOUSE SORTING (${escapeHtml(h.assignedHouse)})</h4><p>${escapeHtml(h.description)}</p><p><strong>Traits:</strong> ${escapeHtml(h.dominantTrait)} &middot; ${escapeHtml(h.secondaryTrait)}</p></div>
        <div class="sheet-block"><h4>WAND &amp; PATRONUS</h4><p><strong>Wand:</strong> ${escapeHtml(wnd.wandName)} (${escapeHtml(wnd.length)}, ${escapeHtml(wnd.flexibility)}) — ${escapeHtml(wnd.appearance)}</p><p><strong>Patronus:</strong> ${escapeHtml(pat.patronusName)} (${escapeHtml(pat.magicalForm)}) — ${escapeHtml(pat.symbolicMeaning)}</p></div>
        <div class="sheet-block"><h4>SPELL, COMPANION &amp; SCHOOL LIFE</h4><p><strong>Favourite Spell:</strong> ${escapeHtml(spl.spellName)} — ${escapeHtml(spl.magicalEffect)}</p><p><strong>Companion:</strong> ${escapeHtml(crt.creatureName)} — ${escapeHtml(crt.magicalAbility)}</p><p><strong>School Year:</strong> ${escapeHtml(sch.yearSummary)}</p></div>
      </div>
      <p class="print-disclaimer">HOGWARTS RNG v1.0.0 &middot; Unofficial fan-made wizarding-school generator with no official affiliation &middot; CONTZ104 / STARLESS STUDIO</p>
    `;
  }

  // Unified Wizard Archive Renderer
  function renderArchive() {
    const items = ARC.queryArchive({
      search: el("archiveSearch").value || "",
      category: el("archiveCategoryFilter").value || "All",
      sort: el("archiveSort").value || "newest",
    });
    const total = ARC.getArchive().length;
    el("archiveCountBadge").textContent = `${items.length} / ${total} ARCHIVED`;

    const host = el("archiveList");
    if (!total) {
      host.innerHTML = '<div class="empty-state">Your Wizard Archive is empty. Save any generated wizard, house, wand, Patronus, spell, creature, or school chronicle!</div>';
      return;
    }
    if (!items.length) {
      host.innerHTML = '<div class="empty-state">No archive entries match your current search or category filter.</div>';
      return;
    }

    const typeLabels = {
      complete: "COMPLETE WIZARD",
      wizard: "WIZARD PROFILE",
      house: "HOUSE SORTING",
      wand: "WAND",
      patronus: "PATRONUS",
      spell: "SPELL",
      creature: "CREATURE",
      schoolLife: "SCHOOL LIFE",
    };

    host.innerHTML = items
      .map(
        (item) => `
      <article class="mini-card">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(typeLabels[item.type] || item.type.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(item.id)}</span>
        </div>
        <h4 class="mini-card-title">${escapeHtml(item.name)}</h4>
        <p class="muted-note">Saved ${new Date(item.savedAt || Date.now()).toLocaleDateString()}</p>
        <div class="btn-row-tight">
          <button type="button" class="btn btn-xs btn-primary" data-arc-open="${escapeHtml(item.id)}">VIEW</button>
          <button type="button" class="btn btn-xs btn-danger" data-arc-del="${escapeHtml(item.id)}">DELETE</button>
        </div>
      </article>
    `
      )
      .join("");

    host.querySelectorAll("button[data-arc-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-arc-open");
        const entry = ARC.getArchive().find((x) => x.id === id);
        if (!entry) return;
        if (entry.type === "complete") {
          loadCompleteProfile(entry, false);
          el("wizardSection").scrollIntoView({ behavior: "smooth" });
        } else if (entry.type === "wizard") {
          if (!state.complete) state.complete = GEN.generateCompleteWizard();
          state.complete.wizard = entry;
          renderCompleteWizardView();
          el("wizardSection").scrollIntoView({ behavior: "smooth" });
        } else if (entry.type === "house") {
          renderHouseSorting(entry);
          openDrawerFor("houseSection");
          el("houseSection").scrollIntoView({ behavior: "smooth" });
        } else if (entry.type === "wand") {
          renderWandCard(entry);
          openDrawerFor("wandSection");
          el("wandSection").scrollIntoView({ behavior: "smooth" });
        } else if (entry.type === "patronus") {
          renderPatronusCard(entry);
          openDrawerFor("patronusSection");
          el("patronusSection").scrollIntoView({ behavior: "smooth" });
        } else if (entry.type === "spell") {
          renderSpellCard(entry);
          openDrawerFor("spellSection");
          el("spellSection").scrollIntoView({ behavior: "smooth" });
        } else if (entry.type === "creature") {
          renderCreatureCard(entry);
          openDrawerFor("creatureSection");
          el("creatureSection").scrollIntoView({ behavior: "smooth" });
        } else if (entry.type === "schoolLife") {
          renderSchoolLifeCard(entry);
          openDrawerFor("schoolLifeSection");
          el("schoolLifeSection").scrollIntoView({ behavior: "smooth" });
        }
        showStatus(`Loaded "${entry.name}" from Wizard Archive.`, "info");
      });
    });

    host.querySelectorAll("button[data-arc-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ARC.deleteEntry(btn.getAttribute("data-arc-del"));
        renderArchive();
        renderPatronusCollection();
        renderSpellCollection();
        renderCreatureCollection();
        showStatus("Entry deleted from Wizard Archive.", "warn");
      });
    });
  }

  function handleSaveEntry(entry) {
    if (!entry) return showStatus("Nothing generated yet to save.", "warn");
    const res = ARC.saveEntry(entry);
    if (res.ok) {
      playChime(660);
      renderArchive();
      renderPatronusCollection();
      renderSpellCollection();
      renderCreatureCollection();
      showStatus(`Saved "${entry.name}" to Wizard Archive!`, "success");
    } else if (res.reason === "duplicate") {
      showStatus(`"${entry.name}" is already in your Wizard Archive.`, "info");
    } else {
      showStatus("Unable to save entry (storage quota reached).", "warn");
    }
  }

  function loadCompleteProfile(profile, pushRecent) {
    state.complete = profile;
    ARC.saveCurrentComplete(profile);
    if (pushRecent) ARC.pushRecentProfile(profile);

    renderCompleteWizardView();
    renderHouseSorting(profile.house);
    renderWandCard(profile.wand);
    renderPatronusCard(profile.patronus);
    renderSpellCard(profile.spell);
    renderCreatureCard(profile.creature);
    renderRecentProfiles();
    syncArtPrompt(false);
  }

  // AI Cooldown & Generation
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
    const rem = IMG.getCooldownRemaining();
    if (rem > 0) return showStatus(`Pollinations.ai free cooldown active: wait ${rem}s.`, "warn");
    const mode = el("aiSubjectSelect").value || "wizard";
    const prompt = IMG.buildPrompt(state.complete, mode);
    if (!prompt) return showStatus("Generate a wizard profile first.", "warn");

    el("artPromptText").value = prompt;
    const url = IMG.generateAiImageUrl(prompt);
    IMG.markCooldownNow();
    startCooldownTicker();

    el("artStatusText").textContent = "Conjuring free AI pixel-art illustration... (wizard profile data untouched)";
    showStatus("Requesting free AI pixel-art portrait...", "info");

    const loader = new window.Image();
    loader.onload = () => {
      playChime(740);
      setDisplayedArt(url, "ai", "AI pixel-art magical illustration ready!");
      showStatus("AI artwork generated!", "success");
    };
    loader.onerror = () => {
      if (state.artMode !== "uploaded") {
        setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "AI service busy — default placeholder kept. Copy the prompt or upload your own image.");
      }
      showStatus("Free AI image service temporarily unavailable. Your wizard profile is safe.", "warn");
    };
    loader.src = url;
  }

  async function handleExportPng(cardType, allowFallback) {
    if (!state.complete) return;
    const activeSnapshot = Object.assign({}, state.complete, {
      house: state.activeHouse || state.complete.house,
      wand: state.activeWand || state.complete.wand,
      patronus: state.activePatronus || state.complete.patronus,
      spell: state.activeSpell || state.complete.spell,
      creature: state.activeCreature || state.complete.creature,
      schoolLife: state.activeSchoolLife || state.complete.schoolLife,
    });
    const src = allowFallback ? IMG.DEFAULT_PLACEHOLDER : state.artSrc;
    showStatus(`Rendering 900x1280 PNG (${cardType.toUpperCase()} card)...`, "info");
    const res = await EXP.exportCardPng(cardType, activeSnapshot, src, { allowPlaceholderFallback: Boolean(allowFallback) });
    if (res.ok) {
      el("corsFallbackBox").classList.add("hidden");
      showStatus(`Downloaded ${cardType.toUpperCase()} PNG Card!`, "success");
    } else if (res.corsBlocked) {
      el("corsFallbackBox").classList.remove("hidden");
      showStatus(res.message, "warn");
    } else {
      showStatus(res.message || "PNG export failed.", "warn");
    }
  }

  function bindEvents() {
    const readWizardOpts = () => ({
      gender: el("wizardGenderFilter").value || "Gender-Neutral",
      heritage: el("wizardHeritageFilter").value || "Any",
      rank: el("wizardRankFilter").value || "Any",
    });

    const rollComplete = () => {
      playChime(587);
      const prof = GEN.generateCompleteWizard(readWizardOpts());
      ARC.pushHouseHistory(prof.house);
      loadCompleteProfile(prof, true);
      showStatus(`Generated Complete Wizard Profile: ${prof.wizard.fullName} (${prof.house.assignedHouse})!`, "success");
    };

    // Dashboard & Complete Wizard Buttons
    el("btnDashComplete").addEventListener("click", () => {
      rollComplete();
      el("wizardSection").scrollIntoView({ behavior: "smooth" });
    });
    el("btnGenerateComplete").addEventListener("click", rollComplete);
    el("btnGenerateAnother").addEventListener("click", rollComplete);
    el("btnSaveComplete").addEventListener("click", () => handleSaveEntry(state.complete));
    el("btnSaveWizardOnly").addEventListener("click", () => handleSaveEntry(state.complete && state.complete.wizard));
    el("btnCopyComplete").addEventListener("click", () => {
      const c = state.complete;
      if (!c) return;
      copyText(
        `=== HOGWARTS RNG (${c.id}) — Unofficial Fan-Made ===\nWizard: ${c.wizard.fullName} ("${c.wizard.alias}") | Age ${c.wizard.age} | ${c.wizard.heritage} | ${c.wizard.studentRank}\nHouse: ${c.house.assignedHouse} (${c.house.dominantTrait})\nWand: ${c.wand.wandName} (${c.wand.length}, ${c.wand.flexibility})\nPatronus: ${c.patronus.patronusName} (${c.patronus.elementalAssociation})\nSpell: ${c.spell.spellName}\nCompanion: ${c.creature.creatureName}\nSchool Year: ${c.schoolLife.yearSummary}`,
        "Complete Wizard Profile copied!"
      );
    });

    // Individual Complete Wizard Section Rerolls
    [
      ["btnRerollStudent", "wizard", "Wizard Student"],
      ["btnRerollCompHouse", "house", "House"],
      ["btnRerollCompWand", "wand", "Wand"],
      ["btnRerollCompPatronus", "patronus", "Patronus"],
      ["btnRerollCompSpell", "spell", "Favourite Spell"],
      ["btnRerollCompCreature", "creature", "Companion Creature"],
      ["btnRerollCompSchool", "schoolLife", "School Life"],
    ].forEach(([id, key, label]) => {
      el(id).addEventListener("click", () => {
        playChime(528);
        state.complete = GEN.rerollCompleteSection(state.complete, key, readWizardOpts());
        ARC.saveCurrentComplete(state.complete);
        renderCompleteWizardView();
        syncArtPrompt(true);
        showStatus(`Rerolled ${label} section (all other sections preserved).`, "info");
      });
    });

    // School Life Generator
    el("btnGenSchoolYear").addEventListener("click", () => {
      playChime(554);
      const sch = GEN.generateSchoolLife(
        state.complete && state.complete.house.assignedHouse,
        state.complete && state.complete.wizard.favouriteSubject
      );
      if (state.complete) state.complete.schoolLife = sch;
      renderSchoolLifeCard(sch);
      renderCompleteWizardView();
      showStatus("Generated a complete fictional School Year summary!", "success");
    });
    el("btnSaveSchoolLife").addEventListener("click", () => handleSaveEntry(state.activeSchoolLife));

    // House Sorting
    const doSortHouse = () => {
      playChime(622);
      const h = GEN.generateHouseSorting("Random");
      ARC.pushHouseHistory(h);
      renderHouseSorting(h);
      showStatus(`The Sorting declares: ${h.assignedHouse}!`, "success");
    };
    el("btnSortHouse").addEventListener("click", doSortHouse);
    el("btnSortHouseAgain").addEventListener("click", doSortHouse);
    el("btnSaveHouse").addEventListener("click", () => handleSaveEntry(state.activeHouse));
    el("btnToggleAllHouses").addEventListener("click", () => {
      el("allHousesWrap").classList.toggle("hidden");
    });

    // Wand Generator & Partial Rerolls & Comparison
    el("btnGenWand").addEventListener("click", () => {
      playChime(600);
      renderWandCard(GEN.generateWand({ wood: el("wandWoodFilter").value, core: el("wandCoreFilter").value }));
      showStatus("Crafted a new magical Wand!", "success");
    });
    el("btnRerollWandWood").addEventListener("click", () => {
      renderWandCard(GEN.rerollWandField(state.activeWand, "wood"));
      showStatus("Rerolled Wand Wood (core, length & appearance preserved).", "info");
    });
    el("btnRerollWandCore").addEventListener("click", () => {
      renderWandCard(GEN.rerollWandField(state.activeWand, "core"));
      showStatus("Rerolled Wand Core (wood, length & appearance preserved).", "info");
    });
    el("btnRerollWandApp").addEventListener("click", () => {
      renderWandCard(GEN.rerollWandField(state.activeWand, "appearance"));
      showStatus("Rerolled Wand Appearance (wood, core & length preserved).", "info");
    });
    el("btnSaveWand").addEventListener("click", () => handleSaveEntry(state.activeWand));
    el("btnCompareWands").addEventListener("click", () => {
      if (!state.activeWand) return showStatus("Generate a Wand first before comparing.", "warn");
      state.compareWandB = GEN.generateWand();
      const cmp = GEN.compareWands(state.activeWand, state.compareWandB);
      renderComparisonTable("wandCompareBox", cmp, state.activeWand.wandName, state.compareWandB.wandName);
      showStatus("Compared active Wand against a newly generated Wand.", "info");
    });

    // Patronus Generator
    el("btnGenPatronus").addEventListener("click", () => {
      playChime(680);
      renderPatronusCard(GEN.generatePatronus({ animal: el("patronusAnimalFilter").value }));
      showStatus("Conjured a luminous Patronus Guardian!", "success");
    });
    el("btnRerollPatronusAnimal").addEventListener("click", () => {
      renderPatronusCard(GEN.rerollPatronusAnimal(state.activePatronus));
      showStatus("Rerolled Patronus Animal (ID, rarity & strength preserved).", "info");
    });
    el("btnSavePatronus").addEventListener("click", () => handleSaveEntry(state.activePatronus));

    // Spell Generator
    el("btnGenSpell").addEventListener("click", () => {
      playChime(640);
      renderSpellCard(GEN.generateSpell(el("spellCategoryFilter").value));
      showStatus("Conjured an original fictional Spell!", "success");
    });
    el("btnGenMultiSpells").addEventListener("click", () => {
      playChime(660);
      state.spellBatch = GEN.generateMultipleSpells(5, el("spellCategoryFilter").value);
      renderSpellBatch();
      showStatus("Generated 5 original fictional Spells!", "success");
    });
    el("btnRerollSpellCat").addEventListener("click", () => {
      renderSpellCard(GEN.rerollSpellCategory(state.activeSpell));
      showStatus("Rerolled Spell Category (incantation & rarity preserved).", "info");
    });
    el("btnSaveSpell").addEventListener("click", () => handleSaveEntry(state.activeSpell));
    el("btnCompareSpells").addEventListener("click", () => {
      if (!state.activeSpell) return showStatus("Generate a Spell first before comparing.", "warn");
      state.compareSpellB = GEN.generateSpell("Any");
      const cmp = GEN.compareSpells(state.activeSpell, state.compareSpellB);
      renderComparisonTable("spellCompareBox", cmp, state.activeSpell.spellName, state.compareSpellB.spellName);
      showStatus("Compared active Spell against a newly generated Spell.", "info");
    });
    el("spellColSearch").addEventListener("input", renderSpellCollection);
    el("spellColFilter").addEventListener("change", renderSpellCollection);

    // Magical Creatures
    el("btnGenCreature").addEventListener("click", () => {
      playChime(512);
      renderCreatureCard(GEN.generateCreature(el("creatureCategoryFilter").value));
      showStatus("Discovered a magical Creature!", "success");
    });
    el("btnSaveCreature").addEventListener("click", () => handleSaveEntry(state.activeCreature));
    el("btnCompareCreatures").addEventListener("click", () => {
      if (!state.activeCreature) return showStatus("Generate a Creature first before comparing.", "warn");
      state.compareCreatureB = GEN.generateCreature("Any");
      const cmp = GEN.compareCreatures(state.activeCreature, state.compareCreatureB);
      renderComparisonTable("creatureCompareBox", cmp, state.activeCreature.creatureName, state.compareCreatureB.creatureName);
      showStatus("Compared active Creature against a newly generated Creature.", "info");
    });
    el("creatureColSearch").addEventListener("input", renderCreatureCollection);
    el("creatureColFilter").addEventListener("change", renderCreatureCollection);

    // AI Pixel-Art & Uploads
    el("aiSubjectSelect").addEventListener("change", () => syncArtPrompt(true));
    el("btnGenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnRegenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnCopyPrompt").addEventListener("click", () => copyText(el("artPromptText").value, "AI prompt copied!"));
    el("btnUploadArt").addEventListener("click", () => el("uploadArtInput").click());
    el("uploadArtInput").addEventListener("change", async (evt) => {
      const file = evt.target.files && evt.target.files[0];
      evt.target.value = "";
      if (!file || !state.complete) return;
      try {
        const dataUrl = await IMG.compressUploadedFile(file);
        ARC.saveUpload(state.complete.id, { mode: "uploaded", src: dataUrl });
        setDisplayedArt(dataUrl, "uploaded", "Uploaded & compressed custom pixel-art image.");
        updateUploadQuotaUI();
        showStatus("Custom image compressed and saved!", "success");
      } catch (err) {
        showStatus(err.message || "Image upload failed.", "warn");
      }
    });
    el("btnRestoreDefaultArt").addEventListener("click", () => {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Restored default wizard pixel-art placeholder.");
      showStatus("Default placeholder restored.", "info");
    });
    el("btnRemoveUpload").addEventListener("click", () => {
      if (!state.complete) return;
      ARC.removeUpload(state.complete.id);
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Removed uploaded image from isolated storage.");
      updateUploadQuotaUI();
      showStatus("Uploaded image removed.", "info");
    });

    // 5 PNG Exports + PDF Print + CORS Fallbacks
    el("btnExportCompletePng").addEventListener("click", () => handleExportPng("complete", false));
    el("btnExportWizardPng").addEventListener("click", () => handleExportPng("wizard", false));
    el("btnExportHousePng").addEventListener("click", () => handleExportPng("house", false));
    el("btnExportWandPng").addEventListener("click", () => handleExportPng("wand", false));
    el("btnExportPatronusPng").addEventListener("click", () => handleExportPng("patronus", false));
    el("btnExportPdf").addEventListener("click", () => EXP.printPdf());
    el("btnCorsUsePdf").addEventListener("click", () => EXP.printPdf());
    el("btnCorsUsePlaceholder").addEventListener("click", () => handleExportPng("complete", true));

    // Wizard Archive Search, Filter, Sort, Clear, JSON Export/Import
    el("archiveSearch").addEventListener("input", renderArchive);
    el("archiveCategoryFilter").addEventListener("change", renderArchive);
    el("archiveSort").addEventListener("change", renderArchive);
    el("btnClearArchive").addEventListener("click", () => {
      if (!ARC.getArchive().length) return showStatus("Wizard Archive is already empty.", "info");
      const ok = typeof window.confirm === "function" ? window.confirm("Delete ALL saved entries in Wizard Archive?") : true;
      if (!ok) return;
      ARC.clearArchive();
      renderArchive();
      renderPatronusCollection();
      renderSpellCollection();
      renderCreatureCollection();
      showStatus("Wizard Archive cleared.", "warn");
    });
    el("btnExportJson").addEventListener("click", () => {
      const json = ARC.exportArchiveJson();
      const blob = new window.Blob([json], { type: "application/json" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "hogwarts-rng-archive.json";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
      showStatus("Exported Wizard Archive JSON!", "success");
    });
    el("btnImportJson").addEventListener("click", () => el("importJsonInput").click());
    el("importJsonInput").addEventListener("change", (evt) => {
      const file = evt.target.files && evt.target.files[0];
      evt.target.value = "";
      if (!file) return;
      const reader = new window.FileReader();
      reader.onload = () => {
        const res = ARC.importArchiveJson(reader.result);
        if (res.ok) {
          renderArchive();
          renderPatronusCollection();
          renderSpellCollection();
          renderCreatureCollection();
          showStatus(`Imported ${res.added} new archive entries (${res.total} total)!`, "success");
        } else {
          showStatus(`Import rejected: ${res.error}`, "warn");
        }
      };
      reader.onerror = () => showStatus("Failed to read JSON file.", "warn");
      reader.readAsText(file);
    });

    // Settings
    const saveSettingsUI = () => {
      state.settings = {
        soundEffects: Boolean(el("setSoundToggle").checked),
        animations: Boolean(el("setAnimToggle").checked),
        reduceMotion: Boolean(el("setReduceMotionToggle").checked),
        theme: el("setThemeSelect").value || "castle-midnight",
      };
      ARC.saveSettings(state.settings);
      applySettingsToDOM();
      showStatus("Settings saved locally.", "info");
    };
    ["setSoundToggle", "setAnimToggle", "setReduceMotionToggle", "setThemeSelect"].forEach((id) => {
      el(id).addEventListener("change", saveSettingsUI);
    });
    el("btnRestoreSettings").addEventListener("click", () => {
      ARC.resetSettings();
      state.settings = ARC.getSettings();
      applySettingsToDOM();
      showStatus("Restored default HOGWARTS RNG settings.", "info");
    });
    el("btnClearLocalData").addEventListener("click", () => {
      const ok = typeof window.confirm === "function"
        ? window.confirm("Clear ALL HOGWARTS RNG local data (archive, history, uploads & settings)? Other RNGHub generators will NOT be affected.")
        : true;
      if (!ok) return;
      ARC.clearAllHogwartsData();
      state.settings = ARC.getSettings();
      applySettingsToDOM();
      loadCompleteProfile(GEN.generateCompleteWizard(), false);
      renderArchive();
      showStatus("Cleared all local HOGWARTS RNG data.", "warn");
    });
  }

  function init() {
    populateDropdowns();
    renderAllFourHouses();
    applySettingsToDOM();
    bindEvents();
    bindDrawerLinks();
    renderRecentProfiles();
    renderPatronusCollection();
    renderSpellCollection();
    renderCreatureCollection();
    renderArchive();
    updateUploadQuotaUI();
    startCooldownTicker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);


/* Unified Tabbed Supporting Tools Controller (v3.0.0) */
(function (document) {
  "use strict";
  function activatePane(panel, targetId) {
    if (!panel || !targetId) return;
    panel.querySelectorAll(".utool-tab").forEach((b) => {
      const on = b.getAttribute("data-target") === targetId;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    panel.querySelectorAll(".utool-pane").forEach((p) => {
      p.classList.toggle("is-active", p.getAttribute("data-pane-id") === targetId);
    });
  }
  function initUnifiedTabs() {
    document.querySelectorAll(".unified-tools-panel").forEach((panel) => {
      panel.querySelectorAll(".utool-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          activatePane(panel, btn.getAttribute("data-target"));
        });
      });
    });
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", () => {
        const id = a.getAttribute("href").slice(1);
        const target = id && document.getElementById(id);
        if (!target) return;
        const pane = target.closest ? target.closest(".utool-pane") : null;
        if (pane) {
          const panel = pane.closest(".unified-tools-panel");
          activatePane(panel, pane.getAttribute("data-pane-id"));
        }
      });
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initUnifiedTabs);
  } else {
    initUnifiedTabs();
  }
})(document);
