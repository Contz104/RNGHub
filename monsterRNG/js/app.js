/**
 * MONSTER RNG — Main UI Controller
 * Generator #10 | Phase 12 | Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const DATA = window.MonsterData;
  const STORAGE = window.MonsterStorage;
  const GEN = window.MonsterGenerator;
  const IMG_GEN = window.MonsterImageGenerator;
  const EXPORT = window.MonsterExport;
  const BESTIARY = window.MonsterBestiary;

  const state = {
    currentMonster: null,
    batchMonsters: [],
    activeArt: { mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER },
    isGeneratingImage: false,
    toastTimer: null,
    locks: {
      species: false,
      element: false,
      rarity: false,
      threatRank: false,
      habitat: false,
      size: false,
    },
  };

  const els = {};

  function cacheElements() {
    const ids = [
      // Generator controls
      "speciesSelect", "elementSelect", "batchCountSelect",
      "lockSpecies", "lockElement", "lockRarity", "lockThreat", "lockHabitat", "lockSize",
      "heroGenerateBtn", "generateBtn", "regenerateAllBtn", "batchGenerateBtn", "resetBtn",
      "viewBestiaryBtn", "saveBestiaryTopBtn", "copyProfileTopBtn",
      // Section randomizers
      "randIdentityBtn", "randPhysicalBtn", "randAbilitiesBtn", "randBehaviourBtn",
      "randHabitatBtn", "randStatsBtn", "randLoreBtn",
      // Batch panel
      "batchSection", "batchGrid", "closeBatchBtn",
      // Empty & Main Profile
      "emptyState", "profileSection", "statsSection", "aiSection", "cardPreviewSection",
      "monsterProfileCard",
      // Identity
      "resId", "resRarityBadge", "resThreatBadge", "resName", "resTitle",
      "resSpecies", "resClassification", "resElementBadge", "resDiscoveryStatus",
      // Physical
      "resBodyStructure", "resSizeHeight", "resColours", "resTexture",
      "resEyes", "resHead", "resLimbs", "resDistinctive", "resNaturalAppearance",
      // Abilities
      "resAbMainName", "resAbMainDesc", "resAbSecName", "resAbSecDesc",
      "resAbPassName", "resAbPassDesc", "resAbSpecName", "resAbSpecDesc",
      "resAbUltName", "resAbUltDesc", "resWeakness", "resResistance", "resUniqueTrait",
      // Behaviour
      "resTemp", "resIntel", "resAggr", "resSocial",
      "resHunting", "resActivity", "resTerritorial", "resSpecBehav",
      // Habitat
      "resHabPrimary", "resHabSecondary", "resHabClimate", "resHabEnv",
      "resHabTerritory", "resHabResources", "resHabDesc",
      // Lore
      "resLoreOrigin", "resLoreBackstory", "resLoreHistory", "resLoreLegends",
      "resLoreDiscovery", "resLoreTrivia", "resLoreEco", "resLoreSecret",
      // Stats Section
      "resStatBars", "resPowerSummary",
      // AI Image Section
      "resImgBadge", "resArtImg", "resArtLoading", "resImgCaption",
      "generateImgBtn", "regenerateImgBtn", "uploadImgBtn", "restoreDefaultImgBtn", "uploadImgInput",
      "removeUploadBtn", "uploadQuotaText", "imgStatusText",
      "resPromptText", "copyPromptBtn",
      "corsFallbackBox", "corsFallbackMsg", "exportFallbackPngBtn", "dismissCorsBtn",
      // Card Preview & Export
      "previewCardBox", "previewId", "previewRarity", "previewThreat", "previewArtImg",
      "previewName", "previewSpecies", "previewElement", "previewHabitat",
      "previewMainAb", "previewStatsMini", "previewShortLore",
      "exportPngBtn", "printPdfBtn", "saveBestiaryBtn", "copyProfileBtn",
      // Bestiary
      "bestiarySearch", "bestiarySpeciesFilter", "bestiaryRarityFilter",
      "bestiaryElementFilter", "bestiaryThreatFilter", "bestiarySort",
      "bestiaryCount", "clearBestiaryBtn", "bestiaryList",
      // Toast
      "toast",
    ];
    ids.forEach((id) => {
      els[id] = document.getElementById(id);
    });
  }

  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.remove("hidden");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => els.toast.classList.add("hidden"), 2800);
  }

  async function copyText(text, successMsg) {
    const val = String(text || "");
    if (!val) {
      showToast("Nothing to copy yet.");
      return;
    }
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(val);
        showToast(successMsg || "Copied to clipboard.");
        return;
      }
    } catch (_err) {
      /* fallback */
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = val;
      ta.setAttribute("readonly", "true");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(copied ? (successMsg || "Copied to clipboard.") : "Copy failed — select manually.");
    } catch (_err) {
      showToast("Copy failed — select manually.");
    }
  }

  function fillSelect(sel, anyLabel, items) {
    if (!sel) return;
    sel.innerHTML = `<option value="Any">${anyLabel}</option>`;
    items.forEach((item) => {
      const opt = document.createElement("option");
      opt.value = item;
      opt.textContent = item;
      sel.appendChild(opt);
    });
  }

  function populateSelects() {
    const speciesNames = [...DATA.SPECIES.map((s) => s.name), "Original"];
    const elementNames = DATA.ELEMENTS.map((e) => e.name);
    const rarityNames = DATA.RARITIES.map((r) => r.name);
    const threatNames = DATA.THREAT_RANKS.map((t) => t.name);

    fillSelect(els.speciesSelect, "Any Species (incl. Original)", speciesNames);
    fillSelect(els.elementSelect, "Any Elemental Affinity", elementNames);

    fillSelect(els.bestiarySpeciesFilter, "All Species", speciesNames);
    fillSelect(els.bestiaryRarityFilter, "All Rarities", rarityNames);
    fillSelect(els.bestiaryElementFilter, "All Elements", elementNames);
    fillSelect(els.bestiaryThreatFilter, "All Threat Ranks", threatNames);

    const saved = STORAGE.getSettings();
    els.speciesSelect.value = saved.speciesFilter || "Any";
    els.elementSelect.value = saved.elementFilter || "Any";
    els.batchCountSelect.value = String(saved.batchCount || 3);
    state.locks = { ...state.locks, ...(saved.locks || {}) };
    syncLockCheckboxes();
  }

  function syncLockCheckboxes() {
    els.lockSpecies.checked = Boolean(state.locks.species);
    els.lockElement.checked = Boolean(state.locks.element);
    els.lockRarity.checked = Boolean(state.locks.rarity);
    els.lockThreat.checked = Boolean(state.locks.threatRank);
    els.lockHabitat.checked = Boolean(state.locks.habitat);
    els.lockSize.checked = Boolean(state.locks.size);
  }

  function readOptions() {
    return {
      speciesFilter: els.speciesSelect.value,
      elementFilter: els.elementSelect.value,
      batchCount: Number(els.batchCountSelect.value) || 3,
      locks: { ...state.locks },
    };
  }

  function persistSettings() {
    STORAGE.saveSettings(readOptions());
  }

  function hideCorsFallback() {
    if (els.corsFallbackBox) els.corsFallbackBox.classList.add("hidden");
  }

  function setImgStatus(msg, cls) {
    els.imgStatusText.textContent = msg || "";
    els.imgStatusText.className = "img-status-msg" + (cls ? ` ${cls}` : "");
  }

  function setImgLoading(loading) {
    state.isGeneratingImage = loading;
    els.resArtLoading.classList.toggle("hidden", !loading);
    [els.generateImgBtn, els.regenerateImgBtn, els.uploadImgBtn, els.restoreDefaultImgBtn, els.removeUploadBtn].forEach((b) => {
      if (b) b.disabled = loading;
    });
  }

  function refreshUploadQuota() {
    const count = STORAGE.getUploadCount();
    els.uploadQuotaText.textContent = `Uploaded image slots: ${count}/${STORAGE.MAX_UPLOADS} (local compressed)`;
    const hasUpload = Boolean(state.currentMonster && STORAGE.getUpload(state.currentMonster.id));
    els.removeUploadBtn.classList.toggle("hidden", !hasUpload);
  }

  function applyArtwork(record) {
    const safe = record && record.src
      ? record
      : { mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER };

    state.activeArt = safe;
    const onErr = () => {
      els.resArtImg.onerror = null;
      state.activeArt = { mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER };
      els.resArtImg.src = IMG_GEN.DEFAULT_PLACEHOLDER;
      els.previewArtImg.src = IMG_GEN.DEFAULT_PLACEHOLDER;
      els.resImgBadge.textContent = "DEFAULT PLACEHOLDER";
      els.resImgBadge.className = "img-mode-badge";
      els.resImgCaption.textContent = "Artwork failed to load — restored safe pixel placeholder.";
    };
    els.resArtImg.onerror = onErr;
    els.resArtImg.src = safe.src;
    els.previewArtImg.src = safe.src;

    if (safe.mode === "ai") {
      els.resImgBadge.textContent = "AI MONSTER ART";
      els.resImgBadge.className = "img-mode-badge is-ai";
      els.resImgCaption.textContent = "Generated via Pollinations.ai Classic free tier.";
    } else if (safe.mode === "uploaded") {
      els.resImgBadge.textContent = "CUSTOM UPLOAD";
      els.resImgBadge.className = "img-mode-badge is-uploaded";
      els.resImgCaption.textContent = "Compressed custom monster illustration stored in monsterRNG_uploads.";
    } else {
      els.resImgBadge.textContent = "DEFAULT PLACEHOLDER";
      els.resImgBadge.className = "img-mode-badge";
      els.resImgCaption.textContent = "Generate AI pixel art or upload your own monster illustration.";
    }

    hideCorsFallback();
    refreshUploadQuota();
  }

  function renderMonster(m, preserveArt) {
    if (!m) return;
    state.currentMonster = m;
    STORAGE.saveCurrentMonster(m);

    els.emptyState.classList.add("hidden");
    els.profileSection.classList.remove("hidden");
    els.statsSection.classList.remove("hidden");
    els.aiSection.classList.remove("hidden");
    els.cardPreviewSection.classList.remove("hidden");

    const rSlug = (m.rarity.name || "common").toLowerCase();
    const applyThemeVars = (node) => {
      node.style.setProperty("--rarity-color", m.rarity.color);
      node.style.setProperty("--rarity-border", m.rarity.border);
      node.style.setProperty("--rarity-bg", m.rarity.badgeBg);
      node.style.setProperty("--threat-color", m.threatRank.color);
      node.style.setProperty("--element-color", m.element.primary.color);
    };

    els.monsterProfileCard.className = `pixel-panel monster-card rarity-${rSlug}`;
    applyThemeVars(els.monsterProfileCard);
    els.previewCardBox.className = `preview-card rarity-${rSlug}`;
    applyThemeVars(els.previewCardBox);

    // Identity
    els.resId.textContent = m.id;
    els.resRarityBadge.textContent = `${m.rarity.name.toUpperCase()} (${m.rarity.chance}%)`;
    els.resThreatBadge.textContent = `${m.threatRank.name.toUpperCase()} · ${m.threatRank.label.toUpperCase()}`;
    els.resName.textContent = m.identity.name;
    els.resTitle.textContent = `"${m.identity.title}"`;
    els.resSpecies.textContent = m.identity.isOriginalSpecies
      ? `${m.identity.species} (Original · ${m.identity.speciesFamily} Lineage)`
      : m.identity.species;
    els.resClassification.textContent = m.identity.classification;
    els.resElementBadge.textContent = `ELEMENT: ${m.element.label.toUpperCase()}`;
    els.resDiscoveryStatus.textContent = m.identity.discoveryStatus;

    // Physical
    els.resBodyStructure.textContent = m.physical.bodyStructure;
    els.resSizeHeight.textContent = `${m.physical.sizeCategory} — ${m.physical.heightCategory}`;
    els.resColours.textContent = `${m.physical.mainColour} (Primary) / ${m.physical.secondaryColour} (Secondary)`;
    els.resTexture.textContent = m.physical.texture;
    els.resEyes.textContent = m.physical.eyes;
    els.resHead.textContent = m.physical.headStructure;
    els.resLimbs.textContent = m.physical.limbs;
    els.resDistinctive.textContent = m.physical.distinctiveFeatures;
    els.resNaturalAppearance.textContent = m.physical.naturalAppearance;

    // Abilities
    els.resAbMainName.textContent = m.abilities.main.name;
    els.resAbMainDesc.textContent = m.abilities.main.desc;
    els.resAbSecName.textContent = m.abilities.secondary.name;
    els.resAbSecDesc.textContent = m.abilities.secondary.desc;
    els.resAbPassName.textContent = m.abilities.passive.name;
    els.resAbPassDesc.textContent = m.abilities.passive.desc;
    els.resAbSpecName.textContent = m.abilities.special.name;
    els.resAbSpecDesc.textContent = m.abilities.special.desc;
    els.resAbUltName.textContent = m.abilities.ultimate.name;
    els.resAbUltDesc.textContent = m.abilities.ultimate.desc;
    els.resWeakness.textContent = m.abilities.weakness;
    els.resResistance.textContent = m.abilities.resistance;
    els.resUniqueTrait.textContent = m.abilities.uniqueTrait;

    // Behaviour
    els.resTemp.textContent = m.behaviour.temperament;
    els.resIntel.textContent = m.behaviour.intelligence;
    els.resAggr.textContent = m.behaviour.aggression;
    els.resSocial.textContent = m.behaviour.social;
    els.resHunting.textContent = m.behaviour.huntingStyle;
    els.resActivity.textContent = m.behaviour.activityPeriod;
    els.resTerritorial.textContent = m.behaviour.territorial;
    els.resSpecBehav.textContent = m.behaviour.special;

    // Habitat
    els.resHabPrimary.textContent = m.habitat.primary;
    els.resHabSecondary.textContent = m.habitat.secondary;
    els.resHabClimate.textContent = m.habitat.climate;
    els.resHabEnv.textContent = m.habitat.preferredEnvironment;
    els.resHabTerritory.textContent = m.habitat.territory;
    els.resHabResources.textContent = m.habitat.naturalResources;
    els.resHabDesc.textContent = m.habitat.description;

    // Lore
    els.resLoreOrigin.textContent = m.lore.origin;
    els.resLoreBackstory.textContent = m.lore.backstory;
    els.resLoreHistory.textContent = m.lore.historicalRecords;
    els.resLoreLegends.textContent = m.lore.knownLegends;
    els.resLoreDiscovery.textContent = m.lore.discoveryLocation;
    els.resLoreTrivia.textContent = m.lore.uniqueTrivia;
    els.resLoreEco.textContent = m.lore.ecologicalRole;
    els.resLoreSecret.textContent = m.lore.mysteriousSecret;

    // RPG Statistics Section
    els.resStatBars.innerHTML = "";
    const coreSum = m.stats.attack + m.stats.defence + m.stats.speed + m.stats.intelligence + m.stats.magic + m.stats.resistance;
    els.resPowerSummary.textContent = `HP ${m.stats.hp.toLocaleString()} · CORE TOTAL ${coreSum}/720 · ${m.rarity.name.toUpperCase()} × ${m.threatRank.name.toUpperCase()}`;

    GEN.STAT_DEFS.forEach((def) => {
      const val = Number(m.stats[def.key] || 0);
      const pct = Math.min(100, Math.max(2, Math.round((val / def.max) * 100)));
      const row = document.createElement("div");
      row.className = "stat-row" + (def.isHp ? " is-hp" : "");

      const head = document.createElement("div");
      head.className = "stat-row-head";
      head.innerHTML = `<span class="stat-name">${def.label.toUpperCase()}</span><span class="stat-val">${def.isHp ? val.toLocaleString() : `${val}/${def.max}`}</span>`;

      const track = document.createElement("div");
      track.className = "stat-track";
      const fill = document.createElement("div");
      fill.className = "stat-fill";
      fill.style.width = `${pct}%`;
      track.appendChild(fill);

      row.appendChild(head);
      row.appendChild(track);
      els.resStatBars.appendChild(row);
    });

    // Live Monster Profile Card Preview
    els.previewId.textContent = m.id;
    els.previewRarity.textContent = m.rarity.name.toUpperCase();
    els.previewThreat.textContent = m.threatRank.name.toUpperCase();
    els.previewName.textContent = m.identity.name;
    els.previewSpecies.textContent = `${m.identity.species} · ${m.physical.sizeCategory}`;
    els.previewElement.textContent = m.element.label;
    els.previewHabitat.textContent = m.habitat.primary;
    els.previewMainAb.textContent = `${m.abilities.main.name} — ${m.abilities.main.desc}`;
    els.previewShortLore.textContent = m.lore.shortLore;
    els.previewStatsMini.innerHTML = [
      `<span>HP <strong>${m.stats.hp}</strong></span>`,
      `<span>ATK <strong>${m.stats.attack}</strong></span>`,
      `<span>DEF <strong>${m.stats.defence}</strong></span>`,
      `<span>SPD <strong>${m.stats.speed}</strong></span>`,
      `<span>INT <strong>${m.stats.intelligence}</strong></span>`,
      `<span>MAG <strong>${m.stats.magic}</strong></span>`,
      `<span>RES <strong>${m.stats.resistance}</strong></span>`,
    ].join("");

    // Prompt & Artwork
    els.resPromptText.value = IMG_GEN.buildPrompt(m);
    if (!preserveArt) {
      const savedArt = STORAGE.getUpload(m.id);
      if (savedArt && savedArt.src) {
        applyArtwork(savedArt);
      } else {
        applyArtwork({ mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER });
      }
      setImgStatus("", "");
    }
  }

  function renderBatchPanel() {
    if (!state.batchMonsters.length) {
      els.batchSection.classList.add("hidden");
      return;
    }
    els.batchSection.classList.remove("hidden");
    els.batchGrid.innerHTML = "";

    state.batchMonsters.forEach((m) => {
      const card = document.createElement("article");
      card.className = "batch-card";
      card.style.setProperty("--item-rarity", m.rarity.color);

      const title = document.createElement("h4");
      title.textContent = m.identity.name;
      const meta = document.createElement("p");
      meta.className = "batch-meta";
      meta.textContent = `${m.rarity.name} · ${m.threatRank.name} · ${m.identity.species} · ${m.element.label}`;

      const btns = document.createElement("div");
      btns.className = "batch-btns";

      const inspectBtn = document.createElement("button");
      inspectBtn.type = "button";
      inspectBtn.className = "btn btn-xs btn-secondary";
      inspectBtn.textContent = "INSPECT";
      inspectBtn.addEventListener("click", () => {
        renderMonster(m, false);
        els.profileSection.scrollIntoView({ behavior: "smooth", block: "start" });
        showToast(`Inspecting ${m.identity.name}`);
      });

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "btn btn-xs btn-primary";
      saveBtn.textContent = "SAVE";
      saveBtn.addEventListener("click", () => {
        const res = STORAGE.saveToBestiary(m);
        refreshBestiary();
        showToast(res.ok ? `Saved ${m.identity.name} to Bestiary!` : "Already saved in Bestiary.");
      });

      btns.appendChild(inspectBtn);
      btns.appendChild(saveBtn);
      card.appendChild(title);
      card.appendChild(meta);
      card.appendChild(btns);
      els.batchGrid.appendChild(card);
    });
  }

  function handleGenerate(respectLocks) {
    persistSettings();
    const locksToUse = respectLocks ? state.locks : {};
    const m = GEN.generateMonster(readOptions(), locksToUse, state.currentMonster);
    renderMonster(m, false);
    showToast(`Discovered ${m.rarity.name} ${m.threatRank.name} ${m.identity.name}!`);
  }

  function handleRandomizeSection(section) {
    if (!state.currentMonster) {
      handleGenerate(true);
      return;
    }
    const updated = GEN.randomizeSection(state.currentMonster, section, state.locks, readOptions());
    renderMonster(updated, true);
    showToast(`Randomized ${section.toUpperCase()} section (locked attributes preserved).`);
  }

  function handleBatchGenerate() {
    persistSettings();
    const count = Number(els.batchCountSelect.value) || 3;
    state.batchMonsters = GEN.generateBatch(count, readOptions(), state.locks, state.currentMonster);
    renderBatchPanel();
    renderMonster(state.batchMonsters[0], false);
    els.batchSection.scrollIntoView({ behavior: "smooth", block: "start" });
    showToast(`Generated ${state.batchMonsters.length} monsters! Click any card to inspect or save.`);
  }

  async function handleGenerateImage(isRegenerate) {
    if (!state.currentMonster) {
      showToast("Generate a monster first.");
      return;
    }
    if (state.isGeneratingImage) {
      showToast("An illustration request is already running — please wait.");
      return;
    }

    const monsterSnapshotId = state.currentMonster.id;
    setImgLoading(true);
    setImgStatus(
      isRegenerate
        ? "Regenerating pixel-art monster for the SAME specimen (stats/lore untouched)..."
        : "Summoning 2D pixel-art monster illustration via Pollinations.ai Classic...",
      "is-info"
    );

    try {
      const res = await IMG_GEN.generateArtwork(state.currentMonster);
      if (!state.currentMonster || state.currentMonster.id !== monsterSnapshotId) return;
      applyArtwork({ mode: "ai", src: res.src });
      setImgStatus("AI pixel-art monster illustration generated! (~45s cooldown before next request)", "is-ok");
      showToast(isRegenerate ? "Monster art regenerated (profile unchanged)!" : "Monster illustration generated!");
    } catch (err) {
      setImgStatus(err && err.message ? err.message : "AI illustration unavailable right now.", "is-err");
      showToast("AI image unavailable — copy prompt or upload custom art.");
    } finally {
      setImgLoading(false);
    }
  }

  async function handleUploadImage(e) {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file || !state.currentMonster || state.isGeneratingImage) return;

    setImgLoading(true);
    setImgStatus("Compressing uploaded monster artwork...", "is-info");
    try {
      const compressed = await IMG_GEN.compressUploadedFile(file);
      const saved = STORAGE.saveUpload(state.currentMonster.id, compressed);
      if (!saved) {
        setImgStatus("LocalStorage quota full — remove an older uploaded image first.", "is-err");
        showToast("Upload storage full.");
      } else {
        applyArtwork(compressed);
        setImgStatus("Custom monster artwork compressed and saved locally.", "is-ok");
        showToast("Uploaded custom monster illustration!");
      }
    } catch (err) {
      setImgStatus(err && err.message ? err.message : "Upload failed.", "is-err");
      showToast("Invalid image file.");
    } finally {
      setImgLoading(false);
    }
  }

  function handleRemoveUpload() {
    if (!state.currentMonster) return;
    STORAGE.removeUpload(state.currentMonster.id);
    applyArtwork({ mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER });
    setImgStatus("Uploaded image removed from local storage.", "is-info");
    showToast("Uploaded image removed.");
  }

  function handleRestoreDefault() {
    if (!state.currentMonster) return;
    STORAGE.removeUpload(state.currentMonster.id);
    applyArtwork({ mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER });
    setImgStatus("Restored default monster silhouette placeholder.", "is-info");
    showToast("Default placeholder restored.");
  }

  async function handleExportPng(allowFallback) {
    if (!state.currentMonster) return;
    hideCorsFallback();
    showToast("Rendering Monster Profile Card PNG...");

    const savedUpload = STORAGE.getUpload(state.currentMonster.id);
    const fallbackSrc = savedUpload && savedUpload.src ? savedUpload.src : IMG_GEN.DEFAULT_PLACEHOLDER;
    const srcToUse = allowFallback ? fallbackSrc : state.activeArt.src;

    const res = await EXPORT.exportCardPng(state.currentMonster, srcToUse, {
      allowFallback: Boolean(allowFallback),
      fallbackSrc,
    });

    if (res.ok) {
      showToast(res.usedFallback ? "Monster Card PNG exported using fallback art!" : "Monster Profile Card PNG downloaded!");
    } else if (res.corsBlocked) {
      els.corsFallbackMsg.textContent = res.message;
      els.exportFallbackPngBtn.textContent = savedUpload
        ? "EXPORT PNG WITH UPLOADED ART"
        : "EXPORT PNG WITH DEFAULT PLACEHOLDER";
      els.corsFallbackBox.classList.remove("hidden");
      showToast("Remote AI image blocked by CORS — use fallback button in AI section.");
      els.corsFallbackBox.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      showToast(res.message || "Could not export PNG card.");
    }
  }

  function buildPlainTextProfile(m) {
    return [
      `=== MONSTER RNG // ${m.id} ===`,
      `Name: ${m.identity.name} — "${m.identity.title}"`,
      `Species: ${m.identity.species} (${m.identity.classification})`,
      `Rarity: ${m.rarity.name} (${m.rarity.chance}%) | Threat Rank: ${m.threatRank.name} (${m.threatRank.label})`,
      `Elemental Affinity: ${m.element.label}`,
      `Discovery Status: ${m.identity.discoveryStatus}`,
      "",
      `PHYSICAL: ${m.physical.naturalAppearance}`,
      `  Size: ${m.physical.sizeCategory} (${m.physical.heightCategory}) | Body: ${m.physical.bodyStructure}`,
      `  Feature: ${m.physical.distinctiveFeatures}`,
      "",
      `STATS: HP ${m.stats.hp} | ATK ${m.stats.attack} | DEF ${m.stats.defence} | SPD ${m.stats.speed} | INT ${m.stats.intelligence} | MAG ${m.stats.magic} | RES ${m.stats.resistance}`,
      "",
      `ABILITIES:`,
      `  Main: ${m.abilities.main.name} — ${m.abilities.main.desc}`,
      `  Secondary: ${m.abilities.secondary.name} — ${m.abilities.secondary.desc}`,
      `  Passive: ${m.abilities.passive.name} — ${m.abilities.passive.desc}`,
      `  Special: ${m.abilities.special.name} — ${m.abilities.special.desc}`,
      `  Ultimate: ${m.abilities.ultimate.name} — ${m.abilities.ultimate.desc}`,
      `  Weakness: ${m.abilities.weakness} | Resistance: ${m.abilities.resistance}`,
      "",
      `HABITAT: ${m.habitat.primary} (${m.habitat.climate}) — ${m.habitat.description}`,
      `BEHAVIOUR: ${m.behaviour.temperament}, ${m.behaviour.intelligence}, ${m.behaviour.huntingStyle}`,
      `LORE: ${m.lore.backstory}`,
      `SECRET: ${m.lore.mysteriousSecret}`,
      "",
      "Generated by RNGHub · MONSTER RNG — STARLESS STUDIO",
    ].join("\n");
  }

  function getBestiaryFilters() {
    return {
      search: els.bestiarySearch.value,
      species: els.bestiarySpeciesFilter.value,
      rarity: els.bestiaryRarityFilter.value,
      element: els.bestiaryElementFilter.value,
      threatRank: els.bestiaryThreatFilter.value,
      sort: els.bestiarySort.value,
    };
  }

  function refreshBestiary() {
    BESTIARY.renderBestiaryList(els.bestiaryList, els.bestiaryCount, getBestiaryFilters(), {
      onOpen: (monster) => {
        renderMonster(monster, false);
        els.profileSection.scrollIntoView({ behavior: "smooth", block: "start" });
        showToast(`Loaded ${monster.identity.name} from Bestiary.`);
      },
      onChange: () => {
        refreshBestiary();
        showToast("Removed monster from Bestiary.");
      },
    });
  }

  function handleSaveToBestiary() {
    if (!state.currentMonster) {
      showToast("Generate a monster first.");
      return;
    }
    const res = STORAGE.saveToBestiary(state.currentMonster);
    if (res.ok) {
      refreshBestiary();
      showToast(`Saved ${state.currentMonster.identity.name} to Bestiary!`);
    } else if (res.reason === "duplicate") {
      showToast("This monster is already cataloged in your Bestiary.");
    } else {
      showToast("Could not save monster (storage full).");
    }
  }

  function bindEvents() {
    // Controls & Locks
    [els.speciesSelect, els.elementSelect, els.batchCountSelect].forEach((sel) => {
      sel.addEventListener("change", persistSettings);
    });

    const lockPairs = [
      [els.lockSpecies, "species"],
      [els.lockElement, "element"],
      [els.lockRarity, "rarity"],
      [els.lockThreat, "threatRank"],
      [els.lockHabitat, "habitat"],
      [els.lockSize, "size"],
    ];
    lockPairs.forEach(([cb, key]) => {
      cb.addEventListener("change", () => {
        state.locks[key] = cb.checked;
        persistSettings();
      });
    });

    els.heroGenerateBtn.addEventListener("click", () => {
      handleGenerate(true);
      els.profileSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    els.generateBtn.addEventListener("click", () => handleGenerate(true));
    els.regenerateAllBtn.addEventListener("click", () => handleGenerate(true));
    els.batchGenerateBtn.addEventListener("click", handleBatchGenerate);
    els.closeBatchBtn.addEventListener("click", () => {
      state.batchMonsters = [];
      renderBatchPanel();
    });

    els.resetBtn.addEventListener("click", () => {
      els.speciesSelect.value = "Any";
      els.elementSelect.value = "Any";
      els.batchCountSelect.value = "3";
      Object.keys(state.locks).forEach((k) => { state.locks[k] = false; });
      syncLockCheckboxes();
      persistSettings();
      state.batchMonsters = [];
      renderBatchPanel();
      showToast("Generator controls and attribute locks reset.");
    });

    // Individual Section Randomizers
    els.randIdentityBtn.addEventListener("click", () => handleRandomizeSection("identity"));
    els.randPhysicalBtn.addEventListener("click", () => handleRandomizeSection("physical"));
    els.randAbilitiesBtn.addEventListener("click", () => handleRandomizeSection("abilities"));
    els.randBehaviourBtn.addEventListener("click", () => handleRandomizeSection("behaviour"));
    els.randHabitatBtn.addEventListener("click", () => handleRandomizeSection("habitat"));
    els.randStatsBtn.addEventListener("click", () => handleRandomizeSection("stats"));
    els.randLoreBtn.addEventListener("click", () => handleRandomizeSection("lore"));

    // Navigation & Copy/Save shortcuts
    els.viewBestiaryBtn.addEventListener("click", () => {
      document.getElementById("bestiarySection").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    els.saveBestiaryTopBtn.addEventListener("click", handleSaveToBestiary);
    els.saveBestiaryBtn.addEventListener("click", handleSaveToBestiary);

    const doCopy = () => {
      if (!state.currentMonster) {
        showToast("Generate a monster first.");
        return;
      }
      copyText(buildPlainTextProfile(state.currentMonster), "Monster profile copied!");
    };
    els.copyProfileTopBtn.addEventListener("click", doCopy);
    els.copyProfileBtn.addEventListener("click", doCopy);

    // AI Image Generator
    els.generateImgBtn.addEventListener("click", () => handleGenerateImage(false));
    els.regenerateImgBtn.addEventListener("click", () => handleGenerateImage(true));
    els.uploadImgBtn.addEventListener("click", () => els.uploadImgInput.click());
    els.uploadImgInput.addEventListener("change", handleUploadImage);
    els.removeUploadBtn.addEventListener("click", handleRemoveUpload);
    els.restoreDefaultImgBtn.addEventListener("click", handleRestoreDefault);
    els.copyPromptBtn.addEventListener("click", () => {
      copyText(els.resPromptText.value, "Monster pixel-art prompt copied!");
    });

    // Exports
    els.exportPngBtn.addEventListener("click", () => handleExportPng(false));
    els.exportFallbackPngBtn.addEventListener("click", () => handleExportPng(true));
    els.dismissCorsBtn.addEventListener("click", hideCorsFallback);
    els.printPdfBtn.addEventListener("click", () => EXPORT.printPdf());

    // Bestiary Search/Filter/Sort/Clear
    els.bestiarySearch.addEventListener("input", refreshBestiary);
    [els.bestiarySpeciesFilter, els.bestiaryRarityFilter, els.bestiaryElementFilter, els.bestiaryThreatFilter, els.bestiarySort].forEach((sel) => {
      sel.addEventListener("change", refreshBestiary);
    });
    els.clearBestiaryBtn.addEventListener("click", () => {
      if (!STORAGE.getBestiary().length) {
        showToast("Bestiary is already empty.");
        return;
      }
      if (!window.confirm("Clear ALL saved monsters from your Bestiary? This cannot be undone.")) return;
      STORAGE.clearBestiary();
      refreshBestiary();
      showToast("Bestiary collection cleared.");
    });
  }

  function init() {
    cacheElements();
    populateSelects();
    bindEvents();
    refreshBestiary();

    const last = STORAGE.getCurrentMonster();
    if (last) {
      renderMonster(last, false);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})(window, document);
