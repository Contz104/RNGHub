/**
 * DUNGEON RNG — Main UI Controller
 * Generator #11 | Phase 13 | Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const DATA = window.DungeonData;
  const STORAGE = window.DungeonStorage;
  const GEN = window.DungeonGenerator;
  const MAP_GEN = window.DungeonMapGenerator;
  const IMG_GEN = window.DungeonImageGenerator;
  const EXPORT = window.DungeonExport;
  const ARCHIVE = window.DungeonArchive;

  const state = {
    currentDungeon: null,
    batchDungeons: [],
    activeFloorIdx: 0,
    selectedRoomId: null,
    showMapLabels: true,
    revealHiddenRooms: false,
    mapHitboxes: [],
    activeArt: { mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER },
    isGeneratingImage: false,
    toastTimer: null,
    locks: {
      type: false,
      rarity: false,
      threatRank: false,
      environment: false,
      floors: false,
      boss: false,
    },
  };

  const els = {};

  function cacheElements() {
    const ids = [
      // Generator controls
      "typeSelect", "batchCountSelect",
      "lockType", "lockRarity", "lockThreat", "lockEnvironment", "lockFloors", "lockBoss",
      "heroGenerateBtn", "generateBtn", "regenerateAllBtn", "batchGenerateBtn", "resetBtn",
      "viewArchiveBtn", "saveArchiveTopBtn", "copyProfileTopBtn",
      // Section randomizers
      "randIdentityBtn", "randEnvBtn", "randFloorsBtn", "randInhabBtn",
      "randBossBtn", "randTreasuresBtn", "randLoreBtn",
      // Batch
      "batchSection", "batchGrid", "closeBatchBtn",
      // Visibility containers
      "emptyState", "overviewSection", "floorsSection", "mapSection",
      "bossSection", "treasureSection", "aiSection", "reportSection",
      "dungeonOverviewCard",
      // Overview Identity
      "resId", "resRarityBadge", "resThreatBadge", "resName",
      "resType", "resClassification", "resDiscoveryStatus", "resAge", "resAtmosphere",
      // Environment
      "resEnvMain", "resEnvSec", "resEnvClimate", "resEnvLight",
      "resEnvVis", "resEnvSound", "resEnvMagic", "resEnvHazard",
      // Structure
      "resFloorsCount", "resDepth", "resRoomCount", "resMainEnt",
      "resSecEnt", "resExitLoc", "resHiddenAreas", "resSecretPassages",
      "resFloorConn", "resSpecialRooms",
      // Challenges & Lore
      "resChallengesList",
      "resLorePurpose", "resLoreCreator", "resLoreCiv", "resLoreAbandon",
      "resLoreEvents", "resLoreExplorers", "resLoreLegends", "resLoreSecret", "resLoreCondition",
      // Floor & Room Explorer
      "floorTabsBar", "activeFloorTitle", "activeFloorMeta", "activeFloorDesc", "floorRoomsGrid",
      // Interactive 2D Map
      "mapFloorTabs", "toggleLabelsBtn", "toggleHiddenBtn", "resetMapBtn",
      "dungeonMapCanvas",
      "inspRoomName", "inspRoomType", "inspRoomId", "inspRoomDesc",
      "inspRoomEnc", "inspRoomFeat", "inspRoomRew", "inspRoomConn",
      // Boss & Inhabitants
      "resBossName", "resBossTitle", "resBossSpecies", "resBossElement",
      "resBossThreat", "resBossRole", "resBossAppear", "resBossArena", "resBossLore",
      "resBossMainAb", "resBossSpecAb",
      "resInhabSpecies", "resInhabPop", "resInhabGuard", "resInhabWander",
      "resInhabNeutral", "resInhabSpirits", "resInhabNpcs",
      // Treasures
      "resTreasuresGrid", "resTreasureNote",
      // AI Dungeon Image Generator
      "sceneModeSelect", "uploadQuotaText",
      "resImgBadge", "resArtImg", "resArtLoading", "resImgCaption",
      "generateImgBtn", "regenerateImgBtn", "uploadImgBtn", "restoreDefaultImgBtn", "uploadImgInput",
      "removeUploadBtn", "imgStatusText", "resPromptText", "copyPromptBtn",
      "corsFallbackBox", "corsFallbackMsg", "exportFallbackPngBtn", "dismissCorsBtn",
      // Report Card Preview & Export
      "reportCardBox", "repId", "repRarity", "repThreat", "repArtImg",
      "repName", "repType", "repEnv", "repFloorsRooms", "repBoss", "repMainLoot", "repShortLore",
      "exportPngBtn", "printPdfBtn", "saveArchiveBtn", "copyProfileBtn",
      // Dungeon Archive
      "archiveSearch", "archiveTypeFilter", "archiveRarityFilter",
      "archiveThreatFilter", "archiveEnvFilter", "archiveSort",
      "archiveCount", "clearArchiveBtn", "archiveList",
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
    const typeNames = [...DATA.DUNGEON_TYPES.map((t) => t.name), "Original"];
    const rarityNames = DATA.RARITIES.map((r) => r.name);
    const threatNames = DATA.THREAT_RANKS.map((t) => t.name);
    const envNames = Array.from(new Set(DATA.DUNGEON_TYPES.map((t) => t.env)));

    fillSelect(els.typeSelect, "Any Dungeon Type (incl. Original)", typeNames);
    fillSelect(els.archiveTypeFilter, "All Dungeon Types", typeNames);
    fillSelect(els.archiveRarityFilter, "All Rarities", rarityNames);
    fillSelect(els.archiveThreatFilter, "All Threat Ranks", threatNames);
    fillSelect(els.archiveEnvFilter, "All Environments", envNames);

    const saved = STORAGE.getSettings();
    els.typeSelect.value = saved.typeFilter || "Any";
    els.batchCountSelect.value = String(saved.batchCount || 3);
    els.sceneModeSelect.value = saved.sceneMode || "exterior";
    state.locks = { ...state.locks, ...(saved.locks || {}) };
    syncLockCheckboxes();
  }

  function syncLockCheckboxes() {
    els.lockType.checked = Boolean(state.locks.type);
    els.lockRarity.checked = Boolean(state.locks.rarity);
    els.lockThreat.checked = Boolean(state.locks.threatRank);
    els.lockEnvironment.checked = Boolean(state.locks.environment);
    els.lockFloors.checked = Boolean(state.locks.floors);
    els.lockBoss.checked = Boolean(state.locks.boss);
  }

  function readOptions() {
    return {
      typeFilter: els.typeSelect.value,
      batchCount: Number(els.batchCountSelect.value) || 3,
      sceneMode: els.sceneModeSelect.value || "exterior",
      locks: { ...state.locks },
    };
  }

  function persistSettings() {
    STORAGE.saveSettings(readOptions());
  }

  function fillList(ul, items) {
    ul.innerHTML = "";
    (items || []).forEach((txt) => {
      const li = document.createElement("li");
      li.textContent = txt;
      ul.appendChild(li);
    });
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
    const hasUpload = Boolean(state.currentDungeon && STORAGE.getUpload(state.currentDungeon.id));
    els.removeUploadBtn.classList.toggle("hidden", !hasUpload);
  }

  function applyArtwork(record) {
    const safe = record && record.src
      ? record
      : { mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER };

    state.activeArt = safe;
    els.resArtImg.onerror = () => {
      els.resArtImg.onerror = null;
      state.activeArt = { mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER };
      els.resArtImg.src = IMG_GEN.DEFAULT_PLACEHOLDER;
      els.repArtImg.src = IMG_GEN.DEFAULT_PLACEHOLDER;
      els.resImgBadge.textContent = "DEFAULT PLACEHOLDER";
      els.resImgBadge.className = "img-mode-badge";
      els.resImgCaption.textContent = "Artwork failed to load — restored safe pixel archway placeholder.";
    };
    els.resArtImg.src = safe.src;
    els.repArtImg.src = safe.src;

    if (safe.mode === "ai") {
      els.resImgBadge.textContent = `AI · ${(safe.sceneMode || "EXTERIOR").replace("_", " ").toUpperCase()}`;
      els.resImgBadge.className = "img-mode-badge is-ai";
      els.resImgCaption.textContent = "Generated via Pollinations.ai Classic free tier.";
    } else if (safe.mode === "uploaded") {
      els.resImgBadge.textContent = "CUSTOM UPLOAD";
      els.resImgBadge.className = "img-mode-badge is-uploaded";
      els.resImgCaption.textContent = "Compressed custom dungeon artwork stored in dungeonRNG_uploads.";
    } else {
      els.resImgBadge.textContent = "DEFAULT PLACEHOLDER";
      els.resImgBadge.className = "img-mode-badge";
      els.resImgCaption.textContent = "Choose a scene view and press GENERATE IMAGE or upload custom art.";
    }

    hideCorsFallback();
    refreshUploadQuota();
  }

  function updatePromptBox() {
    if (!state.currentDungeon) return;
    els.resPromptText.value = IMG_GEN.buildPrompt(state.currentDungeon, els.sceneModeSelect.value);
  }

  function renderRoomInspector(room) {
    if (!room) {
      els.inspRoomName.textContent = "Select a Room Node";
      els.inspRoomType.textContent = "—";
      els.inspRoomId.textContent = "—";
      els.inspRoomDesc.textContent = "Click any room node on the 2D Dungeon Map or Floor Explorer to inspect its encounter, feature, and reward.";
      els.inspRoomEnc.textContent = "—";
      els.inspRoomFeat.textContent = "—";
      els.inspRoomRew.textContent = "—";
      els.inspRoomConn.textContent = "—";
      return;
    }
    els.inspRoomName.textContent = room.isHidden ? `${room.name} (HIDDEN)` : room.name;
    els.inspRoomType.textContent = room.type;
    els.inspRoomId.textContent = room.id;
    els.inspRoomDesc.textContent = room.description;
    els.inspRoomEnc.textContent = room.encounter;
    els.inspRoomFeat.textContent = room.specialFeature;
    els.inspRoomRew.textContent = room.possibleReward;
    els.inspRoomConn.textContent = (room.connections && room.connections.length) ? room.connections.join(", ") : "None";
  }

  function renderActiveFloorAndMap() {
    const d = state.currentDungeon;
    if (!d || !d.floors || !d.floors.length) return;

    if (state.activeFloorIdx >= d.floors.length) state.activeFloorIdx = 0;
    const floor = d.floors[state.activeFloorIdx];

    // Floor tabs (Explorer & Map synced)
    const buildTabs = (barEl) => {
      barEl.innerHTML = "";
      d.floors.forEach((f, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = idx === state.activeFloorIdx ? "tab-btn is-active" : "tab-btn";
        btn.textContent = `FLOOR ${f.floorNumber}`;
        btn.addEventListener("click", () => {
          state.activeFloorIdx = idx;
          state.selectedRoomId = f.rooms[0] ? f.rooms[0].id : null;
          renderActiveFloorAndMap();
        });
        barEl.appendChild(btn);
      });
    };
    buildTabs(els.floorTabsBar);
    buildTabs(els.mapFloorTabs);

    els.activeFloorTitle.textContent = floor.name;
    els.activeFloorMeta.textContent = `${floor.depth} · ${floor.roomCount} Rooms · Hidden: ${floor.hiddenRoomCount} · Next: ${floor.connectionToNext}`;
    els.activeFloorDesc.textContent = floor.description;

    // Room cards in Floor Explorer
    els.floorRoomsGrid.innerHTML = "";
    floor.rooms.forEach((room) => {
      const card = document.createElement("article");
      card.className = "room-card" +
        (room.type === "Boss Arena" ? " is-boss" : "") +
        (room.isHidden ? " is-hidden-room" : "") +
        (room.id === state.selectedRoomId ? " is-selected" : "");

      const top = document.createElement("div");
      top.className = "room-card-top";
      top.innerHTML = `<strong>${room.name}</strong><span class="room-type-tag">${room.isHidden ? "HIDDEN · " : ""}${room.type}</span>`;

      const desc = document.createElement("p");
      desc.className = "room-desc";
      desc.textContent = room.description;

      const meta = document.createElement("div");
      meta.className = "room-meta";
      meta.innerHTML =
        `<div><span>ENCOUNTER:</span> ${room.encounter}</div>` +
        `<div><span>FEATURE:</span> ${room.specialFeature}</div>` +
        `<div><span>REWARD:</span> ${room.possibleReward}</div>`;

      card.appendChild(top);
      card.appendChild(desc);
      card.appendChild(meta);
      card.addEventListener("click", () => {
        state.selectedRoomId = room.id;
        if (room.isHidden) state.revealHiddenRooms = true;
        renderActiveFloorAndMap();
      });
      els.floorRoomsGrid.appendChild(card);
    });

    // Update map toggle button text
    els.toggleLabelsBtn.textContent = state.showMapLabels ? "LABELS: ON" : "LABELS: OFF";
    els.toggleHiddenBtn.textContent = state.revealHiddenRooms ? "HIDE SECRET ROOMS" : "DISCOVER HIDDEN ROOMS";

    // Render 2D Canvas Map
    state.mapHitboxes = MAP_GEN.renderFloorMap(els.dungeonMapCanvas, floor, {
      showLabels: state.showMapLabels,
      revealHidden: state.revealHiddenRooms,
      selectedRoomId: state.selectedRoomId,
    });

    const selected = floor.rooms.find((r) => r.id === state.selectedRoomId) || floor.rooms[0];
    renderRoomInspector(selected);
  }

  function renderDungeon(d, preserveArt) {
    if (!d) return;
    state.currentDungeon = d;
    STORAGE.saveCurrentDungeon(d);

    els.emptyState.classList.add("hidden");
    [els.overviewSection, els.floorsSection, els.mapSection, els.bossSection, els.treasureSection, els.aiSection, els.reportSection].forEach((sec) => {
      sec.classList.remove("hidden");
    });

    const rSlug = (d.rarity.name || "common").toLowerCase();
    const applyTheme = (node) => {
      node.style.setProperty("--rarity-color", d.rarity.color);
      node.style.setProperty("--rarity-border", d.rarity.border);
      node.style.setProperty("--rarity-bg", d.rarity.badgeBg);
      node.style.setProperty("--threat-color", d.threatRank.color);
    };
    els.dungeonOverviewCard.className = `pixel-panel dungeon-card rarity-${rSlug}`;
    applyTheme(els.dungeonOverviewCard);
    els.reportCardBox.className = `preview-card rarity-${rSlug}`;
    applyTheme(els.reportCardBox);

    // Overview Identity
    els.resId.textContent = d.id;
    els.resRarityBadge.textContent = `${d.rarity.name.toUpperCase()} (${d.rarity.chance}%)`;
    els.resThreatBadge.textContent = `${d.threatRank.name.toUpperCase()} · ${d.threatRank.label.toUpperCase()}`;
    els.resName.textContent = d.identity.name;
    els.resType.textContent = d.identity.isOriginalType
      ? `${d.identity.type} (Original · ${d.identity.typeFamily})`
      : d.identity.type;
    els.resClassification.textContent = d.identity.classification;
    els.resDiscoveryStatus.textContent = d.identity.discoveryStatus;
    els.resAge.textContent = `Age: ${d.identity.age}`;
    els.resAtmosphere.textContent = d.environment.atmosphere;

    // Environment
    els.resEnvMain.textContent = d.environment.main;
    els.resEnvSec.textContent = d.environment.secondary;
    els.resEnvClimate.textContent = d.environment.climate;
    els.resEnvLight.textContent = d.environment.lighting;
    els.resEnvVis.textContent = d.environment.visibility;
    els.resEnvSound.textContent = d.environment.ambientSound;
    els.resEnvMagic.textContent = d.environment.magicalInfluence;
    els.resEnvHazard.textContent = d.environment.hazards;

    // Structure
    els.resFloorsCount.textContent = `${d.structure.totalFloors} Floors`;
    els.resDepth.textContent = d.structure.dungeonDepth;
    els.resRoomCount.textContent = `${d.structure.roomCount} Rooms`;
    els.resMainEnt.textContent = d.structure.mainEntrance;
    els.resSecEnt.textContent = d.structure.secondaryEntrance;
    els.resExitLoc.textContent = d.structure.exitLocation;
    els.resHiddenAreas.textContent = d.structure.hiddenAreas;
    els.resSecretPassages.textContent = d.structure.secretPassages;
    els.resFloorConn.textContent = d.structure.floorConnections;
    els.resSpecialRooms.textContent = (d.structure.specialRooms || []).join(", ");

    // Challenges
    els.resChallengesList.innerHTML = "";
    (d.challenges || []).forEach((ch) => {
      const box = document.createElement("div");
      box.className = "challenge-card";
      box.innerHTML =
        `<div class="ch-head"><strong>${ch.type}</strong><span class="ch-diff">DIFF: ${ch.difficulty}</span></div>` +
        `<p>${ch.description}</p>` +
        `<p class="ch-cons"><strong>Consequence:</strong> ${ch.consequence}</p>`;
      els.resChallengesList.appendChild(box);
    });

    // Lore
    els.resLorePurpose.textContent = d.lore.originalPurpose;
    els.resLoreCreator.textContent = d.lore.creator;
    els.resLoreCiv.textContent = d.lore.ancientCivilization;
    els.resLoreAbandon.textContent = d.lore.abandonment;
    fillList(els.resLoreEvents, d.lore.historicalEvents);
    els.resLoreExplorers.textContent = d.lore.famousExplorers;
    els.resLoreLegends.textContent = d.lore.localLegends;
    els.resLoreSecret.textContent = d.lore.hiddenSecrets;
    els.resLoreCondition.textContent = d.lore.currentCondition;

    // Boss & Inhabitants
    els.resBossName.textContent = d.boss.name;
    els.resBossTitle.textContent = `"${d.boss.title}"`;
    els.resBossSpecies.textContent = d.boss.species;
    els.resBossElement.textContent = d.boss.element;
    els.resBossThreat.textContent = d.boss.threatRank;
    els.resBossRole.textContent = d.boss.guardianRole;
    els.resBossAppear.textContent = d.boss.appearance;
    els.resBossArena.textContent = d.boss.arena;
    els.resBossLore.textContent = d.boss.lore;
    fillList(els.resBossMainAb, d.boss.mainAbilities);
    fillList(els.resBossSpecAb, d.boss.specialAbilities);

    els.resInhabSpecies.textContent = (d.inhabitants.species || []).join(", ");
    els.resInhabPop.textContent = d.inhabitants.population;
    els.resInhabGuard.textContent = d.inhabitants.guardians;
    els.resInhabWander.textContent = d.inhabitants.wandering;
    els.resInhabNeutral.textContent = d.inhabitants.neutrals;
    els.resInhabSpirits.textContent = d.inhabitants.spirits;
    els.resInhabNpcs.textContent = d.inhabitants.specialNpcs;

    // Treasures
    els.resTreasureNote.textContent = d.treasures.tierNote;
    const lootList = [
      d.treasures.completion,
      d.treasures.relic,
      d.treasures.rare,
      d.treasures.magical,
      d.treasures.equipment,
      d.treasures.hidden,
      d.treasures.common,
    ];
    els.resTreasuresGrid.innerHTML = "";
    lootList.forEach((item) => {
      if (!item) return;
      const card = document.createElement("article");
      card.className = "loot-card";
      card.innerHTML =
        `<div class="loot-head"><strong>${item.name}</strong><span class="loot-rar">${item.rarity}</span></div>` +
        `<div class="loot-cat">${item.category}</div>` +
        `<p>${item.desc}</p>` +
        `<div class="loot-origin">${item.origin}</div>`;
      els.resTreasuresGrid.appendChild(card);
    });

    // Report Card Preview
    els.repId.textContent = d.id;
    els.repRarity.textContent = d.rarity.name.toUpperCase();
    els.repThreat.textContent = d.threatRank.name.toUpperCase();
    els.repName.textContent = d.identity.name;
    els.repType.textContent = d.identity.type;
    els.repEnv.textContent = `${d.environment.main} (${d.environment.climate})`;
    els.repFloorsRooms.textContent = `${d.structure.totalFloors} Floors · ${d.structure.roomCount} Rooms`;
    els.repBoss.textContent = `${d.boss.name}, ${d.boss.title}`;
    els.repMainLoot.textContent = `${d.treasures.completion.name} (${d.treasures.completion.rarity})`;
    els.repShortLore.textContent = d.lore.shortLore;

    // Floors & 2D Map
    state.activeFloorIdx = 0;
    state.selectedRoomId = d.floors[0] && d.floors[0].rooms[0] ? d.floors[0].rooms[0].id : null;
    renderActiveFloorAndMap();

    // Prompt & Artwork
    updatePromptBox();
    if (!preserveArt) {
      const savedArt = STORAGE.getUpload(d.id);
      if (savedArt && savedArt.src) {
        applyArtwork(savedArt);
      } else {
        applyArtwork({ mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER });
      }
      setImgStatus("", "");
    }
  }

  function renderBatchPanel() {
    if (!state.batchDungeons.length) {
      els.batchSection.classList.add("hidden");
      return;
    }
    els.batchSection.classList.remove("hidden");
    els.batchGrid.innerHTML = "";
    state.batchDungeons.forEach((d) => {
      const card = document.createElement("article");
      card.className = "batch-card";
      card.style.setProperty("--item-rarity", d.rarity.color);

      const h4 = document.createElement("h4");
      h4.textContent = d.identity.name;
      const meta = document.createElement("p");
      meta.className = "batch-meta";
      meta.textContent = `${d.rarity.name} · ${d.threatRank.name} · ${d.identity.type} · ${d.structure.totalFloors}F/${d.structure.roomCount}R`;

      const btns = document.createElement("div");
      btns.className = "batch-btns";

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "btn btn-xs btn-secondary";
      openBtn.textContent = "EXPLORE";
      openBtn.addEventListener("click", () => {
        renderDungeon(d, false);
        els.overviewSection.scrollIntoView({ behavior: "smooth", block: "start" });
        showToast(`Exploring ${d.identity.name}`);
      });

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "btn btn-xs btn-primary";
      saveBtn.textContent = "SAVE";
      saveBtn.addEventListener("click", () => {
        const res = STORAGE.saveToArchive(d);
        refreshArchive();
        showToast(res.ok ? `Saved ${d.identity.name} to Archive!` : "Already saved in Archive.");
      });

      btns.appendChild(openBtn);
      btns.appendChild(saveBtn);
      card.appendChild(h4);
      card.appendChild(meta);
      card.appendChild(btns);
      els.batchGrid.appendChild(card);
    });
  }

  function handleGenerate() {
    persistSettings();
    const d = GEN.generateDungeon(readOptions(), state.locks, state.currentDungeon);
    renderDungeon(d, false);
    showToast(`Unsealed ${d.rarity.name} ${d.threatRank.name} ${d.identity.type}!`);
  }

  function handleRandomizeSection(section) {
    if (!state.currentDungeon) {
      handleGenerate();
      return;
    }
    const updated = GEN.randomizeSection(state.currentDungeon, section, state.locks, readOptions());
    renderDungeon(updated, true);
    showToast(`Randomized ${section.toUpperCase()} (locked attributes preserved).`);
  }

  function handleBatchGenerate() {
    persistSettings();
    const count = Number(els.batchCountSelect.value) || 3;
    state.batchDungeons = GEN.generateBatch(count, readOptions(), state.locks, state.currentDungeon);
    renderBatchPanel();
    renderDungeon(state.batchDungeons[0], false);
    els.batchSection.scrollIntoView({ behavior: "smooth", block: "start" });
    showToast(`Generated ${state.batchDungeons.length} dungeons!`);
  }

  async function handleGenerateImage(isRegenerate) {
    if (!state.currentDungeon) {
      showToast("Generate a dungeon first.");
      return;
    }
    if (state.isGeneratingImage) {
      showToast("An artwork request is already in progress — please wait.");
      return;
    }

    const snapId = state.currentDungeon.id;
    const sceneMode = els.sceneModeSelect.value || "exterior";
    setImgLoading(true);
    setImgStatus(
      isRegenerate
        ? "Regenerating pixel-art scene for the SAME dungeon (layout/boss/lore unchanged)..."
        : `Summoning 2D pixel-art ${sceneMode.replace("_", " ")} illustration via Pollinations.ai Classic...`,
      "is-info"
    );

    try {
      const res = await IMG_GEN.generateArtwork(state.currentDungeon, sceneMode);
      if (!state.currentDungeon || state.currentDungeon.id !== snapId) return;
      applyArtwork({ mode: "ai", sceneMode: res.sceneMode, src: res.src });
      setImgStatus("AI pixel-art dungeon illustration generated! (~45s cooldown before next request)", "is-ok");
      showToast(isRegenerate ? "Dungeon scene regenerated (data unchanged)!" : "Dungeon artwork generated!");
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
    if (!file || !state.currentDungeon || state.isGeneratingImage) return;

    setImgLoading(true);
    setImgStatus("Compressing uploaded dungeon artwork...", "is-info");
    try {
      const compressed = await IMG_GEN.compressUploadedFile(file);
      const saved = STORAGE.saveUpload(state.currentDungeon.id, compressed);
      if (!saved) {
        setImgStatus("LocalStorage quota full — remove an older uploaded image first.", "is-err");
        showToast("Upload storage full.");
      } else {
        applyArtwork(compressed);
        setImgStatus("Custom dungeon illustration compressed and saved locally.", "is-ok");
        showToast("Uploaded custom dungeon artwork!");
      }
    } catch (err) {
      setImgStatus(err && err.message ? err.message : "Upload failed.", "is-err");
      showToast("Invalid image file.");
    } finally {
      setImgLoading(false);
    }
  }

  function handleRemoveUpload() {
    if (!state.currentDungeon) return;
    STORAGE.removeUpload(state.currentDungeon.id);
    applyArtwork({ mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER });
    setImgStatus("Uploaded image removed from local storage.", "is-info");
    showToast("Uploaded image removed.");
  }

  function handleRestoreDefault() {
    if (!state.currentDungeon) return;
    STORAGE.removeUpload(state.currentDungeon.id);
    applyArtwork({ mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER });
    setImgStatus("Restored default dungeon archway placeholder.", "is-info");
    showToast("Default placeholder restored.");
  }

  async function handleExportPng(allowFallback) {
    if (!state.currentDungeon) return;
    hideCorsFallback();
    showToast("Rendering Dungeon Report Card PNG...");

    const savedUpload = STORAGE.getUpload(state.currentDungeon.id);
    const fallbackSrc = savedUpload && savedUpload.src ? savedUpload.src : IMG_GEN.DEFAULT_PLACEHOLDER;
    const srcToUse = allowFallback ? fallbackSrc : state.activeArt.src;

    const res = await EXPORT.exportReportPng(state.currentDungeon, srcToUse, {
      allowFallback: Boolean(allowFallback),
      fallbackSrc,
    });

    if (res.ok) {
      showToast(res.usedFallback ? "Dungeon Report PNG exported with fallback art!" : "Dungeon Report Card PNG downloaded!");
    } else if (res.corsBlocked) {
      els.corsFallbackMsg.textContent = res.message;
      els.exportFallbackPngBtn.textContent = savedUpload
        ? "EXPORT PNG WITH UPLOADED ART"
        : "EXPORT PNG WITH DEFAULT PLACEHOLDER";
      els.corsFallbackBox.classList.remove("hidden");
      showToast("Remote AI image blocked by CORS — use fallback button in AI section.");
      els.corsFallbackBox.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      showToast(res.message || "Could not export PNG.");
    }
  }

  function buildPlainTextProfile(d) {
    const floorLines = (d.floors || [])
      .map((f) => `  * ${f.name} (${f.depth}, ${f.roomCount} rooms): ${f.rooms.map((r) => `${r.name} [${r.type}]`).join(", ")}`)
      .join("\n");
    return [
      `=== DUNGEON RNG // ${d.id} ===`,
      `Name: ${d.identity.name}`,
      `Type: ${d.identity.type} (${d.identity.classification}) | Age: ${d.identity.age}`,
      `Rarity: ${d.rarity.name} (${d.rarity.chance}%) | Threat Rank: ${d.threatRank.name} (${d.threatRank.label})`,
      `Environment: ${d.environment.main} (${d.environment.climate}) | Lighting: ${d.environment.lighting}`,
      `Structure: ${d.structure.totalFloors} Floors, ${d.structure.roomCount} Rooms, Depth ${d.structure.dungeonDepth}`,
      "",
      "FLOORS:",
      floorLines,
      "",
      `BOSS: ${d.boss.name}, ${d.boss.title} (${d.boss.species} · ${d.boss.element})`,
      `  Role: ${d.boss.guardianRole}`,
      `MAIN REWARD: ${d.treasures.completion.name} (${d.treasures.completion.rarity}) — ${d.treasures.completion.desc}`,
      `LORE: ${d.lore.shortLore}`,
      `SECRET: ${d.lore.hiddenSecrets}`,
      "",
      "Generated by RNGHub · DUNGEON RNG — STARLESS STUDIO",
    ].join("\n");
  }

  function getArchiveFilters() {
    return {
      search: els.archiveSearch.value,
      type: els.archiveTypeFilter.value,
      rarity: els.archiveRarityFilter.value,
      threatRank: els.archiveThreatFilter.value,
      environment: els.archiveEnvFilter.value,
      sort: els.archiveSort.value,
    };
  }

  function refreshArchive() {
    ARCHIVE.renderArchiveList(els.archiveList, els.archiveCount, getArchiveFilters(), {
      onOpen: (dungeon) => {
        renderDungeon(dungeon, false);
        els.overviewSection.scrollIntoView({ behavior: "smooth", block: "start" });
        showToast(`Loaded ${dungeon.identity.name} from Archive.`);
      },
      onChange: () => {
        refreshArchive();
        showToast("Deleted dungeon from Archive.");
      },
    });
  }

  function handleSaveToArchive() {
    if (!state.currentDungeon) {
      showToast("Generate a dungeon first.");
      return;
    }
    const res = STORAGE.saveToArchive(state.currentDungeon);
    if (res.ok) {
      refreshArchive();
      showToast(`Saved ${state.currentDungeon.identity.name} to Archive!`);
    } else if (res.reason === "duplicate") {
      showToast("This dungeon is already in your Archive.");
    } else {
      showToast("Could not save dungeon (storage full).");
    }
  }

  function bindEvents() {
    [els.typeSelect, els.batchCountSelect].forEach((sel) => sel.addEventListener("change", persistSettings));
    els.sceneModeSelect.addEventListener("change", () => {
      persistSettings();
      updatePromptBox();
    });

    const lockPairs = [
      [els.lockType, "type"],
      [els.lockRarity, "rarity"],
      [els.lockThreat, "threatRank"],
      [els.lockEnvironment, "environment"],
      [els.lockFloors, "floors"],
      [els.lockBoss, "boss"],
    ];
    lockPairs.forEach(([cb, key]) => {
      cb.addEventListener("change", () => {
        state.locks[key] = cb.checked;
        persistSettings();
      });
    });

    els.heroGenerateBtn.addEventListener("click", () => {
      handleGenerate();
      els.overviewSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    els.generateBtn.addEventListener("click", handleGenerate);
    els.regenerateAllBtn.addEventListener("click", handleGenerate);
    els.batchGenerateBtn.addEventListener("click", handleBatchGenerate);
    els.closeBatchBtn.addEventListener("click", () => {
      state.batchDungeons = [];
      renderBatchPanel();
    });

    els.resetBtn.addEventListener("click", () => {
      els.typeSelect.value = "Any";
      els.batchCountSelect.value = "3";
      els.sceneModeSelect.value = "exterior";
      Object.keys(state.locks).forEach((k) => { state.locks[k] = false; });
      syncLockCheckboxes();
      persistSettings();
      state.batchDungeons = [];
      renderBatchPanel();
      updatePromptBox();
      showToast("Generator controls and locks reset.");
    });

    els.randIdentityBtn.addEventListener("click", () => handleRandomizeSection("identity"));
    els.randEnvBtn.addEventListener("click", () => handleRandomizeSection("environment"));
    els.randFloorsBtn.addEventListener("click", () => handleRandomizeSection("floors"));
    els.randInhabBtn.addEventListener("click", () => handleRandomizeSection("inhabitants"));
    els.randBossBtn.addEventListener("click", () => handleRandomizeSection("boss"));
    els.randTreasuresBtn.addEventListener("click", () => handleRandomizeSection("treasures"));
    els.randLoreBtn.addEventListener("click", () => handleRandomizeSection("lore"));

    els.viewArchiveBtn.addEventListener("click", () => {
      document.getElementById("archiveSection").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    els.saveArchiveTopBtn.addEventListener("click", handleSaveToArchive);
    els.saveArchiveBtn.addEventListener("click", handleSaveToArchive);

    const doCopy = () => {
      if (!state.currentDungeon) {
        showToast("Generate a dungeon first.");
        return;
      }
      copyText(buildPlainTextProfile(state.currentDungeon), "Dungeon profile copied!");
    };
    els.copyProfileTopBtn.addEventListener("click", doCopy);
    els.copyProfileBtn.addEventListener("click", doCopy);

    // Interactive 2D Map controls & canvas click hit-testing
    els.toggleLabelsBtn.addEventListener("click", () => {
      state.showMapLabels = !state.showMapLabels;
      renderActiveFloorAndMap();
    });
    els.toggleHiddenBtn.addEventListener("click", () => {
      state.revealHiddenRooms = !state.revealHiddenRooms;
      renderActiveFloorAndMap();
      showToast(state.revealHiddenRooms ? "Secret passages & hidden chambers revealed!" : "Hidden chambers concealed.");
    });
    els.resetMapBtn.addEventListener("click", () => {
      state.activeFloorIdx = 0;
      state.showMapLabels = true;
      state.revealHiddenRooms = false;
      const firstRoom = state.currentDungeon && state.currentDungeon.floors[0] && state.currentDungeon.floors[0].rooms[0];
      state.selectedRoomId = firstRoom ? firstRoom.id : null;
      renderActiveFloorAndMap();
      showToast("Dungeon map view reset.");
    });

    els.dungeonMapCanvas.addEventListener("click", (e) => {
      const rect = els.dungeonMapCanvas.getBoundingClientRect();
      const scaleX = els.dungeonMapCanvas.width / (rect.width || 1);
      const scaleY = els.dungeonMapCanvas.height / (rect.height || 1);
      const cx = (e.clientX - rect.left) * scaleX;
      const cy = (e.clientY - rect.top) * scaleY;
      const hit = MAP_GEN.findRoomAtPoint(state.mapHitboxes, cx, cy);
      if (hit) {
        state.selectedRoomId = hit.id;
        renderActiveFloorAndMap();
      }
    });

    // AI Image Generator
    els.generateImgBtn.addEventListener("click", () => handleGenerateImage(false));
    els.regenerateImgBtn.addEventListener("click", () => handleGenerateImage(true));
    els.uploadImgBtn.addEventListener("click", () => els.uploadImgInput.click());
    els.uploadImgInput.addEventListener("change", handleUploadImage);
    els.removeUploadBtn.addEventListener("click", handleRemoveUpload);
    els.restoreDefaultImgBtn.addEventListener("click", handleRestoreDefault);
    els.copyPromptBtn.addEventListener("click", () => {
      copyText(els.resPromptText.value, "Dungeon scene prompt copied!");
    });

    // Exports
    els.exportPngBtn.addEventListener("click", () => handleExportPng(false));
    els.exportFallbackPngBtn.addEventListener("click", () => handleExportPng(true));
    els.dismissCorsBtn.addEventListener("click", hideCorsFallback);
    els.printPdfBtn.addEventListener("click", () => EXPORT.printPdf());

    // Archive filters
    els.archiveSearch.addEventListener("input", refreshArchive);
    [els.archiveTypeFilter, els.archiveRarityFilter, els.archiveThreatFilter, els.archiveEnvFilter, els.archiveSort].forEach((sel) => {
      sel.addEventListener("change", refreshArchive);
    });
    els.clearArchiveBtn.addEventListener("click", () => {
      if (!STORAGE.getArchive().length) {
        showToast("Dungeon Archive is already empty.");
        return;
      }
      if (!window.confirm("Clear ALL saved dungeons from your Archive? This cannot be undone.")) return;
      STORAGE.clearArchive();
      refreshArchive();
      showToast("Dungeon Archive cleared.");
    });
  }

  function init() {
    cacheElements();
    populateSelects();
    bindEvents();
    refreshArchive();

    const last = STORAGE.getCurrentDungeon();
    if (last) {
      renderDungeon(last, false);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})(window, document);
