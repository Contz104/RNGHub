/**
 * GUN RNG — Main Galactic Armory & Fictional Equipment UI Controller
 * Coordinates all 10 navigation sections, locks, section rerolls, Energy/Ability
 * generators, Evolution, Cosmetic Skins, Equipment Sets, Comparison, 3-Slot
 * Loadouts, editable 4-tab Galactic Armory, AI Art & PNG/PDF exports.
 */
(function (window, document) {
  "use strict";

  const DATA = window.GunData;
  const STORE = window.GunStorage;
  const GEN = window.GunGenerator;
  const CMP = window.GunComparison;
  const ARM = window.GunArmory;
  const IMG = window.GunImageGenerator;
  const EXP = window.GunExport;

  const state = {
    currentEq: null,
    currentEnergy: null,
    currentAbility: null,
    currentEvolution: null,
    currentCustom: null,
    currentSet: null,
    currentLoadout: null,
    currentArtSrc: IMG.DEFAULT_PLACEHOLDER,
    currentArtMode: "placeholder",
    activeTab: "equipment",
    compareA: null,
    compareB: null,
    editingTarget: null,
    settings: STORE.getSettings(),
    cooldownTimer: null,
  };

  function el(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showStatus(msg, tone) {
    const box = el("statusMessage");
    if (!box) return;
    box.textContent = msg;
    box.className = `status-banner no-print visible tone-${tone || "info"}`;
  }

  function copyText(text, successMsg) {
    const str = String(text || "");
    if (window.navigator && window.navigator.clipboard && window.navigator.clipboard.writeText) {
      window.navigator.clipboard
        .writeText(str)
        .then(() => showStatus(successMsg || "Copied to clipboard!", "success"))
        .catch(() => fallbackCopy(str, successMsg));
    } else {
      fallbackCopy(str, successMsg);
    }
  }

  function fallbackCopy(str, successMsg) {
    try {
      const ta = document.createElement("textarea");
      ta.value = str;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showStatus(successMsg || "Copied to clipboard!", "success");
    } catch (_err) {
      showStatus("Unable to copy automatically.", "warn");
    }
  }

  function kvRow(label, value) {
    return `<div class="kv-row"><span class="kv-label">${escapeHtml(label)}</span><span class="kv-val">${escapeHtml(value)}</span></div>`;
  }

  function tileCell(label, value) {
    return `<div class="tele-tile"><span class="kv-label">${escapeHtml(label)}</span><div class="kv-val">${escapeHtml(value)}</div></div>`;
  }

  function updateDashboardCounts() {
    const c = STORE.getTotalCounts();
    el("dashEqCount").textContent = String(c.equipment);
    el("dashEvoCount").textContent = String(c.evolutions);
    el("dashCustomCount").textContent = String(c.customs);
    el("dashSetCount").textContent = String(c.sets);
  }

  function populateDropdowns() {
    const groups = ["Light Equipment", "Medium Equipment", "Heavy Equipment", "Special Equipment"];
    const catOpts =
      groups.map((g) => `<option value="${escapeHtml(g)}">[Class] ${escapeHtml(g)}</option>`).join("") +
      DATA.CATEGORIES.map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join("");
    const enOpts = DATA.ENERGIES.map((e) => `<option value="${escapeHtml(e.name)}">${escapeHtml(e.name)}</option>`).join("");
    const abOpts = DATA.ABILITY_CATEGORIES.map((a) => `<option value="${escapeHtml(a.name)}">${escapeHtml(a.name)}</option>`).join("");
    const rarOpts = DATA.RARITIES.map((r) => `<option value="${escapeHtml(r.name)}">${escapeHtml(r.name)}</option>`).join("");
    const rkOpts = DATA.RANKS.map((rk) => `<option value="${escapeHtml(rk.name)}">${escapeHtml(rk.name)}</option>`).join("");

    el("categoryFilter").innerHTML = '<option value="Any">Any Category (17 Types)</option>' + catOpts;
    el("categoryFilter").value = state.settings.categoryFilter || "Any";

    el("energyFilter").innerHTML = '<option value="Any">Any Energy (14 Types)</option>' + enOpts;
    el("energyFilter").value = state.settings.energyFilter || "Any";

    el("standaloneEnergyFilter").innerHTML = '<option value="Any">Any Energy Type</option>' + enOpts;
    el("abilityCategoryFilter").innerHTML = '<option value="Any">Any Ability Category (10)</option>' + abOpts;

    el("armCategoryFilter").innerHTML = '<option value="All">All Categories</option>' + catOpts;
    el("armRarityFilter").innerHTML = '<option value="All">All Rarities</option>' + rarOpts;
    el("armRankFilter").innerHTML = '<option value="All">All Ranks</option>' + rkOpts;
    el("armEnergyFilter").innerHTML = '<option value="All">All Energies</option>' + enOpts;

    el("batchCount").value = String(state.settings.batchCount || 3);
    el("setSizeSelect").value = state.settings.setSize || "medium";
    state.activeTab = state.settings.armoryTab || "equipment";

    const lockMap = {
      lockCategory: "category",
      lockManufacturer: "manufacturer",
      lockEnergy: "energy",
      lockRarity: "rarity",
      lockRank: "rank",
      lockTheme: "theme",
    };
    Object.entries(lockMap).forEach(([id, key]) => {
      const cb = el(id);
      if (cb) cb.checked = Boolean(state.settings.locks && state.settings.locks[key]);
    });
  }

  function readSettingsFromUI() {
    const locks = {
      category: Boolean(el("lockCategory").checked),
      manufacturer: Boolean(el("lockManufacturer").checked),
      energy: Boolean(el("lockEnergy").checked),
      rarity: Boolean(el("lockRarity").checked),
      rank: Boolean(el("lockRank").checked),
      theme: Boolean(el("lockTheme").checked),
    };
    state.settings = {
      categoryFilter: el("categoryFilter").value || "Any",
      energyFilter: el("energyFilter").value || "Any",
      batchCount: Number(el("batchCount").value || 3),
      setSize: el("setSizeSelect").value || "medium",
      armoryTab: state.activeTab || "equipment",
      locks,
    };
    STORE.saveSettings(state.settings);
    return state.settings;
  }

  function updateUploadQuotaUI() {
    el("uploadQuotaText").textContent = `${STORE.getUploadCount()} / ${STORE.MAX_UPLOADS}`;
  }

  function setDisplayedArt(src, mode, statusMsg) {
    state.currentArtSrc = src || IMG.DEFAULT_PLACEHOLDER;
    state.currentArtMode = mode || "placeholder";
    el("eqArtImg").src = state.currentArtSrc;
    const labels = { placeholder: "PLACEHOLDER", ai: "AI PIXEL ART", uploaded: "LOCAL UPLOAD" };
    el("artModeBadge").textContent = labels[state.currentArtMode] || "PLACEHOLDER";
    if (statusMsg) el("artStatusText").textContent = statusMsg;

    const hasSaved = Boolean(state.currentEq && STORE.getUpload(state.currentEq.id));
    el("btnRemoveUpload").classList.toggle("hidden", !hasSaved);
    renderEquipmentCardPreview();
  }

  function syncArtPrompt(preserveArt) {
    const mode = el("aiSubjectSelect").value || "equipment";
    el("artPromptText").value = IMG.buildPrompt(state.currentEq, state.currentCustom, state.currentSet, mode);
    el("corsFallbackBox").classList.add("hidden");

    const saved = mode === "equipment" && state.currentEq ? STORE.getUpload(state.currentEq.id) : null;
    if (saved && saved.src) {
      setDisplayedArt(saved.src, "uploaded", "Loaded saved local equipment artwork.");
    } else if (!preserveArt) {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Showing default pixel-art energy prop placeholder.");
    }
    updateUploadQuotaUI();
  }

  
  function revealMainResults() {
    const empty = el("emptyState");
    if (empty) empty.classList.add("hidden");
    document.querySelectorAll(".requires-result").forEach((node) => node.classList.remove("hidden"));
  }

  function openDrawerFor(nodeOrId) {
    const target = typeof nodeOrId === "string" ? el(nodeOrId) : nodeOrId;
    if (!target) return;
    let cur = target;
    while (cur && cur !== document.body) {
      if (cur.tagName === "DETAILS") cur.open = true;
      cur = cur.parentElement;
    }
  }

  function bindDrawerLinks() {
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", () => {
        const id = a.getAttribute("href").slice(1);
        if (id) openDrawerFor(id);
      });
    });
  }

  function renderEquipment(eq, opts) {
    revealMainResults();
    if (!eq) return;
    const preserveArt = Boolean(opts && opts.preserveArt);
    state.currentEq = eq;
    STORE.saveCurrentEquipment(eq);

    const rar = eq.rarity;
    const rnk = eq.rank;
    el("equipmentSection").style.setProperty("--rarity-border", rar.border || rar.color);

    el("eqTitleHeading").textContent = eq.name;
    el("eqSubtitle").textContent = `${eq.equipmentType} — ${eq.classification} (${eq.manufacturer})`;

    const rBadge = el("rarityBadge");
    rBadge.textContent = rar.name.toUpperCase();
    rBadge.style.color = rar.color;
    rBadge.style.borderColor = rar.border || rar.color;
    rBadge.style.backgroundColor = rar.badgeBg || "#1A1228";

    const rkBadge = el("rankBadge");
    rkBadge.textContent = rnk.name.toUpperCase();
    rkBadge.style.color = rnk.color || "#F5D76E";

    const eBadge = el("energyBadge");
    eBadge.textContent = eq.energyType.toUpperCase();
    eBadge.style.color = eq.energyColor;
    eBadge.style.borderColor = eq.energyColor;

    el("groupBadge").textContent = eq.categoryGroup.toUpperCase();
    el("eqIdBadge").textContent = eq.id;

    // 6 Fictional RPG Attributes
    el("attrBarsGrid").innerHTML =
      GEN.ATTR_DEFS.map((def) => {
        const val = Number(eq.attributes[def.key] || 0);
        const pct = Math.max(0, Math.min(100, Math.round((val / def.max) * 100)));
        return `
          <div class="stat-row">
            <div class="stat-meta">
              <span>${escapeHtml(def.label)}</span>
              <strong style="color:${escapeHtml(eq.energyColor)}">${val} <small>/${def.max}</small></strong>
            </div>
            <div class="stat-track">
              <div class="stat-fill" style="width:${pct}%;background:${escapeHtml(eq.energyColor)}"></div>
            </div>
          </div>
        `;
      }).join("") +
      `<div class="stat-row"><div class="stat-meta"><span>Range Class</span><strong>${escapeHtml(eq.attributes.rangeClass)}</strong></div><div class="stat-track"><div class="stat-fill" style="width:76%;background:${escapeHtml(rar.color)}"></div></div></div>`;

    el("eqIdentityBody").innerHTML = [
      kvRow("Equipment Name & ID", `${eq.name} (${eq.id})`),
      kvRow("Equipment Type & Class", `${eq.equipmentType} · ${eq.categoryGroup}`),
      kvRow("Creator / Foundry", eq.manufacturer),
      kvRow("Classification", eq.classification),
      kvRow("Energy & Element", `${eq.energyType} · ${eq.technologyLevel}`),
      kvRow("Design Theme & Colours", `${eq.designTheme} (${eq.mainColour} / ${eq.secondaryColour})`),
      kvRow("Appearance", eq.appearanceDescription),
      kvRow("Origin Story", eq.originStory),
      kvRow("Lore", eq.loreDescription),
    ].join("");

    el("eqTraitsBody").innerHTML = [
      kvRow("Fictional Ability", `${eq.ability.name} [${eq.ability.category} · ${eq.ability.cooldownCategory}] — ${eq.ability.rpgEffect}`),
      kvRow("Ability Visual", eq.ability.visualEffect),
      kvRow("Special Features", (eq.specialFeatures || []).join(" · ")),
      kvRow("Strengths", eq.strengths),
      kvRow("Weaknesses", eq.weaknesses),
      kvRow("Limitations", eq.limitations),
    ].join("");

    syncArtPrompt(preserveArt);
    renderEquipmentCardPreview();
  }

  function renderEquipmentCardPreview() {
    const host = el("eqCardPreview");
    const eq = state.currentEq;
    if (!host || !eq) return;

    const statsHtml = GEN.ATTR_DEFS.map((d) => {
      const v = Number(eq.attributes[d.key] || 0);
      const pct = Math.round((v / d.max) * 100);
      return `<div class="pcard-stat"><div class="pcard-stat-top"><span>${escapeHtml(d.label)}</span><strong>${v}</strong></div><div class="pcard-bar"><div style="width:${pct}%;background:${escapeHtml(eq.energyColor)}"></div></div></div>`;
    }).join("");

    host.style.borderColor = eq.rarity.border || eq.rarity.color;
    host.innerHTML = `
      <div class="pcard-top">
        <span class="pcard-id">GUN RNG // ${escapeHtml(eq.id)}</span>
        <div class="pcard-pills">
          <span class="mini-badge" style="color:${escapeHtml(eq.rarity.color)};border-color:${escapeHtml(eq.rarity.color)}">${escapeHtml(eq.rarity.name.toUpperCase())}</span>
          <span class="mini-badge rank-mini">${escapeHtml(eq.rank.name.toUpperCase())}</span>
        </div>
      </div>
      <h3 class="pcard-title">${escapeHtml(eq.name)}</h3>
      <p class="pcard-sub">${escapeHtml(eq.equipmentType)} &middot; ${escapeHtml(eq.classification)} &middot; <span style="color:${escapeHtml(eq.energyColor)}">${escapeHtml(eq.energyType)}</span></p>
      <div class="pcard-body">
        <div class="pcard-art-col">
          <img src="${escapeHtml(state.currentArtSrc)}" alt="${escapeHtml(eq.name)} artwork" class="pcard-art-img" />
          <div class="pcard-meta-mini">
            <div><strong>Creator:</strong> ${escapeHtml(eq.manufacturer)}</div>
            <div><strong>Range:</strong> ${escapeHtml(eq.attributes.rangeClass)}</div>
            <div><strong>Theme:</strong> ${escapeHtml(eq.designTheme)}</div>
          </div>
        </div>
        <div class="pcard-info-col">
          <div class="pcard-stats-grid">${statsHtml}</div>
          <div class="pcard-facts">
            <div><strong>Special Ability:</strong> ${escapeHtml(eq.ability.name)} — ${escapeHtml(eq.ability.rpgEffect)}</div>
            <div><strong>Strength / Weakness:</strong> ${escapeHtml(eq.strengths)} | ${escapeHtml(eq.weaknesses)}</div>
          </div>
          <p class="pcard-lore">${escapeHtml(eq.loreDescription)}</p>
        </div>
      </div>
      <div class="pcard-footer">RNGHUB &diams; GUN RNG v1.0.0 &diams; CONTZ104 &middot; STARLESS STUDIO</div>
    `;
  }

  function renderEnergy(en) {
    openDrawerFor("energySection");
    state.currentEnergy = en;
    el("energyContainer").innerHTML = `
      <div class="special-card" style="border-color:${escapeHtml(en.colour)}">
        <div class="card-badge-row">
          <span class="mini-badge" style="color:${escapeHtml(en.colour)};border-color:${escapeHtml(en.colour)}">${escapeHtml(en.energyType.toUpperCase())}</span>
          <span class="mini-badge" style="color:${escapeHtml(en.rarity.color)};border-color:${escapeHtml(en.rarity.color)}">${escapeHtml(en.rarity.name.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(en.id)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(en.energyName)}</h3>
        <div class="telemetry-grid">
          ${tileCell("Energy Type & Colour", `${en.energyType} (${en.colour})`)}
          ${tileCell("Visual Effect", en.visualEffect)}
          ${tileCell("Fictional Source", en.fictionalSource)}
          ${tileCell("Special Property", en.specialProperty)}
          ${tileCell("Energy Stability", en.energyStability)}
        </div>
      </div>
    `;
  }

  function renderAbility(ab) {
    openDrawerFor("abilitySection");
    state.currentAbility = ab;
    el("abilityContainer").innerHTML = `
      <div class="special-card" style="border-color:${escapeHtml(ab.elementColor)}">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(ab.category.toUpperCase())}</span>
          <span class="mini-badge" style="color:${escapeHtml(ab.elementColor)};border-color:${escapeHtml(ab.elementColor)}">${escapeHtml(ab.element.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(ab.cooldownCategory)}</span>
          <span class="mini-badge">${escapeHtml(ab.id)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(ab.name)}</h3>
        <div class="telemetry-grid">
          ${tileCell("Description", ab.description)}
          ${tileCell("Visual Effect", ab.visualEffect)}
          ${tileCell("Fictional RPG Effect", ab.rpgEffect)}
          ${tileCell("Limitation", ab.limitation)}
          ${tileCell("Upgrade Potential", ab.upgradePotential)}
        </div>
      </div>
    `;
  }

  function renderEvolution(evo) {
    openDrawerFor("evolutionSection");
    state.currentEvolution = evo;
    const u = evo.updatedAttributes;
    el("evolutionContainer").innerHTML = `
      <div class="special-card" style="border-color:${escapeHtml(evo.rarity.color)}">
        <div class="card-badge-row">
          <span class="mini-badge">ORIGINAL PRESERVED: ${escapeHtml(evo.originalEquipment.name)}</span>
          <span class="mini-badge" style="color:${escapeHtml(evo.rarity.color)};border-color:${escapeHtml(evo.rarity.color)}">${escapeHtml(evo.rarity.name.toUpperCase())}</span>
          <span class="mini-badge rank-mini">${escapeHtml(evo.rank.name.toUpperCase())}</span>
        </div>
        <h3 class="special-title">${escapeHtml(evo.evolutionName)}</h3>
        <div class="telemetry-grid">
          ${tileCell("New Classification", evo.newClassification)}
          ${tileCell("Enhanced Energy Type", evo.enhancedEnergyType)}
          ${tileCell("Updated Attributes", `Power ${u.energyPower} | Stability ${u.stability} | Control ${u.control} | Effect ${u.specialEffect} | Durability ${u.durability}`)}
          ${tileCell("New Ability", `${evo.newAbility.name} (${evo.newAbility.category}) — ${evo.newAbility.rpgEffect}`)}
          ${tileCell("New Special Effect", evo.newSpecialEffect)}
          ${tileCell("New Appearance", evo.newAppearance)}
          ${tileCell("Evolution Lore", evo.evolutionLore)}
        </div>
      </div>
    `;
  }

  function renderCustomDesign(skin) {
    openDrawerFor("customSection");
    state.currentCustom = skin;
    el("customContainer").innerHTML = `
      <div class="special-card">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">COSMETIC SKIN</span>
          <span class="mini-badge">FOR: ${escapeHtml(skin.baseEquipmentName)}</span>
          <span class="mini-badge">${escapeHtml(skin.id)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(skin.name)}</h3>
        <div class="telemetry-grid">
          ${tileCell("Body Design", skin.bodyDesign)}
          ${tileCell("Energy Core Appearance", skin.energyCoreAppearance)}
          ${tileCell("Surface Material", skin.surfaceMaterial)}
          ${tileCell("Decorative Pattern", skin.decorativePattern)}
          ${tileCell("Colour Scheme", skin.colourScheme)}
          ${tileCell("Light Effect", skin.lightEffect)}
          ${tileCell("Symbol / Emblem", skin.symbolEmblem)}
          ${tileCell("Energy Aura", skin.energyAura)}
          ${tileCell("Visual Upgrade", skin.visualUpgrade)}
          ${tileCell("Special Cosmetic Effect", skin.specialCosmeticEffect)}
        </div>
      </div>
    `;
  }

  function renderEquipmentSet(setObj) {
    openDrawerFor("setsSection");
    state.currentSet = setObj;
    el("setContainer").innerHTML = `
      <div class="special-card" style="border-color:${escapeHtml(setObj.energyColor || "#D4AF37")}">
        <div class="card-badge-row">
          <span class="mini-badge" style="color:${escapeHtml(setObj.rarity.color)};border-color:${escapeHtml(setObj.rarity.color)}">${escapeHtml(setObj.rarity.name.toUpperCase())} SET</span>
          <span class="mini-badge rank-mini">${setObj.items.length} ITEMS</span>
          <span class="mini-badge">${escapeHtml(setObj.energyType.toUpperCase())}</span>
        </div>
        <h3 class="special-title">${escapeHtml(setObj.name)}</h3>
        <p class="panel-sub">${escapeHtml(setObj.setTheme)} &mdash; ${escapeHtml(setObj.setLore)}</p>
        <div class="telemetry-grid" style="margin:12px 0">
          ${tileCell("Shared Visual Identity", setObj.sharedVisualIdentity)}
          ${tileCell("Fictional Set Bonus", setObj.setBonus)}
          ${tileCell("Collection Description", setObj.collectionDescription)}
        </div>
        <div class="arm-grid">
          ${setObj.items
            .map(
              (it, idx) => `
            <article class="arm-card" style="border-color:${escapeHtml(it.energyColor)}55">
              <div class="card-badge-row"><span class="mini-badge">${escapeHtml(it.equipmentType)}</span><span class="mini-badge rank-mini">${escapeHtml(it.rank.name)}</span></div>
              <h4 class="arm-card-name">${escapeHtml(it.name)}</h4>
              <p class="arm-card-sub">Ability: ${escapeHtml(it.ability.name)}</p>
              <div class="arm-card-actions">
                <button type="button" class="btn btn-xs btn-primary" data-set-open="${idx}">INSPECT</button>
                <button type="button" class="btn btn-xs btn-emerald" data-set-save="${idx}">SAVE ITEM</button>
              </div>
            </article>
          `
            )
            .join("")}
        </div>
      </div>
    `;

    el("setContainer").querySelectorAll("button[data-set-open]").forEach((b) => {
      b.addEventListener("click", () => {
        const it = setObj.items[Number(b.getAttribute("data-set-open"))];
        if (it) {
          renderEquipment(it);
          el("equipmentSection").scrollIntoView({ behavior: "smooth" });
        }
      });
    });
    el("setContainer").querySelectorAll("button[data-set-save]").forEach((b) => {
      b.addEventListener("click", () => {
        const it = setObj.items[Number(b.getAttribute("data-set-save"))];
        if (it) handleSaveArmory("equipment", it);
      });
    });
  }

  function renderLoadout(ldt) {
    openDrawerFor("loadoutSection");
    state.currentLoadout = ldt;
    const slotCard = (slotName, item) => `
      <article class="arm-card" style="border-color:${escapeHtml(item.rarity.color)}66">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(slotName)}</span>
          <span class="mini-badge" style="color:${escapeHtml(item.rarity.color)};border-color:${escapeHtml(item.rarity.color)}">${escapeHtml(item.rarity.name)}</span>
          <span class="mini-badge">${escapeHtml(item.rank.name)}</span>
        </div>
        <h4 class="arm-card-name">${escapeHtml(item.name)}</h4>
        <p class="arm-card-sub">${escapeHtml(item.equipmentType)} &middot; ${escapeHtml(item.energyType)}</p>
        <p class="arm-card-meta">Ability: ${escapeHtml(item.ability.name)}</p>
      </article>
    `;
    el("loadoutContainer").innerHTML = `
      <div class="special-card" style="border-color:${escapeHtml(ldt.energyColor || "#D4AF37")}">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(ldt.energyAffinity.toUpperCase())} LOADOUT</span>
          <span class="mini-badge">${escapeHtml(ldt.id)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(ldt.loadoutTheme)}</h3>
        <div class="loadout-grid">
          ${slotCard("PRIMARY SLOT", ldt.primary)}
          ${slotCard("SECONDARY SLOT", ldt.secondary)}
          ${slotCard("SPECIAL SLOT", ldt.special)}
        </div>
        <div class="telemetry-grid" style="margin-top:12px">
          ${tileCell("Combined Visual Identity", ldt.combinedVisualIdentity)}
          ${tileCell("Fictional Set Bonus", ldt.setBonus)}
        </div>
      </div>
    `;
  }

  function renderComparison(eqA, eqB) {
    openDrawerFor("comparisonSection");
    state.compareA = eqA;
    state.compareB = eqB;
    const res = CMP.compareEquipment(eqA, eqB);
    if (!res) return;
    const sim = res.similarities.map((x) => `<li>${escapeHtml(x)}</li>`).join("");
    const dif = res.differences.map((x) => `<li>${escapeHtml(x)}</li>`).join("");
    el("comparisonContainer").innerHTML = `
      <div class="cmp-table-wrap">
        <table class="cmp-table">
          <thead>
            <tr><th>ATTRIBUTE</th><th>SLOT A: ${escapeHtml(eqA.name)}</th><th>SLOT B: ${escapeHtml(eqB.name)}</th></tr>
          </thead>
          <tbody>
            ${res.rows.map((r) => `<tr><td class="cmp-attr">${escapeHtml(r.label)}</td><td>${escapeHtml(r.a)}</td><td>${escapeHtml(r.b)}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div class="sys-lists-grid">
        <div class="cmp-summary"><strong>Similarities:</strong><ul>${sim}</ul></div>
        <div class="cmp-summary"><strong>Differences:</strong><ul>${dif}</ul></div>
      </div>
      <p class="cmp-note">${escapeHtml(res.note)}</p>
    `;
  }

  function renderBatch(list) {
    el("batchPanel").classList.remove("hidden");
    const host = el("batchList");
    host.innerHTML = list
      .map(
        (eq, idx) => `
        <article class="arm-card" style="border-color:${escapeHtml(eq.rarity.color)}55">
          <div class="card-badge-row">
            <span class="mini-badge" style="color:${escapeHtml(eq.rarity.color)};border-color:${escapeHtml(eq.rarity.color)}">${escapeHtml(eq.rarity.name)}</span>
            <span class="mini-badge rank-mini">${escapeHtml(eq.rank.name)}</span>
          </div>
          <h4 class="arm-card-name">${escapeHtml(eq.name)}</h4>
          <p class="arm-card-sub">${escapeHtml(eq.equipmentType)} &middot; ${escapeHtml(eq.energyType)}</p>
          <div class="arm-card-actions">
            <button type="button" class="btn btn-xs btn-primary" data-batch-act="open" data-idx="${idx}">OPEN</button>
            <button type="button" class="btn btn-xs btn-emerald" data-batch-act="save" data-idx="${idx}">SAVE</button>
            <button type="button" class="btn btn-xs btn-secondary" data-batch-act="compare" data-idx="${idx}">COMPARE B</button>
          </div>
        </article>
      `
      )
      .join("");

    host.querySelectorAll("button[data-batch-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx"));
        const act = btn.getAttribute("data-batch-act");
        const eq = list[idx];
        if (!eq) return;
        if (act === "open") renderEquipment(eq);
        else if (act === "save") handleSaveArmory("equipment", eq);
        else if (act === "compare") {
          renderComparison(state.currentEq || list[0], eq);
          el("comparisonSection").scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  function getArmoryFilters() {
    return {
      search: el("armSearch").value || "",
      category: el("armCategoryFilter").value || "All",
      rarity: el("armRarityFilter").value || "All",
      rank: el("armRankFilter").value || "All",
      energy: el("armEnergyFilter").value || "All",
      sort: el("armSort").value || "newest",
      favouritesOnly: Boolean(el("armFavOnly").checked),
    };
  }

  function openEditModal(tab, item) {
    state.editingTarget = { tab, id: item.id };
    el("editEntryId").textContent = item.id;
    el("editNameInput").value = item.name || "";
    el("editNoteInput").value = item.customNote || "";
    el("armoryEditPanel").classList.remove("hidden");
    el("editNameInput").focus();
  }

  function closeEditModal() {
    state.editingTarget = null;
    el("armoryEditPanel").classList.add("hidden");
  }

  function refreshArmory() {
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-tab") === state.activeTab);
    });
    ARM.renderArmoryTab(el("armoryList"), el("armoryCountBadge"), state.activeTab, getArmoryFilters(), {
      onOpen(tab, entry) {
        if (tab === "equipment") {
          renderEquipment(entry);
          el("equipmentSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "evolutions") {
          renderEvolution(entry);
          el("evolutionSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "customs") {
          renderCustomDesign(entry);
          el("customSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "sets") {
          if (entry.isLoadout) {
            renderLoadout(entry);
            el("loadoutSection").scrollIntoView({ behavior: "smooth" });
          } else {
            renderEquipmentSet(entry);
            el("setsSection").scrollIntoView({ behavior: "smooth" });
          }
        }
        showStatus(`Loaded "${entry.name}" from Galactic Armory.`, "info");
      },
      onEdit(tab, entry) {
        openEditModal(tab, entry);
      },
      onCompare(eq) {
        renderComparison(state.currentEq || GEN.generateEquipment(), eq);
        el("comparisonSection").scrollIntoView({ behavior: "smooth" });
        showStatus(`Loaded "${eq.name}" into Comparison Slot B.`, "info");
      },
      onToggleFav(tab, id) {
        const val = STORE.toggleFavourite(tab, id);
        refreshArmory();
        showStatus(val ? "Starred in Galactic Armory (★)." : "Removed Favourite mark.", "info");
      },
      onDelete(tab, id) {
        STORE.deleteFromCollection(tab, id);
        if (state.editingTarget && state.editingTarget.id === id) closeEditModal();
        refreshArmory();
        updateDashboardCounts();
        showStatus("Entry removed from Galactic Armory.", "warn");
      },
    });
    updateDashboardCounts();
  }

  function handleSaveArmory(tab, entry) {
    if (!entry) return showStatus("Generate an item first before saving.", "warn");
    const res = STORE.saveToCollection(tab, entry);
    if (res.ok) {
      refreshArmory();
      showStatus(`Saved "${entry.name}" to Galactic Armory!`, "success");
    } else if (res.reason === "duplicate") {
      showStatus(`"${entry.name}" is already in Galactic Armory.`, "info");
    } else {
      showStatus("Unable to save (storage quota reached).", "warn");
    }
  }

  function startCooldownTicker() {
    if (state.cooldownTimer) window.clearInterval(state.cooldownTimer);
    const tick = () => {
      const rem = IMG.getCooldownRemaining();
      const b1 = el("btnGenAiArt");
      const b2 = el("btnRegenAiArt");
      if (rem > 0) {
        if (b1) { b1.disabled = true; b1.textContent = `WAIT ${rem}s`; }
        if (b2) { b2.disabled = true; b2.textContent = `WAIT ${rem}s`; }
      } else {
        if (b1) { b1.disabled = false; b1.textContent = "GENERATE ARTWORK"; }
        if (b2) { b2.disabled = false; b2.textContent = "REGENERATE ARTWORK"; }
        if (state.cooldownTimer) {
          window.clearInterval(state.cooldownTimer);
          state.cooldownTimer = null;
        }
      }
    };
    tick();
    state.cooldownTimer = window.setInterval(tick, 1000);
  }

  function handleGenerateAiArt() {
    const mode = el("aiSubjectSelect").value || "equipment";
    const rem = IMG.getCooldownRemaining();
    if (rem > 0) return showStatus(`Pollinations.ai free cooldown active: please wait ${rem}s.`, "warn");
    const prompt = IMG.buildPrompt(state.currentEq, state.currentCustom, state.currentSet, mode);
    if (!prompt) return showStatus("Generate the selected item/skin/set first.", "warn");

    el("artPromptText").value = prompt;
    const url = IMG.generateAiImageUrl(prompt);
    IMG.markCooldownNow();
    startCooldownTicker();

    el("artStatusText").textContent = "Generating AI pixel artwork... (equipment data unchanged)";
    showStatus("Requesting free AI fantasy equipment artwork...", "info");

    const loader = new window.Image();
    loader.onload = () => {
      setDisplayedArt(url, "ai", "AI pixel-art equipment illustration ready!");
      showStatus("AI artwork generated!", "success");
    };
    loader.onerror = () => {
      if (state.currentArtMode !== "uploaded") {
        setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "AI server busy — default placeholder kept. Copy prompt or upload your own image.");
      }
      showStatus("Free AI image service unavailable. Equipment profile intact.", "warn");
    };
    loader.src = url;
  }

  async function handleExportEqPng(allowFallback) {
    if (!state.currentEq) return;
    showStatus("Rendering 900x1280 PNG Equipment Card...", "info");
    const src = allowFallback ? IMG.DEFAULT_PLACEHOLDER : state.currentArtSrc;
    const res = await EXP.exportEquipmentCardPng(state.currentEq, src, { allowPlaceholderFallback: Boolean(allowFallback) });
    if (res.ok) {
      el("corsFallbackBox").classList.add("hidden");
      showStatus("Equipment Card PNG downloaded!", "success");
    } else if (res.corsBlocked) {
      el("corsFallbackBox").classList.remove("hidden");
      showStatus(res.message, "warn");
    } else {
      showStatus(res.message || "PNG export failed.", "warn");
    }
  }

  function bindEvents() {
    const rollEq = (ignoreLocks) => {
      const cfg = readSettingsFromUI();
      const eq = GEN.generateEquipment(
        { categoryFilter: cfg.categoryFilter, energyFilter: cfg.energyFilter },
        ignoreLocks ? {} : cfg.locks,
        state.currentEq
      );
      renderEquipment(eq);
      showStatus(`Generated ${eq.rarity.name} ${eq.equipmentType}: "${eq.name}" (${eq.rank.name}).`, "success");
    };

    // Dashboard CTAs
    el("btnHeroGenerate").addEventListener("click", () => {
      rollEq(false);
      el("equipmentSection").scrollIntoView({ behavior: "smooth" });
    });
    if (el("btnHeroSet")) el("btnHeroSet").addEventListener("click", () => {
      renderEquipmentSet(GEN.generateEquipmentSet(el("setSizeSelect").value));
      el("setsSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Generated a themed Equipment Set!", "success");
    });
    if (el("btnHeroLoadout")) el("btnHeroLoadout").addEventListener("click", () => {
      renderLoadout(GEN.generateLoadout({}, null));
      el("loadoutSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Rolled a themed 3-slot RPG Loadout!", "success");
    });

    // Main Generator Buttons
    el("btnGenerateEq").addEventListener("click", () => rollEq(false));
    el("btnRerollEq").addEventListener("click", () => rollEq(true));
    el("btnGenerateBatch").addEventListener("click", () => {
      const cfg = readSettingsFromUI();
      const list = GEN.generateBatch(cfg.batchCount, { categoryFilter: cfg.categoryFilter, energyFilter: cfg.energyFilter }, cfg.locks, state.currentEq);
      renderBatch(list);
      showStatus(`Generated ${list.length} fictional RPG equipment profiles!`, "success");
    });
    el("btnClearBatch").addEventListener("click", () => el("batchPanel").classList.add("hidden"));
    el("btnSaveEq").addEventListener("click", () => handleSaveArmory("equipment", state.currentEq));
    el("btnCardSaveArmory").addEventListener("click", () => handleSaveArmory("equipment", state.currentEq));
    el("btnCopyEq").addEventListener("click", () => {
      const eq = state.currentEq;
      if (!eq) return;
      copyText(
        `=== GUN RNG (${eq.id}) ===\n${eq.name} (${eq.equipmentType} · ${eq.categoryGroup})\n${eq.rarity.name} | ${eq.rank.name} | Energy: ${eq.energyType} | Creator: ${eq.manufacturer}\nAbility: ${eq.ability.name} — ${eq.ability.rpgEffect}\nAttributes: Power ${eq.attributes.energyPower}, Stability ${eq.attributes.stability}, Control ${eq.attributes.control}, Effect ${eq.attributes.specialEffect}, Durability ${eq.attributes.durability}, Range ${eq.attributes.rangeClass}\nLore: ${eq.loreDescription}`,
        "Equipment profile copied!"
      );
    });
    el("btnResetEq").addEventListener("click", () => {
      el("categoryFilter").value = "Any";
      el("energyFilter").value = "Any";
      el("batchCount").value = "3";
      ["lockCategory", "lockManufacturer", "lockEnergy", "lockRarity", "lockRank", "lockTheme"].forEach((id) => {
        if (el(id)) el(id).checked = false;
      });
      el("batchPanel").classList.add("hidden");
      readSettingsFromUI();
      rollEq(true);
      showStatus("Equipment Generator reset.", "info");
    });

    // Individual Section Rerolls
    [
      ["btnRandIdentity", "identity", "Identity"],
      ["btnRandAttributes", "attributes", "RPG Attributes"],
      ["btnRandAppearance", "appearance", "Appearance"],
      ["btnRandAbility", "ability", "Ability"],
      ["btnRandTraits", "traits", "Strengths & Limits"],
      ["btnRandLore", "lore", "Origin & Lore"],
    ].forEach(([id, key, label]) => {
      el(id).addEventListener("click", () => {
        const cfg = readSettingsFromUI();
        const upd = GEN.rerollSection(state.currentEq, key, cfg.locks, {
          categoryFilter: cfg.categoryFilter,
          energyFilter: cfg.energyFilter,
        });
        renderEquipment(upd, { preserveArt: true });
        showStatus(`Rerolled ${label} section (other sections & locks preserved).`, "info");
      });
    });

    // Energy, Ability, Evolution, Custom Skins, Sets
    el("btnGenerateEnergy").addEventListener("click", () => {
      renderEnergy(GEN.generateEnergy(el("standaloneEnergyFilter").value));
      showStatus("Generated a fictional Energy Core!", "success");
    });
    el("btnGenerateAbility").addEventListener("click", () => {
      renderAbility(GEN.generateAbility(state.currentEq && state.currentEq._energyObj, el("abilityCategoryFilter").value));
      showStatus("Generated a fictional RPG Ability!", "success");
    });
    el("btnGenerateEvolution").addEventListener("click", () => {
      renderEvolution(GEN.generateEvolution(state.currentEq));
      showStatus("Generated Evolved Equipment form (original profile preserved).", "success");
    });
    el("btnSaveEvolution").addEventListener("click", () => handleSaveArmory("evolutions", state.currentEvolution));

    el("btnGenerateCustom").addEventListener("click", () => {
      renderCustomDesign(GEN.generateCustomDesign(state.currentEq));
      showStatus("Generated an alternate cosmetic skin (original stats untouched).", "success");
    });
    el("btnSaveCustom").addEventListener("click", () => handleSaveArmory("customs", state.currentCustom));
    el("btnArtForCustom").addEventListener("click", () => {
      if (!state.currentCustom) return showStatus("Generate a Cosmetic Skin first.", "warn");
      el("aiSubjectSelect").value = "custom";
      syncArtPrompt(true);
      el("aiSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Switched AI Art prompt to Custom Cosmetic Skin mode.", "info");
    });

    el("btnGenerateSet").addEventListener("click", () => {
      readSettingsFromUI();
      renderEquipmentSet(GEN.generateEquipmentSet(el("setSizeSelect").value));
      showStatus("Generated a themed Equipment Set!", "success");
    });
    el("btnSaveSet").addEventListener("click", () => handleSaveArmory("sets", state.currentSet));
    el("btnExportSetPng").addEventListener("click", async () => {
      if (!state.currentSet) return showStatus("Generate an Equipment Set first.", "warn");
      const res = await EXP.exportSetCardPng(state.currentSet);
      showStatus(res.ok ? "Equipment Set Collection Card PNG downloaded!" : res.message, res.ok ? "success" : "warn");
    });
    el("btnArtForSet").addEventListener("click", () => {
      if (!state.currentSet) return showStatus("Generate an Equipment Set first.", "warn");
      el("aiSubjectSelect").value = "set";
      syncArtPrompt(true);
      el("aiSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Switched AI Art prompt to Equipment Set mode.", "info");
    });

    // Comparison
    el("btnCompareSaved").addEventListener("click", () => {
      const saved = STORE.getCollection("equipment");
      if (saved.length < 2) return showStatus("Save at least 2 equipment items first (or use CURRENT VS RANDOM).", "warn");
      renderComparison(saved[0], saved[1]);
      showStatus("Comparing your two most recently saved Galactic Armory items.", "info");
    });
    el("btnCompareCurrentRandom").addEventListener("click", () => {
      renderComparison(state.currentEq || GEN.generateEquipment(), GEN.generateEquipment());
      showStatus("Comparing active equipment against a newly generated item.", "info");
    });
    el("btnSwapCompare").addEventListener("click", () => {
      if (!state.compareA || !state.compareB) return showStatus("Start a comparison first.", "warn");
      renderComparison(state.compareB, state.compareA);
      showStatus("Swapped Slot A and Slot B.", "info");
    });

    // Random Loadout with per-slot locks & rerolls
    const getLoadoutLocks = () => ({
      primary: Boolean(el("lockSlotPrimary").checked),
      secondary: Boolean(el("lockSlotSecondary").checked),
      special: Boolean(el("lockSlotSpecial").checked),
    });
    el("btnGenerateLoadout").addEventListener("click", () => {
      renderLoadout(GEN.generateLoadout(getLoadoutLocks(), state.currentLoadout));
      showStatus("Generated 3-slot RPG Loadout (locked slots preserved)!", "success");
    });
    el("btnRerollPrimary").addEventListener("click", () => {
      const cur = state.currentLoadout || GEN.generateLoadout({}, null);
      renderLoadout(GEN.generateLoadout({ primary: false, secondary: true, special: true }, cur));
      showStatus("Rerolled Primary slot only.", "info");
    });
    el("btnRerollSecondary").addEventListener("click", () => {
      const cur = state.currentLoadout || GEN.generateLoadout({}, null);
      renderLoadout(GEN.generateLoadout({ primary: true, secondary: false, special: true }, cur));
      showStatus("Rerolled Secondary slot only.", "info");
    });
    el("btnRerollSpecial").addEventListener("click", () => {
      const cur = state.currentLoadout || GEN.generateLoadout({}, null);
      renderLoadout(GEN.generateLoadout({ primary: true, secondary: true, special: false }, cur));
      showStatus("Rerolled Special slot only.", "info");
    });
    el("btnSaveLoadout").addEventListener("click", () => handleSaveArmory("sets", state.currentLoadout));

    // AI Image & Exports
    el("aiSubjectSelect").addEventListener("change", () => syncArtPrompt(true));
    el("btnGenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnRegenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnUploadArt").addEventListener("click", () => el("uploadArtInput").click());
    el("uploadArtInput").addEventListener("change", async (evt) => {
      const file = evt.target.files && evt.target.files[0];
      evt.target.value = "";
      if (!file || !state.currentEq) return;
      try {
        const dataUrl = await IMG.compressUploadedFile(file);
        STORE.saveUpload(state.currentEq.id, { mode: "uploaded", src: dataUrl });
        setDisplayedArt(dataUrl, "uploaded", "Uploaded & compressed local equipment artwork.");
        updateUploadQuotaUI();
        showStatus("Local artwork uploaded and saved!", "success");
      } catch (err) {
        showStatus(err.message || "Upload failed.", "warn");
      }
    });
    el("btnRestoreDefaultArt").addEventListener("click", () => {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Restored default pixel-art energy prop placeholder.");
      showStatus("Default placeholder restored.", "info");
    });
    el("btnRemoveUpload").addEventListener("click", () => {
      if (!state.currentEq) return;
      STORE.removeUpload(state.currentEq.id);
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Removed saved local upload.");
      updateUploadQuotaUI();
      showStatus("Saved local upload removed.", "info");
    });
    el("btnCopyPrompt").addEventListener("click", () =>
      copyText(el("artPromptText").value, "AI prompt copied!")
    );
    el("btnExportEqPng").addEventListener("click", () => handleExportEqPng(false));
    el("btnExportPdf").addEventListener("click", () => EXP.printPdf());
    el("btnCorsUsePdf").addEventListener("click", () => EXP.printPdf());
    el("btnCorsUsePlaceholder").addEventListener("click", () => handleExportEqPng(true));

    // Galactic Armory 4 Tabs, Filters & Inline Editor
    ["tabEquipment", "tabEvolutions", "tabCustoms", "tabSets"].forEach((id) => {
      el(id).addEventListener("click", () => {
        state.activeTab = el(id).getAttribute("data-tab");
        closeEditModal();
        readSettingsFromUI();
        refreshArmory();
      });
    });
    ["armSearch", "armCategoryFilter", "armRarityFilter", "armRankFilter", "armEnergyFilter", "armSort", "armFavOnly"].forEach((id) => {
      const node = el(id);
      if (!node) return;
      const ev = node.tagName === "INPUT" && node.type === "search" ? "input" : "change";
      node.addEventListener(ev, refreshArmory);
    });
    el("btnSaveArmoryEdit").addEventListener("click", () => {
      if (!state.editingTarget) return;
      const newName = el("editNameInput").value.trim();
      const newNote = el("editNoteInput").value.trim();
      if (!newName) return showStatus("Entry name cannot be empty.", "warn");
      STORE.updateEntry(state.editingTarget.tab, state.editingTarget.id, { name: newName, customNote: newNote });
      closeEditModal();
      refreshArmory();
      showStatus(`Updated "${newName}" in Galactic Armory!`, "success");
    });
    el("btnCancelArmoryEdit").addEventListener("click", closeEditModal);

    el("btnClearArmoryTab").addEventListener("click", () => {
      if (STORE.getCollection(state.activeTab).length === 0) {
        return showStatus("This Galactic Armory tab is already empty.", "info");
      }
      const ok = typeof window.confirm === "function"
        ? window.confirm(`Clear ALL entries inside the "${state.activeTab.toUpperCase()}" tab?`)
        : true;
      if (!ok) return;
      STORE.clearCollection(state.activeTab);
      closeEditModal();
      refreshArmory();
      showStatus("Galactic Armory tab cleared.", "warn");
    });
  }

  function init() {
    populateDropdowns();
    bindEvents();
    bindDrawerLinks();
    refreshArmory();
    updateUploadQuotaUI();
    startCooldownTicker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
