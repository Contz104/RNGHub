/**
 * QUEST RNG — Main UI Controller
 * Generator #12 | Phase 14 | Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const DATA = window.QuestData;
  const STORAGE = window.QuestStorage;
  const GEN = window.QuestGenerator;
  const CHAIN = window.QuestChainGenerator;
  const BOARD = window.QuestBoard;
  const IMG_GEN = window.QuestImageGenerator;
  const EXPORT = window.QuestExport;

  const state = {
    currentQuest: null,
    currentChain: null,
    batchQuests: [],
    activeArt: { mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER },
    isGeneratingImage: false,
    toastTimer: null,
    locks: {
      category: false,
      rarity: false,
      difficulty: false,
      giver: false,
      location: false,
      objective: false,
    },
  };

  const els = {};

  function cacheElements() {
    const ids = [
      // Generator Controls
      "categorySelect", "batchCountSelect",
      "lockCategory", "lockRarity", "lockDifficulty", "lockGiver", "lockLocation", "lockObjective",
      "heroGenerateBtn", "generateBtn", "regenerateAllBtn", "batchGenerateBtn", "resetBtn",
      "viewBoardBtn", "saveBoardTopBtn", "copyQuestTopBtn",
      // Section Randomizers
      "randIdentityBtn", "randObjBtn", "randGiverBtn", "randLocBtn",
      "randStoryBtn", "randRewardsBtn", "randOutcomesBtn",
      // Batch
      "batchSection", "batchGrid", "closeBatchBtn",
      // Visibility Sections
      "emptyState", "profileSection", "objectivesSection", "storylineSection",
      "rewardsSection", "aiSection", "cardPreviewSection",
      "questProfileCard",
      // Identity, Giver, Location
      "resId", "resRarityBadge", "resDiffBadge", "resStatusBadge",
      "resName", "resTitle", "resCategory", "resRecLevel", "resEstTime",
      "resGiverName", "resGiverTitle", "resGiverSpeciesOcc", "resGiverPers", "resGiverLoc", "resGiverReason", "resGiverRel",
      "resLocRegion", "resLocName", "resLocEnv", "resLocClimate", "resLocFeatures", "resLocSettle", "resLocLandmark", "resLocDesc",
      // Objectives
      "resObjStyle", "resObjPrimary", "resObjSecondary", "resObjOptional", "resObjHidden",
      "resObjReq", "resObjSuccess", "resObjFailure",
      // Storyline, Obstacles, Outcomes, Connections
      "resStoryIntro", "resStoryBg", "resStoryConflict", "resStoryEvents",
      "resStoryTwist", "resStoryHidden", "resStoryRev", "resStoryConcl",
      "resObsEnv", "resObsCreatures", "resObsMag", "resObsPuz", "resObsExp", "resObsUnexp", "resObsOpt",
      "resOutComp", "resOutPart", "resOutUnexp", "resOutHid", "resOutSec",
      "resConnPrev", "resConnFollow", "resConnRel", "resConnChain", "resConnArc", "resConnImpact",
      // Rewards
      "resRewXp", "resRewGold", "resRewRep", "resRewItem", "resRewEquip",
      "resRewUnlock", "resRewHidden", "resRewBonus",
      // Quest Chain Generator
      "chainLengthSelect", "generateChainBtn", "chainOutputBox",
      "chainName", "chainArc", "chainAntagonist", "chainOverallObj",
      "chainStepsList", "chainFinalReward", "chainConclusion",
      // AI Quest Image Generator
      "imageTypeSelect", "uploadQuotaText",
      "resImgBadge", "resArtImg", "resArtLoading", "resImgCaption",
      "generateImgBtn", "regenerateImgBtn", "uploadImgBtn", "restoreDefaultImgBtn", "uploadImgInput",
      "removeUploadBtn", "imgStatusText", "resPromptText", "copyPromptBtn",
      "corsFallbackBox", "corsFallbackMsg", "exportFallbackPngBtn", "dismissCorsBtn",
      // Quest Card Preview & Export
      "previewCardBox", "prevId", "prevRarity", "prevDiff", "prevArtImg",
      "prevName", "prevCat", "prevGiver", "prevLoc", "prevObj", "prevReward", "prevStory",
      "exportPngBtn", "printPdfBtn", "saveBoardBtn", "copyQuestBtn",
      // Quest Board
      "boardSearch", "boardCatFilter", "boardRarityFilter",
      "boardDiffFilter", "boardStatusFilter", "boardSort",
      "boardCount", "clearBoardBtn", "boardList",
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
    const catNames = [...DATA.CATEGORIES.map((c) => c.name), "Original"];
    const rarityNames = DATA.RARITIES.map((r) => r.name);
    const diffNames = DATA.DIFFICULTIES.map((d) => d.name);

    fillSelect(els.categorySelect, "Any Quest Category (incl. Original)", catNames);
    fillSelect(els.boardCatFilter, "All Categories", catNames);
    fillSelect(els.boardRarityFilter, "All Rarities", rarityNames);
    fillSelect(els.boardDiffFilter, "All Difficulties", diffNames);
    fillSelect(els.boardStatusFilter, "All Statuses", DATA.STATUSES);

    const saved = STORAGE.getSettings();
    els.categorySelect.value = saved.categoryFilter || "Any";
    els.batchCountSelect.value = String(saved.batchCount || 3);
    els.chainLengthSelect.value = saved.chainLength || "medium";
    els.imageTypeSelect.value = saved.imageType || "scene";
    state.locks = { ...state.locks, ...(saved.locks || {}) };
    syncLockCheckboxes();
  }

  function syncLockCheckboxes() {
    els.lockCategory.checked = Boolean(state.locks.category);
    els.lockRarity.checked = Boolean(state.locks.rarity);
    els.lockDifficulty.checked = Boolean(state.locks.difficulty);
    els.lockGiver.checked = Boolean(state.locks.giver);
    els.lockLocation.checked = Boolean(state.locks.location);
    els.lockObjective.checked = Boolean(state.locks.objective);
  }

  function readOptions() {
    return {
      categoryFilter: els.categorySelect.value,
      batchCount: Number(els.batchCountSelect.value) || 3,
      chainLength: els.chainLengthSelect.value || "medium",
      imageType: els.imageTypeSelect.value || "scene",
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
    const hasUpload = Boolean(state.currentQuest && STORAGE.getUpload(state.currentQuest.id));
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
      els.prevArtImg.src = IMG_GEN.DEFAULT_PLACEHOLDER;
      els.resImgBadge.textContent = "DEFAULT PLACEHOLDER";
      els.resImgBadge.className = "img-mode-badge";
      els.resImgCaption.textContent = "Artwork failed to load — restored safe quest board placeholder.";
    };
    els.resArtImg.src = safe.src;
    els.prevArtImg.src = safe.src;

    if (safe.mode === "ai") {
      els.resImgBadge.textContent = `AI · ${(safe.imageType || "SCENE").toUpperCase()}`;
      els.resImgBadge.className = "img-mode-badge is-ai";
      els.resImgCaption.textContent = "Generated via Pollinations.ai Classic free tier.";
    } else if (safe.mode === "uploaded") {
      els.resImgBadge.textContent = "CUSTOM UPLOAD";
      els.resImgBadge.className = "img-mode-badge is-uploaded";
      els.resImgCaption.textContent = "Compressed custom quest art stored locally in questRNG_uploads.";
    } else {
      els.resImgBadge.textContent = "DEFAULT PLACEHOLDER";
      els.resImgBadge.className = "img-mode-badge";
      els.resImgCaption.textContent = "Choose an illustration type and press GENERATE IMAGE or upload custom art.";
    }

    hideCorsFallback();
    refreshUploadQuota();
  }

  function updatePromptBox() {
    if (!state.currentQuest) return;
    els.resPromptText.value = IMG_GEN.buildPrompt(state.currentQuest, els.imageTypeSelect.value);
  }

  function renderQuest(q, preserveArt) {
    if (!q) return;
    state.currentQuest = q;
    STORAGE.saveCurrentQuest(q);

    els.emptyState.classList.add("hidden");
    [els.profileSection, els.objectivesSection, els.storylineSection, els.rewardsSection, els.aiSection, els.cardPreviewSection].forEach((sec) => {
      sec.classList.remove("hidden");
    });

    const rSlug = (q.rarity.name || "common").toLowerCase();
    const applyTheme = (node) => {
      node.style.setProperty("--rarity-color", q.rarity.color);
      node.style.setProperty("--rarity-border", q.rarity.border);
      node.style.setProperty("--rarity-bg", q.rarity.badgeBg);
      node.style.setProperty("--diff-color", q.difficulty.color);
    };
    els.questProfileCard.className = `pixel-panel quest-card rarity-${rSlug}`;
    applyTheme(els.questProfileCard);
    els.previewCardBox.className = `preview-card rarity-${rSlug}`;
    applyTheme(els.previewCardBox);

    // Identity
    els.resId.textContent = q.id;
    els.resRarityBadge.textContent = `${q.rarity.name.toUpperCase()} (${q.rarity.chance}%)`;
    els.resDiffBadge.textContent = `${q.difficulty.name.toUpperCase()} · ${q.identity.recommendedLevel}`;
    const stSlug = (q.identity.status || "Available").toLowerCase();
    els.resStatusBadge.textContent = (q.identity.status || "Available").toUpperCase();
    els.resStatusBadge.className = `status-pill is-${stSlug}`;

    els.resName.textContent = q.identity.name;
    els.resTitle.textContent = `"${q.identity.title}"`;
    els.resCategory.textContent = q.identity.isOriginalCategory
      ? `${q.identity.category} (Original · ${q.identity.categoryFamily})`
      : q.identity.category;
    els.resRecLevel.textContent = `Rec. ${q.identity.recommendedLevel}`;
    els.resEstTime.textContent = `Est. ${q.identity.estimatedTime}`;

    // Quest Giver
    els.resGiverName.textContent = q.giver.name;
    els.resGiverTitle.textContent = q.giver.title;
    els.resGiverSpeciesOcc.textContent = `${q.giver.species} · ${q.giver.occupation}`;
    els.resGiverPers.textContent = q.giver.personality;
    els.resGiverLoc.textContent = q.giver.location;
    els.resGiverReason.textContent = q.giver.reason;
    els.resGiverRel.textContent = q.giver.relationship;

    // Location
    els.resLocRegion.textContent = q.location.regionName;
    els.resLocName.textContent = q.location.locationName;
    els.resLocEnv.textContent = q.location.environment;
    els.resLocClimate.textContent = q.location.climate;
    els.resLocFeatures.textContent = q.location.features;
    els.resLocSettle.textContent = q.location.settlement;
    els.resLocLandmark.textContent = q.location.landmark;
    els.resLocDesc.textContent = q.location.desc;

    // Objectives
    els.resObjStyle.textContent = `STYLE: ${q.objectives.styleLabel.toUpperCase()}`;
    els.resObjPrimary.textContent = q.objectives.primary;
    els.resObjSecondary.textContent = q.objectives.secondary;
    els.resObjOptional.textContent = q.objectives.optional;
    els.resObjHidden.textContent = q.objectives.hidden;
    els.resObjReq.textContent = q.objectives.completionRequirements;
    els.resObjSuccess.textContent = q.objectives.successConditions;
    els.resObjFailure.textContent = q.objectives.failureConditions;

    // Storyline
    els.resStoryIntro.textContent = q.storyline.introduction;
    els.resStoryBg.textContent = q.storyline.background;
    els.resStoryConflict.textContent = q.storyline.mainConflict;
    els.resStoryEvents.innerHTML = "";
    (q.storyline.importantEvents || []).forEach((ev) => {
      const li = document.createElement("li");
      li.textContent = ev;
      els.resStoryEvents.appendChild(li);
    });
    els.resStoryTwist.textContent = q.storyline.unexpectedTwist;
    els.resStoryHidden.textContent = q.storyline.hiddenInformation;
    els.resStoryRev.textContent = q.storyline.finalRevelation;
    els.resStoryConcl.textContent = q.storyline.conclusion;

    // Obstacles
    els.resObsEnv.textContent = q.obstacles.environmental;
    els.resObsCreatures.textContent = q.obstacles.creatures;
    els.resObsMag.textContent = q.obstacles.magical;
    els.resObsPuz.textContent = q.obstacles.puzzles;
    els.resObsExp.textContent = q.obstacles.exploration;
    els.resObsUnexp.textContent = q.obstacles.unexpected;
    els.resObsOpt.textContent = q.obstacles.optional;

    // Outcomes
    els.resOutComp.textContent = q.outcomes.completeSuccess;
    els.resOutPart.textContent = q.outcomes.partialSuccess;
    els.resOutUnexp.textContent = q.outcomes.unexpectedOutcome;
    els.resOutHid.textContent = q.outcomes.hiddenEnding;
    els.resOutSec.textContent = q.outcomes.secretRewardOutcome;

    // Connections
    els.resConnPrev.textContent = q.connections.previousQuest;
    els.resConnFollow.textContent = q.connections.followUpQuest;
    els.resConnRel.textContent = q.connections.relatedQuest;
    els.resConnChain.textContent = q.connections.questChainName;
    els.resConnArc.textContent = q.connections.storyArc;
    els.resConnImpact.textContent = q.connections.worldImpact;

    // Rewards
    els.resRewXp.textContent = `${q.rewards.xp.toLocaleString()} XP`;
    els.resRewGold.textContent = `${q.rewards.gold.toLocaleString()} Gold`;
    els.resRewRep.textContent = `+${q.rewards.reputation} Rep`;
    els.resRewItem.textContent = q.rewards.item;
    els.resRewEquip.textContent = q.rewards.equipment;
    els.resRewUnlock.textContent = q.rewards.specialUnlock;
    els.resRewHidden.textContent = q.rewards.hiddenReward;
    els.resRewBonus.textContent = q.rewards.bonusReward;

    // Quest Card Preview
    els.prevId.textContent = q.id;
    els.prevRarity.textContent = q.rarity.name.toUpperCase();
    els.prevDiff.textContent = q.difficulty.name.toUpperCase();
    els.prevName.textContent = q.identity.name;
    els.prevCat.textContent = q.identity.category;
    els.prevGiver.textContent = `${q.giver.name} (${q.giver.title})`;
    els.prevLoc.textContent = `${q.location.locationName}, ${q.location.regionName}`;
    els.prevObj.textContent = q.objectives.primary;
    els.prevReward.textContent = `${q.rewards.gold.toLocaleString()} Gold · ${q.rewards.xp.toLocaleString()} XP · ${q.rewards.item}`;
    els.prevStory.textContent = q.storyline.shortStory;

    // Prompt & Artwork
    updatePromptBox();
    if (!preserveArt) {
      const savedArt = STORAGE.getUpload(q.id);
      if (savedArt && savedArt.src) {
        applyArtwork(savedArt);
      } else {
        applyArtwork({ mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER });
      }
      setImgStatus("", "");
    }
  }

  function renderChain(chain) {
    if (!chain) {
      els.chainOutputBox.classList.add("hidden");
      return;
    }
    state.currentChain = chain;
    STORAGE.saveChain(chain);
    els.chainOutputBox.classList.remove("hidden");

    els.chainName.textContent = `${chain.chainName} (${chain.quests.length} Steps)`;
    els.chainArc.textContent = chain.storyArc;
    els.chainAntagonist.textContent = chain.mainAntagonist;
    els.chainOverallObj.textContent = chain.overallObjective;
    els.chainFinalReward.textContent = chain.finalReward;
    els.chainConclusion.textContent = chain.storyConclusion;

    els.chainStepsList.innerHTML = "";
    chain.quests.forEach((stepQ) => {
      const card = document.createElement("article");
      card.className = "chain-step-card";
      card.style.setProperty("--item-rarity", stepQ.rarity.color);

      const head = document.createElement("div");
      head.className = "chain-step-head";
      head.innerHTML =
        `<span class="step-num">STEP ${stepQ.chainStepNumber} · ${stepQ.chainStage.toUpperCase()}</span>` +
        `<span class="mini-badge" style="border-color:${stepQ.difficulty.color};color:${stepQ.difficulty.color}">${stepQ.difficulty.name}</span>`;

      const title = document.createElement("h5");
      title.textContent = stepQ.identity.name;

      const meta = document.createElement("p");
      meta.className = "chain-step-meta";
      meta.textContent = `${stepQ.identity.category} · ${stepQ.rarity.name} · ${stepQ.location.locationName}`;

      const obj = document.createElement("p");
      obj.className = "chain-step-obj";
      obj.textContent = stepQ.objectives.primary;

      const btns = document.createElement("div");
      btns.className = "batch-btns";

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "btn btn-xs btn-secondary";
      openBtn.textContent = "INSPECT STEP";
      openBtn.addEventListener("click", () => {
        renderQuest(stepQ, false);
        els.profileSection.scrollIntoView({ behavior: "smooth", block: "start" });
        showToast(`Inspecting Step ${stepQ.chainStepNumber}: ${stepQ.identity.name}`);
      });

      const addBtn = document.createElement("button");
      addBtn.type = "button";
      addBtn.className = "btn btn-xs btn-primary";
      addBtn.textContent = "POST TO BOARD";
      addBtn.addEventListener("click", () => {
        const res = STORAGE.saveToBoard(stepQ);
        refreshBoard();
        showToast(res.ok ? `Posted "${stepQ.identity.name}" to Quest Board!` : "Already posted on Quest Board.");
      });

      btns.appendChild(openBtn);
      btns.appendChild(addBtn);

      card.appendChild(head);
      card.appendChild(title);
      card.appendChild(meta);
      card.appendChild(obj);
      card.appendChild(btns);
      els.chainStepsList.appendChild(card);
    });
  }

  function renderBatchPanel() {
    if (!state.batchQuests.length) {
      els.batchSection.classList.add("hidden");
      return;
    }
    els.batchSection.classList.remove("hidden");
    els.batchGrid.innerHTML = "";
    state.batchQuests.forEach((q) => {
      const card = document.createElement("article");
      card.className = "batch-card";
      card.style.setProperty("--item-rarity", q.rarity.color);

      const h4 = document.createElement("h4");
      h4.textContent = q.identity.name;
      const meta = document.createElement("p");
      meta.className = "batch-meta";
      meta.textContent = `${q.rarity.name} · ${q.difficulty.name} · ${q.identity.category} · ${q.rewards.gold.toLocaleString()}g`;

      const btns = document.createElement("div");
      btns.className = "batch-btns";

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "btn btn-xs btn-secondary";
      openBtn.textContent = "INSPECT";
      openBtn.addEventListener("click", () => {
        renderQuest(q, false);
        els.profileSection.scrollIntoView({ behavior: "smooth", block: "start" });
        showToast(`Inspecting ${q.identity.name}`);
      });

      const saveBtn = document.createElement("button");
      saveBtn.type = "button";
      saveBtn.className = "btn btn-xs btn-primary";
      saveBtn.textContent = "SAVE";
      saveBtn.addEventListener("click", () => {
        const res = STORAGE.saveToBoard(q);
        refreshBoard();
        showToast(res.ok ? `Posted "${q.identity.name}" to Quest Board!` : "Already on Quest Board.");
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
    const q = GEN.generateQuest(readOptions(), state.locks, state.currentQuest);
    renderQuest(q, false);
    showToast(`Posted ${q.rarity.name} ${q.difficulty.name} ${q.identity.category}!`);
  }

  function handleRandomizeSection(section) {
    if (!state.currentQuest) {
      handleGenerate();
      return;
    }
    const updated = GEN.randomizeSection(state.currentQuest, section, state.locks, readOptions());
    renderQuest(updated, true);
    showToast(`Randomized ${section.toUpperCase()} (locked attributes preserved).`);
  }

  function handleBatchGenerate() {
    persistSettings();
    const count = Number(els.batchCountSelect.value) || 3;
    state.batchQuests = GEN.generateBatch(count, readOptions(), state.locks, state.currentQuest);
    renderBatchPanel();
    renderQuest(state.batchQuests[0], false);
    els.batchSection.scrollIntoView({ behavior: "smooth", block: "start" });
    showToast(`Generated ${state.batchQuests.length} quests!`);
  }

  async function handleGenerateImage(isRegenerate) {
    if (!state.currentQuest) {
      showToast("Generate a quest first.");
      return;
    }
    if (state.isGeneratingImage) {
      showToast("An artwork request is already running — please wait.");
      return;
    }

    const snapId = state.currentQuest.id;
    const imageType = els.imageTypeSelect.value || "scene";
    setImgLoading(true);
    setImgStatus(
      isRegenerate
        ? "Regenerating pixel-art illustration for the SAME quest (story/rewards unchanged)..."
        : `Summoning 2D pixel-art quest ${imageType} illustration via Pollinations.ai Classic...`,
      "is-info"
    );

    try {
      const res = await IMG_GEN.generateArtwork(state.currentQuest, imageType);
      if (!state.currentQuest || state.currentQuest.id !== snapId) return;
      applyArtwork({ mode: "ai", imageType: res.imageType, src: res.src });
      setImgStatus("AI pixel-art quest illustration generated! (~45s cooldown before next request)", "is-ok");
      showToast(isRegenerate ? "Quest art regenerated (quest data unchanged)!" : "Quest artwork generated!");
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
    if (!file || !state.currentQuest || state.isGeneratingImage) return;

    setImgLoading(true);
    setImgStatus("Compressing uploaded quest artwork...", "is-info");
    try {
      const compressed = await IMG_GEN.compressUploadedFile(file);
      const saved = STORAGE.saveUpload(state.currentQuest.id, compressed);
      if (!saved) {
        setImgStatus("LocalStorage quota full — remove an older uploaded image first.", "is-err");
        showToast("Upload storage full.");
      } else {
        applyArtwork(compressed);
        setImgStatus("Custom quest illustration compressed and saved locally.", "is-ok");
        showToast("Uploaded custom quest illustration!");
      }
    } catch (err) {
      setImgStatus(err && err.message ? err.message : "Upload failed.", "is-err");
      showToast("Invalid image file.");
    } finally {
      setImgLoading(false);
    }
  }

  function handleRemoveUpload() {
    if (!state.currentQuest) return;
    STORAGE.removeUpload(state.currentQuest.id);
    applyArtwork({ mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER });
    setImgStatus("Uploaded image removed from local storage.", "is-info");
    showToast("Uploaded image removed.");
  }

  function handleRestoreDefault() {
    if (!state.currentQuest) return;
    STORAGE.removeUpload(state.currentQuest.id);
    applyArtwork({ mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER });
    setImgStatus("Restored default quest notice-board placeholder.", "is-info");
    showToast("Default placeholder restored.");
  }

  async function handleExportPng(allowFallback) {
    if (!state.currentQuest) return;
    hideCorsFallback();
    showToast("Rendering Quest Card PNG...");

    const savedUpload = STORAGE.getUpload(state.currentQuest.id);
    const fallbackSrc = savedUpload && savedUpload.src ? savedUpload.src : IMG_GEN.DEFAULT_PLACEHOLDER;
    const srcToUse = allowFallback ? fallbackSrc : state.activeArt.src;

    const res = await EXPORT.exportCardPng(state.currentQuest, srcToUse, {
      allowFallback: Boolean(allowFallback),
      fallbackSrc,
    });

    if (res.ok) {
      showToast(res.usedFallback ? "Quest Card PNG exported with fallback art!" : "Quest Card PNG downloaded!");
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

  function buildPlainTextQuest(q) {
    return [
      `=== QUEST RNG // ${q.id} ===`,
      `Name: ${q.identity.name} — "${q.identity.title}"`,
      `Category: ${q.identity.category} | Status: ${q.identity.status}`,
      `Rarity: ${q.rarity.name} (${q.rarity.chance}%) | Difficulty: ${q.difficulty.name} (${q.identity.recommendedLevel}, ${q.identity.estimatedTime})`,
      `Quest Giver: ${q.giver.name} (${q.giver.title}, ${q.giver.species} ${q.giver.occupation})`,
      `Location: ${q.location.locationName}, ${q.location.regionName} (${q.location.environment})`,
      "",
      `OBJECTIVES (${q.objectives.styleLabel}):`,
      `  Primary: ${q.objectives.primary}`,
      `  Secondary: ${q.objectives.secondary}`,
      `  Optional: ${q.objectives.optional}`,
      `  Hidden: ${q.objectives.hidden}`,
      "",
      `STORYLINE:`,
      `  Intro: ${q.storyline.introduction}`,
      `  Conflict: ${q.storyline.mainConflict}`,
      `  Twist: ${q.storyline.unexpectedTwist}`,
      `  Revelation: ${q.storyline.finalRevelation}`,
      "",
      `REWARDS: ${q.rewards.xp} XP | ${q.rewards.gold} Gold | +${q.rewards.reputation} Rep | ${q.rewards.item} | ${q.rewards.equipment}`,
      `  Special Unlock: ${q.rewards.specialUnlock}`,
      `  Hidden Reward: ${q.rewards.hiddenReward}`,
      "",
      `CHAIN: ${q.connections.questChainName} (${q.connections.storyArc})`,
      "Generated by RNGHub · QUEST RNG — STARLESS STUDIO",
    ].join("\n");
  }

  function getBoardFilters() {
    return {
      search: els.boardSearch.value,
      category: els.boardCatFilter.value,
      rarity: els.boardRarityFilter.value,
      difficulty: els.boardDiffFilter.value,
      status: els.boardStatusFilter.value,
      sort: els.boardSort.value,
    };
  }

  function refreshBoard() {
    BOARD.renderBoardList(els.boardList, els.boardCount, getBoardFilters(), {
      onOpen: (quest) => {
        renderQuest(quest, false);
        els.profileSection.scrollIntoView({ behavior: "smooth", block: "start" });
        showToast(`Opened "${quest.identity.name}" from Quest Board.`);
      },
      onStatusChange: (questId, newStatus) => {
        if (state.currentQuest && state.currentQuest.id === questId) {
          state.currentQuest.identity.status = newStatus;
          renderQuest(state.currentQuest, true);
        }
        refreshBoard();
        showToast(`Quest marked as ${newStatus.toUpperCase()} (saved locally).`);
      },
      onDelete: () => {
        refreshBoard();
        showToast("Deleted quest from Quest Board.");
      },
    });
  }

  function handleSaveToBoard() {
    if (!state.currentQuest) {
      showToast("Generate a quest first.");
      return;
    }
    const res = STORAGE.saveToBoard(state.currentQuest);
    if (res.ok) {
      refreshBoard();
      showToast(`Posted "${state.currentQuest.identity.name}" to Quest Board!`);
    } else if (res.reason === "duplicate") {
      showToast("This quest is already posted on your Quest Board.");
    } else {
      showToast("Could not save quest (storage full).");
    }
  }

  function bindEvents() {
    [els.categorySelect, els.batchCountSelect, els.chainLengthSelect].forEach((sel) => {
      sel.addEventListener("change", persistSettings);
    });
    els.imageTypeSelect.addEventListener("change", () => {
      persistSettings();
      updatePromptBox();
    });

    const lockPairs = [
      [els.lockCategory, "category"],
      [els.lockRarity, "rarity"],
      [els.lockDifficulty, "difficulty"],
      [els.lockGiver, "giver"],
      [els.lockLocation, "location"],
      [els.lockObjective, "objective"],
    ];
    lockPairs.forEach(([cb, key]) => {
      cb.addEventListener("change", () => {
        state.locks[key] = cb.checked;
        persistSettings();
      });
    });

    els.heroGenerateBtn.addEventListener("click", () => {
      handleGenerate();
      els.profileSection.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    els.generateBtn.addEventListener("click", handleGenerate);
    els.regenerateAllBtn.addEventListener("click", handleGenerate);
    els.batchGenerateBtn.addEventListener("click", handleBatchGenerate);
    els.closeBatchBtn.addEventListener("click", () => {
      state.batchQuests = [];
      renderBatchPanel();
    });

    els.resetBtn.addEventListener("click", () => {
      els.categorySelect.value = "Any";
      els.batchCountSelect.value = "3";
      els.chainLengthSelect.value = "medium";
      els.imageTypeSelect.value = "scene";
      Object.keys(state.locks).forEach((k) => { state.locks[k] = false; });
      syncLockCheckboxes();
      persistSettings();
      state.batchQuests = [];
      renderBatchPanel();
      updatePromptBox();
      showToast("Generator controls and locks reset.");
    });

    els.randIdentityBtn.addEventListener("click", () => handleRandomizeSection("identity"));
    els.randObjBtn.addEventListener("click", () => handleRandomizeSection("objectives"));
    els.randGiverBtn.addEventListener("click", () => handleRandomizeSection("giver"));
    els.randLocBtn.addEventListener("click", () => handleRandomizeSection("location"));
    els.randStoryBtn.addEventListener("click", () => handleRandomizeSection("storyline"));
    els.randRewardsBtn.addEventListener("click", () => handleRandomizeSection("rewards"));
    els.randOutcomesBtn.addEventListener("click", () => handleRandomizeSection("outcomes"));

    els.viewBoardBtn.addEventListener("click", () => {
      document.getElementById("boardSection").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    els.saveBoardTopBtn.addEventListener("click", handleSaveToBoard);
    els.saveBoardBtn.addEventListener("click", handleSaveToBoard);

    const doCopy = () => {
      if (!state.currentQuest) {
        showToast("Generate a quest first.");
        return;
      }
      copyText(buildPlainTextQuest(state.currentQuest), "Full quest copied to clipboard!");
    };
    els.copyQuestTopBtn.addEventListener("click", doCopy);
    els.copyQuestBtn.addEventListener("click", doCopy);

    // Quest Chain Generator
    els.generateChainBtn.addEventListener("click", () => {
      persistSettings();
      const ch = CHAIN.generateChain(els.chainLengthSelect.value);
      renderChain(ch);
      showToast(`Forged ${ch.quests.length}-step quest chain: "${ch.chainName}"!`);
    });

    // AI Image Generator
    els.generateImgBtn.addEventListener("click", () => handleGenerateImage(false));
    els.regenerateImgBtn.addEventListener("click", () => handleGenerateImage(true));
    els.uploadImgBtn.addEventListener("click", () => els.uploadImgInput.click());
    els.uploadImgInput.addEventListener("change", handleUploadImage);
    els.removeUploadBtn.addEventListener("click", handleRemoveUpload);
    els.restoreDefaultImgBtn.addEventListener("click", handleRestoreDefault);
    els.copyPromptBtn.addEventListener("click", () => {
      copyText(els.resPromptText.value, "Quest pixel-art prompt copied!");
    });

    // Exports
    els.exportPngBtn.addEventListener("click", () => handleExportPng(false));
    els.exportFallbackPngBtn.addEventListener("click", () => handleExportPng(true));
    els.dismissCorsBtn.addEventListener("click", hideCorsFallback);
    els.printPdfBtn.addEventListener("click", () => EXPORT.printPdf());

    // Quest Board Filters
    els.boardSearch.addEventListener("input", refreshBoard);
    [els.boardCatFilter, els.boardRarityFilter, els.boardDiffFilter, els.boardStatusFilter, els.boardSort].forEach((sel) => {
      sel.addEventListener("change", refreshBoard);
    });
    els.clearBoardBtn.addEventListener("click", () => {
      if (!STORAGE.getBoard().length) {
        showToast("Quest Board is already empty.");
        return;
      }
      if (!window.confirm("Clear ALL posted quests from your Quest Board? This cannot be undone.")) return;
      STORAGE.clearBoard();
      refreshBoard();
      showToast("Quest Board cleared.");
    });
  }

  function init() {
    cacheElements();
    populateSelects();
    bindEvents();
    refreshBoard();

    const lastQ = STORAGE.getCurrentQuest();
    if (lastQ) renderQuest(lastQ, false);

    const lastChain = STORAGE.getChain();
    if (lastChain && Array.isArray(lastChain.quests) && lastChain.quests.length) {
      renderChain(lastChain);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})(window, document);
