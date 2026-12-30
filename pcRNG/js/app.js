/**
 * PC RNG — Main UI Application Controller (One Complete Main Generator Architecture)
 * Zero auto-generation on page load: always starts on #emptyState until user clicks GENERATE PC
 * or opens a saved build from PC Collection / Recent Builds.
 */
(function (window, document) {
  "use strict";

  const DATA = window.PcData;
  const CMP = window.PcCompatibility;
  const GEN = window.PcGenerator;
  const COL = window.PcCollection;
  const IMG = window.PcImageGenerator;
  const EXP = window.PcExport;

  const state = {
    currentBuild: null,
    artSrc: IMG.DEFAULT_PLACEHOLDER,
    artMode: "placeholder",
    compareIds: [],
    compareIncludeCurrent: false,
    locks: {
      cpu: false,
      gpu: false,
      motherboard: false,
      ram: false,
      storage: false,
      psu: false,
      pcCase: false,
      cooler: false,
      peripherals: false,
    },
    cooldownTimer: null,
  };

  function el(id) {
    return document.getElementById(id);
  }

  function playClickTone() {
    const settings = COL.getSettings();
    if (!settings.soundEffects) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.value = 540;
      gain.gain.value = 0.03;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.045);
    } catch (_err) { /* audio optional */ }
  }

  let toastTimer = null;
  function showToast(msg, isError) {
    const t = el("toast");
    if (!t) return;
    t.textContent = msg;
    t.className = isError ? "toast toast-error" : "toast";
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add("hidden"), 3600);
  }

  function showErrorBanner(msg) {
    const b = el("genErrorBanner");
    if (!b) return;
    if (!msg) {
      b.textContent = "";
      b.classList.add("hidden");
    } else {
      b.textContent = msg;
      b.classList.remove("hidden");
    }
  }

  function setActiveNav(sectionId) {
    document.querySelectorAll(".nav-link[data-target]").forEach((btn) => {
      const active = btn.dataset.target === sectionId;
      btn.classList.toggle("is-active", active);
    });
  }

  function scrollToSection(sectionId) {
    const sec = el(sectionId);
    if (!sec) return;
    setActiveNav(sectionId);
    if (typeof sec.scrollIntoView === "function") {
      sec.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function populateDropdowns() {
    const budgetSel = el("budgetSelect");
    if (budgetSel) {
      budgetSel.innerHTML = `<option value="random">Random RM Budget Tier</option>`;
      DATA.BUDGET_TIERS.forEach((b) => {
        const opt = document.createElement("option");
        opt.value = b.id;
        opt.textContent = `${b.name} (${b.label})`;
        budgetSel.appendChild(opt);
      });
    }

    const usageSel = el("usageSelect");
    if (usageSel) {
      usageSel.innerHTML = `<option value="Random">Random Intended Usage</option>`;
      DATA.USAGES.forEach((u) => {
        const opt = document.createElement("option");
        opt.value = u.name;
        opt.textContent = u.name;
        usageSel.appendChild(opt);
      });
    }

    // Customization dropdowns
    const presetSel = el("stylePresetSelect");
    if (presetSel) {
      presetSel.innerHTML = `<option value="">Choose a Style Preset...</option>`;
      DATA.STYLE_PRESETS.forEach((p, idx) => {
        const opt = document.createElement("option");
        opt.value = String(idx);
        opt.textContent = `${p.name} (${p.designStyle})`;
        presetSel.appendChild(opt);
      });
    }

    const fillList = (id, arr) => {
      const node = el(id);
      if (!node) return;
      node.innerHTML = "";
      arr.forEach((val) => {
        const opt = document.createElement("option");
        opt.value = val;
        opt.textContent = val;
        node.appendChild(opt);
      });
    };
    fillList("mainColourSelect", DATA.COLOURS);
    fillList("secondaryColourSelect", DATA.COLOURS);
    fillList("rgbThemeSelect", DATA.RGB_THEMES);
    fillList("designStyleSelect", DATA.DESIGN_STYLES);

    // Collection filter dropdowns
    const fBudget = el("filterBudget");
    if (fBudget) {
      fBudget.innerHTML = `<option value="All">All Budgets</option>`;
      DATA.BUDGET_TIERS.forEach((b) => {
        const o = document.createElement("option");
        o.value = b.name;
        o.textContent = b.name;
        fBudget.appendChild(o);
      });
      const oCustom = document.createElement("option");
      oCustom.value = "Custom Budget";
      oCustom.textContent = "Custom Budget";
      fBudget.appendChild(oCustom);
    }

    const fUsage = el("filterUsage");
    if (fUsage) {
      fUsage.innerHTML = `<option value="All">All Usages</option>`;
      DATA.USAGES.forEach((u) => {
        const o = document.createElement("option");
        o.value = u.name;
        o.textContent = u.name;
        fUsage.appendChild(o);
      });
    }

    const fRarity = el("filterRarity");
    if (fRarity) {
      fRarity.innerHTML = `<option value="All">All Rarities</option>`;
      DATA.RARITIES.forEach((r) => {
        const o = document.createElement("option");
        o.value = r.name;
        o.textContent = r.name;
        fRarity.appendChild(o);
      });
    }

    const fRank = el("filterRank");
    if (fRank) {
      fRank.innerHTML = `<option value="All">All Ranks</option>`;
      ["SSS", "SS", "S", "A", "B", "C", "D", "E"].forEach((rk) => {
        const o = document.createElement("option");
        o.value = rk;
        o.textContent = `Rank ${rk}`;
        fRank.appendChild(o);
      });
    }
  }

  function applySettings() {
    const s = COL.getSettings();
    document.body.dataset.theme = s.theme || "dark-hardware";
    document.body.classList.toggle("no-anim", !s.animations || !!s.reduceMotion);

    const soundCb = el("settingSound");
    const animCb = el("settingAnimations");
    const redCb = el("settingReduceMotion");
    const themeSel = el("settingTheme");
    if (soundCb) soundCb.checked = !!s.soundEffects;
    if (animCb) animCb.checked = !!s.animations;
    if (redCb) redCb.checked = !!s.reduceMotion;
    if (themeSel) themeSel.value = s.theme || "dark-hardware";
  }

  function updateResultVisibility() {
    const hasBuild = Boolean(state.currentBuild);
    const empty = el("emptyState");
    if (empty) empty.classList.toggle("hidden", hasBuild);
    document.querySelectorAll(".requires-result").forEach((node) => {
      node.classList.toggle("hidden", !hasBuild);
    });
  }

  function updateDashboardPreview() {
    const b = state.currentBuild;
    const prevName = el("dashBuildName");
    const prevBudget = el("dashBudget");
    const prevUsage = el("dashUsage");
    const prevRank = el("dashRank");
    const prevCost = el("dashCost");

    if (!b) {
      if (prevName) prevName.textContent = "No PC Generated Yet";
      if (prevBudget) prevBudget.textContent = "Select RM tier or Random";
      if (prevUsage) prevUsage.textContent = "12 PC Usages Ready";
      if (prevRank) prevRank.textContent = "Rank —";
      if (prevCost) prevCost.textContent = "RM —";
      return;
    }
    if (prevName) prevName.textContent = `${b.name} (${b.id})`;
    if (prevBudget) prevBudget.textContent = `${b.budgetTier.name} (${b.budgetTier.label})`;
    if (prevUsage) prevUsage.textContent = b.intendedUsage;
    if (prevRank) prevRank.textContent = `${b.rarity.name} · Rank ${b.rank}`;
    if (prevCost) prevCost.textContent = GEN.formatRM(b.estimatedCostRM);
  }

  function renderCompatibilityReport(compat) {
    const statusBadge = el("compatBadge");
    const summaryEl = el("compatSummary");
    const listEl = el("compatChecksList");
    if (!compat) return;

    if (statusBadge) {
      statusBadge.textContent = compat.status;
      statusBadge.className = `compat-badge is-${compat.status.toLowerCase()}`;
    }
    if (summaryEl) {
      summaryEl.textContent = `${compat.summary} Est. Load: ~${compat.estimatedWatts}W · Recommended PSU: ${compat.recommendedMinPsu}W+`;
    }
    if (listEl) {
      listEl.innerHTML = "";
      compat.checks.forEach((chk) => {
        const li = document.createElement("li");
        li.className = `compat-row is-${chk.status.toLowerCase()}`;
        const tag = document.createElement("span");
        tag.className = "compat-row-tag";
        tag.textContent = chk.status;
        const area = document.createElement("strong");
        area.textContent = `${chk.area}: `;
        const desc = document.createElement("span");
        desc.textContent = chk.detail;
        li.appendChild(tag);
        li.appendChild(area);
        li.appendChild(desc);
        listEl.appendChild(li);
      });
    }
  }

  function renderBuild() {
    updateResultVisibility();
    updateDashboardPreview();
    const b = state.currentBuild;
    if (!b) return;

    // Header summary
    if (el("resName")) el("resName").textContent = b.name;
    if (el("resId")) el("resId").textContent = `${b.id} · ${b.codename}`;
    if (el("resRarity")) {
      el("resRarity").textContent = b.rarity.name.toUpperCase();
      el("resRarity").style.color = b.rarity.color;
      el("resRarity").style.borderColor = b.rarity.border;
    }
    if (el("resRank")) el("resRank").textContent = `RANK ${b.rank} (${b.rankScore}/100)`;
    if (el("resUsage")) el("resUsage").textContent = `${b.intendedUsage} · ${b.buildType}`;
    if (el("resCost")) el("resCost").textContent = GEN.formatRM(b.estimatedCostRM);
    if (el("resBudgetDiff")) el("resBudgetDiff").textContent = b.budgetDiffText;
    if (el("resThemeLine")) el("resThemeLine").textContent = `${b.colourTheme} · ${b.rgbTheme} · ${b.designStyle}`;
    if (el("resDescription")) el("resDescription").textContent = b.description;
    if (el("resRankExplain")) el("resRankExplain").textContent = b.rankExplanation;

    // Strengths & Limitations
    const strUl = el("resStrengths");
    if (strUl) {
      strUl.innerHTML = "";
      (b.strengths || []).forEach((s) => {
        const li = document.createElement("li");
        li.textContent = s;
        strUl.appendChild(li);
      });
    }
    const limUl = el("resLimitations");
    if (limUl) {
      limUl.innerHTML = "";
      (b.limitations || []).forEach((l) => {
        const li = document.createElement("li");
        li.textContent = l;
        limUl.appendChild(li);
      });
    }

    // 8 Core Hardware Cards
    const setPart = (prefix, title, spec, price, desc) => {
      if (el(`${prefix}Title`)) el(`${prefix}Title`).textContent = title;
      if (el(`${prefix}Spec`)) el(`${prefix}Spec`).textContent = spec;
      if (el(`${prefix}Price`)) el(`${prefix}Price`).textContent = GEN.formatRM(price);
      if (el(`${prefix}Desc`)) el(`${prefix}Desc`).textContent = desc;
    };

    setPart("partCpu", `${b.cpu.brand} ${b.cpu.model}`, `${b.cpu.cores}C / ${b.cpu.threads}T · ${b.cpu.socket} · ${b.cpu.tdp}W TDP · ${b.cpu.tierLabel}`, b.cpu.priceRM, b.cpu.desc);
    setPart("partGpu", `${b.gpu.brand} ${b.gpu.model}`, `${b.gpu.vram} · ${b.gpu.tdp}W · ${b.gpu.lengthMm ? b.gpu.lengthMm + "mm" : "Onboard iGPU"} · ${b.gpu.category}`, b.gpu.priceRM, b.gpu.desc);
    setPart("partMb", `${b.motherboard.brand} ${b.motherboard.model}`, `${b.motherboard.chipset} · ${b.motherboard.socket} · ${b.motherboard.ramGen} · ${b.motherboard.formFactor} · ${b.motherboard.m2Slots}× M.2`, b.motherboard.priceRM, b.motherboard.desc);
    setPart("partRam", `${b.ram.brand} ${b.ram.model}`, `${b.ram.capacityGB}GB ${b.ram.gen} · ${b.ram.config} · ${b.ram.speedClass}`, b.ram.priceRM, b.ram.desc);
    setPart("partStorage", b.storage.primary, `${b.storage.storageType} · Secondary: ${b.storage.secondary} · Total ${b.storage.totalGB}GB`, b.storage.priceRM, b.storage.desc);
    setPart("partPsu", `${b.psu.brand} ${b.psu.model}`, `${b.psu.wattage}W · ${b.psu.efficiency} · ${b.psu.category}`, b.psu.priceRM, b.psu.desc);
    setPart("partCase", `${b.pcCase.brand} ${b.pcCase.model}`, `${b.pcCase.formFactor} · Max GPU ${b.pcCase.maxGpuMm}mm · ${b.pcCase.style}`, b.pcCase.priceRM, b.pcCase.desc);
    setPart("partCooler", `${b.cooler.brand} ${b.cooler.model}`, `${b.cooler.coolerType} · ${b.cooler.coolingKind} · Rated ${b.cooler.maxTdp}W`, b.cooler.priceRM, b.cooler.desc);

    // Peripherals Grid
    const pGrid = el("peripheralsGrid");
    if (pGrid && b.peripherals) {
      pGrid.innerHTML = "";
      const entries = [
        ["Case Fans", b.peripherals.caseFans],
        ["Monitor", b.peripherals.monitor],
        ["Keyboard", b.peripherals.keyboard],
        ["Mouse", b.peripherals.mouse],
        ["Headset / Audio", b.peripherals.headset],
        ["Mousepad", b.peripherals.mousepad],
        ["Speakers", b.peripherals.speakers],
        ["Controller", b.peripherals.controller],
        ["Webcam", b.peripherals.webcam],
      ];
      entries.forEach(([label, val]) => {
        const div = document.createElement("div");
        div.className = "periph-item";
        div.innerHTML = `<span class="periph-label"></span><span class="periph-val"></span>`;
        div.querySelector(".periph-label").textContent = label;
        div.querySelector(".periph-val").textContent = val;
        pGrid.appendChild(div);
      });
    }

    // Compatibility Report
    renderCompatibilityReport(b.compatibility);

    // Sync customization controls
    if (el("mainColourSelect")) el("mainColourSelect").value = b.mainColour || DATA.COLOURS[0];
    if (el("secondaryColourSelect")) el("secondaryColourSelect").value = b.secondaryColour || DATA.COLOURS[1];
    if (el("rgbThemeSelect")) el("rgbThemeSelect").value = b.rgbTheme || DATA.RGB_THEMES[0];
    if (el("designStyleSelect")) el("designStyleSelect").value = b.designStyle || DATA.DESIGN_STYLES[0];

    // Artwork & AI prompt
    const savedArt = COL.getUpload(b.id);
    if (savedArt && savedArt.src) {
      state.artSrc = savedArt.src;
      state.artMode = savedArt.source || "upload";
    } else if (state.artMode !== "ai") {
      state.artSrc = IMG.DEFAULT_PLACEHOLDER;
      state.artMode = "placeholder";
    }
    updateArtworkDisplay();
  }

  function updateArtworkDisplay() {
    const imgEl = el("pcArtImg");
    const badge = el("artStatusBadge");
    const promptBox = el("aiPromptBox");
    if (imgEl) imgEl.src = state.artSrc || IMG.DEFAULT_PLACEHOLDER;
    if (badge) {
      badge.textContent =
        state.artMode === "ai" ? "AI PIXEL ART"
          : state.artMode === "upload" ? "CUSTOM UPLOAD"
            : "PIXEL PLACEHOLDER";
    }
    if (promptBox) promptBox.value = IMG.buildPrompt(state.currentBuild);
  }

  function readGeneratorOptions() {
    const budgetId = el("budgetSelect") ? el("budgetSelect").value : "random";
    const usage = el("usageSelect") ? el("usageSelect").value : "Random";
    const cMinRaw = el("customMinInput") ? el("customMinInput").value.trim() : "";
    const cMaxRaw = el("customMaxInput") ? el("customMaxInput").value.trim() : "";
    const opts = { budgetId, usage };
    if (cMinRaw !== "" || cMaxRaw !== "") {
      opts.customMin = cMinRaw !== "" ? Number(cMinRaw) : 1000;
      opts.customMax = cMaxRaw !== "" ? Number(cMaxRaw) : Math.max(opts.customMin + 2000, 3000);
    }
    return opts;
  }

  function handleGenerate(ignoreLocks) {
    playClickTone();
    showErrorBanner("");
    const opts = readGeneratorOptions();
    const locks = ignoreLocks ? {} : state.locks;
    const res = GEN.generatePC(opts, locks, state.currentBuild);
    if (!res.ok) {
      showErrorBanner(res.error);
      showToast(res.error, true);
      return false;
    }
    state.currentBuild = res.build;
    state.artSrc = IMG.DEFAULT_PLACEHOLDER;
    state.artMode = "placeholder";
    COL.pushRecent(res.build);
    renderBuild();
    renderRecent();
    if (state.compareIncludeCurrent) renderComparison();
    showToast(`Generated ${res.build.name} (${GEN.formatRM(res.build.estimatedCostRM)})!`);
    return true;
  }

  function handleRerollPart(partKey) {
    if (!state.currentBuild) {
      showToast("Generate a PC build first.", true);
      return;
    }
    playClickTone();
    const res = GEN.rerollComponent(state.currentBuild, partKey);
    if (!res.ok) {
      showToast(res.error, true);
      return;
    }
    state.currentBuild = res.build;
    renderBuild();
    if (state.compareIncludeCurrent) renderComparison();
    showToast(`Rerolled ${partKey.toUpperCase()} — compatibility re-verified.`);
  }

  function handleResetBuild() {
    playClickTone();
    showErrorBanner("");
    state.currentBuild = null;
    state.artSrc = IMG.DEFAULT_PLACEHOLDER;
    state.artMode = "placeholder";
    Object.keys(state.locks).forEach((k) => { state.locks[k] = false; });
    document.querySelectorAll("[data-lock-part]").forEach((cb) => { cb.checked = false; });
    if (el("customMinInput")) el("customMinInput").value = "";
    if (el("customMaxInput")) el("customMaxInput").value = "";
    updateResultVisibility();
    updateDashboardPreview();
    showToast("Current PC build reset.");
  }

  function handleCopyBuild() {
    const b = state.currentBuild;
    if (!b) return;
    const text = [
      `=== PC RNG BUILD: ${b.name} (${b.id}) ===`,
      `Usage: ${b.intendedUsage} | Budget Tier: ${b.budgetTier.name} (${b.budgetTier.label})`,
      `Estimated Total: ${GEN.formatRM(b.estimatedCostRM)} | Rank ${b.rank} (${b.rarity.name}) | Compatibility: ${b.compatibility.status}`,
      `CPU: ${b.cpu.brand} ${b.cpu.model} (${b.cpu.cores}C/${b.cpu.threads}T, ${b.cpu.socket}) — ${GEN.formatRM(b.cpu.priceRM)}`,
      `GPU: ${b.gpu.brand} ${b.gpu.model} (${b.gpu.vram}) — ${GEN.formatRM(b.gpu.priceRM)}`,
      `Motherboard: ${b.motherboard.brand} ${b.motherboard.model} (${b.motherboard.chipset}, ${b.motherboard.formFactor}) — ${GEN.formatRM(b.motherboard.priceRM)}`,
      `RAM: ${b.ram.brand} ${b.ram.model} (${b.ram.capacityGB}GB ${b.ram.gen} ${b.ram.speedClass}) — ${GEN.formatRM(b.ram.priceRM)}`,
      `Storage: ${b.storage.primary}${b.storage.secondary !== "None" ? " + " + b.storage.secondary : ""} — ${GEN.formatRM(b.storage.priceRM)}`,
      `PSU: ${b.psu.brand} ${b.psu.model} (${b.psu.wattage}W ${b.psu.efficiency}) — ${GEN.formatRM(b.psu.priceRM)}`,
      `Case: ${b.pcCase.brand} ${b.pcCase.model} (${b.pcCase.formFactor}) — ${GEN.formatRM(b.pcCase.priceRM)}`,
      `Cooling: ${b.cooler.brand} ${b.cooler.model} (${b.cooler.coolerType}) — ${GEN.formatRM(b.cooler.priceRM)}`,
      `Theme: ${b.colourTheme} · ${b.rgbTheme} · ${b.designStyle}`,
      `Note: ${DATA.DISCLAIMER}`,
    ].join("\n");

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast("PC build summary copied!"))
        .catch(() => showToast("Could not access clipboard.", true));
    } else {
      showToast("Clipboard API unavailable in this browser.", true);
    }
  }

  function renderRecent() {
    const list = el("recentBuildsList");
    if (!list) return;
    const recent = COL.getRecent();
    list.innerHTML = "";
    if (!recent.length) {
      list.innerHTML = `<p class="muted-note">No recent PC builds yet. Click <strong>GENERATE PC</strong> to create your first rig.</p>`;
      return;
    }
    recent.forEach((b) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "recent-pill";
      card.innerHTML = `<span class="recent-name"></span><span class="recent-meta"></span>`;
      card.querySelector(".recent-name").textContent = `${b.name} · Rank ${b.rank}`;
      card.querySelector(".recent-meta").textContent = `${GEN.formatRM(b.estimatedCostRM)} · ${b.intendedUsage}`;
      card.addEventListener("click", () => {
        state.currentBuild = b;
        state.artMode = "placeholder";
        renderBuild();
        scrollToSection("generatorSection");
        showToast(`Loaded recent build: ${b.name}`);
      });
      list.appendChild(card);
    });
  }

  function renderCollection() {
    const grid = el("collectionGrid");
    const countEl = el("collectionCount");
    const dashCount = el("dashSavedCount");
    const allSaved = COL.getCollection();
    if (dashCount) dashCount.textContent = String(allSaved.length);

    if (!grid) return;
    const items = COL.queryCollection({
      search: el("collectionSearch") ? el("collectionSearch").value : "",
      budget: el("filterBudget") ? el("filterBudget").value : "All",
      usage: el("filterUsage") ? el("filterUsage").value : "All",
      rarity: el("filterRarity") ? el("filterRarity").value : "All",
      rank: el("filterRank") ? el("filterRank").value : "All",
      sort: el("sortCollection") ? el("sortCollection").value : "newest",
    });

    if (countEl) countEl.textContent = `${items.length} / ${allSaved.length} saved build(s)`;
    grid.innerHTML = "";

    if (!items.length) {
      grid.innerHTML = `<p class="muted-note">No saved PC builds match the current filters. Generate a PC and click <strong>SAVE BUILD</strong>.</p>`;
      return;
    }

    items.forEach((b) => {
      const card = document.createElement("article");
      card.className = "saved-card";
      const inCompare = state.compareIds.includes(b.id);

      const header = document.createElement("div");
      header.className = "saved-card-head";
      const title = document.createElement("h4");
      title.textContent = b.name;
      const badge = document.createElement("span");
      badge.className = "rank-pill";
      badge.textContent = `${b.rarity.name} · ${b.rank}`;
      badge.style.borderColor = b.rarity.border;
      badge.style.color = b.rarity.color;
      header.appendChild(title);
      header.appendChild(badge);

      const meta = document.createElement("p");
      meta.className = "saved-meta";
      meta.textContent = `${GEN.formatRM(b.estimatedCostRM)} · ${b.intendedUsage} · ${b.compatibility.status}`;

      const specs = document.createElement("p");
      specs.className = "saved-specs";
      specs.textContent = `${b.cpu.model} · ${b.gpu.model} · ${b.ram.capacityGB}GB ${b.ram.gen}`;

      const actions = document.createElement("div");
      actions.className = "saved-actions";

      const viewBtn = document.createElement("button");
      viewBtn.type = "button";
      viewBtn.className = "btn btn-sm btn-primary";
      viewBtn.textContent = "LOAD";
      viewBtn.addEventListener("click", () => {
        state.currentBuild = b;
        state.artMode = "placeholder";
        renderBuild();
        scrollToSection("generatorSection");
        showToast(`Loaded ${b.name}`);
      });

      const cmpBtn = document.createElement("button");
      cmpBtn.type = "button";
      cmpBtn.className = inCompare ? "btn btn-sm btn-accent" : "btn btn-sm btn-secondary";
      cmpBtn.textContent = inCompare ? "IN COMPARE ✓" : "+ COMPARE";
      cmpBtn.addEventListener("click", () => {
        if (state.compareIds.includes(b.id)) {
          state.compareIds = state.compareIds.filter((id) => id !== b.id);
        } else {
          state.compareIds.push(b.id);
        }
        renderCollection();
        renderComparison();
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-sm btn-danger";
      delBtn.textContent = "DELETE";
      delBtn.addEventListener("click", () => {
        COL.deleteBuild(b.id);
        state.compareIds = state.compareIds.filter((id) => id !== b.id);
        renderCollection();
        renderComparison();
        showToast(`Deleted ${b.name}`);
      });

      actions.appendChild(viewBtn);
      actions.appendChild(cmpBtn);
      actions.appendChild(delBtn);

      card.appendChild(header);
      card.appendChild(meta);
      card.appendChild(specs);
      card.appendChild(actions);
      grid.appendChild(card);
    });
  }

  function renderComparison() {
    const host = el("comparisonTableWrap");
    const status = el("comparisonStatus");
    if (!host) return;

    const saved = COL.getCollection();
    const builds = [];
    if (state.compareIncludeCurrent && state.currentBuild) {
      builds.push(state.currentBuild);
    }
    state.compareIds.forEach((id) => {
      const found = saved.find((x) => x.id === id);
      if (found && !builds.some((b) => b.id === found.id)) builds.push(found);
    });

    if (status) {
      status.textContent = `Selected for comparison: ${builds.length} build(s) (select 2 or more from PC Collection or include Current Build).`;
    }

    const report = GEN.compareBuilds(builds);
    if (!report) {
      host.innerHTML = `<p class="muted-note">Select at least <strong>2 PC builds</strong> (click <strong>+ COMPARE</strong> on saved builds or toggle <strong>Include Current Build</strong>) to compare them side-by-side.</p>`;
      return;
    }

    let html = `<div class="table-scroll"><table class="compare-table"><thead><tr><th>SPECIFICATION</th>`;
    report.builds.forEach((b) => {
      html += `<th>${b.name.replace(/[<>&]/g, "")}<br/><span class="th-sub">${b.id}</span></th>`;
    });
    html += `</tr></thead><tbody>`;
    report.rows.forEach((r) => {
      html += `<tr><td class="row-label">${r.label}</td>`;
      r.vals.forEach((v) => {
        html += `<td>${String(v).replace(/[<>&]/g, "")}</td>`;
      });
      html += `</tr>`;
    });
    html += `</tbody></table></div>`;
    html += `<div class="compare-highlights"><strong>STRENGTH HIGHLIGHTS:</strong><ul>`;
    report.highlights.forEach((h) => {
      html += `<li>${h.replace(/[<>&]/g, "")}</li>`;
    });
    html += `</ul><p class="muted-note">${report.note}</p></div>`;
    host.innerHTML = html;
  }

  function updateUploadQuotaUI() {
    const q = el("uploadQuotaNote");
    if (q) q.textContent = `Stored uploads: ${COL.getUploadCount()} / ${COL.MAX_UPLOADS} (FIFO, compressed ≤ 420px JPEG)`;
  }

  function updateCooldownUI() {
    const remMs = IMG.getCooldownRemainingMs();
    const note = el("aiCooldownNote");
    const genBtn = el("genAiImageBtn");
    const regenBtn = el("regenAiImageBtn");
    if (remMs > 0) {
      const sec = Math.ceil(remMs / 1000);
      if (note) note.textContent = `Pollinations.ai free-tier cooldown: ${sec}s remaining.`;
      if (genBtn) genBtn.disabled = true;
      if (regenBtn) regenBtn.disabled = true;
    } else {
      if (note) note.textContent = "Pollinations.ai Classic free tier ready (no API key, ~45s cooldown per request).";
      if (genBtn) genBtn.disabled = false;
      if (regenBtn) regenBtn.disabled = false;
    }
  }

  function startCooldownTicker() {
    updateCooldownUI();
    if (state.cooldownTimer) clearInterval(state.cooldownTimer);
    state.cooldownTimer = setInterval(updateCooldownUI, 1000);
  }

  async function handleAiGenerate() {
    if (!state.currentBuild) {
      showToast("Generate a PC build first.", true);
      return;
    }
    const status = el("aiStatusMsg");
    if (status) status.textContent = "Generating pixel-art PC build via Pollinations.ai Classic...";
    const res = await IMG.generateAiImage(state.currentBuild);
    updateCooldownUI();
    if (!res.ok) {
      if (status) status.textContent = res.message;
      showToast(res.message, true);
      return;
    }
    state.artSrc = res.url;
    state.artMode = "ai";
    updateArtworkDisplay();
    if (status) status.textContent = "AI pixel-art generated! (Tip: For guaranteed offline PNG export, upload local artwork if browser blocks remote CORS.)";
    showToast("AI pixel-art PC generated!");
  }

  async function handlePngExport(cardType) {
    if (!state.currentBuild) {
      showToast("Generate a PC build before exporting PNG.", true);
      return;
    }
    const res = await EXP.exportCardPng(cardType, state.currentBuild, state.artSrc);
    if (!res.ok) {
      showToast(res.message, true);
      return;
    }
    showToast(`Exported ${res.filename}!`);
  }

  function bindEvents() {
    // Navigation buttons
    document.querySelectorAll(".nav-link[data-target]").forEach((btn) => {
      btn.addEventListener("click", () => scrollToSection(btn.dataset.target));
    });
    const navToggle = el("navToggleBtn");
    if (navToggle) {
      navToggle.addEventListener("click", () => {
        const nav = el("navLinks");
        if (!nav) return;
        const open = nav.classList.toggle("is-open");
        navToggle.setAttribute("aria-expanded", String(open));
      });
    }

    // Dashboard shortcuts
    if (el("dashGenerateBtn")) {
      el("dashGenerateBtn").addEventListener("click", () => {
        scrollToSection("generatorSection");
        handleGenerate(false);
      });
    }
    if (el("dashCollectionBtn")) {
      el("dashCollectionBtn").addEventListener("click", () => scrollToSection("collectionSection"));
    }

    // Main Generator buttons
    if (el("generatePcBtn")) el("generatePcBtn").addEventListener("click", () => handleGenerate(false));
    if (el("generateAgainBtn")) el("generateAgainBtn").addEventListener("click", () => handleGenerate(false));
    if (el("randomizeAllBtn")) el("randomizeAllBtn").addEventListener("click", () => handleGenerate(true));
    if (el("resetBuildBtn")) el("resetBuildBtn").addEventListener("click", handleResetBuild);
    if (el("copyBuildBtn")) el("copyBuildBtn").addEventListener("click", handleCopyBuild);
    if (el("saveBuildBtn")) {
      el("saveBuildBtn").addEventListener("click", () => {
        if (!state.currentBuild) return;
        const r = COL.saveBuild(state.currentBuild);
        if (r.ok) {
          renderCollection();
          showToast(`Saved ${state.currentBuild.name} to PC Collection!`);
        } else if (r.reason === "duplicate") {
          showToast("This PC build is already saved in your collection.");
        } else {
          showToast("Could not save build (storage full).", true);
        }
      });
    }
    if (el("checkCompatBtn")) {
      el("checkCompatBtn").addEventListener("click", () => {
        if (!state.currentBuild) return;
        state.currentBuild.compatibility = CMP.validateBuild(state.currentBuild);
        renderCompatibilityReport(state.currentBuild.compatibility);
        showToast(`Compatibility check: ${state.currentBuild.compatibility.status}`);
      });
    }

    // Per-component reroll buttons
    document.querySelectorAll("[data-reroll-part]").forEach((btn) => {
      btn.addEventListener("click", () => handleRerollPart(btn.dataset.rerollPart));
    });

    // Lock checkboxes
    document.querySelectorAll("[data-lock-part]").forEach((cb) => {
      cb.addEventListener("change", () => {
        state.locks[cb.dataset.lockPart] = !!cb.checked;
      });
    });

    // Customization preset & apply
    if (el("stylePresetSelect")) {
      el("stylePresetSelect").addEventListener("change", () => {
        const idx = Number(el("stylePresetSelect").value);
        const preset = DATA.STYLE_PRESETS[idx];
        if (!preset) return;
        if (el("mainColourSelect")) el("mainColourSelect").value = preset.mainColour;
        if (el("secondaryColourSelect")) el("secondaryColourSelect").value = preset.secondaryColour;
        if (el("rgbThemeSelect")) el("rgbThemeSelect").value = preset.rgbTheme;
        if (el("designStyleSelect")) el("designStyleSelect").value = preset.designStyle;
      });
    }
    if (el("applyCustomBtn")) {
      el("applyCustomBtn").addEventListener("click", () => {
        if (!state.currentBuild) {
          showToast("Generate a PC build first.", true);
          return;
        }
        state.currentBuild = GEN.applyCustomization(state.currentBuild, {
          mainColour: el("mainColourSelect").value,
          secondaryColour: el("secondaryColourSelect").value,
          rgbTheme: el("rgbThemeSelect").value,
          designStyle: el("designStyleSelect").value,
        });
        renderBuild();
        showToast("Applied visual customization without changing hardware!");
      });
    }

    // AI Image & Upload Controls
    if (el("genAiImageBtn")) el("genAiImageBtn").addEventListener("click", handleAiGenerate);
    if (el("regenAiImageBtn")) el("regenAiImageBtn").addEventListener("click", handleAiGenerate);
    if (el("copyPromptBtn")) {
      el("copyPromptBtn").addEventListener("click", () => {
        const text = IMG.buildPrompt(state.currentBuild);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(() => showToast("AI pixel-art prompt copied!"))
            .catch(() => showToast("Clipboard unavailable.", true));
        }
      });
    }
    if (el("uploadArtInput")) {
      el("uploadArtInput").addEventListener("change", async (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file || !state.currentBuild) return;
        const res = await IMG.compressUploadedFile(file);
        e.target.value = "";
        if (!res.ok) {
          showToast(res.error, true);
          return;
        }
        COL.saveUpload(state.currentBuild.id, { src: res.src, source: "upload" });
        state.artSrc = res.src;
        state.artMode = "upload";
        updateArtworkDisplay();
        updateUploadQuotaUI();
        showToast("Uploaded custom PC setup image!");
      });
    }
    if (el("restoreArtBtn")) {
      el("restoreArtBtn").addEventListener("click", () => {
        if (state.currentBuild) COL.removeUpload(state.currentBuild.id);
        state.artSrc = IMG.DEFAULT_PLACEHOLDER;
        state.artMode = "placeholder";
        updateArtworkDisplay();
        updateUploadQuotaUI();
        showToast("Restored default pixel-art PC placeholder.");
      });
    }

    // 3 PNG Export buttons + PDF Print
    if (el("exportBuildPngBtn")) el("exportBuildPngBtn").addEventListener("click", () => handlePngExport("build"));
    if (el("exportSpecPngBtn")) el("exportSpecPngBtn").addEventListener("click", () => handlePngExport("spec"));
    if (el("exportSetupPngBtn")) el("exportSetupPngBtn").addEventListener("click", () => handlePngExport("setup"));
    if (el("exportPdfBtn")) el("exportPdfBtn").addEventListener("click", () => EXP.printPdf());

    // Collection Filters, Search, Clear, JSON Export/Import
    ["collectionSearch", "filterBudget", "filterUsage", "filterRarity", "filterRank", "sortCollection"].forEach((id) => {
      const node = el(id);
      if (node) node.addEventListener(id === "collectionSearch" ? "input" : "change", renderCollection);
    });
    if (el("clearCollectionBtn")) {
      el("clearCollectionBtn").addEventListener("click", () => {
        if (!COL.getCollection().length) return;
        if (typeof window.confirm === "function" && !window.confirm("Delete all saved PC builds in PC RNG? Other RNGHub generators are unaffected.")) return;
        COL.clearCollection();
        state.compareIds = [];
        renderCollection();
        renderComparison();
        showToast("Cleared PC Collection.");
      });
    }
    if (el("exportJsonBtn")) {
      el("exportJsonBtn").addEventListener("click", () => {
        const json = COL.exportJson();
        const blob = new Blob([json], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "pcRNG-collection-backup.json";
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        showToast("Exported PC RNG JSON backup!");
      });
    }
    if (el("importJsonInput")) {
      el("importJsonInput").addEventListener("change", (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          const res = COL.importJson(reader.result);
          e.target.value = "";
          if (!res.ok) {
            showToast(res.error, true);
            return;
          }
          renderCollection();
          showToast(`Imported ${res.added} PC build(s) (total: ${res.total}).`);
        };
        reader.readAsText(file);
      });
    }

    // Comparison Controls
    if (el("compareCurrentToggle")) {
      el("compareCurrentToggle").addEventListener("change", (e) => {
        state.compareIncludeCurrent = !!e.target.checked;
        renderComparison();
      });
    }
    if (el("clearCompareBtn")) {
      el("clearCompareBtn").addEventListener("click", () => {
        state.compareIds = [];
        state.compareIncludeCurrent = false;
        if (el("compareCurrentToggle")) el("compareCurrentToggle").checked = false;
        renderCollection();
        renderComparison();
        showToast("Cleared comparison list.");
      });
    }

    // Settings
    const saveSettingsNow = () => {
      COL.saveSettings({
        soundEffects: el("settingSound") ? el("settingSound").checked : true,
        animations: el("settingAnimations") ? el("settingAnimations").checked : true,
        reduceMotion: el("settingReduceMotion") ? el("settingReduceMotion").checked : false,
        theme: el("settingTheme") ? el("settingTheme").value : "dark-hardware",
      });
      applySettings();
    };
    ["settingSound", "settingAnimations", "settingReduceMotion", "settingTheme"].forEach((id) => {
      const node = el(id);
      if (node) node.addEventListener("change", saveSettingsNow);
    });
    if (el("restoreSettingsBtn")) {
      el("restoreSettingsBtn").addEventListener("click", () => {
        COL.resetSettings();
        applySettings();
        showToast("Restored default PC RNG settings.");
      });
    }
    if (el("clearAllDataBtn")) {
      el("clearAllDataBtn").addEventListener("click", () => {
        if (typeof window.confirm === "function" && !window.confirm("Clear ALL PC RNG LocalStorage data (saved builds, recents, uploads, settings)? Other RNGHub generators remain untouched.")) return;
        COL.clearAllPcData();
        state.compareIds = [];
        state.compareIncludeCurrent = false;
        handleResetBuild();
        applySettings();
        renderRecent();
        renderCollection();
        renderComparison();
        updateUploadQuotaUI();
        updateCooldownUI();
        showToast("Cleared all pcRNG_* local data.");
      });
    }
  }

  function init() {
    populateDropdowns();
    applySettings();
    bindEvents();
    updateResultVisibility();
    updateDashboardPreview();
    renderRecent();
    renderCollection();
    renderComparison();
    updateUploadQuotaUI();
    startCooldownTicker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.PcApp = {
    state,
    init,
    handleGenerate,
    handleRerollPart,
    handleResetBuild,
    renderBuild,
    renderCollection,
    renderComparison,
  };
})(window, document);
