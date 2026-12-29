/**
 * BACKSTORY RNG — Main Character Lore & Chronicle Archive UI Controller
 * Coordinates all 12 sections, locks, section rerolls, 7 writing styles,
 * Story Connections, editable 5-tab Chronicle Archive, AI Portraits & PNG/PDF export.
 */
(function (window, document) {
  "use strict";

  const DATA = window.BackstoryData;
  const STORE = window.BackstoryStorage;
  const GEN = window.BackstoryGenerator;
  const ARCH = window.BackstoryArchive;
  const IMG = window.BackstoryImageGenerator;
  const EXP = window.BackstoryExport;

  const state = {
    currentChar: null,
    currentConnection: null,
    currentArtSrc: IMG.DEFAULT_PLACEHOLDER,
    currentArtMode: "placeholder",
    activeTab: "characters",
    editingTarget: null,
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
    el("dashCharCount").textContent = String(c.characters);
    el("dashStoryCount").textContent = String(c.backstories);
    el("dashTimelineCount").textContent = String(c.timelines);
    el("dashArcCount").textContent = String(c.arcs);
    el("dashConnCount").textContent = String(c.connections);
  }

  function populateDropdowns() {
    const setOpts = DATA.SETTINGS.map((s) => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)}</option>`).join("");
    const nameOpts = Object.keys(DATA.NAME_STYLES).map((n) => `<option value="${escapeHtml(n)}">${escapeHtml(n)}</option>`).join("");
    const origOpts = DATA.ORIGIN_PRESETS.map((o) => `<option value="${escapeHtml(o.name)}">${escapeHtml(o.name)}</option>`).join("");
    const arcOpts = DATA.ARC_PRESETS.map((a) => `<option value="${escapeHtml(a.name)}">${escapeHtml(a.name)}</option>`).join("");
    const endOpts = DATA.ENDINGS.map((e) => `<option value="${escapeHtml(e.name)}">${escapeHtml(e.name)}</option>`).join("");
    const styleOpts = DATA.WRITING_STYLES.map((w) => `<option value="${escapeHtml(w)}">${escapeHtml(w)}</option>`).join("");
    const persOpts = DATA.PERSONALITIES.main.map((p) => `<option value="${escapeHtml(p)}">${escapeHtml(p)}</option>`).join("");

    el("settingFilter").innerHTML = '<option value="Any">Any World Setting (7)</option>' + setOpts;
    el("settingFilter").value = state.settings.settingFilter || "Any";

    el("namingStyleSelect").innerHTML = '<option value="Auto">Auto (Match Setting)</option>' + nameOpts;
    el("namingStyleSelect").value = state.settings.namingStyle || "Auto";

    el("originPresetFilter").innerHTML = '<option value="Any">Any Origin Preset (10)</option>' + origOpts;
    el("originPresetFilter").value = state.settings.originPreset || "Any";

    el("arcPresetSelect").innerHTML = '<option value="Any">Any Arc Preset (10)</option>' + arcOpts;
    el("arcPresetSelect").value = state.settings.arcPreset || "Any";

    el("endingTypeSelect").innerHTML = '<option value="Any">Any Ending (6)</option>' + endOpts;
    el("endingTypeSelect").value = state.settings.endingType || "Any";

    el("writingStyleSelect").innerHTML = styleOpts;
    el("writingStyleSelect").value = state.settings.writingStyle || "Detailed Biography";

    el("eventCountSelect").value = String(state.settings.eventCount || 5);
    el("relationCountSelect").value = String(state.settings.relationCount || 3);
    el("batchCount").value = String(state.settings.batchCount || 3);

    el("archSettingFilter").innerHTML = '<option value="All">All Settings</option>' + setOpts;
    el("archOriginFilter").innerHTML = '<option value="All">All Origins</option>' + origOpts;
    el("archPersonalityFilter").innerHTML = '<option value="All">All Personalities</option>' + persOpts;
    el("archArcFilter").innerHTML = '<option value="All">All Arcs</option>' + arcOpts;

    state.activeTab = state.settings.archiveTab || "characters";

    const lockMap = {
      lockSetting: "setting",
      lockSpecies: "species",
      lockOrigin: "origin",
      lockPersonality: "personality",
      lockArc: "arc",
      lockSecret: "secret",
    };
    Object.entries(lockMap).forEach(([id, key]) => {
      const cb = el(id);
      if (cb) cb.checked = Boolean(state.settings.locks && state.settings.locks[key]);
    });
  }

  function readSettingsFromUI() {
    const locks = {
      setting: Boolean(el("lockSetting") && el("lockSetting").checked),
      species: Boolean(el("lockSpecies") && el("lockSpecies").checked),
      origin: Boolean(el("lockOrigin") && el("lockOrigin").checked),
      personality: Boolean(el("lockPersonality") && el("lockPersonality").checked),
      arc: Boolean(el("lockArc") && el("lockArc").checked),
      secret: Boolean(el("lockSecret") && el("lockSecret").checked),
    };
    state.settings = {
      settingFilter: el("settingFilter").value || "Any",
      namingStyle: el("namingStyleSelect").value || "Auto",
      originPreset: el("originPresetFilter").value || "Any",
      arcPreset: el("arcPresetSelect").value || "Any",
      endingType: el("endingTypeSelect").value || "Any",
      writingStyle: el("writingStyleSelect").value || "Detailed Biography",
      eventCount: Number(el("eventCountSelect").value || 5),
      relationCount: Number(el("relationCountSelect").value || 3),
      batchCount: Number(el("batchCount").value || 3),
      archiveTab: state.activeTab || "characters",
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
    el("charArtImg").src = state.currentArtSrc;
    const labels = { placeholder: "PLACEHOLDER", ai: "AI PORTRAIT", uploaded: "LOCAL UPLOAD" };
    el("artModeBadge").textContent = labels[state.currentArtMode] || "PLACEHOLDER";
    if (statusMsg) el("artStatusText").textContent = statusMsg;

    const hasSaved = Boolean(state.currentChar && STORE.getUpload(state.currentChar.id));
    el("btnRemoveUpload").classList.toggle("hidden", !hasSaved);
  }

  function syncArtForCharacter(charObj, preserveArt) {
    el("artPromptText").value = charObj ? IMG.buildPrompt(charObj) : "";
    el("corsFallbackBox").classList.add("hidden");

    const saved = charObj ? STORE.getUpload(charObj.id) : null;
    if (saved && saved.src) {
      setDisplayedArt(saved.src, "uploaded", "Loaded saved local character portrait.");
    } else if (!preserveArt) {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Showing default pixel-art character placeholder.");
    }
    updateUploadQuotaUI();
  }

  function renderCompleteBackstoryBox(c) {
    const paras = String(c.narrative || "")
      .split(/\n+/)
      .filter(Boolean)
      .map((p) => `<p>${escapeHtml(p)}</p>`)
      .join("");
    el("completeBackstoryBox").innerHTML = `
      <div class="story-doc-header">
        <span class="mini-badge rank-mini">${escapeHtml(c.writingStyle.toUpperCase())}</span>
        <span class="mini-badge">${escapeHtml(c.identity.worldSetting)}</span>
        <span class="mini-badge">${escapeHtml(c.id)}</span>
      </div>
      <h3 class="story-doc-title">${escapeHtml(c.identity.name)} &mdash; ${escapeHtml(c.identity.title)}</h3>
      <div class="story-doc-body">${paras}</div>
      <div class="story-doc-footer">
        <strong>Arc:</strong> ${escapeHtml(c.arc.preset)} &rarr; ${escapeHtml(c.arc.endingType)} &middot;
        <strong>Motivation:</strong> ${escapeHtml(c.personality.primaryMotivation)} &middot;
        <strong>STARLESS STUDIO / RNGHub</strong>
      </div>
    `;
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

  function renderCharacter(c, opts) {
    revealMainResults();
    if (!c) return;
    const preserveArt = Boolean(opts && opts.preserveArt);
    state.currentChar = c;
    STORE.saveCurrentCharacter(c);

    const idn = c.identity;
    const rar = c.rarity;
    el("characterSection").style.setProperty("--rarity-border", rar.border || rar.color);

    el("charTitleHeading").textContent = idn.name;
    el("charSubtitle").textContent = `"${idn.nickname}" — ${idn.title} (${idn.occupation})`;

    const rBadge = el("rarityBadge");
    rBadge.textContent = rar.name.toUpperCase();
    rBadge.style.color = rar.color;
    rBadge.style.borderColor = rar.border || rar.color;
    rBadge.style.backgroundColor = rar.badgeBg || "#1A1228";

    el("settingBadge").textContent = idn.worldSetting.toUpperCase();
    el("originBadge").textContent = c.origin.preset.toUpperCase();
    el("charIdBadge").textContent = c.id;
    el("connALabel").textContent = idn.name;

    // 2. Identity Grid
    el("identityGrid").innerHTML = [
      tileCell("Character Name", idn.name),
      tileCell("Nickname / Title", `"${idn.nickname}" · ${idn.title}`),
      tileCell("Age Category", idn.ageCategory),
      tileCell("Gender", idn.gender),
      tileCell("Species / Origin Type", idn.raceOriginType),
      tileCell("Occupation", idn.occupation),
      tileCell("Social Status", idn.socialStatus),
      tileCell("Personality Type", idn.personalityType),
      tileCell("Alignment", idn.alignment),
      tileCell("World Setting", idn.worldSetting),
    ].join("");

    // 3. Origin Grid
    const o = c.origin;
    el("originGrid").innerHTML = [
      tileCell("Origin Preset", o.preset),
      tileCell("Birthplace & Homeland", `${o.birthplace}, ${o.homeland}`),
      tileCell("Family Background", o.familyBackground),
      tileCell("Childhood Environment", o.childhoodEnvironment),
      tileCell("Social Class", o.socialClass),
      tileCell("Early Life", o.earlyLife),
      tileCell("Childhood Memory", o.childhoodMemory),
      tileCell("Important Childhood Event", o.importantChildhoodEvent),
      tileCell("First Major Achievement", o.firstMajorAchievement),
      tileCell("First Major Failure", o.firstMajorFailure),
      tileCell("Early Talent", o.earlyTalent),
      tileCell("Hidden Potential", o.hiddenPotential),
    ].join("");

    // 4. Chronological Timeline
    el("timelineContainer").innerHTML = (c.timeline || [])
      .map(
        (ev) => `
        <article class="timeline-item">
          <div class="timeline-marker">
            <span class="mini-badge rank-mini">${escapeHtml(ev.lifeStage)}</span>
            <span class="mini-badge">${escapeHtml(ev.category)}</span>
          </div>
          <h4>${escapeHtml(ev.eventName)}</h4>
          <p class="tl-loc">${escapeHtml(ev.location)} &middot; Involved: ${escapeHtml(ev.peopleInvolved)}</p>
          <p class="tl-desc">${escapeHtml(ev.description)}</p>
          <p class="tl-meta"><strong>Consequence:</strong> ${escapeHtml(ev.consequences)} | <strong>Emotion:</strong> ${escapeHtml(ev.emotionalImpact)} | <strong>Long-Term:</strong> ${escapeHtml(ev.longTermEffect)}</p>
        </article>
      `
      )
      .join("");

    // 5. Personality & Motivation
    const p = c.personality;
    el("motivationTag").textContent = `DRIVE: ${p.primaryMotivation.toUpperCase()}`;
    el("personalityLeftBody").innerHTML = [
      kvRow("Main Personality", p.mainPersonality),
      kvRow("Primary Motivation", p.primaryMotivation),
      kvRow("Positive Traits", (p.positiveTraits || []).join(" · ")),
      kvRow("Negative Traits", (p.negativeTraits || []).join(" · ")),
      kvRow("Strengths", p.strengths),
      kvRow("Weaknesses", p.weaknesses),
      kvRow("Habits", p.habits),
      kvRow("Values & Beliefs", `${p.values} — "${p.beliefs}"`),
    ].join("");

    el("personalityRightBody").innerHTML = [
      kvRow("Fears", p.fears),
      kvRow("Dreams", p.dreams),
      kvRow("Ambitions", p.ambitions),
      kvRow("Greatest Regret", p.greatestRegret),
      kvRow("Biggest Secret", p.biggestSecret),
      kvRow("Internal Conflict", p.internalConflict),
      kvRow("External Conflict", p.externalConflict),
    ].join("");

    // 6. Relationships
    el("relationshipsGrid").innerHTML = (c.relationships || [])
      .map(
        (r) => `
        <article class="rel-card">
          <div class="card-badge-row">
            <span class="mini-badge rank-mini">${escapeHtml(r.relationshipType)}</span>
            <span class="mini-badge">${escapeHtml(r.currentStatus)}</span>
          </div>
          <h4>${escapeHtml(r.name)}</h4>
          <p><strong>Personality:</strong> ${escapeHtml(r.personality)}</p>
          <p><strong>Shared History:</strong> ${escapeHtml(r.sharedHistory)}</p>
          <p><strong>Memory:</strong> ${escapeHtml(r.importantMemory)}</p>
          <p><strong>Influence:</strong> ${escapeHtml(r.influence)}</p>
          <p class="rel-role"><strong>Story Relevance:</strong> ${escapeHtml(r.storyRelevance)}</p>
        </article>
      `
      )
      .join("");

    // 7. Major Conflict
    const cf = c.conflict;
    el("conflictGrid").innerHTML = [
      tileCell("Conflict Name", cf.conflictName),
      tileCell("Conflict Type", cf.conflictType),
      tileCell("Main Cause", cf.mainCause),
      tileCell("Involved Characters", cf.involvedCharacters),
      tileCell("Stakes", cf.stakes),
      tileCell("Personal Consequences", cf.personalConsequences),
      tileCell("Internal Struggle", cf.internalStruggle),
      tileCell("External Challenge", cf.externalChallenge),
      tileCell("Possible Resolution", cf.possibleResolution),
      tileCell("Long-Term Impact", cf.longTermImpact),
    ].join("");

    // 8. Character Arc
    const a = c.arc;
    el("arcGrid").innerHTML = [
      tileCell("Arc Preset", a.preset),
      tileCell("Starting Personality", a.startingPersonality),
      tileCell("Initial Situation", a.initialSituation),
      tileCell("Inciting Incident", a.incitingIncident),
      tileCell("First Challenge", a.firstChallenge),
      tileCell("Major Turning Point", a.majorTurningPoint),
      tileCell("Internal Realization", a.internalRealization),
      tileCell("Character Growth", a.characterGrowth),
      tileCell("Final Challenge", a.finalChallenge),
      tileCell("Ending Personality", a.endingPersonality),
      tileCell(`Possible Ending (${a.endingType})`, a.finalOutcome),
    ].join("");

    // 9. Secret & Mystery
    const s = c.secret;
    el("secretGrid").innerHTML = [
      tileCell("Secret Category", s.secretCategory),
      tileCell("Hidden Secret", s.hiddenSecret),
      tileCell("Discovery Clue", s.discoveryClue),
      tileCell("People Who Know", s.peopleWhoKnow),
      tileCell("Reason for Hiding", s.reasonForHiding),
      tileCell("Consequences of Revelation", s.consequencesOfRevelation),
      tileCell("Possible Story Twist", s.possibleTwist),
    ].join("");

    // 10. Complete Backstory Box
    el("writingStyleSelect").value = c.writingStyle || "Detailed Biography";
    renderCompleteBackstoryBox(c);
    syncArtForCharacter(c, preserveArt);
  }

  function renderConnection(conn) {
    openDrawerFor("connectionsSection");
    if (!conn) return;
    state.currentConnection = conn;
    el("connALabel").textContent = conn.charA.identity.name;
    el("connBLabel").textContent = conn.charB.identity.name;
    el("connectionContainer").innerHTML = `
      <div class="special-card">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(conn.connectionType.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(conn.currentConnection)}</span>
          <span class="mini-badge">${escapeHtml(conn.id)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(conn.charA.identity.name)} &harr; ${escapeHtml(conn.charB.identity.name)}</h3>
        <div class="telemetry-grid">
          ${tileCell("Character A", `${conn.charA.identity.name} (${conn.charA.identity.occupation} · ${conn.charA.origin.preset})`)}
          ${tileCell("Character B", `${conn.charB.identity.name} (${conn.charB.identity.occupation} · ${conn.charB.origin.preset})`)}
          ${tileCell("Shared History", conn.sharedHistory)}
          ${tileCell("First Meeting", conn.firstMeeting)}
          ${tileCell("Common Goal", conn.commonGoal)}
          ${tileCell("Conflict Between Them", conn.conflictBetweenThem)}
          ${tileCell("Important Shared Event", conn.importantSharedEvent)}
          ${tileCell("Potential Future Story", conn.potentialFutureStory)}
        </div>
      </div>
    `;
  }

  function renderBatch(list) {
    el("batchPanel").classList.remove("hidden");
    const host = el("batchList");
    host.innerHTML = list
      .map(
        (c, idx) => `
        <article class="arch-card" style="border-color:${escapeHtml(c.rarity.color)}55">
          <div class="card-badge-row">
            <span class="mini-badge" style="color:${escapeHtml(c.rarity.color)};border-color:${escapeHtml(c.rarity.color)}">${escapeHtml(c.rarity.name)}</span>
            <span class="mini-badge rank-mini">${escapeHtml(c.identity.worldSetting)}</span>
          </div>
          <h4 class="arch-card-name">${escapeHtml(c.identity.name)}</h4>
          <p class="arch-card-sub">${escapeHtml(c.identity.occupation)} &middot; ${escapeHtml(c.origin.preset)}</p>
          <div class="arch-card-actions">
            <button type="button" class="btn btn-xs btn-primary" data-batch-act="open" data-idx="${idx}">OPEN</button>
            <button type="button" class="btn btn-xs btn-emerald" data-batch-act="save" data-idx="${idx}">SAVE</button>
          </div>
        </article>
      `
      )
      .join("");

    host.querySelectorAll("button[data-batch-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx"));
        const act = btn.getAttribute("data-batch-act");
        const c = list[idx];
        if (!c) return;
        if (act === "open") renderCharacter(c);
        else handleSaveArchive("characters", c);
      });
    });
  }

  function getArchiveFilters() {
    return {
      search: el("archSearch").value || "",
      setting: el("archSettingFilter").value || "All",
      origin: el("archOriginFilter").value || "All",
      personality: el("archPersonalityFilter").value || "All",
      arc: el("archArcFilter").value || "All",
      sort: el("archSort").value || "newest",
      favouritesOnly: Boolean(el("archFavOnly").checked),
    };
  }

  function openEditModal(tab, item) {
    state.editingTarget = { tab, id: item.id };
    el("editEntryId").textContent = item.id;
    el("editNameInput").value = item.name || "";
    el("editNoteInput").value = item.customNote || "";
    el("archiveEditPanel").classList.remove("hidden");
    el("editNameInput").focus();
  }

  function closeEditModal() {
    state.editingTarget = null;
    el("archiveEditPanel").classList.add("hidden");
  }

  function refreshArchive() {
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-tab") === state.activeTab);
    });
    ARCH.renderArchiveTab(el("archiveList"), el("archiveCountBadge"), state.activeTab, getArchiveFilters(), {
      onOpen(tab, entry) {
        if (tab === "characters" || tab === "backstories") {
          renderCharacter(entry);
          el(tab === "backstories" ? "backstorySection" : "characterSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "timelines" && entry.characterSnapshot) {
          renderCharacter(entry.characterSnapshot);
          el("timelineSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "arcs" && entry.characterSnapshot) {
          renderCharacter(entry.characterSnapshot);
          el("arcSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "connections") {
          renderConnection(entry);
          el("connectionsSection").scrollIntoView({ behavior: "smooth" });
        }
        showStatus(`Loaded "${entry.name}" from Chronicle Archive.`, "info");
      },
      onEdit(tab, entry) {
        openEditModal(tab, entry);
      },
      onToggleFav(tab, id) {
        const val = STORE.toggleFavourite(tab, id);
        refreshArchive();
        showStatus(val ? "Starred in Chronicle Archive (★)." : "Removed Favourite mark.", "info");
      },
      onDelete(tab, id) {
        STORE.deleteFromCollection(tab, id);
        if (state.editingTarget && state.editingTarget.id === id) closeEditModal();
        refreshArchive();
        updateDashboardCounts();
        showStatus("Entry removed from Chronicle Archive.", "warn");
      },
    });
    updateDashboardCounts();
  }

  function handleSaveArchive(tab, entry) {
    if (!entry) return showStatus("Generate an entry first before saving.", "warn");
    const res = STORE.saveToCollection(tab, entry);
    if (res.ok) {
      refreshArchive();
      showStatus(`Saved "${entry.name}" to Chronicle Archive!`, "success");
    } else if (res.reason === "duplicate") {
      showStatus(`"${entry.name}" is already in this Chronicle Archive tab.`, "info");
    } else {
      showStatus("Unable to save (storage quota reached).", "warn");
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
        if (b1) { b1.disabled = false; b1.textContent = "GENERATE PORTRAIT"; }
        if (b2) { b2.disabled = false; b2.textContent = "REGENERATE PORTRAIT"; }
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
    if (!state.currentChar) return;
    const rem = IMG.getCooldownRemaining();
    if (rem > 0) {
      showStatus(`Pollinations.ai free cooldown active: please wait ${rem}s.`, "warn");
      return;
    }
    const prompt = IMG.buildPrompt(state.currentChar);
    el("artPromptText").value = prompt;
    const url = IMG.generateAiImageUrl(prompt);
    IMG.markCooldownNow();
    startCooldownTicker();

    el("artStatusText").textContent = "Generating AI character portrait... (character backstory unchanged)";
    showStatus("Requesting free AI pixel portrait...", "info");

    const loader = new window.Image();
    loader.onload = () => {
      setDisplayedArt(url, "ai", "AI pixel-art character portrait generated!");
      showStatus("AI portrait ready!", "success");
    };
    loader.onerror = () => {
      if (state.currentArtMode !== "uploaded") {
        setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "AI server busy — default placeholder kept. Copy prompt or upload a local image.");
      }
      showStatus("Free AI image server unavailable. Character backstory intact.", "warn");
    };
    loader.src = url;
  }

  async function handleExportPng(allowFallback) {
    if (!state.currentChar) return;
    showStatus("Rendering 900x1280 PNG Character Profile Card...", "info");
    const src = allowFallback ? IMG.DEFAULT_PLACEHOLDER : state.currentArtSrc;
    const res = await EXP.exportProfileCardPng(state.currentChar, src, { allowPlaceholderFallback: Boolean(allowFallback) });
    if (res.ok) {
      el("corsFallbackBox").classList.add("hidden");
      showStatus("Character Profile Card PNG downloaded!", "success");
    } else if (res.corsBlocked) {
      el("corsFallbackBox").classList.remove("hidden");
      showStatus(res.message, "warn");
    } else {
      showStatus(res.message || "PNG export failed.", "warn");
    }
  }

  function bindEvents() {
    const rollChar = (ignoreLocks) => {
      const cfg = readSettingsFromUI();
      const c = GEN.generateCharacter(cfg, ignoreLocks ? {} : cfg.locks, state.currentChar);
      renderCharacter(c);
      showStatus(`Chronicled "${c.identity.name}" (${c.identity.worldSetting} · ${c.origin.preset}).`, "success");
    };

    // Dashboard CTAs
    el("btnHeroGenerate").addEventListener("click", () => {
      rollChar(false);
      el("characterSection").scrollIntoView({ behavior: "smooth" });
    });
    if (el("btnHeroBackstory")) el("btnHeroBackstory").addEventListener("click", () => {
      el("backstorySection").scrollIntoView({ behavior: "smooth" });
    });
    if (el("btnHeroConnection")) el("btnHeroConnection").addEventListener("click", () => {
      renderConnection(GEN.generateStoryConnection(el("lockConnA").checked, el("lockConnB").checked, state.currentConnection, state.currentChar));
      el("connectionsSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Generated a two-character Story Connection!", "success");
    });

    // Main Generator Buttons
    el("btnGenerateChar").addEventListener("click", () => rollChar(false));
    el("btnRerollAll").addEventListener("click", () => rollChar(true));
    el("btnGenerateBatch").addEventListener("click", () => {
      const cfg = readSettingsFromUI();
      const list = GEN.generateBatch(cfg.batchCount, cfg, cfg.locks, state.currentChar);
      renderBatch(list);
      showStatus(`Generated ${list.length} complete characters!`, "success");
    });
    el("btnClearBatch").addEventListener("click", () => el("batchPanel").classList.add("hidden"));
    el("btnSaveCharacter").addEventListener("click", () => handleSaveArchive("characters", state.currentChar));

    el("btnCopyCharacter").addEventListener("click", () => {
      const c = state.currentChar;
      if (!c) return;
      copyText(
        `=== BACKSTORY RNG (${c.id}) ===\n${c.identity.name} ("${c.identity.nickname}") — ${c.identity.title}\nSetting: ${c.identity.worldSetting} | Species: ${c.identity.species} | Occupation: ${c.identity.occupation}\nOrigin: ${c.origin.preset} (${c.origin.birthplace}, ${c.origin.homeland})\nPersonality: ${c.personality.mainPersonality} | Motivation: ${c.personality.primaryMotivation}\nConflict: ${c.conflict.conflictName}\nSecret: ${c.secret.hiddenSecret}\nArc: ${c.arc.preset} -> ${c.arc.endingType}\n\n${c.narrative}`,
        "Full character profile & backstory copied!"
      );
    });

    el("btnResetGenerator").addEventListener("click", () => {
      el("settingFilter").value = "Any";
      el("namingStyleSelect").value = "Auto";
      el("originPresetFilter").value = "Any";
      el("arcPresetSelect").value = "Any";
      el("endingTypeSelect").value = "Any";
      el("writingStyleSelect").value = "Detailed Biography";
      el("eventCountSelect").value = "5";
      el("relationCountSelect").value = "3";
      el("batchCount").value = "3";
      ["lockSetting", "lockSpecies", "lockOrigin", "lockPersonality", "lockArc", "lockSecret"].forEach((id) => {
        if (el(id)) el(id).checked = false;
      });
      el("batchPanel").classList.add("hidden");
      readSettingsFromUI();
      rollChar(true);
      showStatus("Generator reset to defaults.", "info");
    });

    // Section Rerolls
    const doSectionReroll = (secKey, label) => {
      const cfg = readSettingsFromUI();
      const upd = GEN.rerollSection(state.currentChar, secKey, cfg.locks, cfg);
      renderCharacter(upd, { preserveArt: true });
      showStatus(`Rerolled ${label} section (other sections & locks preserved).`, "info");
    };

    [
      ["btnRandIdentity", "identity", "Identity"],
      ["btnRandOrigin", "origin", "Origin"],
      ["btnRegenOriginSection", "origin", "Origin"],
      ["btnRandTimeline", "timeline", "Timeline"],
      ["btnRegenTimeline", "timeline", "Timeline"],
      ["btnRandPersonality", "personality", "Personality"],
      ["btnRandRelationships", "relationships", "Relationships"],
      ["btnRegenRelationships", "relationships", "Relationships"],
      ["btnRandConflict", "conflict", "Major Conflict"],
      ["btnRegenConflict", "conflict", "Major Conflict"],
      ["btnRandArc", "arc", "Character Arc"],
      ["btnRegenArc", "arc", "Character Arc"],
      ["btnRandSecret", "secret", "Secret & Mystery"],
      ["btnRegenSecret", "secret", "Secret & Mystery"],
    ].forEach(([id, key, label]) => {
      el(id).addEventListener("click", () => doSectionReroll(key, label));
    });

    // Writing Style Live Switch
    el("writingStyleSelect").addEventListener("change", () => {
      if (!state.currentChar) return;
      const style = el("writingStyleSelect").value;
      state.currentChar.writingStyle = style;
      state.currentChar.narrative = GEN.composeBackstoryNarrative(state.currentChar, style);
      STORE.saveCurrentCharacter(state.currentChar);
      readSettingsFromUI();
      renderCompleteBackstoryBox(state.currentChar);
      showStatus(`Switched narrative style to "${style}".`, "info");
    });

    // Archive saves for Backstories, Timelines, Arcs, Connections
    el("btnSaveBackstory").addEventListener("click", () => {
      if (!state.currentChar) return;
      const snap = {
        ...JSON.parse(JSON.stringify(state.currentChar)),
        id: `STR-${state.currentChar.id.slice(4)}`,
        entryType: "backstories",
      };
      handleSaveArchive("backstories", snap);
    });
    el("btnSaveTimeline").addEventListener("click", () => {
      if (!state.currentChar) return;
      const c = state.currentChar;
      handleSaveArchive("timelines", {
        id: `TML-${c.id.slice(4)}`,
        name: `${c.identity.name} — Timeline (${c.timeline.length} Events)`,
        worldSetting: c.identity.worldSetting,
        originPreset: c.origin.preset,
        personalityType: c.personality.mainPersonality,
        arcPreset: c.arc.preset,
        rarity: c.rarity,
        timeline: c.timeline,
        characterSnapshot: JSON.parse(JSON.stringify(c)),
      });
    });
    el("btnSaveArc").addEventListener("click", () => {
      if (!state.currentChar) return;
      const c = state.currentChar;
      handleSaveArchive("arcs", {
        id: `ARC-${c.id.slice(4)}`,
        name: `${c.identity.name} — ${c.arc.preset} (${c.arc.endingType})`,
        worldSetting: c.identity.worldSetting,
        originPreset: c.origin.preset,
        personalityType: c.personality.mainPersonality,
        arcPreset: c.arc.preset,
        rarity: c.rarity,
        arc: c.arc,
        characterSnapshot: JSON.parse(JSON.stringify(c)),
      });
    });

    el("btnCopyBackstory").addEventListener("click", () => {
      if (!state.currentChar) return;
      copyText(`${state.currentChar.identity.name} — ${state.currentChar.identity.title}\n\n${state.currentChar.narrative}`, "Complete Backstory copied!");
    });
    el("btnPrintBackstoryPdf").addEventListener("click", () => EXP.printBackstoryPdf());

    // Story Connections
    el("btnGenerateConnection").addEventListener("click", () => {
      renderConnection(GEN.generateStoryConnection(el("lockConnA").checked, el("lockConnB").checked, state.currentConnection, state.currentChar));
      showStatus("Generated Story Connection!", "success");
    });
    el("btnSaveConnection").addEventListener("click", () => handleSaveArchive("connections", state.currentConnection));

    // AI Portrait & PNG Card Export
    el("btnGenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnRegenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnUploadArt").addEventListener("click", () => el("uploadArtInput").click());
    el("uploadArtInput").addEventListener("change", async (evt) => {
      const file = evt.target.files && evt.target.files[0];
      evt.target.value = "";
      if (!file || !state.currentChar) return;
      try {
        const dataUrl = await IMG.compressUploadedFile(file);
        STORE.saveUpload(state.currentChar.id, { mode: "uploaded", src: dataUrl });
        setDisplayedArt(dataUrl, "uploaded", "Uploaded & compressed local portrait.");
        updateUploadQuotaUI();
        showStatus("Local portrait uploaded and saved!", "success");
      } catch (err) {
        showStatus(err.message || "Upload failed.", "warn");
      }
    });
    el("btnRestoreDefaultArt").addEventListener("click", () => {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Restored default pixel-art character placeholder.");
      showStatus("Default placeholder restored.", "info");
    });
    el("btnRemoveUpload").addEventListener("click", () => {
      if (!state.currentChar) return;
      STORE.removeUpload(state.currentChar.id);
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Removed saved local upload.");
      updateUploadQuotaUI();
      showStatus("Saved local upload removed.", "info");
    });
    el("btnCopyPrompt").addEventListener("click", () =>
      copyText(el("artPromptText").value, "AI portrait prompt copied!")
    );
    el("btnExportProfilePng").addEventListener("click", () => handleExportPng(false));
    el("btnCorsUsePdf").addEventListener("click", () => EXP.printBackstoryPdf());
    el("btnCorsUsePlaceholder").addEventListener("click", () => handleExportPng(true));

    // Chronicle Archive 5 Tabs, Filters & Inline Editor
    ["tabCharacters", "tabBackstories", "tabTimelines", "tabArcs", "tabConnections"].forEach((id) => {
      el(id).addEventListener("click", () => {
        state.activeTab = el(id).getAttribute("data-tab");
        closeEditModal();
        readSettingsFromUI();
        refreshArchive();
      });
    });
    ["archSearch", "archSettingFilter", "archOriginFilter", "archPersonalityFilter", "archArcFilter", "archSort", "archFavOnly"].forEach((id) => {
      const node = el(id);
      if (!node) return;
      const ev = node.tagName === "INPUT" && node.type === "search" ? "input" : "change";
      node.addEventListener(ev, refreshArchive);
    });
    el("btnSaveArchiveEdit").addEventListener("click", () => {
      if (!state.editingTarget) return;
      const newName = el("editNameInput").value.trim();
      const newNote = el("editNoteInput").value.trim();
      if (!newName) {
        showStatus("Entry name cannot be empty.", "warn");
        return;
      }
      const patch = { name: newName, customNote: newNote };
      const list = STORE.getCollection(state.editingTarget.tab);
      const found = list.find((x) => x.id === state.editingTarget.id);
      if (found && found.identity) {
        patch.identity = { ...found.identity, name: newName };
      }
      STORE.updateEntry(state.editingTarget.tab, state.editingTarget.id, patch);
      closeEditModal();
      refreshArchive();
      showStatus(`Updated "${newName}" in Chronicle Archive!`, "success");
    });
    el("btnCancelArchiveEdit").addEventListener("click", closeEditModal);

    el("btnClearArchiveTab").addEventListener("click", () => {
      if (STORE.getCollection(state.activeTab).length === 0) {
        showStatus("This Chronicle Archive tab is already empty.", "info");
        return;
      }
      const ok = typeof window.confirm === "function"
        ? window.confirm(`Clear ALL entries inside the "${state.activeTab.toUpperCase()}" Archive tab?`)
        : true;
      if (!ok) return;
      STORE.clearCollection(state.activeTab);
      closeEditModal();
      refreshArchive();
      showStatus("Chronicle Archive tab cleared.", "warn");
    });
  }

  function init() {
    populateDropdowns();
    bindEvents();
    bindDrawerLinks();
    refreshArchive();
    updateUploadQuotaUI();
    startCooldownTicker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
