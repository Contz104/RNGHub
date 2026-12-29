/**
 * RELIC RNG — Main UI Controller
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const LOADER = window.RelicDataLoader;
  const GEN = window.RelicGenerator;
  const STORAGE = window.RelicStorage;
  const IMG_GEN = window.RelicImageGenerator;
  const EXPORT = window.RelicExport;

  const state = {
    datasets: null,
    currentRelic: null,
    activeArt: { mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER },
    activeTab: "saved",
    isGeneratingImage: false,
    toastTimer: null,
  };

  const els = {};

  function cacheElements() {
    const ids = [
      "modeSelect", "modeHint",
      "typeControlWrap", "elementControlWrap", "rarityControlWrap", "customControlsWrap",
      "typeSelect", "elementSelect", "raritySelect", "originSelect", "statusSelect", "customNameInput",
      "heroGenerateBtn", "generateBtn", "resetBtn",
      "emptyState", "resultSection", "relicCardFrame",
      "resId", "resModeTag", "resRarityBadge", "resHuntNote",
      "resName", "resTypeCat", "resElementBadge", "resClassification",
      "resAge", "resOrigin", "resStatus",
      "resImgBadge", "resArtImg", "resArtLoading", "resImgCaption",
      "generateImgBtn", "regenerateImgBtn", "uploadImgBtn", "restoreDefaultImgBtn", "uploadImgInput",
      "removeUploadBtn", "imgStatusText", "uploadQuotaText", "resPromptText", "copyPromptBtn",
      "corsFallbackBox", "corsFallbackMsg", "exportFallbackPngBtn", "dismissCorsBtn",
      "resShortLore", "resStatBars", "resAbilitiesList",
      "resCreator", "resEra", "resPurpose", "resPrevOwner", "resDiscovery",
      "resHistEvents", "resLegends", "resSecret", "resSpecialChar",
      "generateAgainBtn", "saveRelicBtn", "exportPngBtn", "printPdfBtn", "copyProfileBtn",
      "tabSavedBtn", "tabHistoryBtn", "savedCount", "historyCount", "clearHistoryBtn", "archiveList",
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
    const value = String(text || "");
    if (!value) {
      showToast("Nothing to copy yet.");
      return;
    }
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        showToast(successMsg || "Copied to clipboard.");
        return;
      }
    } catch (_err) {
      /* fall through to execCommand */
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.setAttribute("readonly", "true");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(copied ? (successMsg || "Copied to clipboard.") : "Copy failed — select and copy manually.");
    } catch (_err) {
      showToast("Copy failed — select and copy manually.");
    }
  }

  function fillSelect(sel, defaultLabel, items, includeAny) {
    if (!sel) return;
    sel.innerHTML = "";
    if (includeAny) {
      const anyOpt = document.createElement("option");
      anyOpt.value = "Any";
      anyOpt.textContent = defaultLabel;
      sel.appendChild(anyOpt);
    }
    items.forEach((label) => {
      const opt = document.createElement("option");
      opt.value = label;
      opt.textContent = label;
      sel.appendChild(opt);
    });
  }

  function populateControls() {
    fillSelect(els.typeSelect, "Any Relic Type", state.datasets.types.types.map((t) => t.name), true);
    fillSelect(els.elementSelect, "Any Element", state.datasets.elements.elements.map((e) => e.name), true);
    fillSelect(els.raritySelect, "Any Rarity (Weighted)", state.datasets.rarities.rarities.map((r) => r.name), true);
    fillSelect(els.originSelect, "Any Origin", state.datasets.origins.origins, true);
    fillSelect(els.statusSelect, "Any Status", state.datasets.origins.statuses, true);

    const s = STORAGE.getSettings();
    els.modeSelect.value = s.mode || "random";
    els.typeSelect.value = s.typePref || "Any";
    els.elementSelect.value = s.elementPref || "Any";
    els.raritySelect.value = s.rarityPref || "Legendary";
    els.originSelect.value = s.originPref || "Any";
    els.statusSelect.value = s.statusPref || "Any";
    els.customNameInput.value = s.customName || "";
    updateModeUI();
  }

  function updateModeUI() {
    const mode = els.modeSelect.value;
    const hints = {
      random: "Rolls every attribute, type, element, rarity (40/25/16/10/5/3/1%), abilities & lore randomly.",
      type: "Choose a specific Relic Type while randomizing element, rarity, stats, abilities & lore.",
      element: "Choose a Magical Element to shape the artifact's aura, stats, abilities & history.",
      rarity_hunt: "Choose a target Rarity — rolls honestly against the exact weighted table until discovered.",
      custom: "Customize Type, Element, Rarity, Origin, Status or Name — all other details generate randomly.",
    };
    els.modeHint.textContent = hints[mode] || hints.random;

    els.typeControlWrap.classList.toggle("hidden", mode !== "type" && mode !== "custom");
    els.elementControlWrap.classList.toggle("hidden", mode !== "element" && mode !== "custom");
    els.rarityControlWrap.classList.toggle("hidden", mode !== "rarity_hunt" && mode !== "custom");
    els.customControlsWrap.classList.toggle("hidden", mode !== "custom");

    if (mode === "rarity_hunt" && els.raritySelect.value === "Any") {
      els.raritySelect.value = "Legendary";
    }
  }

  function readOptions() {
    return {
      mode: els.modeSelect.value,
      typePref: els.typeSelect.value,
      elementPref: els.elementSelect.value,
      rarityPref: els.raritySelect.value,
      originPref: els.originSelect.value,
      statusPref: els.statusSelect.value,
      customName: els.customNameInput.value.trim(),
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
    [els.generateImgBtn, els.regenerateImgBtn, els.uploadImgBtn, els.restoreDefaultImgBtn, els.removeUploadBtn].forEach((btn) => {
      if (btn) btn.disabled = loading;
    });
  }

  function refreshUploadQuota() {
    const count = STORAGE.getUploadCount();
    els.uploadQuotaText.textContent = `Uploaded art slots: ${count}/${STORAGE.MAX_UPLOADS} (local compressed)`;
    const hasUpload = Boolean(state.currentRelic && STORAGE.getUpload(state.currentRelic.id));
    els.removeUploadBtn.classList.toggle("hidden", !hasUpload);
  }

  function applyArtwork(record) {
    const safeRecord = record && record.src
      ? record
      : { mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER };

    state.activeArt = safeRecord;
    els.resArtImg.onerror = () => {
      els.resArtImg.onerror = null;
      state.activeArt = { mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER };
      els.resArtImg.src = IMG_GEN.DEFAULT_PLACEHOLDER;
      els.resImgBadge.textContent = "DEFAULT PLACEHOLDER";
      els.resImgBadge.className = "img-mode-badge";
      els.resImgCaption.textContent = "Artwork could not load — restored safe pixel placeholder.";
    };
    els.resArtImg.src = safeRecord.src;

    if (safeRecord.mode === "ai") {
      els.resImgBadge.textContent = "AI PIXEL ART";
      els.resImgBadge.className = "img-mode-badge is-ai";
      els.resImgCaption.textContent = "Generated via Pollinations.ai Classic free tier (seed preserved for this view).";
    } else if (safeRecord.mode === "uploaded") {
      els.resImgBadge.textContent = "CUSTOM UPLOAD";
      els.resImgBadge.className = "img-mode-badge is-uploaded";
      els.resImgCaption.textContent = "Compressed custom relic artwork stored locally in relic_rng_uploads.";
    } else {
      els.resImgBadge.textContent = "DEFAULT PLACEHOLDER";
      els.resImgBadge.className = "img-mode-badge";
      els.resImgCaption.textContent = "Press GENERATE IMAGE or upload your own pixel-art relic illustration.";
    }

    hideCorsFallback();
    refreshUploadQuota();
  }

  function renderRelic(relic) {
    if (!relic) return;
    state.currentRelic = relic;

    els.emptyState.classList.add("hidden");
    els.resultSection.classList.remove("hidden");

    // Apply rarity styling class on frame
    const raritySlug = (relic.rarity.name || "common").toLowerCase();
    els.relicCardFrame.className = `pixel-panel relic-card rarity-${raritySlug}`;
    els.relicCardFrame.style.setProperty("--rarity-color", relic.rarity.color);
    els.relicCardFrame.style.setProperty("--rarity-border", relic.rarity.border);
    els.relicCardFrame.style.setProperty("--rarity-bg", relic.rarity.badgeBg);
    els.relicCardFrame.style.setProperty("--element-color", relic.element.color);

    els.resId.textContent = relic.id;
    const modeLabels = {
      random: "FULL RANDOM",
      type: "TYPE FOCUSED",
      element: "ELEMENT FOCUSED",
      rarity_hunt: "RARITY HUNT",
      custom: "CUSTOM RELIC",
    };
    els.resModeTag.textContent = modeLabels[relic.mode] || "FULL RANDOM";

    els.resRarityBadge.textContent = `${relic.rarity.name.toUpperCase()} (${relic.rarity.chance}%)`;
    if (relic.huntRolls) {
      els.resHuntNote.textContent = `HUNT FOUND ON ROLL #${relic.huntRolls}`;
      els.resHuntNote.classList.remove("hidden");
    } else {
      els.resHuntNote.classList.add("hidden");
    }

    els.resName.textContent = relic.identity.name;
    els.resTypeCat.textContent = `${relic.identity.type}  ·  ${relic.identity.category}`;
    els.resElementBadge.textContent = `ELEMENT: ${relic.element.name.toUpperCase()}`;
    els.resClassification.textContent = relic.identity.classification;
    els.resAge.textContent = relic.identity.age;
    els.resOrigin.textContent = relic.identity.origin;
    els.resStatus.textContent = relic.identity.status;
    els.resShortLore.textContent = relic.lore.shortLore;

    // Attributes & Stat Bars (1–100)
    els.resStatBars.innerHTML = "";
    GEN.ATTRIBUTE_DEFS.forEach((def) => {
      const val = Number((relic.attributes && relic.attributes[def.key]) || 0);
      const row = document.createElement("div");
      row.className = "stat-row" + (def.key === "corruption" ? " is-corruption" : "");

      const head = document.createElement("div");
      head.className = "stat-row-head";
      const labelEl = document.createElement("span");
      labelEl.className = "stat-name";
      labelEl.textContent = `${def.short} · ${def.label}`;
      const valEl = document.createElement("span");
      valEl.className = "stat-val";
      valEl.textContent = `${val}/100`;
      head.appendChild(labelEl);
      head.appendChild(valEl);

      const track = document.createElement("div");
      track.className = "stat-track";
      const fill = document.createElement("div");
      fill.className = "stat-fill";
      fill.style.width = `${Math.max(1, Math.min(100, val))}%`;
      track.appendChild(fill);

      row.appendChild(head);
      row.appendChild(track);
      els.resStatBars.appendChild(row);
    });

    // Abilities
    els.resAbilitiesList.innerHTML = "";
    (relic.abilities || []).forEach((ab) => {
      const item = document.createElement("article");
      item.className = "ability-card";

      const top = document.createElement("div");
      top.className = "ability-head";
      const title = document.createElement("h4");
      title.className = "ability-name";
      title.textContent = ab.name;
      const cls = document.createElement("span");
      cls.className = "ability-class";
      cls.textContent = ab.classification;
      top.appendChild(title);
      top.appendChild(cls);

      const desc = document.createElement("p");
      desc.className = "ability-desc";
      desc.textContent = ab.description;

      const eff = document.createElement("p");
      eff.className = "ability-effect";
      eff.textContent = `Effect: ${ab.effect}`;

      item.appendChild(top);
      item.appendChild(desc);
      item.appendChild(eff);
      els.resAbilitiesList.appendChild(item);
    });

    // History & Lore
    els.resCreator.textContent = relic.lore.originalCreator;
    els.resEra.textContent = relic.lore.creationEra;
    els.resPurpose.textContent = relic.lore.creationPurpose;
    els.resPrevOwner.textContent = relic.lore.previousOwner;
    els.resDiscovery.textContent = relic.lore.discoveryLocation;

    els.resHistEvents.innerHTML = "";
    (relic.lore.historicalEvents || []).forEach((ev) => {
      const li = document.createElement("li");
      li.textContent = ev;
      els.resHistEvents.appendChild(li);
    });

    els.resLegends.textContent = relic.lore.knownLegends;
    els.resSecret.textContent = relic.lore.hiddenSecret;
    els.resSpecialChar.textContent = relic.lore.specialCharacteristics;

    // Prompt & Artwork
    els.resPromptText.value = IMG_GEN.buildPrompt(relic);
    const savedArt = STORAGE.getUpload(relic.id);
    if (savedArt && savedArt.src) {
      applyArtwork(savedArt);
    } else {
      applyArtwork({ mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER });
    }
    setImgStatus("", "");
  }

  function handleGenerate() {
    if (!state.datasets) {
      showToast("Relic datasets are still loading...");
      return;
    }
    persistSettings();
    try {
      const relic = GEN.generate(state.datasets, readOptions(), STORAGE.getHistory());
      STORAGE.pushHistory(relic);
      renderRelic(relic);
      renderArchive();
      els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      showToast(
        relic.huntRolls
          ? `Discovered ${relic.rarity.name} relic on roll #${relic.huntRolls}!`
          : `Unearthed ${relic.rarity.name} ${relic.identity.type}!`
      );
    } catch (err) {
      showToast(err && err.message ? err.message : "Failed to generate relic.");
    }
  }

  async function handleGenerateImage(isRegenerate) {
    if (!state.currentRelic) {
      showToast("Generate a relic first.");
      return;
    }
    if (state.isGeneratingImage) {
      showToast("An artwork request is already running — please wait.");
      return;
    }

    const relicSnapshotId = state.currentRelic.id;
    setImgLoading(true);
    setImgStatus(
      isRegenerate
        ? "Regenerating pixel-art illustration for the SAME relic (data untouched)..."
        : "Summoning 2D pixel-art relic artwork via Pollinations.ai Classic...",
      "is-info"
    );

    try {
      const result = await IMG_GEN.generateArtwork(state.currentRelic);
      if (!state.currentRelic || state.currentRelic.id !== relicSnapshotId) return;
      applyArtwork({ mode: "ai", src: result.src });
      setImgStatus("AI pixel-art relic illustration generated! (~45s cooldown before next request)", "is-ok");
      showToast(isRegenerate ? "Relic artwork regenerated (stats unchanged)!" : "Relic artwork generated!");
    } catch (err) {
      setImgStatus(err && err.message ? err.message : "Could not generate AI artwork right now.", "is-err");
      showToast("AI image unavailable — copy prompt or upload custom art.");
    } finally {
      setImgLoading(false);
    }
  }

  async function handleUploadImage(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file || !state.currentRelic) return;
    if (state.isGeneratingImage) return;

    setImgLoading(true);
    setImgStatus("Compressing uploaded image...", "is-info");
    try {
      const compressed = await IMG_GEN.compressUploadedFile(file);
      const saved = STORAGE.saveUpload(state.currentRelic.id, compressed);
      if (!saved) {
        setImgStatus("LocalStorage quota full — remove an older uploaded image first.", "is-err");
        showToast("Storage full for uploaded image.");
      } else {
        applyArtwork(compressed);
        setImgStatus("Custom relic image compressed and saved locally.", "is-ok");
        showToast("Uploaded custom relic artwork!");
      }
    } catch (err) {
      setImgStatus(err && err.message ? err.message : "Image upload failed.", "is-err");
      showToast("Invalid image file.");
    } finally {
      setImgLoading(false);
    }
  }

  function handleRemoveUploadedImage() {
    if (!state.currentRelic) return;
    STORAGE.removeUpload(state.currentRelic.id);
    applyArtwork({ mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER });
    setImgStatus("Uploaded image removed from local storage.", "is-info");
    showToast("Uploaded image removed.");
  }

  function handleRestoreDefaultImage() {
    if (!state.currentRelic) return;
    STORAGE.removeUpload(state.currentRelic.id);
    applyArtwork({ mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER });
    setImgStatus("Restored default pixel-art relic placeholder.", "is-info");
    showToast("Default placeholder restored.");
  }

  async function handleExportPng(allowFallback) {
    if (!state.currentRelic) return;
    hideCorsFallback();
    showToast("Rendering collectible PNG relic card...");

    const savedUpload = STORAGE.getUpload(state.currentRelic.id);
    const fallbackSrc = savedUpload && savedUpload.src ? savedUpload.src : IMG_GEN.DEFAULT_PLACEHOLDER;
    const srcToUse = allowFallback ? fallbackSrc : state.activeArt.src;

    const res = await EXPORT.exportCardPng(state.currentRelic, srcToUse, {
      allowFallback: Boolean(allowFallback),
      fallbackSrc,
    });

    if (res.ok) {
      showToast(res.usedFallback ? "PNG exported using fallback artwork!" : "Collectible PNG relic card downloaded!");
    } else if (res.corsBlocked) {
      els.corsFallbackMsg.textContent = res.message;
      els.exportFallbackPngBtn.textContent = savedUpload
        ? "EXPORT PNG WITH UPLOADED ART"
        : "EXPORT PNG WITH DEFAULT PLACEHOLDER";
      els.corsFallbackBox.classList.remove("hidden");
      showToast("Remote AI image blocked by CORS — see fallback option below artwork.");
    } else {
      showToast(res.message || "Could not export PNG card.");
    }
  }

  function buildPlainTextProfile(relic) {
    const attrs = GEN.ATTRIBUTE_DEFS
      .map((d) => `  - ${d.label}: ${relic.attributes[d.key]}/100`)
      .join("\n");
    const abilities = (relic.abilities || [])
      .map((a) => `  * ${a.name} [${a.classification}]: ${a.description} (${a.effect})`)
      .join("\n");
    return [
      `=== RELIC RNG // ${relic.id} ===`,
      `Name: ${relic.identity.name}`,
      `Rarity: ${relic.rarity.name} (${relic.rarity.chance}%)`,
      `Type: ${relic.identity.type} (${relic.identity.category})`,
      `Element: ${relic.element.name}`,
      `Classification: ${relic.identity.classification}`,
      `Origin: ${relic.identity.origin} | Age: ${relic.identity.age}`,
      `Status: ${relic.identity.status}`,
      "",
      "ATTRIBUTES:",
      attrs,
      "",
      "ABILITIES:",
      abilities,
      "",
      "HISTORY & LORE:",
      `  Summary: ${relic.lore.shortLore}`,
      `  Creator: ${relic.lore.originalCreator} (${relic.lore.creationEra})`,
      `  Purpose: ${relic.lore.creationPurpose}`,
      `  Previous Owner: ${relic.lore.previousOwner}`,
      `  Discovery: ${relic.lore.discoveryLocation}`,
      `  Legend: ${relic.lore.knownLegends}`,
      `  Hidden Secret: ${relic.lore.hiddenSecret}`,
      `  Special Trait: ${relic.lore.specialCharacteristics}`,
      "",
      "Generated by RNGHub · RELIC RNG — STARLESS STUDIO",
    ].join("\n");
  }

  function renderArchive() {
    const saved = STORAGE.getSaved();
    const history = STORAGE.getHistory();
    els.savedCount.textContent = String(saved.length);
    els.historyCount.textContent = String(history.length);

    els.tabSavedBtn.classList.toggle("is-active", state.activeTab === "saved");
    els.tabHistoryBtn.classList.toggle("is-active", state.activeTab === "history");
    els.clearHistoryBtn.classList.toggle("hidden", state.activeTab !== "history" || history.length === 0);

    const items = state.activeTab === "saved" ? saved : history;
    els.archiveList.innerHTML = "";

    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "archive-empty";
      empty.textContent = state.activeTab === "saved"
        ? "No saved relics yet. Press SAVE RELIC to keep a favorite artifact here."
        : "No relics unearthed yet. Press GENERATE RELIC above to begin.";
      els.archiveList.appendChild(empty);
      return;
    }

    items.forEach((relic) => {
      const row = document.createElement("div");
      row.className = "archive-item";
      row.style.setProperty("--item-rarity", (relic.rarity && relic.rarity.color) || "#D4AF37");

      const info = document.createElement("div");
      info.className = "archive-info";

      const title = document.createElement("div");
      title.className = "archive-title";
      title.textContent = relic.identity.name;

      const meta = document.createElement("div");
      meta.className = "archive-meta";
      meta.textContent = `${relic.rarity.name} · ${relic.identity.type} · ${relic.element.name} · ${relic.id}`;

      info.appendChild(title);
      info.appendChild(meta);

      const actions = document.createElement("div");
      actions.className = "archive-actions";

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "btn btn-sm btn-secondary";
      openBtn.textContent = "OPEN";
      openBtn.addEventListener("click", () => {
        renderRelic(relic);
        els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
        showToast(`Loaded ${relic.identity.name}`);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-sm btn-danger";
      delBtn.textContent = "DELETE";
      delBtn.addEventListener("click", () => {
        if (state.activeTab === "saved") {
          STORAGE.deleteSaved(relic.id);
        } else {
          STORAGE.deleteHistory(relic.id);
        }
        renderArchive();
        showToast("Entry removed.");
      });

      actions.appendChild(openBtn);
      actions.appendChild(delBtn);

      row.appendChild(info);
      row.appendChild(actions);
      els.archiveList.appendChild(row);
    });
  }

  function bindEvents() {
    els.modeSelect.addEventListener("change", () => {
      updateModeUI();
      persistSettings();
    });
    [els.typeSelect, els.elementSelect, els.raritySelect, els.originSelect, els.statusSelect].forEach((sel) => {
      sel.addEventListener("change", persistSettings);
    });
    els.customNameInput.addEventListener("input", persistSettings);

    els.heroGenerateBtn.addEventListener("click", handleGenerate);
    els.generateBtn.addEventListener("click", handleGenerate);
    els.generateAgainBtn.addEventListener("click", handleGenerate);

    els.resetBtn.addEventListener("click", () => {
      els.modeSelect.value = "random";
      els.typeSelect.value = "Any";
      els.elementSelect.value = "Any";
      els.raritySelect.value = "Legendary";
      els.originSelect.value = "Any";
      els.statusSelect.value = "Any";
      els.customNameInput.value = "";
      updateModeUI();
      persistSettings();
      showToast("Generation controls reset.");
    });

    els.generateImgBtn.addEventListener("click", () => handleGenerateImage(false));
    els.regenerateImgBtn.addEventListener("click", () => handleGenerateImage(true));
    els.uploadImgBtn.addEventListener("click", () => els.uploadImgInput.click());
    els.uploadImgInput.addEventListener("change", handleUploadImage);
    els.removeUploadBtn.addEventListener("click", handleRemoveUploadedImage);
    els.restoreDefaultImgBtn.addEventListener("click", handleRestoreDefaultImage);

    els.copyPromptBtn.addEventListener("click", () => {
      copyText(els.resPromptText.value, "Pixel-art prompt copied!");
    });

    els.saveRelicBtn.addEventListener("click", () => {
      if (!state.currentRelic) return;
      const res = STORAGE.saveRelic(state.currentRelic);
      if (res.ok) {
        state.activeTab = "saved";
        renderArchive();
        showToast("Relic saved to vault!");
      } else if (res.reason === "duplicate") {
        showToast("This relic is already in your Saved Relics vault.");
      } else {
        showToast("Could not save relic (storage full).");
      }
    });

    els.exportPngBtn.addEventListener("click", () => handleExportPng(false));
    els.exportFallbackPngBtn.addEventListener("click", () => handleExportPng(true));
    els.dismissCorsBtn.addEventListener("click", hideCorsFallback);
    els.printPdfBtn.addEventListener("click", () => EXPORT.printCardPdf());

    els.copyProfileBtn.addEventListener("click", () => {
      if (!state.currentRelic) return;
      copyText(buildPlainTextProfile(state.currentRelic), "Relic profile copied!");
    });

    els.tabSavedBtn.addEventListener("click", () => {
      state.activeTab = "saved";
      renderArchive();
    });
    els.tabHistoryBtn.addEventListener("click", () => {
      state.activeTab = "history";
      renderArchive();
    });
    els.clearHistoryBtn.addEventListener("click", () => {
      if (!window.confirm("Clear all RELIC RNG generation history?")) return;
      STORAGE.clearHistory();
      renderArchive();
      showToast("Generation history cleared.");
    });
  }

  async function init() {
    cacheElements();
    bindEvents();
    try {
      state.datasets = await LOADER.loadAll();
      populateControls();
      renderArchive();
      const history = STORAGE.getHistory();
      if (history.length) {
        renderRelic(history[0]);
      }
    } catch (err) {
      showToast("Failed to load RELIC RNG datasets. Serve via HTTP or GitHub Pages.");
      console.error("[RELIC RNG]", err);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})(window, document);
