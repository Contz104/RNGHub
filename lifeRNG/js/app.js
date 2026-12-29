/**
 * LIFE RNG — Main UI Controller
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const LOADER = window.LifeDataLoader;
  const GEN = window.LifeGenerator;
  const STORAGE = window.LifeStorage;
  const IMG_GEN = window.LifeImageGenerator;
  const EXPORT = window.LifeExport;

  const state = {
    datasets: null,
    currentLife: null,
    activeTab: "saved",
    toastTimer: null,
  };

  const els = {};

  function cacheElements() {
    const ids = [
      "modeSelect", "customControls",
      "startAgeInput", "currentAgeInput", "careerSelect", "eduPathSelect", "familySelect", "outcomeSelect",
      "heroGenerateBtn", "generateBtn", "resetBtn",
      "emptyState", "resultSection",
      "resId", "resRarity", "resOutcomeBadge", "resName", "resNickArch", "resMetaLine",
      "resImgBadge", "resArtImg", "resArtLoading", "resImgCaption",
      "generateImgBtn", "regenerateImgBtn", "uploadImgBtn", "restoreDefaultImgBtn", "uploadImgInput",
      "imgStatusText", "uploadQuotaText", "resSubjectTag", "resPromptText", "copyPromptBtn",
      "resOutcomeName", "resOutcomeSummary", "resLifetimeAch", "resPhilosophy",
      "resPersonalityBars", "resTraitsTags",
      "resGender", "resAgeBirth", "resBirthplace", "resNationality", "resCulture", "resIntelProfile", "resTalent",
      "resNegHabit", "resHiddenTalent", "resStrength", "resWeakness", "resCoreValue",
      "resFamBg", "resFamStruct", "resFamParents", "resFamSiblings", "resFamFin", "resFamRep", "resFamMember",
      "resChildEnv", "resChildPers", "resChildAct", "resChildTalent", "resChildDream", "resChildEvent", "resChildChal",
      "resEduPrim", "resEduSec", "resEduPerf", "resEduSubj", "resEduExtra", "resEduPath", "resEduInst", "resEduField", "resEduGrad", "resEduQual", "resEduEvent",
      "resCarFirst", "resCarCurr", "resCarInd", "resCarEmp", "resCarProg", "resCarSkills", "resCarAch", "resCarChal", "resCarChange", "resCarRetire",
      "resFinStart", "resFinFirst", "resFinCat", "resFinMile", "resFinBuy", "resFinChal", "resFinStatus",
      "resAchAcad", "resAchCar", "resAchPers", "resAchComm", "resAchRec",
      "resRelationships", "resTimeline", "resTimelineCount",
      "generateAgainBtn", "saveLifeBtn", "downloadPngBtn", "printPdfBtn", "copyProfileBtn",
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
    items.forEach((val) => {
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = val;
      sel.appendChild(opt);
    });
  }

  function populateControls() {
    fillSelect(els.careerSelect, "Any Industry", state.datasets.careers.industries.map((i) => i.name));
    fillSelect(els.eduPathSelect, "Any Education Path", state.datasets.education.paths.map((p) => p.id));
    fillSelect(els.familySelect, "Any Family Background", state.datasets.family_backgrounds.backgrounds.map((b) => b.name));
    fillSelect(els.outcomeSelect, "Any Life Outcome", state.datasets.life_outcomes.outcomes.map((o) => o.name));

    const s = STORAGE.getSettings();
    els.modeSelect.value = s.mode || "random";
    els.startAgeInput.value = s.startingAge != null ? String(s.startingAge) : "0";
    els.currentAgeInput.value = s.currentAge != null ? String(s.currentAge) : "";
    els.careerSelect.value = s.careerCategory || "Any";
    els.eduPathSelect.value = s.educationPath || "Any";
    els.familySelect.value = s.familyBackground || "Any";
    els.outcomeSelect.value = s.outcomePref || "Any";
    updateModeUI();
  }

  function updateModeUI() {
    els.customControls.classList.toggle("hidden", els.modeSelect.value !== "custom");
  }

  function readOptions() {
    return {
      mode: els.modeSelect.value,
      startingAge: els.startAgeInput.value,
      currentAge: els.currentAgeInput.value,
      careerCategory: els.careerSelect.value,
      educationPath: els.eduPathSelect.value,
      familyBackground: els.familySelect.value,
      outcomePref: els.outcomeSelect.value,
    };
  }

  function saveSettings() {
    STORAGE.saveSettings(readOptions());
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
      els.resImgCaption.textContent = "DEFAULT LIFE STORY PLACEHOLDER";
      return;
    }
    els.resArtImg.src = rec.url;
    if (rec.source === "ai") {
      setImgBadge("AI ARTWORK", "is-ai");
      els.resImgCaption.textContent = rec.caption || "AI pixel life illustration";
    } else if (rec.source === "upload") {
      setImgBadge("UPLOADED", "is-upload");
      els.resImgCaption.textContent = rec.caption || "Custom uploaded artwork";
    } else {
      setImgBadge("PLACEHOLDER", "");
      els.resImgCaption.textContent = "DEFAULT LIFE STORY PLACEHOLDER";
    }
  }

  async function handleGenerateImg(forceNewSeed) {
    const life = state.currentLife;
    if (!life) return;
    setImgLoading(true);
    setImgStatus("Generating pixel-art life artwork (Pollinations.ai free tier)...", "");
    try {
      const res = await IMG_GEN.generateImage(life, forceNewSeed);
      const rec = { source: "ai", url: res.url, seed: res.seed, caption: `${res.subjectLabel} (seed #${res.seed})` };
      life.imageSeed = res.seed;
      STORAGE.saveImage(life.id, rec);
      applyArt(rec);
      updateUploadQuota();
      setImgStatus("Life artwork generated!", "is-ok");
      showToast(forceNewSeed ? "New artwork generated!" : "Artwork generated!");
    } catch (err) {
      setImgStatus(err.message || "Generation failed.", "is-error");
      showToast("AI art unavailable — fallback ready");
    } finally {
      setImgLoading(false);
    }
  }

  function rollLife() {
    if (!state.datasets) { showToast("Datasets still loading..."); return; }
    const life = GEN.generate(state.datasets, readOptions(), STORAGE.getHistory());
    state.currentLife = life;
    STORAGE.pushHistory(life);
    renderLife(life);
    renderArchive();
    els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function renderLife(l) {
    if (!l) return;
    els.emptyState.classList.add("hidden");
    els.resultSection.classList.remove("hidden");
    els.resultSection.style.setProperty("--rarity-color", l.rarity.color);

    els.resId.textContent = l.id;
    els.resRarity.textContent = l.rarity.name.toUpperCase();
    els.resRarity.style.color = l.rarity.color;
    els.resRarity.style.borderColor = l.rarity.color;
    els.resOutcomeBadge.textContent = l.outcome.name.toUpperCase();

    els.resName.textContent = l.identity.fullName;
    els.resNickArch.textContent = `"${l.identity.nickname}" ◆ ${l.identity.archetype}`;
    els.resMetaLine.textContent = `Age ${l.identity.age} · ${l.identity.birthplace} · ${l.career.currentOccupation}`;

    const subj = IMG_GEN.chooseSubject(l);
    els.resSubjectTag.textContent = `SUBJECT: ${subj.label.toUpperCase()}`;
    els.resPromptText.textContent = IMG_GEN.buildPrompt(l);
    applyArt(STORAGE.getImage(l.id));
    setImgLoading(false);
    setImgStatus("", "");
    updateUploadQuota();

    // Outcome & Philosophy
    els.resOutcomeName.textContent = l.outcome.name;
    els.resOutcomeSummary.textContent = l.outcome.summary;
    els.resLifetimeAch.textContent = l.achievements.lifetime;
    els.resPhilosophy.textContent = `"${l.personality.philosophy}"`;

    // Personality bars
    els.resPersonalityBars.innerHTML = "";
    l.personality.axes.forEach(({ key, label }) => {
      const val = l.personality.scores[key] || 50;
      const row = document.createElement("div");
      row.className = "stat-row";
      row.innerHTML = `
        <div class="stat-top"><span>${label}</span><span class="gold">${val}</span></div>
        <div class="stat-bar"><div class="stat-fill" style="width:${val}%"></div></div>
      `;
      els.resPersonalityBars.appendChild(row);
    });

    els.resTraitsTags.innerHTML = "";
    l.personality.definingTraits.forEach((tr) => {
      const s = document.createElement("span");
      s.className = "tag tag-gold";
      s.textContent = tr;
      els.resTraitsTags.appendChild(s);
    });

    // Identity & Personal Traits
    els.resGender.textContent = l.identity.gender;
    els.resAgeBirth.textContent = `${l.identity.age} yrs (Born ${l.identity.birthDate})`;
    els.resBirthplace.textContent = l.identity.birthplace;
    els.resNationality.textContent = l.identity.nationality;
    els.resCulture.textContent = l.identity.culturalBackground;
    els.resIntelProfile.textContent = l.identity.intelligenceProfile;
    els.resTalent.textContent = l.identity.naturalTalent;
    els.resNegHabit.textContent = l.personality.negativeHabit;
    els.resHiddenTalent.textContent = l.personality.hiddenTalent;
    els.resStrength.textContent = l.personality.greatestStrength;
    els.resWeakness.textContent = l.personality.weakness;
    els.resCoreValue.textContent = l.personality.coreValue;

    // Family & Childhood
    els.resFamBg.textContent = l.family.name;
    els.resFamStruct.textContent = l.family.structure;
    els.resFamParents.textContent = l.family.parentsOcc;
    els.resFamSiblings.textContent = l.family.siblings;
    els.resFamFin.textContent = l.family.financial;
    els.resFamRep.textContent = l.family.reputation;
    els.resFamMember.textContent = l.family.importantMember;
    els.resChildEnv.textContent = l.childhood.environment;
    els.resChildPers.textContent = l.childhood.personality;
    els.resChildAct.textContent = l.childhood.favouriteActivity;
    els.resChildTalent.textContent = l.childhood.talent;
    els.resChildDream.textContent = l.childhood.dream;
    els.resChildEvent.textContent = l.childhood.memorableEvent;
    els.resChildChal.textContent = l.childhood.earlyChallenge;

    // Education
    els.resEduPrim.textContent = l.education.primary;
    els.resEduSec.textContent = l.education.secondary;
    els.resEduPerf.textContent = l.education.performance;
    els.resEduSubj.textContent = l.education.favouriteSubjects;
    els.resEduExtra.textContent = l.education.extracurricular;
    els.resEduPath.textContent = l.education.pathLabel;
    els.resEduInst.textContent = l.education.institution;
    els.resEduField.textContent = l.education.field;
    els.resEduGrad.textContent = l.education.graduationStatus;
    els.resEduQual.textContent = l.education.qualification;
    els.resEduEvent.textContent = l.education.eduEvent;

    // Career
    els.resCarFirst.textContent = l.career.firstJob;
    els.resCarCurr.textContent = l.career.currentOccupation;
    els.resCarInd.textContent = l.career.industry;
    els.resCarEmp.textContent = l.career.employerType;
    els.resCarProg.textContent = l.career.progression;
    els.resCarSkills.textContent = l.career.skills.join(" · ");
    els.resCarAch.textContent = l.career.achievement;
    els.resCarChal.textContent = l.career.challenge;
    els.resCarChange.textContent = l.career.careerChange;
    els.resCarRetire.textContent = l.career.retirementStatus;

    // Financial & Achievements
    els.resFinStart.textContent = l.financial.starting;
    els.resFinFirst.textContent = l.financial.firstIncome;
    els.resFinCat.textContent = l.financial.incomeCategory;
    els.resFinMile.textContent = l.financial.milestone;
    els.resFinBuy.textContent = l.financial.majorPurchase;
    els.resFinChal.textContent = l.financial.challenge;
    els.resFinStatus.textContent = l.financial.currentStatus;
    els.resAchAcad.textContent = l.achievements.academic;
    els.resAchCar.textContent = l.achievements.career;
    els.resAchPers.textContent = l.achievements.personal;
    els.resAchComm.textContent = l.achievements.community;
    els.resAchRec.textContent = l.achievements.recognition;

    // Relationships
    els.resRelationships.innerHTML = "";
    l.relationships.forEach((rel) => {
      const div = document.createElement("div");
      div.className = "rel-item";
      div.innerHTML = `
        <div class="rel-head"><span class="gold">${rel.personName}</span><span class="rel-type">${rel.type}</span></div>
        <p class="rel-text"><strong>Met:</strong> ${rel.howMet}. ${rel.background}</p>
        <p class="rel-text"><strong>Bond:</strong> ${rel.importance} <em>(${rel.sharedEvent})</em></p>
      `;
      els.resRelationships.appendChild(div);
    });

    // Chronological Life Timeline
    els.resTimelineCount.textContent = `${l.timeline.length} CHRONOLOGICAL MILESTONES (AGE ${l.identity.startingAge} → ${l.identity.age})`;
    els.resTimeline.innerHTML = "";
    l.timeline.forEach((ev) => {
      const li = document.createElement("div");
      li.className = "tl-entry";
      li.innerHTML = `
        <div class="tl-marker">
          <span class="tl-age">AGE ${ev.age}</span>
          <span class="tl-year">${ev.year}</span>
        </div>
        <div class="tl-content">
          <div class="tl-head">
            <span class="tl-title">${ev.event}</span>
            <span class="tl-stage">${ev.stage} · ${ev.category}</span>
          </div>
          <p class="tl-desc">${ev.description}</p>
          <p class="tl-impact"><strong>Impact:</strong> ${ev.consequence} ${ev.impact}</p>
        </div>
      `;
      els.resTimeline.appendChild(li);
    });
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
      p.textContent = state.activeTab === "saved" ? "No saved life stories yet." : "No generation history yet.";
      els.historyList.appendChild(p);
      return;
    }

    list.forEach((l) => {
      const row = document.createElement("div");
      row.className = "history-item";
      row.style.borderColor = l.rarity ? l.rarity.color : "#4D2C75";
      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "history-open";
      const nm = document.createElement("div");
      nm.className = "history-name";
      nm.textContent = `${l.identity.fullName} (Age ${l.identity.age})`;
      const meta = document.createElement("div");
      meta.className = "history-meta";
      meta.textContent = `${l.career.currentOccupation} · ${l.outcome.name} · ${l.rarity.name}`;
      openBtn.appendChild(nm); openBtn.appendChild(meta);
      openBtn.addEventListener("click", () => {
        state.currentLife = l;
        renderLife(l);
        els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "history-del";
      delBtn.textContent = "✕";
      delBtn.setAttribute("aria-label", `Delete ${l.identity.fullName}`);
      delBtn.addEventListener("click", () => {
        if (state.activeTab === "saved") STORAGE.deleteSaved(l.id);
        else STORAGE.deleteHistory(l.id);
        renderArchive();
        showToast("Story deleted");
      });
      row.appendChild(openBtn); row.appendChild(delBtn);
      els.historyList.appendChild(row);
    });
  }

  function formatCopy(l) {
    const tl = l.timeline.map((e) => `- Age ${e.age} (${e.year}): ${e.event} — ${e.description}`).join("\n");
    return [
      `${l.identity.fullName} ("${l.identity.nickname}") [${l.rarity.name.toUpperCase()}]`,
      `ID: ${l.id} | Age ${l.identity.age} | Born ${l.identity.birthDate} in ${l.identity.birthplace}`,
      `Archetype: ${l.identity.archetype} | Outcome: ${l.outcome.name}`,
      `Family: ${l.family.name} | Education: ${l.education.field} (${l.education.pathLabel})`,
      `Career: ${l.career.currentOccupation} (${l.career.industry})`,
      `Lifetime Achievement: ${l.achievements.lifetime}`,
      `\nTimeline:\n${tl}`,
    ].join("\n");
  }

  function bindEvents() {
    els.modeSelect.addEventListener("change", () => { updateModeUI(); saveSettings(); });
    [els.startAgeInput, els.currentAgeInput, els.careerSelect, els.eduPathSelect, els.familySelect, els.outcomeSelect].forEach((el) => {
      el.addEventListener("change", saveSettings);
    });

    els.heroGenerateBtn.addEventListener("click", rollLife);
    els.generateBtn.addEventListener("click", rollLife);
    els.generateAgainBtn.addEventListener("click", rollLife);

    els.resetBtn.addEventListener("click", () => {
      els.modeSelect.value = "random";
      els.startAgeInput.value = "0";
      els.currentAgeInput.value = "";
      els.careerSelect.value = "Any";
      els.eduPathSelect.value = "Any";
      els.familySelect.value = "Any";
      els.outcomeSelect.value = "Any";
      updateModeUI(); saveSettings();
      showToast("Life options reset");
    });

    els.saveLifeBtn.addEventListener("click", () => {
      if (!state.currentLife) return;
      const res = STORAGE.saveLife(state.currentLife);
      if (res.ok) { state.activeTab = "saved"; renderArchive(); showToast("Life story saved!"); }
      else if (res.reason === "duplicate") showToast("Already saved!");
      else showToast("Storage quota reached.");
    });

    els.downloadPngBtn.addEventListener("click", async () => {
      if (!state.currentLife) return;
      showToast("Building Life Story Card PNG...");
      const rec = STORAGE.getImage(state.currentLife.id);
      const src = (rec && rec.url) || els.resArtImg.currentSrc || els.resArtImg.getAttribute("src");
      const res = await EXPORT.downloadCardPng(state.currentLife, src);
      if (res && res.ok) {
        showToast(res.usedFallback ? "Remote art blocked by CORS — exported with default placeholder." : "Life Story Card PNG downloaded!");
      } else {
        showToast("CORS blocked PNG export — use Save/Print PDF or upload artwork.");
      }
    });

    els.printPdfBtn.addEventListener("click", () => EXPORT.printPdfCard());

    els.copyProfileBtn.addEventListener("click", async () => {
      if (!state.currentLife) return;
      const text = formatCopy(state.currentLife);
      try { await navigator.clipboard.writeText(text); showToast("Life profile copied!"); }
      catch (_err) {
        const ta = document.createElement("textarea");
        ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta); ta.select(); document.execCommand("copy"); document.body.removeChild(ta);
        showToast("Life profile copied!");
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
      if (!file || !state.currentLife) return;
      setImgLoading(true);
      setImgStatus("Compressing & saving artwork...", "");
      try {
        const dataUrl = await IMG_GEN.compressImageFile(file, 480, 0.78);
        const rec = { source: "upload", url: dataUrl, caption: "Custom uploaded life artwork" };
        if (STORAGE.saveImage(state.currentLife.id, rec)) {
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
      if (!state.currentLife) return;
      STORAGE.removeImage(state.currentLife.id);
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
      if (!window.confirm("Clear LIFE RNG history? Saved life stories remain.")) return;
      STORAGE.clearHistory(); renderArchive(); showToast("History cleared");
    });
  }

  async function init() {
    cacheElements();
    try {
      state.datasets = await LOADER.loadAll();
      populateControls();
      bindEvents();
      const history = STORAGE.getHistory();
      if (history.length) {
        state.currentLife = history[0];
        renderLife(history[0]);
      }
      renderArchive();
    } catch (_err) {
      showToast("Failed to load LIFE RNG datasets");
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(window, document);
