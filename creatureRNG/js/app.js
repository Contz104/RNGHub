/**
 * CREATURE RNG — Main UI Controller
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const LOADER = window.CreatureDataLoader;
  const GEN = window.CreatureGenerator;
  const STORAGE = window.CreatureStorage;
  const IMG_GEN = window.CreatureImageGenerator;
  const EXPORT = window.CreatureExport;

  const state = {
    datasets: null,
    currentCreature: null,
    activeTab: "saved",
    toastTimer: null,
  };

  const els = {};

  function cacheElements() {
    const ids = [
      "modeSelect", "typeWrap", "typeSelect", "elemWrap", "elemSelect",
      "heroGenerateBtn", "generateBtn", "resetBtn",
      "emptyState", "resultSection",
      "resId", "resRarity", "resName", "resSpeciesType", "resAlignment", "resElements",
      "resImgBadge", "resArtImg", "resArtLoading", "resImgCaption",
      "generateImgBtn", "regenerateImgBtn", "uploadImgBtn", "restoreDefaultImgBtn", "uploadImgInput",
      "imgStatusText", "uploadQuotaText", "resPromptText", "copyPromptBtn",
      "resStatsGrid", "resStatAvg",
      "resStructure", "resSize", "resLimbs", "resCovering", "resColors", "resEyes", "resFeature", "resDistinctive",
      "resHabName", "resHabRegion", "resHabClimate", "resHabEnv", "resHabPop",
      "resTemp", "resIntel", "resSocial", "resActivity", "resDiet", "resDefense",
      "resAbilities", "resRelType", "resRelWith", "resRelDetail",
      "resLoreSummary", "resLoreOrigin", "resLoreMyth", "resLoreHist", "resLoreTrait", "resLoreFact",
      "generateAgainBtn", "saveCreatureBtn", "downloadPngBtn", "printPdfBtn", "copyProfileBtn",
      "tabSavedBtn", "tabHistoryBtn", "savedCount", "historyCount", "clearHistoryBtn", "historyList",
      "toast",
    ];
    ids.forEach((id) => { els[id] = document.getElementById(id); });
  }

  function showToast(msg) {
    if (!els.toast) return;
    els.toast.textContent = msg;
    els.toast.classList.remove("hidden");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => els.toast.classList.add("hidden"), 2500);
  }

  function populateDropdowns() {
    els.typeSelect.innerHTML = '<option value="Any">Any Creature Type</option>';
    state.datasets.creature_types.types.forEach((t) => {
      const opt = document.createElement("option");
      opt.value = t.name;
      opt.textContent = t.name;
      els.typeSelect.appendChild(opt);
    });
    els.elemSelect.innerHTML = '<option value="Any">Any Element</option>';
    state.datasets.elements.elements.forEach((e) => {
      const opt = document.createElement("option");
      opt.value = e.name;
      opt.textContent = e.name;
      els.elemSelect.appendChild(opt);
    });

    const settings = STORAGE.getSettings();
    els.modeSelect.value = settings.mode || "random";
    els.typeSelect.value = settings.type || "Any";
    els.elemSelect.value = settings.element || "Any";
    updateModeUI();
  }

  function updateModeUI() {
    const mode = els.modeSelect.value;
    els.typeWrap.classList.toggle("hidden", mode !== "type");
    els.elemWrap.classList.toggle("hidden", mode !== "element");
  }

  function saveSettings() {
    STORAGE.saveSettings({
      mode: els.modeSelect.value,
      type: els.typeSelect.value,
      element: els.elemSelect.value,
    });
  }

  function setImgBadge(label, cls) {
    els.resImgBadge.textContent = label;
    els.resImgBadge.className = "img-mode-badge" + (cls ? ` ${cls}` : "");
  }

  function setImgStatus(msg, cls) {
    els.imgStatusText.textContent = msg || "";
    els.imgStatusText.className = "img-status-msg" + (cls ? ` ${cls}` : "");
  }

  function setImgLoading(loading) {
    els.resArtLoading.classList.toggle("hidden", !loading);
    [els.generateImgBtn, els.regenerateImgBtn, els.uploadImgBtn, els.restoreDefaultImgBtn].forEach((b) => {
      if (b) b.disabled = loading;
    });
  }

  function updateUploadQuota() {
    if (els.uploadQuotaText) {
      els.uploadQuotaText.textContent = `Stored images: ${STORAGE.getImageCount()} / 10 max`;
    }
  }

  function applyArt(rec) {
    if (!rec || !rec.url) {
      els.resArtImg.src = IMG_GEN.DEFAULT_PLACEHOLDER;
      setImgBadge("PLACEHOLDER", "");
      els.resImgCaption.textContent = "DEFAULT PIXEL PLACEHOLDER";
      return;
    }
    els.resArtImg.src = rec.url;
    if (rec.source === "ai") {
      setImgBadge("AI ARTWORK", "is-ai");
      els.resImgCaption.textContent = rec.caption || "AI creature art (Pollinations.ai)";
    } else if (rec.source === "upload") {
      setImgBadge("UPLOADED", "is-upload");
      els.resImgCaption.textContent = rec.caption || "Custom uploaded artwork";
    } else {
      setImgBadge("PLACEHOLDER", "");
      els.resImgCaption.textContent = "DEFAULT PIXEL PLACEHOLDER";
    }
  }

  async function handleGenerateImg(forceNewSeed) {
    const c = state.currentCreature;
    if (!c) return;
    setImgLoading(true);
    setImgStatus("Generating creature pixel art (Pollinations.ai free tier)...", "");
    try {
      const res = await IMG_GEN.generateImage(c, forceNewSeed);
      const rec = { source: "ai", url: res.url, seed: res.seed, caption: `AI pixel art (seed #${res.seed})` };
      c.imageSeed = res.seed;
      STORAGE.saveImage(c.id, rec);
      applyArt(rec);
      updateUploadQuota();
      setImgStatus("Creature artwork generated!", "is-ok");
      showToast(forceNewSeed ? "New artwork generated!" : "Artwork generated!");
    } catch (err) {
      setImgStatus(err.message || "Generation failed.", "is-error");
      showToast("AI art unavailable — fallback ready");
    } finally {
      setImgLoading(false);
    }
  }

  function rollCreature() {
    if (!state.datasets) { showToast("Datasets still loading..."); return; }
    const c = GEN.generate(state.datasets, {
      mode: els.modeSelect.value,
      type: els.typeSelect.value,
      element: els.elemSelect.value,
    }, STORAGE.getHistory());
    state.currentCreature = c;
    STORAGE.pushHistory(c);
    renderCreature(c);
    renderArchive();
    els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderCreature(c) {
    if (!c) return;
    els.emptyState.classList.add("hidden");
    els.resultSection.classList.remove("hidden");
    const eColor = (c.elements && c.elements[0] && c.elements[0].color) || "#C9A84C";
    els.resultSection.style.setProperty("--rarity-color", c.rarity.color);
    els.resultSection.style.setProperty("--elem-color", eColor);

    els.resId.textContent = c.id;
    els.resRarity.textContent = c.rarity.name.toUpperCase();
    els.resRarity.style.color = c.rarity.color;
    els.resRarity.style.borderColor = c.rarity.color;
    els.resName.textContent = c.name;
    els.resSpeciesType.textContent = `${c.species} ◆ ${c.type}`;
    els.resAlignment.textContent = c.alignment;

    els.resElements.innerHTML = "";
    c.elements.forEach((el) => {
      const span = document.createElement("span");
      span.className = "elem-tag";
      span.style.borderColor = el.color;
      span.style.color = el.color;
      span.textContent = el.name;
      els.resElements.appendChild(span);
    });

    els.resPromptText.textContent = IMG_GEN.buildPrompt(c);
    applyArt(STORAGE.getImage(c.id));
    setImgLoading(false);
    setImgStatus("", "");
    updateUploadQuota();

    // Stats
    els.resStatsGrid.innerHTML = "";
    c.stats.meta.forEach(({ key, short, label }) => {
      const val = c.stats.values[key] || 0;
      const row = document.createElement("div");
      row.className = "stat-row";
      row.innerHTML = `
        <div class="stat-top"><span>${short} · ${label}</span><span class="gold">${val}</span></div>
        <div class="stat-bar"><div class="stat-fill" style="width:${val}%;background:${eColor}"></div></div>
      `;
      els.resStatsGrid.appendChild(row);
    });
    els.resStatAvg.textContent = `AVG ${c.stats.average} / 100 (TOTAL ${c.stats.total})`;

    // Physical
    els.resStructure.textContent = c.appearance.structure;
    els.resSize.textContent = c.appearance.size;
    els.resLimbs.textContent = c.appearance.limbs;
    els.resCovering.textContent = c.appearance.covering;
    els.resColors.textContent = `${c.appearance.primaryColor} / ${c.appearance.secondaryColor}`;
    els.resEyes.textContent = c.appearance.eyeType;
    els.resFeature.textContent = c.appearance.specialFeature;
    els.resDistinctive.textContent = c.appearance.distinctive;

    // Habitat
    els.resHabName.textContent = c.habitat.name;
    els.resHabRegion.textContent = c.habitat.region;
    els.resHabClimate.textContent = c.habitat.climate;
    els.resHabEnv.textContent = c.habitat.environment;
    els.resHabPop.textContent = c.habitat.population;

    // Behaviour
    els.resTemp.textContent = c.behaviour.temperament;
    els.resIntel.textContent = c.behaviour.intelligence;
    els.resSocial.textContent = c.behaviour.social;
    els.resActivity.textContent = c.behaviour.activity;
    els.resDiet.textContent = c.behaviour.diet;
    els.resDefense.textContent = c.behaviour.defense;

    // Abilities
    els.resAbilities.innerHTML = "";
    c.abilities.forEach((ab) => {
      const div = document.createElement("div");
      div.className = "ability-item";
      const h = document.createElement("div");
      h.className = "ability-head";
      const nm = document.createElement("span");
      nm.className = "ability-name";
      nm.textContent = ab.name;
      const meta = document.createElement("span");
      meta.className = "ability-meta";
      meta.textContent = `${ab.category} · ${ab.rarity}`;
      h.appendChild(nm); h.appendChild(meta);
      const d = document.createElement("p");
      d.className = "ability-desc";
      d.textContent = ab.description;
      div.appendChild(h); div.appendChild(d);
      els.resAbilities.appendChild(div);
    });

    // Relationship
    els.resRelType.textContent = c.relationship.type;
    els.resRelWith.textContent = c.relationship.with;
    els.resRelDetail.textContent = c.relationship.detail;

    // Lore
    els.resLoreSummary.textContent = c.lore.summary;
    els.resLoreOrigin.textContent = c.lore.origin;
    els.resLoreMyth.textContent = c.lore.mythology;
    els.resLoreHist.textContent = c.lore.history;
    els.resLoreTrait.textContent = c.lore.uniqueTrait;
    els.resLoreFact.textContent = c.lore.fact;
  }

  function renderArchive() {
    const saved = STORAGE.getSaved();
    const history = STORAGE.getHistory();
    els.savedCount.textContent = String(saved.length);
    els.historyCount.textContent = String(history.length);
    els.tabSavedBtn.classList.toggle("is-active", state.activeTab === "saved");
    els.tabHistoryBtn.classList.toggle("is-active", state.activeTab === "history");
    els.clearHistoryBtn.classList.toggle("hidden", state.activeTab !== "history" || !history.length);

    const list = state.activeTab === "saved" ? saved : history;
    els.historyList.innerHTML = "";
    if (!list.length) {
      const p = document.createElement("p");
      p.className = "history-empty";
      p.textContent = state.activeTab === "saved" ? "No saved creatures yet." : "No generation history yet.";
      els.historyList.appendChild(p);
      return;
    }

    list.forEach((c) => {
      const row = document.createElement("div");
      row.className = "history-item";
      row.style.borderColor = c.rarity ? c.rarity.color : "#4D2C75";
      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "history-open";
      const nm = document.createElement("div");
      nm.className = "history-name";
      nm.textContent = `${c.name} — ${c.species}`;
      const meta = document.createElement("div");
      meta.className = "history-meta";
      meta.textContent = `${c.type} · ${c.elements.map((e) => e.name).join("/")} · ${c.rarity.name}`;
      openBtn.appendChild(nm); openBtn.appendChild(meta);
      openBtn.addEventListener("click", () => {
        state.currentCreature = c;
        renderCreature(c);
        els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "history-del";
      delBtn.textContent = "✕";
      delBtn.setAttribute("aria-label", `Delete ${c.name}`);
      delBtn.addEventListener("click", () => {
        if (state.activeTab === "saved") STORAGE.deleteSaved(c.id);
        else STORAGE.deleteHistory(c.id);
        renderArchive();
        showToast("Entry removed");
      });
      row.appendChild(openBtn); row.appendChild(delBtn);
      els.historyList.appendChild(row);
    });
  }

  function formatCopy(c) {
    const abs = c.abilities.map((a) => `- ${a.name} (${a.category}/${a.rarity}): ${a.description}`).join("\n");
    return [
      `${c.name} — ${c.species} (${c.type}) [${c.rarity.name.toUpperCase()}]`,
      `ID: ${c.id} | Elements: ${c.elements.map((e) => e.name).join(" / ")} | Alignment: ${c.alignment}`,
      `Habitat: ${c.habitat.name} (${c.habitat.region})`,
      `Stats (AVG ${c.stats.average}): ` + c.stats.meta.map((m) => `${m.short} ${c.stats.values[m.key]}`).join(" | "),
      `\nAbilities:\n${abs}`,
      `\nLore:\n${c.lore.summary}`,
    ].join("\n");
  }

  function bindEvents() {
    els.modeSelect.addEventListener("change", () => { updateModeUI(); saveSettings(); });
    els.typeSelect.addEventListener("change", saveSettings);
    els.elemSelect.addEventListener("change", saveSettings);
    els.heroGenerateBtn.addEventListener("click", rollCreature);
    els.generateBtn.addEventListener("click", rollCreature);
    els.generateAgainBtn.addEventListener("click", rollCreature);

    els.resetBtn.addEventListener("click", () => {
      els.modeSelect.value = "random";
      els.typeSelect.value = "Any";
      els.elemSelect.value = "Any";
      updateModeUI(); saveSettings();
      showToast("Filters reset");
    });

    els.saveCreatureBtn.addEventListener("click", () => {
      if (!state.currentCreature) return;
      const res = STORAGE.saveCreature(state.currentCreature);
      if (res.ok) { state.activeTab = "saved"; renderArchive(); showToast("Creature saved!"); }
      else if (res.reason === "duplicate") showToast("Already saved!");
      else showToast("Storage quota reached — remove an older entry.");
    });

    els.downloadPngBtn.addEventListener("click", async () => {
      if (!state.currentCreature) return;
      showToast("Building creature card PNG...");
      const rec = STORAGE.getImage(state.currentCreature.id);
      const src = (rec && rec.url) || els.resArtImg.currentSrc || els.resArtImg.getAttribute("src");
      const res = await EXPORT.downloadCardPng(state.currentCreature, src);
      if (res && res.ok) {
        showToast(res.usedFallback ? "Remote art blocked by CORS — exported with default placeholder." : "Creature card PNG downloaded!");
      } else {
        showToast("CORS blocked PNG export — use Save/Print PDF or upload art.");
      }
    });

    els.printPdfBtn.addEventListener("click", () => EXPORT.printPdfCard());

    els.copyProfileBtn.addEventListener("click", async () => {
      if (!state.currentCreature) return;
      const text = formatCopy(state.currentCreature);
      try { await navigator.clipboard.writeText(text); showToast("Creature profile copied!"); }
      catch (_err) {
        const ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
        showToast("Creature profile copied!");
      }
    });

    els.resArtImg.addEventListener("error", () => {
      if (els.resArtImg.getAttribute("src") !== IMG_GEN.DEFAULT_PLACEHOLDER) {
        els.resArtImg.src = IMG_GEN.DEFAULT_PLACEHOLDER;
        setImgBadge("PLACEHOLDER", "");
        setImgStatus("Saved image unavailable — restored placeholder.", "is-error");
      }
    });

    els.generateImgBtn.addEventListener("click", () => handleGenerateImg(false));
    els.regenerateImgBtn.addEventListener("click", () => handleGenerateImg(true));
    els.uploadImgBtn.addEventListener("click", () => { els.uploadImgInput.value = ""; els.uploadImgInput.click(); });
    els.uploadImgInput.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file || !state.currentCreature) return;
      setImgLoading(true);
      setImgStatus("Compressing & saving artwork...", "");
      try {
        const dataUrl = await IMG_GEN.compressImageFile(file, 480, 0.78);
        const rec = { source: "upload", url: dataUrl, caption: "Custom uploaded creature art" };
        if (STORAGE.saveImage(state.currentCreature.id, rec)) {
          applyArt(rec); updateUploadQuota();
          setImgStatus("Artwork uploaded & saved locally!", "is-ok");
          showToast("Artwork uploaded!");
        } else {
          setImgStatus("LocalStorage quota full — remove old uploads.", "is-error");
        }
      } catch (err) {
        setImgStatus(err.message || "Upload failed.", "is-error");
      } finally {
        setImgLoading(false);
      }
    });
    els.restoreDefaultImgBtn.addEventListener("click", () => {
      if (!state.currentCreature) return;
      STORAGE.removeImage(state.currentCreature.id);
      applyArt(null); updateUploadQuota();
      setImgStatus("Default placeholder restored.", "is-ok");
    });
    els.copyPromptBtn.addEventListener("click", async () => {
      const text = (els.resPromptText.textContent || "").trim();
      if (!text) return;
      try { await navigator.clipboard.writeText(text); showToast("Prompt copied!"); }
      catch (_err) {
        const ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
        showToast("Prompt copied!");
      }
    });

    els.tabSavedBtn.addEventListener("click", () => { state.activeTab = "saved"; renderArchive(); });
    els.tabHistoryBtn.addEventListener("click", () => { state.activeTab = "history"; renderArchive(); });
    els.clearHistoryBtn.addEventListener("click", () => {
      if (!window.confirm("Clear CREATURE RNG history? Saved creatures remain.")) return;
      STORAGE.clearHistory(); renderArchive(); showToast("History cleared");
    });
  }

  async function init() {
    cacheElements();
    try {
      state.datasets = await LOADER.loadAll();
      populateDropdowns();
      bindEvents();
      const history = STORAGE.getHistory();
      if (history.length) {
        state.currentCreature = history[0];
        renderCreature(history[0]);
      }
      renderArchive();
    } catch (_err) {
      showToast("Failed to load CREATURE RNG datasets");
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(window, document);
