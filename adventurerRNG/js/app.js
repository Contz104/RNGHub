/**
 * ADVENTURER RNG — Main UI Controller
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const LOADER = window.AdventurerDataLoader;
  const GEN = window.AdventurerGenerator;
  const STORAGE = window.AdventurerStorage;
  const IMG_GEN = window.AdventurerImageGenerator;
  const EXPORT = window.AdventurerExport;

  const state = {
    datasets: null,
    currentAdv: null,
    activeTab: "saved",
    toastTimer: null,
  };

  const els = {};

  function cacheElements() {
    const ids = [
      "modeSelect", "classWrap", "classSelect", "raceWrap", "raceSelect", "guildWrap", "guildSelect",
      "heroGenerateBtn", "generateBtn", "resetBtn",
      "emptyState", "resultSection",
      "resId", "resRarity", "resRank", "resName", "resTitle", "resSub",
      "resImgBadge", "resArtImg", "resArtLoading", "resImgCaption",
      "generateImgBtn", "regenerateImgBtn", "uploadImgBtn", "restoreDefaultImgBtn", "uploadImgInput",
      "imgStatusText", "uploadQuotaText", "resPromptText", "copyPromptBtn",
      "resStatsGrid", "resStatAvg",
      "resGender", "resAge", "resOrigin", "resAlignment", "resArchetype", "resPersonality",
      "resRaceDesc", "resRaceTraits", "resClassDesc", "resClassSpec", "resClassRole",
      "resWeapon", "resArmour", "resAccessory", "resAbilities",
      "resBgArchetype", "resBgFamily", "resBgChild", "resBgEdu", "resBgReason", "resBgMotivation", "resBgAchieve", "resBgFail", "resBgSecret", "resBgObj",
      "resCurrentQuest", "resAdvCounts", "resAdvRecords",
      "resGuildName", "resGuildType", "resGuildRank", "resGuildStatus", "resGuildRole", "resGuildRep",
      "resRepPublic", "resRepKingdom", "resRepCriminal", "resRepNotoriety",
      "generateAgainBtn", "saveAdvBtn", "downloadPngBtn", "printPdfBtn", "copyProfileBtn",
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

  function fillSelect(sel, label, items) {
    sel.innerHTML = `<option value="Any">${label}</option>`;
    items.forEach((name) => {
      const opt = document.createElement("option");
      opt.value = name;
      opt.textContent = name;
      sel.appendChild(opt);
    });
  }

  function populateSelectors() {
    fillSelect(els.classSelect, "Any Class", state.datasets.classes.classes.map((c) => c.name));
    fillSelect(els.raceSelect, "Any Race", state.datasets.races.races.map((r) => r.name));
    fillSelect(els.guildSelect, "Any Guild Type", state.datasets.guilds.types);

    const s = STORAGE.getSettings();
    els.modeSelect.value = s.mode || "random";
    els.classSelect.value = s.className || "Any";
    els.raceSelect.value = s.raceName || "Any";
    els.guildSelect.value = s.guildType || "Any";
    updateModeUI();
  }

  function updateModeUI() {
    const m = els.modeSelect.value;
    els.classWrap.classList.toggle("hidden", m !== "class" && m !== "custom");
    els.raceWrap.classList.toggle("hidden", m !== "race" && m !== "custom");
    els.guildWrap.classList.toggle("hidden", m !== "custom");
  }

  function saveSettings() {
    STORAGE.saveSettings({
      mode: els.modeSelect.value,
      className: els.classSelect.value,
      raceName: els.raceSelect.value,
      guildType: els.guildSelect.value,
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
    els.uploadQuotaText.textContent = `Stored images: ${STORAGE.getImageCount()} / 10 max`;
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
      setImgBadge("AI PORTRAIT", "is-ai");
      els.resImgCaption.textContent = rec.caption || "AI pixel portrait";
    } else if (rec.source === "upload") {
      setImgBadge("UPLOADED", "is-upload");
      els.resImgCaption.textContent = rec.caption || "Custom uploaded portrait";
    } else {
      setImgBadge("PLACEHOLDER", "");
      els.resImgCaption.textContent = "DEFAULT PIXEL PLACEHOLDER";
    }
  }

  async function handleGenerateImg(forceNewSeed) {
    const a = state.currentAdv;
    if (!a) return;
    setImgLoading(true);
    setImgStatus("Generating adventurer pixel portrait (Pollinations.ai free tier)...", "");
    try {
      const res = await IMG_GEN.generateImage(a, forceNewSeed);
      const rec = { source: "ai", url: res.url, seed: res.seed, caption: `AI pixel portrait (seed #${res.seed})` };
      a.imageSeed = res.seed;
      STORAGE.saveImage(a.id, rec);
      applyArt(rec);
      updateUploadQuota();
      setImgStatus("Adventurer portrait generated!", "is-ok");
      showToast(forceNewSeed ? "New portrait generated!" : "Portrait generated!");
    } catch (err) {
      setImgStatus(err.message || "Generation failed.", "is-error");
      showToast("AI art unavailable — fallback ready");
    } finally {
      setImgLoading(false);
    }
  }

  function rollAdventurer() {
    if (!state.datasets) { showToast("Datasets still loading..."); return; }
    const a = GEN.generate(state.datasets, {
      mode: els.modeSelect.value,
      className: els.classSelect.value,
      raceName: els.raceSelect.value,
      guildType: els.guildSelect.value,
    }, STORAGE.getHistory());
    state.currentAdv = a;
    STORAGE.pushHistory(a);
    renderAdventurer(a);
    renderArchive();
    els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderEquipmentItem(el, item) {
    el.innerHTML = "";
    const top = document.createElement("div");
    top.className = "eq-head";
    const nm = document.createElement("span");
    nm.className = "gold";
    nm.textContent = item.name;
    const cond = document.createElement("span");
    cond.className = "ability-meta";
    cond.textContent = `${item.rarity} · ${item.condition}`;
    top.appendChild(nm); top.appendChild(cond);
    const eff = document.createElement("p");
    eff.className = "ability-desc";
    eff.textContent = item.effect;
    el.appendChild(top); el.appendChild(eff);
  }

  function renderAdventurer(a) {
    if (!a) return;
    els.emptyState.classList.add("hidden");
    els.resultSection.classList.remove("hidden");
    els.resultSection.style.setProperty("--rarity-color", a.rarity.color);

    els.resId.textContent = a.id;
    els.resRarity.textContent = a.rarity.name.toUpperCase();
    els.resRarity.style.color = a.rarity.color;
    els.resRarity.style.borderColor = a.rarity.color;
    els.resRank.textContent = a.rank.name.toUpperCase();
    els.resName.textContent = a.identity.name;
    els.resTitle.textContent = a.identity.title;
    els.resSub.textContent = `${a.race.name} ◆ ${a.classDef.name} (${a.classDef.specialization})`;

    els.resPromptText.textContent = IMG_GEN.buildPrompt(a);
    applyArt(STORAGE.getImage(a.id));
    setImgLoading(false);
    setImgStatus("", "");
    updateUploadQuota();

    // Stats (9)
    els.resStatsGrid.innerHTML = "";
    a.stats.meta.forEach(({ key, short, label }) => {
      const val = a.stats.values[key] || 0;
      const row = document.createElement("div");
      row.className = "stat-row";
      row.innerHTML = `
        <div class="stat-top"><span>${short} · ${label}</span><span class="gold">${val}</span></div>
        <div class="stat-bar"><div class="stat-fill" style="width:${val}%"></div></div>
      `;
      els.resStatsGrid.appendChild(row);
    });
    els.resStatAvg.textContent = `AVG ${a.stats.average} / 100 (TOTAL ${a.stats.total})`;

    // Identity
    els.resGender.textContent = a.identity.gender;
    els.resAge.textContent = `${a.identity.age} yrs`;
    els.resOrigin.textContent = a.identity.origin;
    els.resAlignment.textContent = a.identity.alignment;
    els.resArchetype.textContent = a.identity.archetype;
    els.resPersonality.textContent = a.identity.personality;

    // Race & Class
    els.resRaceDesc.textContent = a.race.description;
    els.resRaceTraits.textContent = a.race.traits.join(" · ");
    els.resClassDesc.textContent = a.classDef.description;
    els.resClassSpec.textContent = a.classDef.specialization;
    els.resClassRole.textContent = a.classDef.role;

    // Equipment
    renderEquipmentItem(els.resWeapon, a.equipment.weapon);
    renderEquipmentItem(els.resArmour, a.equipment.armour);
    renderEquipmentItem(els.resAccessory, a.equipment.accessory);

    // Abilities
    els.resAbilities.innerHTML = "";
    a.abilities.forEach((ab) => {
      const div = document.createElement("div");
      div.className = ab.isSignature ? "ability-item is-sig" : "ability-item";
      const h = document.createElement("div");
      h.className = "ability-head";
      const nm = document.createElement("span");
      nm.className = "ability-name";
      nm.textContent = ab.isSignature ? `★ ${ab.name}` : ab.name;
      const meta = document.createElement("span");
      meta.className = "ability-meta";
      meta.textContent = `${ab.category} · ${ab.element} · ${ab.rarity}`;
      h.appendChild(nm); h.appendChild(meta);
      const d = document.createElement("p");
      d.className = "ability-desc";
      d.textContent = ab.description;
      div.appendChild(h); div.appendChild(d);
      els.resAbilities.appendChild(div);
    });

    // Background
    els.resBgArchetype.textContent = a.background.archetype;
    els.resBgFamily.textContent = a.background.family;
    els.resBgChild.textContent = a.background.childhood;
    els.resBgEdu.textContent = a.background.education;
    els.resBgReason.textContent = a.background.reason;
    els.resBgMotivation.textContent = a.background.motivation;
    els.resBgAchieve.textContent = a.background.achievement;
    els.resBgFail.textContent = a.background.failure;
    els.resBgSecret.textContent = a.background.secret;
    els.resBgObj.textContent = a.background.objective;

    // Adventure History
    els.resCurrentQuest.textContent = a.adventure.currentQuest;
    els.resAdvCounts.textContent = `${a.adventure.completedQuests} completed · ${a.adventure.failedQuests} failed · ${a.adventure.totalExp.toLocaleString()} XP`;
    els.resAdvRecords.innerHTML = "";
    a.adventure.records.forEach((rec) => {
      const div = document.createElement("div");
      div.className = "ability-item";
      div.innerHTML = `
        <div class="ability-head"><span class="ability-name">${rec.title}</span><span class="ability-meta">${rec.type} · ${rec.location}</span></div>
        <p class="ability-desc">${rec.objective} — ${rec.outcome}. ${rec.significance}</p>
      `;
      els.resAdvRecords.appendChild(div);
    });

    // Guild & Reputation
    els.resGuildName.textContent = a.guild.name;
    els.resGuildType.textContent = a.guild.type;
    els.resGuildRank.textContent = a.guild.rank;
    els.resGuildStatus.textContent = a.guild.status;
    els.resGuildRole.textContent = a.guild.role;
    els.resGuildRep.textContent = a.guild.reputation;
    els.resRepPublic.textContent = a.reputation.public;
    els.resRepKingdom.textContent = a.reputation.kingdom;
    els.resRepCriminal.textContent = a.reputation.criminal;
    els.resRepNotoriety.textContent = a.reputation.notoriety;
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
      p.textContent = state.activeTab === "saved" ? "No saved adventurers yet." : "No generation history yet.";
      els.historyList.appendChild(p);
      return;
    }

    list.forEach((a) => {
      const row = document.createElement("div");
      row.className = "history-item";
      row.style.borderColor = a.rarity ? a.rarity.color : "#4D2C75";
      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "history-open";
      const nm = document.createElement("div");
      nm.className = "history-name";
      nm.textContent = `${a.identity.name} — ${a.rank.name}`;
      const meta = document.createElement("div");
      meta.className = "history-meta";
      meta.textContent = `${a.race.name} ${a.classDef.name} · ${a.rarity.name} · ${a.guild.name}`;
      openBtn.appendChild(nm); openBtn.appendChild(meta);
      openBtn.addEventListener("click", () => {
        state.currentAdv = a;
        renderAdventurer(a);
        els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "history-del";
      delBtn.textContent = "✕";
      delBtn.setAttribute("aria-label", `Delete ${a.identity.name}`);
      delBtn.addEventListener("click", () => {
        if (state.activeTab === "saved") STORAGE.deleteSaved(a.id);
        else STORAGE.deleteHistory(a.id);
        renderArchive();
        showToast("Entry removed");
      });
      row.appendChild(openBtn); row.appendChild(delBtn);
      els.historyList.appendChild(row);
    });
  }

  function formatCopy(a) {
    return [
      `${a.identity.name} — ${a.identity.title} [${a.rank.name} | ${a.rarity.name.toUpperCase()}]`,
      `ID: ${a.id} | ${a.race.name} ${a.classDef.name} (${a.classDef.specialization})`,
      `Guild: ${a.guild.name} (${a.guild.type} · ${a.guild.rank})`,
      `Equipment: ${a.equipment.weapon.name} | ${a.equipment.armour.name} | ${a.equipment.accessory.name}`,
      `Stats (AVG ${a.stats.average}): ` + a.stats.meta.map((m) => `${m.short} ${a.stats.values[m.key]}`).join(" | "),
      `Signature Ability: ${a.classDef.signature}`,
      `Current Quest: ${a.adventure.currentQuest}`,
    ].join("\n");
  }

  function bindEvents() {
    els.modeSelect.addEventListener("change", () => { updateModeUI(); saveSettings(); });
    els.classSelect.addEventListener("change", saveSettings);
    els.raceSelect.addEventListener("change", saveSettings);
    els.guildSelect.addEventListener("change", saveSettings);
    els.heroGenerateBtn.addEventListener("click", rollAdventurer);
    els.generateBtn.addEventListener("click", rollAdventurer);
    els.generateAgainBtn.addEventListener("click", rollAdventurer);

    els.resetBtn.addEventListener("click", () => {
      els.modeSelect.value = "random";
      els.classSelect.value = "Any";
      els.raceSelect.value = "Any";
      els.guildSelect.value = "Any";
      updateModeUI(); saveSettings();
      showToast("Filters reset");
    });

    els.saveAdvBtn.addEventListener("click", () => {
      if (!state.currentAdv) return;
      const res = STORAGE.saveAdventurer(state.currentAdv);
      if (res.ok) { state.activeTab = "saved"; renderArchive(); showToast("Adventurer saved!"); }
      else if (res.reason === "duplicate") showToast("Already saved!");
      else showToast("Storage quota reached.");
    });

    els.downloadPngBtn.addEventListener("click", async () => {
      if (!state.currentAdv) return;
      showToast("Building adventurer card PNG...");
      const rec = STORAGE.getImage(state.currentAdv.id);
      const src = (rec && rec.url) || els.resArtImg.currentSrc || els.resArtImg.getAttribute("src");
      const res = await EXPORT.downloadCardPng(state.currentAdv, src);
      if (res && res.ok) {
        showToast(res.usedFallback ? "Remote art blocked by CORS — exported with default placeholder." : "Adventurer card PNG downloaded!");
      } else {
        showToast("CORS blocked PNG export — use Save/Print PDF or upload art.");
      }
    });

    els.printPdfBtn.addEventListener("click", () => EXPORT.printPdfCard());

    els.copyProfileBtn.addEventListener("click", async () => {
      if (!state.currentAdv) return;
      const text = formatCopy(state.currentAdv);
      try { await navigator.clipboard.writeText(text); showToast("Profile copied!"); }
      catch (_err) {
        const ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
        showToast("Profile copied!");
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
      if (!file || !state.currentAdv) return;
      setImgLoading(true);
      setImgStatus("Compressing & saving portrait...", "");
      try {
        const dataUrl = await IMG_GEN.compressImageFile(file, 480, 0.78);
        const rec = { source: "upload", url: dataUrl, caption: "Custom uploaded portrait" };
        if (STORAGE.saveImage(state.currentAdv.id, rec)) {
          applyArt(rec); updateUploadQuota();
          setImgStatus("Portrait uploaded & saved!", "is-ok");
          showToast("Portrait uploaded!");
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
      if (!state.currentAdv) return;
      STORAGE.removeImage(state.currentAdv.id);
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
      if (!window.confirm("Clear ADVENTURER RNG history? Saved adventurers remain.")) return;
      STORAGE.clearHistory(); renderArchive(); showToast("History cleared");
    });
  }

  async function init() {
    cacheElements();
    try {
      state.datasets = await LOADER.loadAll();
      populateSelectors();
      bindEvents();
      const history = STORAGE.getHistory();
      if (history.length) {
        state.currentAdv = history[0];
        renderAdventurer(history[0]);
      }
      renderArchive();
    } catch (_err) {
      showToast("Failed to load ADVENTURER RNG datasets");
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(window, document);
