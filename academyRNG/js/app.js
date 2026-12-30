/**
 * ACADEMY RNG — Main UI Application Controller (One Complete Main Generator Architecture)
 * Zero auto-generation on load: always starts on #emptyState until the user clicks
 * GENERATE ACADEMY or loads a saved academy from Collection / Recent Academies.
 */
(function (window, document) {
  "use strict";

  const DATA = window.AcademyData;
  const GEN = window.AcademyGenerator;
  const COL = window.AcademyCollection;
  const CMP = window.AcademyComparison;
  const IMG = window.AcademyImageGenerator;
  const EXP = window.AcademyExport;

  const state = {
    currentAcademy: null,
    artSrc: IMG.DEFAULT_PLACEHOLDER,
    artMode: "placeholder",
    compareIds: [],
    compareIncludeCurrent: false,
    locks: {
      identity: false,
      history: false,
      emblem: false,
      academicSystem: false,
      curriculum: false,
      staff: false,
      students: false,
      facilities: false,
      clubs: false,
      factions: false,
      events: false,
      lore: false,
    },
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
      .replace(/"/g, "&quot;");
  }

  function playClickTone() {
    const s = COL.getSettings();
    if (!s.soundEffects) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = 520;
      gain.gain.value = 0.03;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.045);
    } catch (_err) { /* optional */ }
  }

  let toastTimer = null;
  function showToast(msg, isError) {
    const t = el("toast");
    if (!t) return;
    t.textContent = msg;
    t.className = isError ? "toast toast-error" : "toast";
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add("hidden"), 3600);
  }

  function setActiveNav(sectionId) {
    document.querySelectorAll(".nav-link[data-target]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.target === sectionId);
    });
  }

  function scrollToSection(sectionId) {
    const sec = el(sectionId);
    if (!sec) return;
    setActiveNav(sectionId);
    if (typeof sec.scrollIntoView === "function") {
      sec.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function populateDropdowns() {
    const fill = (id, firstOpt, items, valFn, lblFn) => {
      const node = el(id);
      if (!node) return;
      node.innerHTML = firstOpt ? `<option value="${firstOpt[0]}">${firstOpt[1]}</option>` : "";
      items.forEach((it, idx) => {
        const o = document.createElement("option");
        o.value = valFn ? valFn(it, idx) : it;
        o.textContent = lblFn ? lblFn(it, idx) : it;
        node.appendChild(o);
      });
    };

    fill("typeSelect", ["Random", "Random Academy Type (12 Genres)"], DATA.ACADEMY_TYPES, (t) => t.name, (t) => `${t.name} — ${t.genre}`);
    fill("sizeSelect", ["Random", "Random Academy Size (5 Tiers)"], DATA.SIZES, (s) => s.name, (s) => s.name);

    // Customization dropdowns
    fill("customPresetSelect", ["", "Select Visual Preset (10 Themes)..."], DATA.VISUAL_PRESETS, (_p, i) => String(i), (p) => p.name);
    fill("customTypeSelect", null, DATA.ACADEMY_TYPES, (t) => t.name, (t) => t.name);
    fill("customMainColour", null, DATA.COLOURS);
    fill("customSecondaryColour", null, DATA.COLOURS);
    fill("customAccentColour", null, DATA.COLOURS);

    // Collection filters
    fill("filterType", ["All", "All Types"], DATA.ACADEMY_TYPES, (t) => t.name, (t) => t.name);
    fill("filterSize", ["All", "All Sizes"], DATA.SIZES, (s) => s.name, (s) => s.name);
    fill("filterRank", ["All", "All Ranks"], ["SSS", "SS", "S", "A", "B", "C", "D", "E"], (r) => r, (r) => `Rank ${r}`);
    fill("filterRarity", ["All", "All Rarities"], DATA.RARITIES, (r) => r.name, (r) => r.name);
  }

  function applySettings() {
    const s = COL.getSettings();
    document.body.dataset.theme = s.theme || "dark-academia";
    document.body.classList.toggle("no-anim", !s.animations || !!s.reduceMotion);
    if (el("settingSound")) el("settingSound").checked = !!s.soundEffects;
    if (el("settingAnimations")) el("settingAnimations").checked = !!s.animations;
    if (el("settingReduceMotion")) el("settingReduceMotion").checked = !!s.reduceMotion;
    if (el("settingTheme")) el("settingTheme").value = s.theme || "dark-academia";
  }

  function updateResultVisibility() {
    const has = Boolean(state.currentAcademy);
    if (el("emptyState")) el("emptyState").classList.toggle("hidden", has);
    document.querySelectorAll(".requires-result").forEach((n) => n.classList.toggle("hidden", !has));
  }

  function updateDashboardPreview() {
    const a = state.currentAcademy;
    if (!a) {
      if (el("dashAcademyName")) el("dashAcademyName").textContent = "No Academy Generated Yet";
      if (el("dashType")) el("dashType").textContent = "12 Academy Genres Ready";
      if (el("dashRank")) el("dashRank").textContent = "Rank —";
      if (el("dashReputation")) el("dashReputation").textContent = "— / 100";
      if (el("dashRarity")) el("dashRarity").textContent = "—";
      return;
    }
    if (el("dashAcademyName")) el("dashAcademyName").textContent = `${a.identity.name} (${a.id})`;
    if (el("dashType")) el("dashType").textContent = `${a.identity.academyType} · ${a.identity.size}`;
    if (el("dashRank")) el("dashRank").textContent = `Rank ${a.rank} (${a.metrics.compositeScore}/100)`;
    if (el("dashReputation")) el("dashReputation").textContent = `${a.metrics.academicReputation} / 100`;
    if (el("dashRarity")) el("dashRarity").textContent = a.rarity.name;
  }

  function updateArtworkDisplay() {
    if (el("academyArtImg")) el("academyArtImg").src = state.artSrc || IMG.DEFAULT_PLACEHOLDER;
    if (el("artStatusBadge")) {
      el("artStatusBadge").textContent =
        state.artMode === "ai" ? "AI PIXEL ART"
          : state.artMode === "upload" ? "CUSTOM UPLOAD"
            : "PIXEL PLACEHOLDER";
    }
    if (el("aiPromptBox")) el("aiPromptBox").value = IMG.buildPrompt(state.currentAcademy);
  }

  function renderAcademy() {
    updateResultVisibility();
    updateDashboardPreview();
    const a = state.currentAcademy;
    if (!a) return;

    // A. Main Always-Visible Identity Banner
    if (el("resId")) el("resId").textContent = a.id;
    if (el("resRarity")) {
      el("resRarity").textContent = a.rarity.name.toUpperCase();
      el("resRarity").style.color = a.rarity.color;
      el("resRarity").style.borderColor = a.rarity.border;
    }
    if (el("resRank")) el("resRank").textContent = `RANK ${a.rank} (${a.metrics.compositeScore}/100)`;
    if (el("resName")) el("resName").textContent = a.identity.name;
    if (el("resFullName")) el("resFullName").textContent = `${a.identity.fullName} — "${a.identity.alias}"`;
    if (el("resMotto")) el("resMotto").textContent = `"${a.identity.motto}"`;
    if (el("resIdentityMeta")) {
      el("resIdentityMeta").innerHTML = `
        <span><strong>Type:</strong> ${escapeHtml(a.identity.academyType)} (${escapeHtml(a.identity.genre)})</span>
        <span><strong>Classification:</strong> ${escapeHtml(a.identity.classification)}</span>
        <span><strong>Size:</strong> ${escapeHtml(a.identity.size)} (${a.students.totalPopulation.toLocaleString("en-US")} Students)</span>
        <span><strong>Founded:</strong> ${a.identity.foundingYear} (${a.identity.age} yrs)</span>
        <span><strong>Location:</strong> ${escapeHtml(a.identity.location)}, ${escapeHtml(a.identity.region)}</span>
        <span><strong>Language:</strong> ${escapeHtml(a.identity.language)}</span>
      `;
    }
    if (el("resRankExplain")) el("resRankExplain").textContent = a.rankExplanation;

    // 7 Metrics Grid
    if (el("metricsGrid")) {
      const mList = [
        ["Academic Rep", a.metrics.academicReputation],
        ["Teaching Quality", a.metrics.teachingQuality],
        ["Facilities", a.metrics.facilitiesScore],
        ["Achievements", a.metrics.studentAchievements],
        ["Historical Prestige", a.metrics.historicalPrestige],
        ["Curriculum Diversity", a.metrics.curriculumDiversity],
        ["Student Satisfaction", a.metrics.studentSatisfaction],
      ];
      el("metricsGrid").innerHTML = mList.map(([lbl, val]) => `
        <div class="metric-box">
          <span class="metric-lbl">${lbl}</span>
          <strong class="metric-val">${val}/100</strong>
        </div>
      `).join("");
    }

    // B. Philosophy & History
    if (el("secHistoryBody")) {
      el("secHistoryBody").innerHTML = `
        <p><strong>Original Founder:</strong> ${escapeHtml(a.history.originalFounder)}</p>
        <p><strong>Founding Story:</strong> ${escapeHtml(a.history.foundingStory)}</p>
        <p><strong>Academy Purpose:</strong> ${escapeHtml(a.history.purpose)}</p>
        <p><strong>Educational Philosophy:</strong> ${escapeHtml(a.history.philosophy)}</p>
        <p><strong>Core Values:</strong> ${a.history.coreValues.map((v) => `<span class="tag-chip">${escapeHtml(v)}</span>`).join(" ")}</p>
        <p><strong>Famous Alumni Archetype:</strong> ${escapeHtml(a.history.famousAlumniArchetype)}</p>
        <p><strong>Historical Events:</strong></p>
        <ul class="bullet-list">${a.history.historicalEvents.map((e) => `<li>${escapeHtml(e)}</li>`).join("")}</ul>
        <p><strong>Academy Traditions:</strong></p>
        <ul class="bullet-list">${a.history.traditions.map((t) => `<li>${escapeHtml(t)}</li>`).join("")}</ul>
        <p><strong>Historical Mystery:</strong> ${escapeHtml(a.history.historicalMystery)}</p>
        <p><strong>Current Challenges:</strong> ${escapeHtml(a.history.currentChallenges)}</p>
      `;
    }

    // C. Emblem & Visual Identity
    if (el("secEmblemBody")) {
      el("secEmblemBody").innerHTML = `
        <p><strong>Emblem Name:</strong> ${escapeHtml(a.emblem.emblemName)}</p>
        <p><strong>Emblem Description:</strong> ${escapeHtml(a.emblem.emblemDescription)}</p>
        <p><strong>Palette:</strong> <span class="tag-chip">${escapeHtml(a.emblem.mainColour)}</span> <span class="tag-chip">${escapeHtml(a.emblem.secondaryColour)}</span> <span class="tag-chip">${escapeHtml(a.emblem.accentColour)}</span></p>
        <p><strong>Symbolic Animal:</strong> ${escapeHtml(a.emblem.symbolicAnimal)} &nbsp;|&nbsp; <strong>Symbolic Object:</strong> ${escapeHtml(a.emblem.symbolicObject)}</p>
        <p><strong>Uniform Theme:</strong> ${escapeHtml(a.emblem.uniformTheme)}</p>
        <p><strong>Academy Architecture:</strong> ${escapeHtml(a.emblem.architecture)}</p>
        <p><strong>Visual Identity:</strong> ${escapeHtml(a.emblem.visualIdentity)}</p>
      `;
    }

    // D. Academic System
    if (el("secAcademicBody")) {
      el("secAcademicBody").innerHTML = `
        <p><strong>Academic Structure:</strong> ${escapeHtml(a.academicSystem.structure)}</p>
        <p><strong>Education Level:</strong> ${escapeHtml(a.academicSystem.educationLevel)}</p>
        <p><strong>Year System:</strong> ${escapeHtml(a.academicSystem.yearSystem)} &nbsp;|&nbsp; <strong>Semesters:</strong> ${escapeHtml(a.academicSystem.semesterStructure)}</p>
        <p><strong>Admission Requirements:</strong> ${escapeHtml(a.academicSystem.admissionRequirements)}</p>
        <p><strong>Evaluation System:</strong> ${escapeHtml(a.academicSystem.evaluationSystem)}</p>
        <p><strong>Graduation Requirements:</strong> ${escapeHtml(a.academicSystem.graduationRequirements)}</p>
        <p><strong>Academic Difficulty:</strong> ${escapeHtml(a.academicSystem.academicDifficulty)}</p>
        <p><strong>Reputation Note:</strong> ${escapeHtml(a.academicSystem.academicReputationNote)}</p>
      `;
    }

    // E. Subjects & Curriculum
    if (el("secCurriculumBody")) {
      el("secCurriculumBody").innerHTML = `<div class="sub-card-grid">${a.curriculum.map((s) => `
        <div class="sub-card">
          <div class="sub-card-top"><strong>${escapeHtml(s.name)}</strong><span class="mini-tag">${escapeHtml(s.category)}</span></div>
          <p class="sub-meta">Difficulty: ${escapeHtml(s.difficulty)} · Importance: ${escapeHtml(s.importance)}</p>
          <p class="sub-desc">${escapeHtml(s.description)}</p>
        </div>
      `).join("")}</div>`;
    }

    // F. Teachers & Staff
    if (el("secStaffBody")) {
      el("secStaffBody").innerHTML = `<div class="sub-card-grid">${a.staff.map((st) => `
        <div class="sub-card">
          <div class="sub-card-top"><strong>${escapeHtml(st.name)}</strong><span class="mini-tag">Rep ${st.reputation}</span></div>
          <p class="sub-meta">${escapeHtml(st.role)} · ${escapeHtml(st.department)}</p>
          <p class="sub-desc"><strong>Personality:</strong> ${escapeHtml(st.personality)} · <strong>Style:</strong> ${escapeHtml(st.teachingStyle)} · <strong>Spec:</strong> ${escapeHtml(st.specialization)}</p>
          <p class="sub-desc">${escapeHtml(st.background)}</p>
        </div>
      `).join("")}</div>`;
    }

    // G. Student Population
    if (el("secStudentsBody")) {
      const st = a.students;
      el("secStudentsBody").innerHTML = `
        <p><strong>Total Student Population:</strong> ${st.totalPopulation.toLocaleString("en-US")} &nbsp;|&nbsp; <strong>Age Range:</strong> ${escapeHtml(st.ageRange)} &nbsp;|&nbsp; <strong>Classification:</strong> ${escapeHtml(st.classification)}</p>
        <div class="year-grid">${st.yearLevels.map((y) => `<div class="year-cell"><span>${escapeHtml(y.level)}</span><strong>${y.count.toLocaleString("en-US")}</strong></div>`).join("")}</div>
        <p><strong>Academic Performance Distribution (100%):</strong> Honours ${st.performanceDistribution.honoursPct}% · Proficient ${st.performanceDistribution.proficientPct}% · Developing ${st.performanceDistribution.developingPct}%</p>
        <p><strong>Student Reputation:</strong> ${escapeHtml(st.reputation)} &nbsp;|&nbsp; <strong>Culture:</strong> ${escapeHtml(st.culture)}</p>
        <p><strong>Diversity:</strong> ${escapeHtml(st.diversity)}</p>
        <p><strong>Student Activities:</strong> ${escapeHtml(st.activitiesSummary)}</p>
      `;
    }

    // H. Facilities
    if (el("secFacilitiesBody")) {
      el("secFacilitiesBody").innerHTML = `<div class="sub-card-grid">${a.facilities.map((f) => `
        <div class="sub-card">
          <div class="sub-card-top"><strong>${escapeHtml(f.name)}</strong><span class="mini-tag">${escapeHtml(f.condition)}</span></div>
          <p class="sub-meta">${escapeHtml(f.type)} · Importance: ${escapeHtml(f.importance)}</p>
          <p class="sub-desc">${escapeHtml(f.description)} <em>Feature: ${escapeHtml(f.specialFeatures)}.</em></p>
        </div>
      `).join("")}</div>`;
    }

    // I. Clubs & Activities
    if (el("secClubsBody")) {
      el("secClubsBody").innerHTML = `<div class="sub-card-grid">${a.clubs.map((c) => `
        <div class="sub-card">
          <div class="sub-card-top"><strong>${escapeHtml(c.name)}</strong><span class="mini-tag">${c.memberCount} Members</span></div>
          <p class="sub-meta">${escapeHtml(c.category)} · Leader: ${escapeHtml(c.leaderArchetype)} · Rep ${c.reputation}</p>
          <p class="sub-desc">${escapeHtml(c.description)}</p>
        </div>
      `).join("")}</div>`;
    }

    // J. Factions & Organizations
    if (el("secFactionsBody")) {
      el("secFactionsBody").innerHTML = `<div class="sub-card-grid">${a.factions.map((f) => `
        <div class="sub-card">
          <div class="sub-card-top"><strong>${escapeHtml(f.name)}</strong><span class="mini-tag">${escapeHtml(f.type)}</span></div>
          <p class="sub-meta">Members: ${f.memberCount} · Symbol: ${escapeHtml(f.symbol)} · Rep ${f.reputation}</p>
          <p class="sub-desc"><strong>Purpose:</strong> ${escapeHtml(f.purpose)}</p>
          <p class="sub-desc"><strong>Culture:</strong> ${escapeHtml(f.internalCulture)} · ${escapeHtml(f.history)}</p>
        </div>
      `).join("")}</div>`;
    }

    // K. Events
    if (el("secEventsBody")) {
      el("secEventsBody").innerHTML = `<div class="sub-card-grid">${a.events.map((ev) => `
        <div class="sub-card">
          <div class="sub-card-top"><strong>${escapeHtml(ev.name)}</strong><span class="mini-tag">${escapeHtml(ev.category)}</span></div>
          <p class="sub-meta">${escapeHtml(ev.frequency)} · ${escapeHtml(ev.participationLevel)} · Rep ${ev.reputation}</p>
          <p class="sub-desc">${escapeHtml(ev.description)}</p>
        </div>
      `).join("")}</div>`;
    }

    // L. Story & Lore
    if (el("secLoreBody")) {
      el("secLoreBody").innerHTML = `
        <p><strong>Complete Academy Description:</strong> ${escapeHtml(a.lore.completeDescription)}</p>
        <p><strong>Main Academy Story:</strong> ${escapeHtml(a.lore.mainStory)}</p>
        <p><strong>Notable Past Event:</strong> ${escapeHtml(a.lore.notablePastEvent)}</p>
        <p><strong>Current Situation:</strong> ${escapeHtml(a.lore.currentSituation)}</p>
        <p><strong>Famous Alumni Story:</strong> ${escapeHtml(a.lore.famousAlumniStory)}</p>
        <p><strong>Internal Rivalries:</strong> ${escapeHtml(a.lore.internalRivalries)}</p>
        <p><strong>Academy Mystery:</strong> ${escapeHtml(a.lore.academyMystery)}</p>
        <p><strong>Future Possibilities:</strong> ${escapeHtml(a.lore.futurePossibilities)}</p>
      `;
    }

    // Sync customization fields
    if (el("customNameInput")) el("customNameInput").value = a.identity.name;
    if (el("customMottoInput")) el("customMottoInput").value = a.identity.motto;
    if (el("customTypeSelect")) el("customTypeSelect").value = a.identity.academyType;
    if (el("customMainColour")) el("customMainColour").value = a.emblem.mainColour;
    if (el("customSecondaryColour")) el("customSecondaryColour").value = a.emblem.secondaryColour;
    if (el("customAccentColour")) el("customAccentColour").value = a.emblem.accentColour;
    if (el("customEmblemInput")) el("customEmblemInput").value = a.emblem.emblemName;
    if (el("customUniformInput")) el("customUniformInput").value = a.emblem.uniformTheme;
    if (el("customArchInput")) el("customArchInput").value = a.emblem.architecture;
    if (el("customDescInput")) el("customDescInput").value = a.lore.completeDescription;

    // Sync Artwork
    const savedArt = COL.getUpload(a.id);
    if (savedArt && savedArt.src) {
      state.artSrc = savedArt.src;
      state.artMode = savedArt.source || "upload";
    } else if (state.artMode !== "ai") {
      state.artSrc = IMG.DEFAULT_PLACEHOLDER;
      state.artMode = "placeholder";
    }
    updateArtworkDisplay();
  }

  function handleGenerate(ignoreLocks) {
    playClickTone();
    const opts = {
      academyType: el("typeSelect") ? el("typeSelect").value : "Random",
      academySize: el("sizeSelect") ? el("sizeSelect").value : "Random",
    };
    const academy = GEN.generateAcademy(opts, ignoreLocks ? {} : state.locks, state.currentAcademy);
    state.currentAcademy = academy;
    state.artSrc = IMG.DEFAULT_PLACEHOLDER;
    state.artMode = "placeholder";
    COL.pushRecent(academy);
    renderAcademy();
    renderRecent();
    if (state.compareIncludeCurrent) renderComparison();
    showToast(`Generated ${academy.identity.name} (${academy.identity.academyType} · Rank ${academy.rank})!`);
    return academy;
  }

  function handleRerollSection(sectionKey) {
    if (!state.currentAcademy) {
      showToast("Generate an academy first.", true);
      return;
    }
    playClickTone();
    let options = {};
    if (sectionKey === "type") {
      const msg = "Changing Academy Type may make existing curriculum, facilities, clubs, or factions mismatched.\n\nClick OK to realign those sections to the new Academy Type, or Cancel to keep existing sections unchanged.";
      const align = typeof window.confirm === "function" ? window.confirm(msg) : false;
      options = { alignSections: align };
    }
    state.currentAcademy = GEN.rerollSection(state.currentAcademy, sectionKey, options);
    renderAcademy();
    if (state.compareIncludeCurrent) renderComparison();
    showToast(`Rerolled ${sectionKey.toUpperCase()} section.`);
  }

  function handleResetAcademy() {
    playClickTone();
    state.currentAcademy = null;
    state.artSrc = IMG.DEFAULT_PLACEHOLDER;
    state.artMode = "placeholder";
    Object.keys(state.locks).forEach((k) => { state.locks[k] = false; });
    document.querySelectorAll("[data-lock-section]").forEach((cb) => { cb.checked = false; });
    updateResultVisibility();
    updateDashboardPreview();
    showToast("Current academy reset.");
  }

  function handleCopyAcademy() {
    const a = state.currentAcademy;
    if (!a) return;
    const text = [
      `=== ACADEMY RNG: ${a.identity.name} (${a.id}) ===`,
      `Full Name: ${a.identity.fullName} ("${a.identity.alias}")`,
      `Motto: "${a.identity.motto}"`,
      `Type: ${a.identity.academyType} (${a.identity.genre}) | Size: ${a.identity.size} | Founded: ${a.identity.foundingYear}`,
      `Rank: ${a.rank} (${a.rarity.name}, ${a.metrics.compositeScore}/100) | Academic Rep: ${a.metrics.academicReputation}/100`,
      `Emblem: ${a.emblem.emblemName} (${a.emblem.mainColour}, ${a.emblem.secondaryColour}, ${a.emblem.accentColour})`,
      `Students: ${a.students.totalPopulation} (${a.students.ageRange}) | Staff: ${a.staff.length} | Facilities: ${a.facilities.length}`,
      `Curriculum (${a.curriculum.length}): ${a.curriculum.map((s) => s.name).join(", ")}`,
      `Clubs (${a.clubs.length}): ${a.clubs.map((c) => c.name).join(", ")}`,
      `Factions (${a.factions.length}): ${a.factions.map((f) => f.name).join(", ")}`,
      `Events (${a.events.length}): ${a.events.map((e) => e.name).join(", ")}`,
      `Overview: ${a.lore.completeDescription}`,
    ].join("\n");

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast("Complete academy profile copied!"))
        .catch(() => showToast("Could not access clipboard.", true));
    } else {
      showToast("Clipboard API unavailable in this browser.", true);
    }
  }

  function renderRecent() {
    const list = el("recentAcademiesList");
    if (!list) return;
    const recent = COL.getRecent();
    list.innerHTML = "";
    if (!recent.length) {
      list.innerHTML = `<p class="muted-note">No recent academies yet. Click <strong>GENERATE ACADEMY</strong> to create your first institution.</p>`;
      return;
    }
    recent.forEach((a) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "recent-pill";
      btn.innerHTML = `<span class="recent-name"></span><span class="recent-meta"></span>`;
      btn.querySelector(".recent-name").textContent = `${a.identity.name} · Rank ${a.rank}`;
      btn.querySelector(".recent-meta").textContent = `${a.identity.academyType} · ${a.students.totalPopulation} students`;
      btn.addEventListener("click", () => {
        state.currentAcademy = a;
        state.artMode = "placeholder";
        renderAcademy();
        scrollToSection("generatorSection");
        showToast(`Loaded recent academy: ${a.identity.name}`);
      });
      list.appendChild(btn);
    });
  }

  function renderCollection() {
    const grid = el("collectionGrid");
    const countEl = el("collectionCount");
    const dashCount = el("dashSavedCount");
    const allSaved = COL.getCollection();
    if (dashCount) dashCount.textContent = String(allSaved.length);
    if (!grid) return;

    const items = COL.queryCollection({
      search: el("collectionSearch") ? el("collectionSearch").value : "",
      type: el("filterType") ? el("filterType").value : "All",
      size: el("filterSize") ? el("filterSize").value : "All",
      rank: el("filterRank") ? el("filterRank").value : "All",
      rarity: el("filterRarity") ? el("filterRarity").value : "All",
      sort: el("sortCollection") ? el("sortCollection").value : "newest",
    });

    if (countEl) countEl.textContent = `${items.length} / ${allSaved.length} saved academy(ies)`;
    grid.innerHTML = "";
    if (!items.length) {
      grid.innerHTML = `<p class="muted-note">No saved academies match these filters. Generate an academy and click <strong>SAVE ACADEMY</strong>.</p>`;
      return;
    }

    items.forEach((a) => {
      const card = document.createElement("article");
      card.className = "saved-card";
      const inCompare = state.compareIds.includes(a.id);

      const head = document.createElement("div");
      head.className = "saved-card-head";
      const h4 = document.createElement("h4");
      h4.textContent = a.identity.name;
      const badge = document.createElement("span");
      badge.className = "rank-pill";
      badge.textContent = `${a.rarity.name} · ${a.rank}`;
      badge.style.color = a.rarity.color;
      badge.style.borderColor = a.rarity.border;
      head.appendChild(h4);
      head.appendChild(badge);

      const meta = document.createElement("p");
      meta.className = "saved-meta";
      meta.textContent = `${a.identity.academyType} · ${a.identity.size} · Rep ${a.metrics.academicReputation}/100`;

      const specs = document.createElement("p");
      specs.className = "saved-specs";
      specs.textContent = `${a.students.totalPopulation.toLocaleString("en-US")} Students · ${a.staff.length} Staff · ${a.facilities.length} Facilities`;

      const actions = document.createElement("div");
      actions.className = "saved-actions";

      const loadBtn = document.createElement("button");
      loadBtn.type = "button";
      loadBtn.className = "btn btn-sm btn-primary";
      loadBtn.textContent = "LOAD";
      loadBtn.addEventListener("click", () => {
        state.currentAcademy = a;
        state.artMode = "placeholder";
        renderAcademy();
        scrollToSection("generatorSection");
        showToast(`Loaded ${a.identity.name}`);
      });

      const cmpBtn = document.createElement("button");
      cmpBtn.type = "button";
      cmpBtn.className = inCompare ? "btn btn-sm btn-accent" : "btn btn-sm btn-secondary";
      cmpBtn.textContent = inCompare ? "IN COMPARE ✓" : "+ COMPARE";
      cmpBtn.addEventListener("click", () => {
        if (state.compareIds.includes(a.id)) state.compareIds = state.compareIds.filter((x) => x !== a.id);
        else state.compareIds.push(a.id);
        renderCollection();
        renderComparison();
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-sm btn-danger";
      delBtn.textContent = "DELETE";
      delBtn.addEventListener("click", () => {
        COL.deleteAcademy(a.id);
        state.compareIds = state.compareIds.filter((x) => x !== a.id);
        renderCollection();
        renderComparison();
        showToast(`Deleted ${a.identity.name}`);
      });

      actions.appendChild(loadBtn);
      actions.appendChild(cmpBtn);
      actions.appendChild(delBtn);
      card.appendChild(head);
      card.appendChild(meta);
      card.appendChild(specs);
      card.appendChild(actions);
      grid.appendChild(card);
    });
  }

  function renderComparison() {
    const host = el("comparisonTableWrap");
    const status = el("comparisonStatus");
    if (!host) return;

    const saved = COL.getCollection();
    const list = [];
    if (state.compareIncludeCurrent && state.currentAcademy) list.push(state.currentAcademy);
    state.compareIds.forEach((id) => {
      const found = saved.find((x) => x.id === id);
      if (found && !list.some((x) => x.id === found.id)) list.push(found);
    });

    if (status) {
      status.textContent = `Selected for comparison: ${list.length} academy(ies) (select 2 or more from Academy Collection or include Current Academy).`;
    }

    const report = CMP.compareAcademies(list);
    if (!report) {
      host.innerHTML = `<p class="muted-note">Select at least <strong>2 academies</strong> (click <strong>+ COMPARE</strong> on saved academies or toggle <strong>Include Current Academy</strong>) to compare them side-by-side.</p>`;
      return;
    }

    let html = `<div class="table-scroll"><table class="compare-table"><thead><tr><th>DIMENSION</th>`;
    report.academies.forEach((a) => {
      html += `<th>${escapeHtml(a.identity.name)}<br/><span class="th-sub">${escapeHtml(a.id)}</span></th>`;
    });
    html += `</tr></thead><tbody>`;
    report.rows.forEach((r) => {
      const maxVal = r.numeric && Array.isArray(r.raw) ? Math.max(...r.raw) : null;
      const allSame = r.numeric && Array.isArray(r.raw) ? r.raw.every((v) => v === r.raw[0]) : true;
      html += `<tr><td class="row-label">${escapeHtml(r.label)}</td>`;
      r.vals.forEach((v, idx) => {
        const highlight = r.numeric && !allSame && r.raw[idx] === maxVal ? ` class="cell-hi"` : "";
        html += `<td${highlight}>${escapeHtml(v)}</td>`;
      });
      html += `</tr>`;
    });
    html += `</tbody></table></div>`;
    html += `<div class="compare-highlights"><strong>STRENGTH SUMMARIES:</strong><ul>`;
    report.strengths.forEach((s) => { html += `<li>${escapeHtml(s)}</li>`; });
    html += `</ul>`;
    if (report.differences.length) {
      html += `<strong>KEY DIFFERENCES:</strong><ul>${report.differences.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}</ul>`;
    }
    html += `<p class="muted-note">${escapeHtml(report.note)}</p></div>`;
    host.innerHTML = html;
  }

  function updateUploadQuotaUI() {
    if (el("uploadQuotaNote")) {
      el("uploadQuotaNote").textContent = `Stored uploads: ${COL.getUploadCount()} / ${COL.MAX_UPLOADS} (FIFO, compressed ≤ 420px JPEG)`;
    }
  }

  function updateCooldownUI() {
    const remMs = IMG.getCooldownRemainingMs();
    const note = el("aiCooldownNote");
    const gBtn = el("genAiImageBtn");
    const rBtn = el("regenAiImageBtn");
    if (remMs > 0) {
      const sec = Math.ceil(remMs / 1000);
      if (note) note.textContent = `Pollinations.ai free-tier cooldown: ${sec}s remaining.`;
      if (gBtn) gBtn.disabled = true;
      if (rBtn) rBtn.disabled = true;
    } else {
      if (note) note.textContent = "Pollinations.ai Classic free tier ready (no API key, ~45s cooldown per request).";
      if (gBtn) gBtn.disabled = false;
      if (rBtn) rBtn.disabled = false;
    }
  }

  function startCooldownTicker() {
    updateCooldownUI();
    if (state.cooldownTimer) clearInterval(state.cooldownTimer);
    state.cooldownTimer = setInterval(updateCooldownUI, 1000);
  }

  async function handleAiGenerate() {
    if (!state.currentAcademy) {
      showToast("Generate an academy first.", true);
      return;
    }
    if (el("aiStatusMsg")) el("aiStatusMsg").textContent = "Generating 2D pixel-art academy illustration via Pollinations.ai Classic...";
    const res = await IMG.generateAiImage(state.currentAcademy);
    updateCooldownUI();
    if (!res.ok) {
      if (el("aiStatusMsg")) el("aiStatusMsg").textContent = res.message;
      showToast(res.message, true);
      return;
    }
    state.artSrc = res.url;
    state.artMode = "ai";
    updateArtworkDisplay();
    if (el("aiStatusMsg")) el("aiStatusMsg").textContent = "AI pixel-art academy generated without modifying academy data!";
    showToast("AI pixel-art academy illustration generated!");
  }

  async function handlePngExport(cardType) {
    if (!state.currentAcademy) {
      showToast("Generate an academy before exporting PNG.", true);
      return;
    }
    const res = await EXP.exportCardPng(cardType, state.currentAcademy, state.artSrc);
    if (!res.ok) {
      showToast(res.message, true);
      return;
    }
    showToast(`Exported ${res.filename}!`);
  }

  function bindEvents() {
    document.querySelectorAll(".nav-link[data-target]").forEach((btn) => {
      btn.addEventListener("click", () => scrollToSection(btn.dataset.target));
    });
    if (el("navToggleBtn")) {
      el("navToggleBtn").addEventListener("click", () => {
        const nav = el("navLinks");
        if (!nav) return;
        const open = nav.classList.toggle("is-open");
        el("navToggleBtn").setAttribute("aria-expanded", String(open));
      });
    }

    if (el("dashGenerateBtn")) {
      el("dashGenerateBtn").addEventListener("click", () => {
        scrollToSection("generatorSection");
        handleGenerate(false);
      });
    }
    if (el("dashCollectionBtn")) {
      el("dashCollectionBtn").addEventListener("click", () => scrollToSection("collectionSection"));
    }

    if (el("generateAcademyBtn")) el("generateAcademyBtn").addEventListener("click", () => handleGenerate(false));
    if (el("generateAgainBtn")) el("generateAgainBtn").addEventListener("click", () => handleGenerate(false));
    if (el("randomizeAllBtn")) el("randomizeAllBtn").addEventListener("click", () => handleGenerate(true));
    if (el("resetAcademyBtn")) el("resetAcademyBtn").addEventListener("click", handleResetAcademy);
    if (el("copyAcademyBtn")) el("copyAcademyBtn").addEventListener("click", handleCopyAcademy);
    if (el("saveAcademyBtn")) {
      el("saveAcademyBtn").addEventListener("click", () => {
        if (!state.currentAcademy) return;
        const r = COL.saveAcademy(state.currentAcademy);
        if (r.ok) {
          renderCollection();
          showToast(r.updated ? `Updated ${state.currentAcademy.identity.name} in Collection!` : `Saved ${state.currentAcademy.identity.name} to Collection!`);
        } else {
          showToast("Could not save academy (LocalStorage quota full).", true);
        }
      });
    }

    // Section Rerolls & Locks
    document.querySelectorAll("[data-reroll-section]").forEach((btn) => {
      btn.addEventListener("click", () => handleRerollSection(btn.dataset.rerollSection));
    });
    document.querySelectorAll("[data-lock-section]").forEach((cb) => {
      cb.addEventListener("change", () => {
        state.locks[cb.dataset.lockSection] = !!cb.checked;
      });
    });

    // Customization
    if (el("customPresetSelect")) {
      el("customPresetSelect").addEventListener("change", () => {
        const preset = DATA.VISUAL_PRESETS[Number(el("customPresetSelect").value)];
        if (!preset) return;
        if (el("customMainColour")) el("customMainColour").value = preset.mainColour;
        if (el("customSecondaryColour")) el("customSecondaryColour").value = preset.secondaryColour;
        if (el("customAccentColour")) el("customAccentColour").value = preset.accentColour;
        if (el("customUniformInput")) el("customUniformInput").value = preset.uniform;
        if (el("customArchInput")) el("customArchInput").value = preset.architecture;
      });
    }
    if (el("applyCustomBtn")) {
      el("applyCustomBtn").addEventListener("click", () => {
        if (!state.currentAcademy) {
          showToast("Generate an academy first.", true);
          return;
        }
        const nextType = el("customTypeSelect") ? el("customTypeSelect").value : state.currentAcademy.identity.academyType;
        if (nextType !== state.currentAcademy.identity.academyType && typeof window.confirm === "function") {
          const ok = window.confirm(`Change Academy Type from ${state.currentAcademy.identity.academyType} to ${nextType}? Other generated sections will remain preserved.`);
          if (!ok) return;
        }
        state.currentAcademy = GEN.applyCustomization(state.currentAcademy, {
          name: el("customNameInput") ? el("customNameInput").value : "",
          motto: el("customMottoInput") ? el("customMottoInput").value : "",
          academyType: nextType,
          mainColour: el("customMainColour") ? el("customMainColour").value : "",
          secondaryColour: el("customSecondaryColour") ? el("customSecondaryColour").value : "",
          accentColour: el("customAccentColour") ? el("customAccentColour").value : "",
          emblemName: el("customEmblemInput") ? el("customEmblemInput").value : "",
          uniformTheme: el("customUniformInput") ? el("customUniformInput").value : "",
          architecture: el("customArchInput") ? el("customArchInput").value : "",
          description: el("customDescInput") ? el("customDescInput").value : "",
        });
        renderAcademy();
        showToast("Customization applied without regenerating unrelated sections!");
      });
    }

    // AI Image & Upload
    if (el("genAiImageBtn")) el("genAiImageBtn").addEventListener("click", handleAiGenerate);
    if (el("regenAiImageBtn")) el("regenAiImageBtn").addEventListener("click", handleAiGenerate);
    if (el("copyPromptBtn")) {
      el("copyPromptBtn").addEventListener("click", () => {
        const txt = IMG.buildPrompt(state.currentAcademy);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(() => showToast("AI pixel-art prompt copied!"))
            .catch(() => showToast("Clipboard unavailable.", true));
        }
      });
    }
    if (el("uploadArtInput")) {
      el("uploadArtInput").addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file || !state.currentAcademy) return;
        const res = await IMG.compressUploadedFile(file);
        e.target.value = "";
        if (!res.ok) { showToast(res.error, true); return; }
        COL.saveUpload(state.currentAcademy.id, { src: res.src, source: "upload" });
        state.artSrc = res.src;
        state.artMode = "upload";
        updateArtworkDisplay();
        updateUploadQuotaUI();
        showToast("Uploaded custom academy artwork!");
      });
    }
    if (el("restoreArtBtn")) {
      el("restoreArtBtn").addEventListener("click", () => {
        if (state.currentAcademy) COL.removeUpload(state.currentAcademy.id);
        state.artSrc = IMG.DEFAULT_PLACEHOLDER;
        state.artMode = "placeholder";
        updateArtworkDisplay();
        updateUploadQuotaUI();
        showToast("Restored default pixel-art academy placeholder.");
      });
    }

    // 3 PNG Cards + PDF Print
    if (el("exportIdentityPngBtn")) el("exportIdentityPngBtn").addEventListener("click", () => handlePngExport("identity"));
    if (el("exportEmblemPngBtn")) el("exportEmblemPngBtn").addEventListener("click", () => handlePngExport("emblem"));
    if (el("exportProfilePngBtn")) el("exportProfilePngBtn").addEventListener("click", () => handlePngExport("profile"));
    if (el("exportPdfBtn")) el("exportPdfBtn").addEventListener("click", () => EXP.printPdf());

    // Collection Filters, Search, Clear, JSON Export/Import
    ["collectionSearch", "filterType", "filterSize", "filterRank", "filterRarity", "sortCollection"].forEach((id) => {
      const n = el(id);
      if (n) n.addEventListener(id === "collectionSearch" ? "input" : "change", renderCollection);
    });
    if (el("clearCollectionBtn")) {
      el("clearCollectionBtn").addEventListener("click", () => {
        if (!COL.getCollection().length) return;
        if (typeof window.confirm === "function" && !window.confirm("Delete all saved academies in ACADEMY RNG? Other RNGHub generators remain untouched.")) return;
        COL.clearCollection();
        state.compareIds = [];
        renderCollection();
        renderComparison();
        showToast("Cleared Academy Collection.");
      });
    }
    if (el("exportJsonBtn")) {
      el("exportJsonBtn").addEventListener("click", () => {
        const json = COL.exportJson();
        const blob = new Blob([json], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "academyRNG-collection-backup.json";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast("Exported ACADEMY RNG JSON backup!");
      });
    }
    if (el("importJsonInput")) {
      el("importJsonInput").addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const res = COL.importJson(reader.result);
          e.target.value = "";
          if (!res.ok) { showToast(res.error, true); return; }
          renderCollection();
          showToast(`Imported ${res.added} academy(ies) (total: ${res.total}).`);
        };
        reader.readAsText(file);
      });
    }

    // Comparison
    if (el("compareCurrentToggle")) {
      el("compareCurrentToggle").addEventListener("change", (e) => {
        state.compareIncludeCurrent = !!e.target.checked;
        renderComparison();
      });
    }
    if (el("clearCompareBtn")) {
      el("clearCompareBtn").addEventListener("click", () => {
        state.compareIds = [];
        state.compareIncludeCurrent = false;
        if (el("compareCurrentToggle")) el("compareCurrentToggle").checked = false;
        renderCollection();
        renderComparison();
        showToast("Cleared comparison selection.");
      });
    }

    // Settings
    const saveSettingsNow = () => {
      COL.saveSettings({
        soundEffects: el("settingSound") ? el("settingSound").checked : true,
        animations: el("settingAnimations") ? el("settingAnimations").checked : true,
        reduceMotion: el("settingReduceMotion") ? el("settingReduceMotion").checked : false,
        theme: el("settingTheme") ? el("settingTheme").value : "dark-academia",
      });
      applySettings();
    };
    ["settingSound", "settingAnimations", "settingReduceMotion", "settingTheme"].forEach((id) => {
      if (el(id)) el(id).addEventListener("change", saveSettingsNow);
    });
    if (el("restoreSettingsBtn")) {
      el("restoreSettingsBtn").addEventListener("click", () => {
        COL.resetSettings();
        applySettings();
        showToast("Restored default ACADEMY RNG settings.");
      });
    }
    if (el("clearAllDataBtn")) {
      el("clearAllDataBtn").addEventListener("click", () => {
        if (typeof window.confirm === "function" && !window.confirm("Clear ALL ACADEMY RNG LocalStorage data? Other RNGHub generators will NOT be affected.")) return;
        COL.clearAllAcademyData();
        state.compareIds = [];
        state.compareIncludeCurrent = false;
        handleResetAcademy();
        applySettings();
        renderRecent();
        renderCollection();
        renderComparison();
        updateUploadQuotaUI();
        updateCooldownUI();
        showToast("Cleared all academyRNG_* local data.");
      });
    }
  }

  function init() {
    populateDropdowns();
    applySettings();
    bindEvents();
    updateResultVisibility();
    updateDashboardPreview();
    renderRecent();
    renderCollection();
    renderComparison();
    updateUploadQuotaUI();
    startCooldownTicker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.AcademyApp = {
    state,
    init,
    handleGenerate,
    handleRerollSection,
    handleResetAcademy,
    renderAcademy,
    renderCollection,
    renderComparison,
  };
})(window, document);
