/**
 * KINGDOM RNG — Main UI Controller
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const STORAGE = window.KingdomStorage;
  const GENERATOR = window.KingdomGenerator;

  const state = {
    datasets: null,
    currentKingdom: null,
    activeTab: "saved",
    toastTimer: null,
  };

  const els = {};

  function cacheElements() {
    const ids = [
      "modeSelect", "typeWrap", "typeSelect", "climateWrap", "climateSelect", "govWrap", "govSelect",
      "heroGenerateBtn", "generateBtn", "resetPrefsBtn",
      "emptyState", "resultSection",
      "resId", "resName", "resTypeBadge", "resClassification", "resTypeDesc",
      "resGeoPrimary", "resGeoSecondary", "resGeoTerrain", "resGeoAdv",
      "resClimate", "resClimateSeasons", "resClimateChallenge", "resClimateDesc",
      "resPopTotal", "resPopTier", "resPopSettlements", "resPopTrait",
      "resCapName", "resCapType", "resCapArch", "resCapLoc", "resCapLandmarks", "resCapDesc",
      "resGovType", "resGovAuth", "resGovStruct", "resGovDesc",
      "resHouse", "resRuler", "resHeir", "resDynastyAge", "resSuccession", "resRoyalBg",
      "resMilStrength", "resMilSize", "resMilSpec", "resMilDefense", "resMilUnit", "resMilRep",
      "resEconType", "resEconWealth", "resEconResources", "resEconTrade", "resEconChallenge",
      "resCultValues", "resCultBelief", "resCultTradition", "resCultFestival", "resCultCustom", "resCultArt",
      "resDiploRel", "resDiploRep", "resDiploPolicy", "resDiploTrade", "resDiploChallenge",
      "resHistNarrative", "resHistOrigin", "resHistCrisis",
      "resCharacteristics", "resRatingsGrid",
      "generateAgainBtn", "saveKingdomBtn", "copyDetailsBtn",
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

  async function loadJson(name) {
    const res = await fetch(`data/${name}.json`, { cache: "no-store" });
    if (!res.ok) throw new Error(`Failed loading ${name}.json`);
    return res.json();
  }

  async function loadAllDatasets() {
    const names = [
      "kingdomTypes", "geography", "climates", "population", "cities",
      "royalFamilies", "governments", "military", "economy", "resources",
      "culture", "diplomacy", "history", "characteristics",
    ];
    const results = await Promise.all(names.map(loadJson));
    const map = {};
    names.forEach((n, idx) => {
      map[n] = results[idx];
    });
    state.datasets = map;
  }

  function populateDropdowns() {
    const fill = (sel, items) => {
      sel.innerHTML = '<option value="Any">Any</option>';
      items.forEach((item) => {
        const opt = document.createElement("option");
        opt.value = item;
        opt.textContent = item;
        sel.appendChild(opt);
      });
    };

    fill(els.typeSelect, state.datasets.kingdomTypes.types.map((t) => t.name));
    fill(els.climateSelect, state.datasets.climates.climates.map((c) => c.name));
    fill(els.govSelect, state.datasets.governments.governments.map((g) => g.name));

    const prefs = STORAGE.getPreferences();
    els.modeSelect.value = prefs.mode || "random";
    els.typeSelect.value = prefs.type || "Any";
    els.climateSelect.value = prefs.climate || "Any";
    els.govSelect.value = prefs.government || "Any";
    updateModeUI();
  }

  function updateModeUI() {
    const m = els.modeSelect.value;
    els.typeWrap.classList.toggle("hidden", m !== "type");
    els.climateWrap.classList.toggle("hidden", m !== "climate");
    els.govWrap.classList.toggle("hidden", m !== "government");
  }

  function savePrefs() {
    STORAGE.savePreferences({
      mode: els.modeSelect.value,
      type: els.typeSelect.value,
      climate: els.climateSelect.value,
      government: els.govSelect.value,
    });
  }

  function rollKingdom() {
    if (!state.datasets) {
      showToast("Datasets loading, please wait...");
      return;
    }
    const k = GENERATOR.generate(state.datasets, {
      mode: els.modeSelect.value,
      type: els.typeSelect.value,
      climate: els.climateSelect.value,
      government: els.govSelect.value,
    }, STORAGE.getHistory());
    state.currentKingdom = k;
    STORAGE.saveLatest(k);
    STORAGE.pushHistory(k);
    renderKingdom(k);
    renderHistory();
    els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderTags(container, items, cls) {
    container.innerHTML = "";
    (items || []).forEach((t) => {
      const span = document.createElement("span");
      span.className = cls || "tag";
      span.textContent = t;
      container.appendChild(span);
    });
  }

  function renderKingdom(k) {
    if (!k) return;
    els.emptyState.classList.add("hidden");
    els.resultSection.classList.remove("hidden");

    els.resId.textContent = k.id;
    els.resName.textContent = k.name;
    els.resTypeBadge.textContent = k.kingdomType.name.toUpperCase();
    els.resClassification.textContent = k.classification;
    els.resTypeDesc.textContent = k.kingdomType.description;

    // Geography & Climate
    els.resGeoPrimary.textContent = k.geography.primary;
    els.resGeoSecondary.textContent = k.geography.secondary.join(", ");
    els.resGeoTerrain.textContent = k.geography.terrain;
    els.resGeoAdv.textContent = k.geography.advantage;
    els.resClimate.textContent = k.climate.name;
    els.resClimateSeasons.textContent = k.climate.seasons;
    els.resClimateChallenge.textContent = k.climate.challenge;
    els.resClimateDesc.textContent = k.climate.description;

    // Population
    els.resPopTotal.textContent = k.population.total.toLocaleString();
    els.resPopTier.textContent = k.population.tier;
    els.resPopSettlements.textContent = k.population.settlements;
    els.resPopTrait.textContent = k.population.trait;

    // Capital
    els.resCapName.textContent = k.capital.name;
    els.resCapType.textContent = k.capital.type;
    els.resCapArch.textContent = k.capital.architecture;
    els.resCapLoc.textContent = k.capital.location;
    els.resCapLandmarks.textContent = k.capital.landmarks.join(" · ");
    els.resCapDesc.textContent = k.capital.description;

    // Government & Royal Family
    els.resGovType.textContent = k.government.name;
    els.resGovAuth.textContent = k.government.authority;
    els.resGovStruct.textContent = k.government.structure;
    els.resGovDesc.textContent = k.government.description;
    els.resHouse.textContent = k.royalFamily.houseName;
    els.resRuler.textContent = k.royalFamily.ruler;
    els.resHeir.textContent = k.royalFamily.heir;
    els.resDynastyAge.textContent = k.royalFamily.dynastyAge;
    els.resSuccession.textContent = `${k.royalFamily.succession} — ${k.royalFamily.successionDetail}`;
    els.resRoyalBg.textContent = k.royalFamily.background;

    // Military
    els.resMilStrength.textContent = k.military.strength;
    els.resMilSize.textContent = `${k.military.armySize.toLocaleString()} personnel`;
    els.resMilSpec.textContent = k.military.specialization;
    els.resMilDefense.textContent = k.military.defense;
    els.resMilUnit.textContent = k.military.eliteUnit;
    els.resMilRep.textContent = k.military.reputation;

    // Economy
    els.resEconType.textContent = k.economy.type;
    els.resEconWealth.textContent = k.economy.wealthLevel;
    renderTags(els.resEconResources, k.economy.resources, "tag tag-gold");
    els.resEconTrade.textContent = k.economy.tradeReputation;
    els.resEconChallenge.textContent = k.economy.challenge;

    // Culture
    renderTags(els.resCultValues, k.culture.values, "tag tag-purple");
    els.resCultBelief.textContent = `${k.culture.beliefName} — ${k.culture.beliefSummary}`;
    els.resCultTradition.textContent = k.culture.tradition;
    els.resCultFestival.textContent = k.culture.festival;
    els.resCultCustom.textContent = k.culture.custom;
    els.resCultArt.textContent = k.culture.artStyle;

    // Diplomacy
    els.resDiploRel.textContent = k.diplomacy.relationship;
    els.resDiploRep.textContent = k.diplomacy.reputation;
    els.resDiploPolicy.textContent = k.diplomacy.policy;
    els.resDiploTrade.textContent = k.diplomacy.tradeRelations;
    els.resDiploChallenge.textContent = k.diplomacy.challenge;

    // History
    els.resHistNarrative.textContent = k.history.narrative;
    els.resHistOrigin.textContent = `${k.history.origin} (${k.history.foundingEvent})`;
    els.resHistCrisis.textContent = k.history.crisis;

    // Special Characteristics
    renderTags(els.resCharacteristics, k.characteristics, "tag tag-gold");

    // Ratings
    els.resRatingsGrid.innerHTML = "";
    (k.ratings || []).forEach((r) => {
      const row = document.createElement("div");
      row.className = "rating-row";
      row.innerHTML = `
        <div class="rating-top"><span>${r.label}</span><span class="gold">${r.score} / 100</span></div>
        <div class="rating-bar"><div class="rating-fill" style="width:${r.score}%"></div></div>
      `;
      els.resRatingsGrid.appendChild(row);
    });
  }

  function renderHistory() {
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
      p.textContent = state.activeTab === "saved" ? "No saved kingdoms yet." : "No generation history yet.";
      els.historyList.appendChild(p);
      return;
    }

    list.forEach((k) => {
      const row = document.createElement("div");
      row.className = "history-item";
      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "history-open";
      const nm = document.createElement("div");
      nm.className = "history-name";
      nm.textContent = k.name;
      const meta = document.createElement("div");
      meta.className = "history-meta";
      meta.textContent = `${k.kingdomType.name} · ${k.climate.name} · ${k.population.total.toLocaleString()} pop`;
      openBtn.appendChild(nm);
      openBtn.appendChild(meta);
      openBtn.addEventListener("click", () => {
        state.currentKingdom = k;
        STORAGE.saveLatest(k);
        renderKingdom(k);
        els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "history-del";
      delBtn.textContent = "✕";
      delBtn.setAttribute("aria-label", `Delete ${k.name}`);
      delBtn.addEventListener("click", () => {
        if (state.activeTab === "saved") STORAGE.deleteSaved(k.id);
        else STORAGE.deleteHistory(k.id);
        renderHistory();
        showToast("Entry deleted");
      });

      row.appendChild(openBtn);
      row.appendChild(delBtn);
      els.historyList.appendChild(row);
    });
  }

  function formatCopy(k) {
    return [
      `${k.name} — ${k.classification} [${k.id}]`,
      `Capital: ${k.capital.name} (${k.capital.type})`,
      `Geography: ${k.geography.primary} | Climate: ${k.climate.name}`,
      `Population: ${k.population.total.toLocaleString()} (${k.population.tier})`,
      `Government: ${k.government.name} | Ruler: ${k.royalFamily.ruler} (${k.royalFamily.houseName})`,
      `Military: ${k.military.strength} (${k.military.armySize.toLocaleString()}) · ${k.military.specialization}`,
      `Economy: ${k.economy.type} (${k.economy.wealthLevel}) · Resources: ${k.economy.resources.join(", ")}`,
      `Special: ${k.characteristics.join(" | ")}`,
      `Ratings: ${k.ratings.map((r) => `${r.label}: ${r.score}`).join(" | ")}`,
      `\nHistory:\n${k.history.narrative}`,
    ].join("\n");
  }

  function bindEvents() {
    els.modeSelect.addEventListener("change", () => { updateModeUI(); savePrefs(); });
    els.typeSelect.addEventListener("change", savePrefs);
    els.climateSelect.addEventListener("change", savePrefs);
    els.govSelect.addEventListener("change", savePrefs);

    els.heroGenerateBtn.addEventListener("click", rollKingdom);
    els.generateBtn.addEventListener("click", rollKingdom);
    els.generateAgainBtn.addEventListener("click", rollKingdom);

    els.resetPrefsBtn.addEventListener("click", () => {
      els.modeSelect.value = "random";
      els.typeSelect.value = "Any";
      els.climateSelect.value = "Any";
      els.govSelect.value = "Any";
      updateModeUI();
      savePrefs();
      showToast("Options reset");
    });

    els.saveKingdomBtn.addEventListener("click", () => {
      if (!state.currentKingdom) return;
      const res = STORAGE.saveKingdom(state.currentKingdom);
      if (res.ok) {
        state.activeTab = "saved";
        renderHistory();
        showToast("Kingdom saved!");
      } else if (res.reason === "duplicate") {
        showToast("Already saved!");
      } else {
        showToast("Save failed");
      }
    });

    els.copyDetailsBtn.addEventListener("click", async () => {
      if (!state.currentKingdom) return;
      const text = formatCopy(state.currentKingdom);
      try {
        await navigator.clipboard.writeText(text);
        showToast("Kingdom details copied!");
      } catch (_err) {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        showToast("Kingdom details copied!");
      }
    });

    els.tabSavedBtn.addEventListener("click", () => { state.activeTab = "saved"; renderHistory(); });
    els.tabHistoryBtn.addEventListener("click", () => { state.activeTab = "history"; renderHistory(); });
    els.clearHistoryBtn.addEventListener("click", () => {
      if (!window.confirm("Clear KINGDOM RNG history? Saved kingdoms remain.")) return;
      STORAGE.clearHistory();
      renderHistory();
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
        state.currentKingdom = latest;
        renderKingdom(latest);
      }
      renderHistory();
    } catch (_err) {
      showToast("Failed to load KINGDOM RNG datasets");
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
