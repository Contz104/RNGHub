/**
 * CYBER RNG — Terminal UI Controller
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const LOADER = window.CyberDataLoader;
  const GEN = window.CyberGenerator;
  const STORAGE = window.CyberStorage;

  const state = {
    datasets: null,
    currentChar: null,
    activeTab: "saved",
    toastTimer: null,
  };

  const els = {};

  function cacheElements() {
    const ids = [
      "modeSelect", "factionTypeWrap", "factionTypeSelect", "specWrap", "specSelect",
      "heroGenerateBtn", "generateBtn", "resetBtn",
      "emptyState", "resultSection",
      "resId", "resRarity", "resName", "resCodename", "resModeTag",
      "resGender", "resAge", "resOrigin", "resOccupation", "resArchetype", "resPersonality",
      "resCity", "resDistrict", "resSocial", "resRep", "resWanted", "resHistory", "resMotivation",
      "resFacName", "resFacType", "resFacRel", "resFacRep", "resFacBg",
      "resSpecName", "resSpecDesc",
      "resTechEnh", "resTechAi", "resTechNeural", "resTechVisual", "resTechLimb", "resTechEquip", "resTechSig",
      "resAbilities", "resStatsGrid", "resStatAvg",
      "generateAgainBtn", "saveCharBtn", "copyProfileBtn",
      "tabSavedBtn", "tabHistoryBtn", "savedCount", "historyCount", "clearHistoryBtn", "historyList",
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

  function populateSelectors() {
    els.factionTypeSelect.innerHTML = '<option value="Any">Any Faction Type</option>';
    state.datasets.factions.factionTypes.forEach((ft) => {
      const opt = document.createElement("option");
      opt.value = ft;
      opt.textContent = ft;
      els.factionTypeSelect.appendChild(opt);
    });

    els.specSelect.innerHTML = '<option value="Any">Any Specialization</option>';
    state.datasets.specializations.specializations.forEach((s) => {
      const opt = document.createElement("option");
      opt.value = s.name;
      opt.textContent = s.name;
      els.specSelect.appendChild(opt);
    });

    const settings = STORAGE.getSettings();
    els.modeSelect.value = settings.mode || "random";
    els.factionTypeSelect.value = settings.factionType || "Any";
    els.specSelect.value = settings.specialization || "Any";
    updateModeUI();
  }

  function updateModeUI() {
    const mode = els.modeSelect.value;
    els.factionTypeWrap.classList.toggle("hidden", mode !== "faction");
    els.specWrap.classList.toggle("hidden", mode !== "specialization");
  }

  function saveSettings() {
    STORAGE.saveSettings({
      mode: els.modeSelect.value,
      factionType: els.factionTypeSelect.value,
      specialization: els.specSelect.value,
    });
  }

  function rollIdentity() {
    if (!state.datasets) {
      showToast("Database still loading...");
      return;
    }
    const char = GEN.generate(state.datasets, {
      mode: els.modeSelect.value,
      factionType: els.factionTypeSelect.value,
      specialization: els.specSelect.value,
    }, STORAGE.getHistory());
    state.currentChar = char;
    STORAGE.pushHistory(char);
    renderCharacter(char);
    renderArchive();
    els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderCharacter(c) {
    if (!c) return;
    els.emptyState.classList.add("hidden");
    els.resultSection.classList.remove("hidden");
    els.resultSection.style.setProperty("--rarity-color", c.rarity.color);

    els.resId.textContent = c.id;
    els.resRarity.textContent = c.rarity.name.toUpperCase();
    els.resRarity.style.color = c.rarity.color;
    els.resRarity.style.borderColor = c.rarity.color;
    els.resName.textContent = c.identity.name;
    els.resCodename.textContent = `"${c.identity.codename}"`;
    els.resModeTag.textContent = c.mode === "faction"
      ? "FACTION FOCUSED"
      : c.mode === "specialization"
        ? "SPECIALIZATION FOCUSED"
        : "FULL RANDOM";

    // Identity
    els.resGender.textContent = c.identity.gender;
    els.resAge.textContent = `${c.identity.age} yrs`;
    els.resOrigin.textContent = c.identity.origin;
    els.resOccupation.textContent = c.identity.occupation;
    els.resArchetype.textContent = c.identity.archetype;
    els.resPersonality.textContent = c.identity.personality;

    // Background
    els.resCity.textContent = c.background.city;
    els.resDistrict.textContent = c.background.district;
    els.resSocial.textContent = c.background.socialClass;
    els.resRep.textContent = c.background.reputation;
    els.resWanted.textContent = c.background.wantedStatus;
    els.resHistory.textContent = c.background.history;
    els.resMotivation.textContent = c.background.motivation;

    // Faction
    els.resFacName.textContent = c.faction.name;
    els.resFacType.textContent = c.faction.type;
    els.resFacRel.textContent = c.faction.relationship;
    els.resFacRep.textContent = c.faction.reputation;
    els.resFacBg.textContent = c.faction.background;

    // Specialization
    els.resSpecName.textContent = c.specialization.name;
    els.resSpecDesc.textContent = c.specialization.description;

    // Tech
    els.resTechEnh.textContent = c.technology.enhancement;
    els.resTechAi.textContent = c.technology.aiCompanion;
    els.resTechNeural.textContent = c.technology.neuralInterface;
    els.resTechVisual.textContent = c.technology.visualAug;
    els.resTechLimb.textContent = c.technology.mechanicalLimb;
    els.resTechEquip.textContent = c.technology.equipment;
    els.resTechSig.textContent = c.technology.signatureTech;

    // Abilities
    els.resAbilities.innerHTML = "";
    (c.abilities || []).forEach((ab) => {
      const div = document.createElement("div");
      div.className = "ability-item";
      const head = document.createElement("div");
      head.className = "ability-head";
      const nm = document.createElement("span");
      nm.className = "ability-name";
      nm.textContent = ab.name;
      const meta = document.createElement("span");
      meta.className = "ability-meta";
      meta.textContent = `${ab.category} · ${ab.rarity}`;
      head.appendChild(nm);
      head.appendChild(meta);
      const desc = document.createElement("p");
      desc.className = "ability-desc";
      desc.textContent = ab.description;
      div.appendChild(head);
      div.appendChild(desc);
      els.resAbilities.appendChild(div);
    });

    // Stats
    els.resStatsGrid.innerHTML = "";
    (c.stats.meta || GEN.STAT_KEYS).forEach(({ key, short, label }) => {
      const val = c.stats.values[key] || 0;
      const row = document.createElement("div");
      row.className = "stat-row";
      row.innerHTML = `
        <div class="stat-top"><span>${short} · ${label}</span><span class="cyan">${val}</span></div>
        <div class="stat-bar"><div class="stat-fill" style="width:${val}%"></div></div>
      `;
      els.resStatsGrid.appendChild(row);
    });
    els.resStatAvg.textContent = `AVG ${c.stats.average} / 100 (TOTAL ${c.stats.total})`;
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
      p.textContent = state.activeTab === "saved" ? "No saved dossiers yet." : "No terminal history yet.";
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
      nm.textContent = `${c.identity.name} "${c.identity.codename}"`;
      const meta = document.createElement("div");
      meta.className = "history-meta";
      meta.textContent = `${c.specialization.name} · ${c.faction.name} · ${c.rarity.name}`;
      openBtn.appendChild(nm);
      openBtn.appendChild(meta);
      openBtn.addEventListener("click", () => {
        state.currentChar = c;
        renderCharacter(c);
        els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "history-del";
      delBtn.textContent = "✕";
      delBtn.setAttribute("aria-label", `Delete ${c.identity.name}`);
      delBtn.addEventListener("click", () => {
        if (state.activeTab === "saved") STORAGE.deleteSaved(c.id);
        else STORAGE.deleteHistory(c.id);
        renderArchive();
        showToast("Dossier deleted");
      });

      row.appendChild(openBtn);
      row.appendChild(delBtn);
      els.historyList.appendChild(row);
    });
  }

  function formatCopy(c) {
    const abs = (c.abilities || []).map((a) => `- ${a.name} (${a.category}/${a.rarity}): ${a.description}`).join("\n");
    const s = c.stats.values;
    return [
      `${c.identity.name} "${c.identity.codename}" [${c.rarity.name.toUpperCase()}]`,
      `ID: ${c.id} | Age: ${c.identity.age} | Origin: ${c.identity.origin}`,
      `Occupation: ${c.identity.occupation} | Spec: ${c.specialization.name}`,
      `City: ${c.background.city} — ${c.background.district} (${c.background.socialClass})`,
      `Faction: ${c.faction.name} (${c.faction.type}) · ${c.faction.relationship}`,
      `Stats: INT ${s.intelligence} | AGI ${s.agility} | STR ${s.strength} | TEC ${s.technical} | CHA ${s.charisma} | AWR ${s.awareness} | LCK ${s.luck}`,
      `\nSignature Tech: ${c.technology.signatureTech}`,
      `AI Companion: ${c.technology.aiCompanion}`,
      `\nAbilities:\n${abs}`,
      `\nHistory: ${c.background.history}`,
      `Motivation: ${c.background.motivation}`,
    ].join("\n");
  }

  function bindEvents() {
    els.modeSelect.addEventListener("change", () => { updateModeUI(); saveSettings(); });
    els.factionTypeSelect.addEventListener("change", saveSettings);
    els.specSelect.addEventListener("change", saveSettings);

    els.heroGenerateBtn.addEventListener("click", rollIdentity);
    els.generateBtn.addEventListener("click", rollIdentity);
    els.generateAgainBtn.addEventListener("click", rollIdentity);

    els.resetBtn.addEventListener("click", () => {
      els.modeSelect.value = "random";
      els.factionTypeSelect.value = "Any";
      els.specSelect.value = "Any";
      updateModeUI();
      saveSettings();
      showToast("Terminal filters reset");
    });

    els.saveCharBtn.addEventListener("click", () => {
      if (!state.currentChar) return;
      const res = STORAGE.saveCharacter(state.currentChar);
      if (res.ok) {
        state.activeTab = "saved";
        renderArchive();
        showToast("Dossier saved!");
      } else if (res.reason === "duplicate") {
        showToast("Already saved!");
      } else {
        showToast("Save failed");
      }
    });

    els.copyProfileBtn.addEventListener("click", async () => {
      if (!state.currentChar) return;
      const text = formatCopy(state.currentChar);
      try {
        await navigator.clipboard.writeText(text);
        showToast("Profile copied!");
      } catch (_err) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        showToast("Profile copied!");
      }
    });

    els.tabSavedBtn.addEventListener("click", () => { state.activeTab = "saved"; renderArchive(); });
    els.tabHistoryBtn.addEventListener("click", () => { state.activeTab = "history"; renderArchive(); });
    els.clearHistoryBtn.addEventListener("click", () => {
      if (!window.confirm("Clear CYBER RNG history? Saved dossiers remain.")) return;
      STORAGE.clearHistory();
      renderArchive();
      showToast("History cleared");
    });
  }

  async function init() {
    cacheElements();
    try {
      state.datasets = await LOADER.loadAll();
      populateSelectors();
      bindEvents();
      const history = STORAGE.getHistory();
      if (history.length > 0) {
        state.currentChar = history[0];
        renderCharacter(history[0]);
      }
      renderArchive();
    } catch (_err) {
      showToast("Failed to load CYBER RNG datasets");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
