/**
 * CLASS RNG — Main UI Controller
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const STORAGE = window.ClassRngStorage;
  const GENERATOR = window.ClassRngGenerator;
  const IMG_GEN = window.ClassRngImageGenerator;

  const state = {
    datasets: null,
    currentChar: null,
    activeHistoryTab: "saved",
    toastTimer: null,
  };

  const els = {};

  function cacheElements() {
    const ids = [
      "modeSelect", "classCategoryWrap", "classCategorySelect",
      "elementWrap", "elementSelect",
      "heroGenerateBtn", "generateBtn", "resetPrefsBtn",
      "resultSection", "emptyState",
      "resRarityBadge", "resId", "resName", "resClassTitle", "resRole",
      "resPortrait", "resImgBadge", "resPortraitLoading", "resImgCaption",
      "generateImgBtn", "regenerateImgBtn", "uploadImgBtn", "restoreDefaultImgBtn", "uploadImgInput", "imgStatusText",
      "resPromptText", "copyPromptBtn",
      "resRace", "resOrigin", "resElement", "resSpec",
      "resClassDesc", "resStrengths", "resWeaknesses", "resCombatStyle",
      "resMainAbilities", "resPassiveAbilities",
      "resStatsGrid", "resStatAvg", "resStory",
      "generateAgainBtn", "saveCharBtn", "downloadPngBtn", "printPdfBtn", "copyDetailsBtn",
      "tabSavedBtn", "tabHistoryBtn", "savedCount", "historyCount",
      "historyList", "clearHistoryBtn",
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
    state.toastTimer = window.setTimeout(() => els.toast.classList.add("hidden"), 2300);
  }

  async function loadJson(path) {
    const res = await fetch(path, { cache: "no-store" });
    if (!res.ok) throw new Error(`Failed to load ${path}`);
    return res.json();
  }

  async function loadAllDatasets() {
    const [classes, races, origins, elements, abilities, names] = await Promise.all([
      loadJson("data/classes.json"),
      loadJson("data/races.json"),
      loadJson("data/origins.json"),
      loadJson("data/elements.json"),
      loadJson("data/abilities.json"),
      loadJson("data/names.json"),
    ]);
    state.datasets = { classes, races, origins, elements, abilities, names };
  }

  function populateDropdowns() {
    els.classCategorySelect.innerHTML = '<option value="All">All Categories</option>';
    (state.datasets.classes.categories || []).forEach((cat) => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      els.classCategorySelect.appendChild(opt);
    });

    els.elementSelect.innerHTML = '<option value="Any">Any Element</option>';
    (state.datasets.elements.elements || []).forEach((el) => {
      const opt = document.createElement("option");
      opt.value = el.name;
      opt.textContent = el.name;
      els.elementSelect.appendChild(opt);
    });

    const prefs = STORAGE.getPreferences();
    els.modeSelect.value = prefs.mode || "random";
    els.classCategorySelect.value = prefs.classCategory || "All";
    els.elementSelect.value = prefs.element || "Any";
    updateModeVisibility();
  }

  function updateModeVisibility() {
    const mode = els.modeSelect.value;
    els.classCategoryWrap.classList.toggle("hidden", mode !== "class");
    els.elementWrap.classList.toggle("hidden", mode !== "element");
  }

  function saveCurrentPrefs() {
    STORAGE.savePreferences({
      mode: els.modeSelect.value,
      classCategory: els.classCategorySelect.value,
      element: els.elementSelect.value,
    });
  }

  function rollNewCharacter() {
    if (!state.datasets) {
      showToast("Datasets still loading, please retry.");
      return;
    }
    const opts = {
      mode: els.modeSelect.value,
      classCategory: els.classCategorySelect.value,
      element: els.elementSelect.value,
    };
    const character = GENERATOR.generate(state.datasets, opts);
    state.currentChar = character;
    STORAGE.saveLatest(character);
    STORAGE.pushHistory(character);
    renderCharacter(character);
    renderHistoryPanel();
    els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderTagList(container, items, cls) {
    container.innerHTML = "";
    (items || []).forEach((text) => {
      const span = document.createElement("span");
      span.className = cls || "tag";
      span.textContent = text;
      container.appendChild(span);
    });
  }

  function setImageBadge(label, cls) {
    els.resImgBadge.textContent = label;
    els.resImgBadge.className = "img-mode-badge" + (cls ? ` ${cls}` : "");
  }

  function setImageStatus(msg, cls) {
    els.imgStatusText.textContent = msg || "";
    els.imgStatusText.className = "img-status-msg" + (cls ? ` ${cls}` : "");
  }

  function setImageLoading(loading) {
    els.resPortraitLoading.classList.toggle("hidden", !loading);
    [els.generateImgBtn, els.regenerateImgBtn, els.uploadImgBtn, els.restoreDefaultImgBtn].forEach((b) => {
      if (b) b.disabled = loading;
    });
  }

  function applyPortrait(record) {
    if (!record || !record.url) {
      els.resPortrait.src = IMG_GEN.DEFAULT_PLACEHOLDER;
      setImageBadge("PLACEHOLDER", "");
      els.resImgCaption.textContent = "PIXEL PORTRAIT PLACEHOLDER";
      return;
    }
    els.resPortrait.src = record.url;
    if (record.source === "ai") {
      setImageBadge("AI PORTRAIT", "is-ai");
      els.resImgCaption.textContent = record.caption || "AI pixel portrait (Pollinations.ai)";
    } else if (record.source === "upload") {
      setImageBadge("UPLOADED", "is-upload");
      els.resImgCaption.textContent = record.caption || "Custom uploaded portrait";
    } else {
      setImageBadge("PLACEHOLDER", "");
      els.resImgCaption.textContent = "PIXEL PORTRAIT PLACEHOLDER";
    }
  }

  async function handleGenerateImage(forceNewSeed) {
    const char = state.currentChar;
    if (!char) return;
    setImageLoading(true);
    setImageStatus("Requesting pixel-art portrait from free tier (Pollinations.ai)...", "");
    try {
      const res = await IMG_GEN.generateImage(char, forceNewSeed);
      const record = { source: "ai", url: res.url, seed: res.seed, caption: `AI pixel portrait (seed #${res.seed})` };
      char.imageSeed = res.seed;
      STORAGE.saveCharacterImage(char.id, record);
      STORAGE.saveLatest(char);
      applyPortrait(record);
      setImageStatus("Pixel-art portrait generated!", "is-ok");
      showToast(forceNewSeed ? "New portrait generated!" : "Portrait generated!");
    } catch (err) {
      setImageStatus(err.message || "Generation failed.", "is-error");
      showToast("AI portrait unavailable — fallback ready");
    } finally {
      setImageLoading(false);
    }
  }

  function renderCharacter(char) {
    if (!char) return;
    els.emptyState.classList.add("hidden");
    els.resultSection.classList.remove("hidden");

    els.resPromptText.textContent = IMG_GEN.buildPrompt(char);
    applyPortrait(STORAGE.getCharacterImage(char.id));
    setImageLoading(false);
    setImageStatus("", "");

    const rarity = char.rarity || { name: "Common", cssClass: "rarity-common" };
    els.resultSection.className = `pixel-card result-card ${rarity.cssClass}`;
    els.resRarityBadge.className = `rarity-badge ${rarity.cssClass}`;
    els.resRarityBadge.textContent = rarity.name.toUpperCase();

    els.resId.textContent = char.id;
    els.resName.textContent = char.name;
    els.resClassTitle.textContent = char.classTitle;
    els.resRole.textContent = char.classDef.role;

    els.resRace.textContent = `${char.race.name} (${char.race.trait})`;
    els.resOrigin.textContent = char.origin.name;
    els.resElement.textContent = char.element.name;
    els.resElement.style.color = char.element.color || "#C9A84C";
    els.resSpec.textContent = char.classDef.combatSpecialization;

    els.resClassDesc.textContent = char.classDef.description;
    renderTagList(els.resStrengths, char.classDef.strengths, "tag tag-good");
    renderTagList(els.resWeaknesses, char.classDef.weaknesses, "tag tag-warn");
    els.resCombatStyle.textContent = char.classDef.recommendedCombatStyle;

    // Main Abilities
    els.resMainAbilities.innerHTML = "";
    (char.abilities.main || []).forEach((ab) => {
      const div = document.createElement("div");
      div.className = "ability-item";
      const head = document.createElement("div");
      head.className = "ability-head";
      const nm = document.createElement("span");
      nm.className = "ability-name";
      nm.textContent = ab.name;
      const badge = document.createElement("span");
      badge.className = "ability-type";
      badge.textContent = `${ab.type} · ${ab.source}`;
      head.appendChild(nm);
      head.appendChild(badge);
      const desc = document.createElement("p");
      desc.className = "ability-desc";
      desc.textContent = ab.description;
      div.appendChild(head);
      div.appendChild(desc);
      els.resMainAbilities.appendChild(div);
    });

    // Passive Abilities
    els.resPassiveAbilities.innerHTML = "";
    (char.abilities.passive || []).forEach((ab) => {
      const div = document.createElement("div");
      div.className = "ability-item is-passive";
      const head = document.createElement("div");
      head.className = "ability-head";
      const nm = document.createElement("span");
      nm.className = "ability-name";
      nm.textContent = ab.name;
      const badge = document.createElement("span");
      badge.className = "ability-type";
      badge.textContent = `Passive · ${ab.tag}`;
      head.appendChild(nm);
      head.appendChild(badge);
      const desc = document.createElement("p");
      desc.className = "ability-desc";
      desc.textContent = ab.description;
      div.appendChild(head);
      div.appendChild(desc);
      els.resPassiveAbilities.appendChild(div);
    });

    // Stats
    els.resStatsGrid.innerHTML = "";
    const meta = (char.stats && char.stats.meta) || window.ClassRngStats.keys;
    meta.forEach(({ key, label, short }) => {
      const val = char.stats.values[key] || 0;
      const row = document.createElement("div");
      row.className = "stat-row";
      const top = document.createElement("div");
      top.className = "stat-row-top";
      top.innerHTML = `<span class="stat-label">${short} · ${label}</span><span class="stat-val">${val}</span>`;
      const bar = document.createElement("div");
      bar.className = "stat-bar";
      const fill = document.createElement("div");
      fill.className = "stat-bar-fill";
      fill.style.width = `${val}%`;
      fill.style.backgroundColor = char.element.color || "#C9A84C";
      bar.appendChild(fill);
      row.appendChild(top);
      row.appendChild(bar);
      els.resStatsGrid.appendChild(row);
    });
    els.resStatAvg.textContent = `AVG ${char.stats.average} / 100 (TOTAL ${char.stats.total})`;

    // Story
    els.resStory.textContent = char.story;
  }

  function renderHistoryPanel() {
    const saved = STORAGE.getSaved();
    const history = STORAGE.getHistory();
    els.savedCount.textContent = String(saved.length);
    els.historyCount.textContent = String(history.length);

    els.tabSavedBtn.classList.toggle("is-active", state.activeHistoryTab === "saved");
    els.tabHistoryBtn.classList.toggle("is-active", state.activeHistoryTab === "history");
    els.clearHistoryBtn.classList.toggle("hidden", state.activeHistoryTab !== "history" || !history.length);

    const list = state.activeHistoryTab === "saved" ? saved : history;
    els.historyList.innerHTML = "";

    if (!list.length) {
      const empty = document.createElement("p");
      empty.className = "history-empty";
      empty.textContent = state.activeHistoryTab === "saved"
        ? "No saved characters yet. Roll a character and press Save Character!"
        : "No generation history yet.";
      els.historyList.appendChild(empty);
      return;
    }

    list.forEach((char) => {
      const row = document.createElement("div");
      row.className = `history-item ${char.rarity ? char.rarity.cssClass : ""}`;

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "history-open";
      const nm = document.createElement("div");
      nm.className = "history-name";
      nm.textContent = char.name;
      const meta = document.createElement("div");
      meta.className = "history-meta";
      meta.textContent = `${char.classTitle} · ${char.element.name} · ${char.rarity.name}`;
      openBtn.appendChild(nm);
      openBtn.appendChild(meta);
      openBtn.addEventListener("click", () => {
        state.currentChar = char;
        STORAGE.saveLatest(char);
        renderCharacter(char);
        els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "history-del";
      delBtn.setAttribute("aria-label", `Delete ${char.name}`);
      delBtn.textContent = "✕";
      delBtn.addEventListener("click", () => {
        if (state.activeHistoryTab === "saved") {
          STORAGE.deleteSaved(char.id);
        } else {
          STORAGE.deleteHistoryEntry(char.id);
        }
        renderHistoryPanel();
        showToast("Entry removed");
      });

      row.appendChild(openBtn);
      row.appendChild(delBtn);
      els.historyList.appendChild(row);
    });
  }

  function formatCopyText(char) {
    const mains = (char.abilities.main || []).map((a) => `- ${a.name} (${a.type}): ${a.description}`).join("\n");
    const passives = (char.abilities.passive || []).map((a) => `- ${a.name}: ${a.description}`).join("\n");
    const s = char.stats.values;
    return [
      `${char.name} [${char.rarity.name.toUpperCase()}]`,
      `ID: ${char.id}`,
      `Class: ${char.classTitle} (${char.classDef.role})`,
      `Race: ${char.race.name} | Origin: ${char.origin.name} | Element: ${char.element.name}`,
      `Stats: STR ${s.strength} | AGI ${s.agility} | INT ${s.intelligence} | VIT ${s.vitality} | WIS ${s.wisdom} | LCK ${s.luck}`,
      `\nMain Abilities:\n${mains}`,
      `\nPassive Abilities:\n${passives}`,
      `\nStory:\n${char.story}`,
    ].join("\n");
  }

  function bindEvents() {
    els.modeSelect.addEventListener("change", () => {
      updateModeVisibility();
      saveCurrentPrefs();
    });
    els.classCategorySelect.addEventListener("change", saveCurrentPrefs);
    els.elementSelect.addEventListener("change", saveCurrentPrefs);

    els.heroGenerateBtn.addEventListener("click", rollNewCharacter);
    els.generateBtn.addEventListener("click", rollNewCharacter);
    els.generateAgainBtn.addEventListener("click", rollNewCharacter);

    els.resetPrefsBtn.addEventListener("click", () => {
      els.modeSelect.value = "random";
      els.classCategorySelect.value = "All";
      els.elementSelect.value = "Any";
      updateModeVisibility();
      saveCurrentPrefs();
      showToast("Generation options reset");
    });

    els.saveCharBtn.addEventListener("click", () => {
      if (!state.currentChar) return;
      const res = STORAGE.saveCharacter(state.currentChar);
      if (res.ok) {
        state.activeHistoryTab = "saved";
        renderHistoryPanel();
        showToast("Character saved!");
      } else if (res.reason === "duplicate") {
        showToast("Already saved!");
      } else {
        showToast("Could not save character");
      }
    });

    els.downloadPngBtn.addEventListener("click", async () => {
      if (!state.currentChar || !window.ClassRngExport) return;
      showToast("Building character card PNG...");
      const savedImg = STORAGE.getCharacterImage(state.currentChar.id);
      const portraitSrc = (savedImg && savedImg.url) || els.resPortrait.currentSrc || els.resPortrait.getAttribute("src");
      const res = await window.ClassRngExport.downloadCardPng(state.currentChar, portraitSrc);
      if (res && res.ok) {
        showToast("Card PNG with portrait downloaded!");
      } else if (res && res.tainted) {
        showToast("Browser blocked external AI image export — use Save/Print PDF or upload image.");
      } else {
        showToast("Could not generate PNG card");
      }
    });

    els.printPdfBtn.addEventListener("click", () => {
      if (!state.currentChar || !window.ClassRngExport) return;
      window.ClassRngExport.printPdfCard();
    });

    // AI Pixel Art Image controls (never alter character stats/class)
    els.resPortrait.addEventListener("error", () => {
      if (els.resPortrait.getAttribute("src") !== IMG_GEN.DEFAULT_PLACEHOLDER) {
        els.resPortrait.src = IMG_GEN.DEFAULT_PLACEHOLDER;
        setImageBadge("PLACEHOLDER", "");
        setImageStatus("Saved image unavailable — restored placeholder.", "is-error");
      }
    });

    els.generateImgBtn.addEventListener("click", () => handleGenerateImage(false));
    els.regenerateImgBtn.addEventListener("click", () => handleGenerateImage(true));

    els.uploadImgBtn.addEventListener("click", () => {
      els.uploadImgInput.value = "";
      els.uploadImgInput.click();
    });

    els.uploadImgInput.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file || !state.currentChar) return;
      setImageLoading(true);
      setImageStatus("Compressing & saving uploaded image...", "");
      try {
        const dataUrl = await IMG_GEN.compressImageFile(file, 480, 0.78);
        const rec = { source: "upload", url: dataUrl, caption: "Custom uploaded portrait" };
        STORAGE.saveCharacterImage(state.currentChar.id, rec);
        applyPortrait(rec);
        setImageStatus("Uploaded image saved locally!", "is-ok");
        showToast("Portrait uploaded!");
      } catch (err) {
        setImageStatus(err.message || "Upload failed.", "is-error");
        showToast("Upload failed");
      } finally {
        setImageLoading(false);
      }
    });

    els.restoreDefaultImgBtn.addEventListener("click", () => {
      if (!state.currentChar) return;
      STORAGE.removeCharacterImage(state.currentChar.id);
      applyPortrait(null);
      setImageStatus("Default placeholder restored.", "is-ok");
      showToast("Restored placeholder");
    });

    els.copyPromptBtn.addEventListener("click", async () => {
      const text = (els.resPromptText.textContent || "").trim();
      if (!text) return;
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          throw new Error("no clipboard");
        }
        showToast("Image prompt copied!");
      } catch (_err) {
        try {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
          showToast("Image prompt copied!");
        } catch (_e2) {
          showToast("Select and copy prompt manually");
        }
      }
    });

    els.copyDetailsBtn.addEventListener("click", async () => {
      if (!state.currentChar) return;
      const text = formatCopyText(state.currentChar);
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          throw new Error("no clipboard");
        }
        showToast("Character details copied!");
      } catch (_err) {
        try {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
          showToast("Character details copied!");
        } catch (_e2) {
          showToast("Copy failed on this browser");
        }
      }
    });

    els.tabSavedBtn.addEventListener("click", () => {
      state.activeHistoryTab = "saved";
      renderHistoryPanel();
    });

    els.tabHistoryBtn.addEventListener("click", () => {
      state.activeHistoryTab = "history";
      renderHistoryPanel();
    });

    els.clearHistoryBtn.addEventListener("click", () => {
      if (!window.confirm("Clear all CLASS RNG generation history? Saved characters will remain.")) return;
      STORAGE.clearHistory();
      renderHistoryPanel();
      showToast("History cleared");
    });
  }

  async function init() {
    cacheElements();
    try {
      await loadAllDatasets();
      populateDropdowns();
      bindEvents();
      const latest = STORAGE.getLatest();
      if (latest) {
        state.currentChar = latest;
        renderCharacter(latest);
      }
      renderHistoryPanel();
    } catch (_err) {
      showToast("Failed to load CLASS RNG datasets");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
