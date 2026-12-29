/**
 * WEAPON RNG — Main UI Application Controller
 * Coordinates all 12 WEAPON RNG sections, isolated storage, locks, section randomizers,
 * Weapon Sets, Legendary forge, AI artwork, Side-by-Side Comparison, Armory & PNG/PDF export.
 */
(function (window, document) {
  "use strict";

  const DATA = window.WeaponData;
  const STORE = window.WeaponStorage;
  const GEN = window.WeaponGenerator;
  const SET_GEN = window.WeaponSetGenerator;
  const CMP = window.WeaponComparison;
  const ARMORY = window.WeaponArmory;
  const IMG = window.WeaponImageGenerator;
  const EXP = window.WeaponExport;

  const state = {
    currentWeapon: null,
    currentArtSrc: IMG.DEFAULT_PLACEHOLDER,
    currentArtMode: "placeholder",
    currentSet: null,
    compareA: null,
    compareB: null,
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
      showStatus("Unable to access clipboard automatically.", "warn");
    }
  }

  function formatWeaponPlainText(w) {
    if (!w) return "";
    const statsLines = GEN.STAT_DEFS.map((d) => `  - ${d.label}: ${w.stats[d.key]}/${d.max}`).join("\n");
    return [
      `=== WEAPON RNG PROFILE (${w.id}) ===`,
      `Name: ${w.identity.name}`,
      `Title: ${w.identity.title}`,
      `Category: ${w.identity.category} (${w.identity.weaponType})`,
      `Rarity: ${w.rarity.name} | Rank: ${w.rank.name} | Element: ${w.element.label}`,
      `Classification: ${w.identity.classification} | Status: ${w.identity.discoveryStatus}`,
      ``,
      `[APPEARANCE]`,
      `  Materials: ${w.appearance.mainMaterial} & ${w.appearance.secondaryMaterial}`,
      `  Colours: ${w.appearance.mainColour} / ${w.appearance.secondaryColour}`,
      `  Shape & Style: ${w.appearance.shape} (${w.appearance.designStyle})`,
      `  Details: ${w.appearance.decorativeDetails} | Grip: ${w.appearance.handleDesign}`,
      `  Visual Effects: ${w.appearance.specialVisualEffects}`,
      `  Unique Feature: ${w.appearance.uniqueFeatures}`,
      ``,
      `[STATISTICS]`,
      statsLines,
      ``,
      `[ABILITIES]`,
      `  Passive: ${w.abilities.passive.name} — ${w.abilities.passive.desc}`,
      `  Primary: ${w.abilities.primary.name} — ${w.abilities.primary.desc}`,
      `  Secondary: ${w.abilities.secondary.name} — ${w.abilities.secondary.desc}`,
      `  Special: ${w.abilities.special.name} — ${w.abilities.special.desc}`,
      `  Ultimate: ${w.abilities.ultimate.name} — ${w.abilities.ultimate.desc}`,
      `  Elemental Effect: ${w.abilities.elementalEffect}`,
      `  Limitation: ${w.abilities.limitation}`,
      ``,
      `[ORIGIN & LORE]`,
      `  Creator: ${w.lore.creator} (${w.lore.civilization})`,
      `  Original Owner: ${w.lore.originalOwner}`,
      `  Lore: ${w.lore.shortLore}`,
      `  Achievements: ${w.lore.famousAchievements}`,
      `  Hidden Secret: ${w.lore.hiddenSecret}`,
      ``,
      `[REQUIREMENTS]`,
      `  Level: ${w.requirements.recommendedLevel} | Classes: ${w.requirements.classCompatibility}`,
      `  Skill: ${w.requirements.skillRequirement} | Unlock: ${w.requirements.specialUnlockCondition}`,
      `  Restriction: ${w.requirements.equipmentRestriction}`,
      `— Generated with WEAPON RNG (RNGHub · CONTZ104 / STARLESS STUDIO)`,
    ].join("\n");
  }

  function populateDropdowns() {
    const catSelect = el("categoryFilter");
    const elemSelect = el("elementFilter");
    const aCat = el("armoryCategoryFilter");
    const aRar = el("armoryRarityFilter");
    const aElem = el("armoryElementFilter");
    const aRank = el("armoryRankFilter");

    if (catSelect) {
      catSelect.innerHTML =
        '<option value="Any">Any Category (All 23+)</option>' +
        '<option value="Original">Original Fictional Category</option>' +
        DATA.CATEGORIES.map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join("");
      catSelect.value = state.settings.categoryFilter || "Any";
    }

    if (elemSelect) {
      elemSelect.innerHTML =
        '<option value="Any">Any Element (15)</option>' +
        DATA.ELEMENTS.map((e) => `<option value="${escapeHtml(e.name)}">${escapeHtml(e.name)}</option>`).join("");
      elemSelect.value = state.settings.elementFilter || "Any";
    }

    if (aCat) {
      aCat.innerHTML =
        '<option value="All">All Categories</option><option value="Original">Original Only</option>' +
        DATA.CATEGORIES.map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join("");
    }
    if (aRar) {
      aRar.innerHTML =
        '<option value="All">All Rarities</option>' +
        DATA.RARITIES.map((r) => `<option value="${escapeHtml(r.name)}">${escapeHtml(r.name)}</option>`).join("");
    }
    if (aElem) {
      aElem.innerHTML =
        '<option value="All">All Elements</option>' +
        DATA.ELEMENTS.map((e) => `<option value="${escapeHtml(e.name)}">${escapeHtml(e.name)}</option>`).join("");
    }
    if (aRank) {
      aRank.innerHTML =
        '<option value="All">All Ranks</option>' +
        DATA.RANKS.map((rk) => `<option value="${escapeHtml(rk.name)}">${escapeHtml(rk.name)}</option>`).join("");
    }

    const batchSel = el("batchCount");
    if (batchSel) batchSel.value = String(state.settings.batchCount || 3);

    const styleSel = el("imageStyleSelect");
    if (styleSel) styleSel.value = state.settings.imageStyle || "showcase";

    const lockMap = {
      lockCategory: "category",
      lockRarity: "rarity",
      lockRank: "rank",
      lockElement: "element",
      lockMaterial: "material",
      lockOrigin: "origin",
    };
    Object.entries(lockMap).forEach(([id, key]) => {
      const cb = el(id);
      if (cb) cb.checked = Boolean(state.settings.locks && state.settings.locks[key]);
    });
  }

  function readOptionsFromUI() {
    const locks = {
      category: Boolean(el("lockCategory") && el("lockCategory").checked),
      rarity: Boolean(el("lockRarity") && el("lockRarity").checked),
      rank: Boolean(el("lockRank") && el("lockRank").checked),
      element: Boolean(el("lockElement") && el("lockElement").checked),
      material: Boolean(el("lockMaterial") && el("lockMaterial").checked),
      origin: Boolean(el("lockOrigin") && el("lockOrigin").checked),
    };
    state.settings = {
      categoryFilter: (el("categoryFilter") && el("categoryFilter").value) || "Any",
      elementFilter: (el("elementFilter") && el("elementFilter").value) || "Any",
      batchCount: Number((el("batchCount") && el("batchCount").value) || 3),
      imageStyle: (el("imageStyleSelect") && el("imageStyleSelect").value) || "showcase",
      locks,
    };
    STORE.saveSettings(state.settings);
    return state.settings;
  }

  function kvRow(label, value) {
    return `<div class="kv-row"><span class="kv-label">${escapeHtml(label)}</span><span class="kv-val">${escapeHtml(value)}</span></div>`;
  }

  function updateArtForWeapon(weapon, preserveExistingArt) {
    const promptEl = el("artPromptText");
    const styleKey = (el("imageStyleSelect") && el("imageStyleSelect").value) || state.settings.imageStyle || "showcase";
    if (promptEl && weapon) {
      promptEl.value = IMG.buildPrompt(weapon, styleKey);
    }

    const corsBox = el("corsFallbackBox");
    if (corsBox) corsBox.classList.add("hidden");

    const savedUpload = weapon ? STORE.getUpload(weapon.id) : null;
    if (savedUpload && savedUpload.src) {
      setDisplayedArt(savedUpload.src, "uploaded", "Loaded saved local artwork for this weapon.");
    } else if (!preserveExistingArt) {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Showing default pixel-art weapon placeholder.");
    }
    updateUploadQuotaUI();
  }

  function setDisplayedArt(src, mode, statusMsg) {
    state.currentArtSrc = src || IMG.DEFAULT_PLACEHOLDER;
    state.currentArtMode = mode || "placeholder";

    const imgEl = el("weaponArtImg");
    if (imgEl) imgEl.src = state.currentArtSrc;

    const badge = el("artModeBadge");
    if (badge) {
      const labelMap = {
        placeholder: "PLACEHOLDER",
        ai: "AI PIXEL ART",
        uploaded: "LOCAL UPLOAD",
      };
      badge.textContent = labelMap[state.currentArtMode] || "PLACEHOLDER";
    }

    const st = el("artStatusText");
    if (st && statusMsg) st.textContent = statusMsg;

    const rmBtn = el("btnRemoveUpload");
    if (rmBtn) {
      const hasSaved = Boolean(state.currentWeapon && STORE.getUpload(state.currentWeapon.id));
      rmBtn.classList.toggle("hidden", !hasSaved);
    }

    renderProfileCardPreview();
  }

  function updateUploadQuotaUI() {
    const qEl = el("uploadQuotaText");
    if (qEl) qEl.textContent = `${STORE.getUploadCount()} / ${STORE.MAX_UPLOADS}`;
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

  function renderWeapon(weapon, opts) {
    revealMainResults();
    if (!weapon) return;
    const preserveArt = Boolean(opts && opts.preserveArt);
    state.currentWeapon = weapon;
    STORE.saveCurrentWeapon(weapon);

    const rar = weapon.rarity || { name: "Common", color: "#9A96A6", border: "#6F6B7A", badgeBg: "#1F1E26" };
    const rnk = weapon.rank || { name: "Rank C", color: "#38BDF8" };
    const elem = weapon.element || { label: "Neutral", primary: { name: "Neutral", color: "#E2E8F0" } };

    // Apply rarity theme CSS custom properties to profile section
    const profSec = el("profileSection");
    if (profSec) {
      profSec.style.setProperty("--rarity-color", rar.color);
      profSec.style.setProperty("--rarity-border", rar.border || rar.color);
      profSec.style.setProperty("--rarity-bg", rar.badgeBg || "#1E1630");
    }

    el("weaponTitleHeading").textContent = weapon.identity.name;
    el("weaponSubtitle").textContent = `${weapon.identity.title} — ${weapon.identity.category} (${weapon.identity.weaponType})`;

    const rBadge = el("rarityBadge");
    rBadge.textContent = rar.name.toUpperCase();
    rBadge.style.color = rar.color;
    rBadge.style.borderColor = rar.border || rar.color;
    rBadge.style.backgroundColor = rar.badgeBg || "#1E1630";

    const rkBadge = el("rankBadge");
    rkBadge.textContent = rnk.name.toUpperCase();
    rkBadge.style.color = rnk.color || "#F5D76E";

    const eBadge = el("elementBadge");
    eBadge.textContent = elem.label.toUpperCase();
    eBadge.style.color = (elem.primary && elem.primary.color) || "#E2E8F0";
    eBadge.style.borderColor = (elem.primary && elem.primary.color) || "#4C3575";

    el("weaponIdBadge").textContent = weapon.id;

    const legBadge = el("legendaryTagBadge");
    if (legBadge) legBadge.classList.toggle("hidden", !weapon.identity.isLegendarySpecial);

    const setBadge = el("setTagBadge");
    if (setBadge) {
      setBadge.classList.toggle("hidden", !weapon.setTag);
      if (weapon.setTag) setBadge.textContent = weapon.setTag.toUpperCase();
    }

    // 1. Identity
    el("identityBody").innerHTML = [
      kvRow("Weapon Name", weapon.identity.name),
      kvRow("Weapon Title", weapon.identity.title),
      kvRow("Weapon ID", weapon.id),
      kvRow("Category", weapon.identity.category + (weapon.identity.isOriginalCategory ? " (Original)" : "")),
      kvRow("Weapon Type", weapon.identity.weaponType),
      kvRow("Classification", weapon.identity.classification),
      kvRow("Rarity / Rank", `${rar.name} · ${rnk.name}`),
      kvRow("Elemental Affinity", elem.label),
      kvRow("Discovery Status", weapon.identity.discoveryStatus),
    ].join("");

    // 2. Physical Appearance
    const ap = weapon.appearance;
    el("appearanceBody").innerHTML = [
      kvRow("Main Material", ap.mainMaterial),
      kvRow("Secondary Material", ap.secondaryMaterial),
      kvRow("Colours", `${ap.mainColour} / ${ap.secondaryColour}`),
      kvRow("Shape", ap.shape),
      kvRow("Design Style", ap.designStyle),
      kvRow("Decorative Details", ap.decorativeDetails),
      kvRow("Visual Effects", ap.specialVisualEffects),
      kvRow("Handle / Grip", ap.handleDesign),
      kvRow("Unique Feature", ap.uniqueFeatures),
    ].join("");

    // 3. Origin & History
    const lr = weapon.lore;
    const eventsHtml = (lr.historicalEvents || [])
      .map((ev) => `<li>${escapeHtml(ev)}</li>`)
      .join("");
    el("loreBody").innerHTML =
      [
        kvRow("Creator / Blacksmith", lr.creator),
        kvRow("Original Owner", lr.originalOwner),
        kvRow("Civilization", lr.civilization),
        kvRow("Creation Lore", lr.creationMethod),
        kvRow("Previous Ownership", lr.previousOwnership),
        kvRow("Famous Achievement", lr.famousAchievements),
        kvRow("Current Location", lr.currentLocation),
        kvRow("Hidden Secret", lr.hiddenSecret),
        kvRow("Weapon Legend", lr.weaponLegend),
      ].join("") +
      `<div class="lore-events"><strong>Historical Events:</strong><ul>${eventsHtml}</ul></div>`;

    // 4. Requirements
    const rq = weapon.requirements;
    el("requirementsBody").innerHTML = [
      kvRow("Recommended Level", rq.recommendedLevel),
      kvRow("Class Compatibility", rq.classCompatibility),
      kvRow("Element Compatibility", rq.elementCompatibility),
      kvRow("Skill Requirement", rq.skillRequirement),
      kvRow("Unlock Condition", rq.specialUnlockCondition),
      kvRow("Equipment Restriction", rq.equipmentRestriction),
    ].join("");

    // 5. Statistics (7 balanced stats)
    let statSum = 0;
    el("statsGrid").innerHTML = GEN.STAT_DEFS.map((def) => {
      const val = Number((weapon.stats && weapon.stats[def.key]) || 0);
      statSum += val;
      const pct = Math.max(0, Math.min(100, Math.round((val / def.max) * 100)));
      return `
        <div class="stat-row">
          <div class="stat-meta">
            <span>${escapeHtml(def.label)}</span>
            <strong style="color:${escapeHtml(rar.color)}">${val} <small>/${def.max}</small></strong>
          </div>
          <div class="stat-track">
            <div class="stat-fill" style="width:${pct}%;background:${escapeHtml(rar.color)}"></div>
          </div>
        </div>
      `;
    }).join("");
    const avg = Math.round(statSum / GEN.STAT_DEFS.length);
    el("statsSummaryBadge").textContent = `AVG ${avg} · TOTAL ${statSum}`;

    // 6. Abilities
    const ab = weapon.abilities;
    const abCards = [
      { tag: "PASSIVE ABILITY", name: ab.passive.name, desc: ab.passive.desc, cls: "ab-passive" },
      { tag: "PRIMARY ABILITY", name: ab.primary.name, desc: ab.primary.desc, cls: "ab-primary" },
      { tag: "SECONDARY ABILITY", name: ab.secondary.name, desc: ab.secondary.desc, cls: "ab-secondary" },
      { tag: "SPECIAL ABILITY", name: ab.special.name, desc: ab.special.desc, cls: "ab-special" },
      { tag: "ULTIMATE ABILITY", name: ab.ultimate.name, desc: ab.ultimate.desc, cls: "ab-ultimate" },
      { tag: "ELEMENTAL EFFECT", name: `${elem.label} Resonance`, desc: ab.elementalEffect, cls: "ab-element" },
      { tag: "UNIQUE TRAIT", name: "Signature Property", desc: ab.uniqueTrait, cls: "ab-trait" },
      { tag: "LIMITATION", name: "Tactical Trade-Off", desc: ab.limitation, cls: "ab-limit" },
    ];
    el("abilitiesGrid").innerHTML = abCards
      .map(
        (c) => `
        <article class="ability-card ${c.cls}">
          <span class="ability-tag">${escapeHtml(c.tag)}</span>
          <h4 class="ability-name">${escapeHtml(c.name)}</h4>
          <p class="ability-desc">${escapeHtml(c.desc)}</p>
        </article>
      `
      )
      .join("");

    updateArtForWeapon(weapon, preserveArt);
    renderProfileCardPreview();
  }

  function renderProfileCardPreview() {
    const host = el("profileCardPreview");
    const w = state.currentWeapon;
    if (!host || !w) return;

    const rar = w.rarity || { name: "Common", color: "#D4AF37", border: "#D4AF37" };
    const elemColor = (w.element && w.element.primary && w.element.primary.color) || "#C084FC";
    const statsHtml = GEN.STAT_DEFS.map((d) => {
      const v = Number((w.stats && w.stats[d.key]) || 0);
      const pct = Math.max(0, Math.min(100, Math.round((v / d.max) * 100)));
      return `
        <div class="pcard-stat">
          <div class="pcard-stat-top"><span>${escapeHtml(d.label)}</span><strong>${v}</strong></div>
          <div class="pcard-bar"><div style="width:${pct}%;background:${escapeHtml(rar.color)}"></div></div>
        </div>
      `;
    }).join("");

    host.style.borderColor = rar.border || rar.color;
    host.innerHTML = `
      <div class="pcard-top">
        <span class="pcard-id">WEAPON RNG // ${escapeHtml(w.id)}</span>
        <div class="pcard-pills">
          <span class="mini-badge" style="color:${escapeHtml(rar.color)};border-color:${escapeHtml(rar.color)}">${escapeHtml(rar.name.toUpperCase())}</span>
          <span class="mini-badge rank-mini">${escapeHtml(w.rank.name.toUpperCase())}</span>
        </div>
      </div>
      <h3 class="pcard-title">${escapeHtml(w.identity.name)}</h3>
      <p class="pcard-sub">${escapeHtml(w.identity.title)} &middot; ${escapeHtml(w.identity.category)} &middot; <span style="color:${escapeHtml(elemColor)}">${escapeHtml(w.element.label)}</span></p>
      <div class="pcard-body">
        <div class="pcard-art-col">
          <img src="${escapeHtml(state.currentArtSrc)}" alt="${escapeHtml(w.identity.name)} artwork" class="pcard-art-img" />
          <div class="pcard-meta-mini">
            <div><strong>Material:</strong> ${escapeHtml(w.appearance.mainMaterial)}</div>
            <div><strong>Creator:</strong> ${escapeHtml(w.lore.creator)}</div>
            <div><strong>Origin:</strong> ${escapeHtml(w.lore.civilization)}</div>
            <div><strong>Req:</strong> ${escapeHtml(w.requirements.recommendedLevel)}</div>
          </div>
        </div>
        <div class="pcard-info-col">
          <div class="pcard-stats-grid">${statsHtml}</div>
          <div class="pcard-abilities">
            <div><strong>Primary:</strong> ${escapeHtml(w.abilities.primary.name)} — ${escapeHtml(w.abilities.primary.desc)}</div>
            <div><strong>Ultimate:</strong> ${escapeHtml(w.abilities.ultimate.name)} — ${escapeHtml(w.abilities.ultimate.desc)}</div>
            <div><strong>Elemental:</strong> ${escapeHtml(w.abilities.elementalEffect)}</div>
          </div>
          <p class="pcard-lore">${escapeHtml(w.lore.shortLore)}</p>
        </div>
      </div>
      <div class="pcard-footer">RNGHUB &diams; WEAPON RNG v1.0.0 &diams; CONTZ104 &middot; STARLESS STUDIO</div>
    `;
  }

  function renderWeaponSet(setObj) {
    openDrawerFor("setSection");
    const host = el("setResultContainer");
    if (!host || !setObj) return;
    state.currentSet = setObj;

    host.innerHTML = `
      <div class="set-banner">
        <div>
          <span class="mini-badge" style="color:${escapeHtml(setObj.elementColor)};border-color:${escapeHtml(setObj.elementColor)}">${escapeHtml(setObj.element.toUpperCase())} SET</span>
          <h3 class="set-name">${escapeHtml(setObj.setName)}</h3>
          <p class="set-meta">Forged by <strong>${escapeHtml(setObj.creator)}</strong> of <strong>${escapeHtml(setObj.civilization)}</strong> &middot; ${escapeHtml(setObj.visualTheme)}</p>
        </div>
      </div>
      <div class="set-bonuses">
        <div class="bonus-box"><strong>(2-Piece Bonus):</strong> ${escapeHtml(setObj.bonus2)}</div>
        <div class="bonus-box"><strong>(4-Piece Bonus):</strong> ${escapeHtml(setObj.bonus4)}</div>
      </div>
      <div class="set-weapons-grid">
        ${setObj.weapons
          .map(
            (w, idx) => `
          <article class="set-card" style="border-color:${escapeHtml(w.rarity.color)}66">
            <div class="armory-card-top">
              <span class="mini-badge" style="color:${escapeHtml(w.rarity.color)};border-color:${escapeHtml(w.rarity.color)}">${escapeHtml(w.rarity.name)}</span>
              <span class="mini-badge rank-mini">${escapeHtml(w.rank.name)}</span>
            </div>
            <h4>${escapeHtml(w.identity.name)}</h4>
            <p class="armory-card-sub">${escapeHtml(w.identity.category)} &middot; ${escapeHtml(w.identity.weaponType)}</p>
            <p class="armory-card-meta">Primary: ${escapeHtml(w.abilities.primary.name)}</p>
            <div class="armory-card-actions">
              <button type="button" class="btn btn-xs btn-primary" data-set-act="open" data-idx="${idx}">INSPECT</button>
              <button type="button" class="btn btn-xs btn-emerald" data-set-act="save" data-idx="${idx}">SAVE</button>
            </div>
          </article>
        `
          )
          .join("")}
      </div>
    `;

    host.querySelectorAll("button[data-set-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx"));
        const act = btn.getAttribute("data-set-act");
        const w = setObj.weapons[idx];
        if (!w) return;
        if (act === "open") {
          renderWeapon(w);
          el("profileSection").scrollIntoView({ behavior: "smooth" });
          showStatus(`Inspecting set piece: ${w.identity.name}`, "info");
        } else if (act === "save") {
          handleSaveWeapon(w);
        }
      });
    });
  }

  function renderLegendarySpotlight(w) {
    const host = el("legendarySpotlight");
    if (!host || !w) return;
    host.innerHTML = `
      <div class="leg-card" style="border-color:${escapeHtml(w.rarity.color)}">
        <div class="armory-card-top">
          <span class="mini-badge" style="color:${escapeHtml(w.rarity.color)};border-color:${escapeHtml(w.rarity.color)}">${escapeHtml(w.rarity.name.toUpperCase())}</span>
          <span class="mini-badge rank-mini">${escapeHtml(w.rank.name)}</span>
          <span class="mini-badge">${escapeHtml(w.element.label)}</span>
        </div>
        <h3 class="leg-name">${escapeHtml(w.identity.name)}</h3>
        <p class="leg-meta">${escapeHtml(w.identity.category)} &middot; Forged by ${escapeHtml(w.lore.creator)} (${escapeHtml(w.lore.civilization)})</p>
        <p class="leg-lore">${escapeHtml(w.lore.shortLore)}</p>
        <div class="leg-details">
          <div><strong>Ultimate Ability:</strong> ${escapeHtml(w.abilities.ultimate.name)} — ${escapeHtml(w.abilities.ultimate.desc)}</div>
          <div><strong>Unlock Condition:</strong> ${escapeHtml(w.requirements.specialUnlockCondition)}</div>
          <div><strong>Hidden Secret:</strong> ${escapeHtml(w.lore.hiddenSecret)}</div>
        </div>
      </div>
    `;
  }

  function renderComparison(weaponA, weaponB) {
    const host = el("comparisonContainer");
    if (!host) return;
    if (!weaponA || !weaponB) {
      host.innerHTML = '<div class="empty-state">Select two weapons to compare side by side.</div>';
      return;
    }
    state.compareA = weaponA;
    state.compareB = weaponB;
    const res = CMP.compareWeapons(weaponA, weaponB);
    if (!res) return;

    const sideCard = (tag, w) => `
      <div class="cmp-side" style="border-color:${escapeHtml(w.rarity.color)}66">
        <div class="armory-card-top">
          <span class="mini-badge">${escapeHtml(tag)}</span>
          <span class="mini-badge" style="color:${escapeHtml(w.rarity.color)};border-color:${escapeHtml(w.rarity.color)}">${escapeHtml(w.rarity.name)}</span>
          <span class="mini-badge rank-mini">${escapeHtml(w.rank.name)}</span>
        </div>
        <h4>${escapeHtml(w.identity.name)}</h4>
        <p class="armory-card-sub">${escapeHtml(w.identity.category)} &middot; ${escapeHtml(w.element.label)}</p>
        <p class="cmp-ab"><strong>Primary:</strong> ${escapeHtml(w.abilities.primary.name)}</p>
        <p class="cmp-ab"><strong>Ultimate:</strong> ${escapeHtml(w.abilities.ultimate.name)}</p>
        <p class="cmp-ab"><strong>Unique Trait:</strong> ${escapeHtml(w.abilities.uniqueTrait)}</p>
      </div>
    `;

    const rowsHtml = res.statRows
      .map((r) => {
        const pctA = Math.round((r.a / r.max) * 100);
        const pctB = Math.round((r.b / r.max) * 100);
        return `
          <div class="cmp-stat-row">
            <span class="cmp-val-a ${r.lean === "A" ? "lean-hi" : ""}">${r.a}</span>
            <div class="cmp-dual-bars">
              <div class="cmp-bar-left"><div style="width:${pctA}%;background:${escapeHtml(weaponA.rarity.color)}"></div></div>
              <span class="cmp-stat-label">${escapeHtml(r.label)}</span>
              <div class="cmp-bar-right"><div style="width:${pctB}%;background:${escapeHtml(weaponB.rarity.color)}"></div></div>
            </div>
            <span class="cmp-val-b ${r.lean === "B" ? "lean-hi" : ""}">${r.b}</span>
          </div>
        `;
      })
      .join("");

    host.innerHTML = `
      <div class="cmp-header-grid">
        ${sideCard("SLOT A", weaponA)}
        ${sideCard("SLOT B", weaponB)}
      </div>
      <div class="cmp-stats-box">${rowsHtml}</div>
      <div class="cmp-summary">
        <p><strong>Slot A Profile:</strong> ${escapeHtml(res.summaryA)}</p>
        <p><strong>Slot B Profile:</strong> ${escapeHtml(res.summaryB)}</p>
        <p class="cmp-note">${escapeHtml(res.tacticalNote)}</p>
      </div>
    `;
  }

  function renderBatch(list) {
    const panel = el("batchPanel");
    const host = el("batchList");
    if (!panel || !host) return;
    panel.classList.remove("hidden");
    host.innerHTML = list
      .map(
        (w, i) => `
        <article class="armory-card" style="border-color:${escapeHtml(w.rarity.color)}55">
          <div class="armory-card-top">
            <span class="mini-badge" style="color:${escapeHtml(w.rarity.color)};border-color:${escapeHtml(w.rarity.color)}">${escapeHtml(w.rarity.name)}</span>
            <span class="mini-badge rank-mini">${escapeHtml(w.rank.name)}</span>
            <span class="mini-badge">${escapeHtml(w.element.label)}</span>
          </div>
          <h4 class="armory-card-name">${escapeHtml(w.identity.name)}</h4>
          <p class="armory-card-sub">${escapeHtml(w.identity.category)}</p>
          <div class="armory-card-actions">
            <button type="button" class="btn btn-xs btn-primary" data-batch-act="open" data-idx="${i}">OPEN</button>
            <button type="button" class="btn btn-xs btn-emerald" data-batch-act="save" data-idx="${i}">SAVE</button>
            <button type="button" class="btn btn-xs btn-secondary" data-batch-act="compare" data-idx="${i}">COMPARE B</button>
          </div>
        </article>
      `
      )
      .join("");

    host.querySelectorAll("button[data-batch-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx"));
        const act = btn.getAttribute("data-batch-act");
        const w = list[idx];
        if (!w) return;
        if (act === "open") {
          renderWeapon(w);
          el("profileSection").scrollIntoView({ behavior: "smooth" });
        } else if (act === "save") {
          handleSaveWeapon(w);
        } else if (act === "compare") {
          renderComparison(state.currentWeapon || list[0], w);
          el("comparisonSection").scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  function getArmoryFilters() {
    return {
      search: (el("armorySearch") && el("armorySearch").value) || "",
      category: (el("armoryCategoryFilter") && el("armoryCategoryFilter").value) || "All",
      rarity: (el("armoryRarityFilter") && el("armoryRarityFilter").value) || "All",
      element: (el("armoryElementFilter") && el("armoryElementFilter").value) || "All",
      rank: (el("armoryRankFilter") && el("armoryRankFilter").value) || "All",
      sort: (el("armorySort") && el("armorySort").value) || "newest",
      favouritesOnly: Boolean(el("armoryFavOnly") && el("armoryFavOnly").checked),
    };
  }

  function refreshArmory() {
    ARMORY.renderArmoryList(el("armoryList"), el("armoryCountBadge"), getArmoryFilters(), {
      onOpen(weapon) {
        renderWeapon(weapon);
        el("profileSection").scrollIntoView({ behavior: "smooth" });
        showStatus(`Loaded "${weapon.identity.name}" from Armory.`, "info");
      },
      onCompare(weapon) {
        const slotA = state.currentWeapon || GEN.generateWeapon();
        renderComparison(slotA, weapon);
        el("comparisonSection").scrollIntoView({ behavior: "smooth" });
        showStatus(`Comparing "${slotA.identity.name}" vs "${weapon.identity.name}".`, "info");
      },
      onToggleFav(id) {
        const res = STORE.toggleFavourite(id);
        refreshArmory();
        showStatus(res ? "Marked weapon as Favourite (★)." : "Removed weapon from Favourites.", "info");
      },
      onDelete(id) {
        STORE.deleteFromArmory(id);
        refreshArmory();
        showStatus("Weapon removed from Armory.", "warn");
      },
    });
  }

  function handleSaveWeapon(weapon) {
    const target = weapon || state.currentWeapon;
    if (!target) return;
    const res = STORE.saveToArmory(target);
    if (res.ok) {
      refreshArmory();
      showStatus(`Saved "${target.identity.name}" to Armory!`, "success");
    } else if (res.reason === "duplicate") {
      showStatus(`"${target.identity.name}" is already in your Armory.`, "info");
    } else {
      showStatus("Could not save to Armory (browser storage limit reached).", "warn");
    }
  }

  function handleGenerateAiArt() {
    if (!state.currentWeapon) return;
    const rem = IMG.getCooldownRemaining();
    if (rem > 0) {
      showStatus(`Pollinations.ai free cooldown active: please wait ${rem}s before requesting another AI image.`, "warn");
      return;
    }
    const styleKey = (el("imageStyleSelect") && el("imageStyleSelect").value) || "showcase";
    readOptionsFromUI();
    const prompt = IMG.buildPrompt(state.currentWeapon, styleKey);
    const promptEl = el("artPromptText");
    if (promptEl) promptEl.value = prompt;

    const url = IMG.generateAiImageUrl(prompt);
    IMG.markCooldownNow();
    startCooldownTicker();

    const st = el("artStatusText");
    if (st) st.textContent = "Generating AI pixel artwork via Pollinations.ai Classic... (stats & lore unchanged)";
    showStatus("Requesting free AI weapon pixel artwork (weapon profile unchanged)...", "info");

    const imgEl = el("weaponArtImg");
    const loader = new window.Image();
    loader.onload = () => {
      setDisplayedArt(url, "ai", `AI artwork ready (${IMG.getStyle(styleKey).label}).`);
      showStatus("AI weapon artwork generated!", "success");
    };
    loader.onerror = () => {
      if (imgEl && state.currentArtMode !== "uploaded") {
        setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "AI image service busy — default placeholder kept. You can copy the prompt or upload a local image.");
      }
      showStatus("Free AI image server did not respond in time. Prompt is ready to copy or upload your own artwork.", "warn");
    };
    loader.src = url;
  }

  function startCooldownTicker() {
    if (state.cooldownTimer) window.clearInterval(state.cooldownTimer);
    const updateBtn = () => {
      const rem = IMG.getCooldownRemaining();
      const b1 = el("btnGenAiArt");
      const b2 = el("btnRegenAiArt");
      if (rem > 0) {
        if (b1) { b1.disabled = true; b1.textContent = `WAIT ${rem}s`; }
        if (b2) { b2.disabled = true; b2.textContent = `WAIT ${rem}s`; }
      } else {
        if (b1) { b1.disabled = false; b1.textContent = "GENERATE IMAGE"; }
        if (b2) { b2.disabled = false; b2.textContent = "REGENERATE IMAGE"; }
        if (state.cooldownTimer) {
          window.clearInterval(state.cooldownTimer);
          state.cooldownTimer = null;
        }
      }
    };
    updateBtn();
    state.cooldownTimer = window.setInterval(updateBtn, 1000);
  }

  async function handleExportPng(allowFallback) {
    if (!state.currentWeapon) return;
    showStatus("Rendering collectible 900x1280 PNG Weapon Card...", "info");
    const src = allowFallback ? IMG.DEFAULT_PLACEHOLDER : state.currentArtSrc;
    const res = await EXP.exportCardPng(state.currentWeapon, src, { allowPlaceholderFallback: Boolean(allowFallback) });
    const corsBox = el("corsFallbackBox");
    if (res.ok) {
      if (corsBox) corsBox.classList.add("hidden");
      showStatus("Weapon Profile Card PNG downloaded!", "success");
    } else if (res.corsBlocked) {
      if (corsBox) corsBox.classList.remove("hidden");
      showStatus(res.message, "warn");
    } else {
      showStatus(res.message || "PNG export failed.", "warn");
    }
  }

  function bindEvents() {
    const forgeNormal = (ignoreLocks) => {
      const cfg = readOptionsFromUI();
      const w = GEN.generateWeapon(
        { categoryFilter: cfg.categoryFilter, elementFilter: cfg.elementFilter },
        ignoreLocks ? {} : cfg.locks,
        state.currentWeapon
      );
      renderWeapon(w);
      showStatus(`Forged ${w.rarity.name} ${w.identity.category}: "${w.identity.name}" (${w.rank.name}).`, "success");
    };

    const forgeLeg = () => {
      const cfg = readOptionsFromUI();
      const w = GEN.generateLegendaryWeapon({
        categoryFilter: cfg.categoryFilter,
        elementFilter: cfg.elementFilter,
      });
      renderWeapon(w);
      renderLegendarySpotlight(w);
      showStatus(`Awakened ${w.rarity.name} weapon: "${w.identity.name}"!`, "success");
    };

    el("btnHeroGenerate").addEventListener("click", () => {
      forgeNormal(false);
      el("profileSection").scrollIntoView({ behavior: "smooth" });
    });
    if (el("btnHeroLegendary")) el("btnHeroLegendary").addEventListener("click", () => {
      forgeLeg();
      el("legendarySection").scrollIntoView({ behavior: "smooth" });
    });
    if (el("btnHeroSet")) el("btnHeroSet").addEventListener("click", () => {
      renderWeaponSet(SET_GEN.generateWeaponSet());
      el("setSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Forged a matching 4-weapon collection!", "success");
    });

    el("btnGenerate").addEventListener("click", () => forgeNormal(false));
    el("btnRegenerateAll").addEventListener("click", () => forgeNormal(true));

    el("btnGenerateBatch").addEventListener("click", () => {
      const cfg = readOptionsFromUI();
      const batch = GEN.generateBatch(
        cfg.batchCount,
        { categoryFilter: cfg.categoryFilter, elementFilter: cfg.elementFilter },
        cfg.locks,
        state.currentWeapon
      );
      renderBatch(batch);
      showStatus(`Forged batch of ${batch.length} weapons!`, "success");
    });

    el("btnClearBatch").addEventListener("click", () => {
      el("batchPanel").classList.add("hidden");
    });

    el("btnSaveArmory").addEventListener("click", () => handleSaveWeapon(state.currentWeapon));
    el("btnCardSaveArmory").addEventListener("click", () => handleSaveWeapon(state.currentWeapon));

    el("btnCopyProfile").addEventListener("click", () =>
      copyText(formatWeaponPlainText(state.currentWeapon), "Full weapon profile copied!")
    );
    el("btnCardCopyProfile").addEventListener("click", () =>
      copyText(formatWeaponPlainText(state.currentWeapon), "Full weapon profile copied!")
    );

    el("btnResetGenerator").addEventListener("click", () => {
      el("categoryFilter").value = "Any";
      el("elementFilter").value = "Any";
      el("batchCount").value = "3";
      ["lockCategory", "lockRarity", "lockRank", "lockElement", "lockMaterial", "lockOrigin"].forEach((id) => {
        if (el(id)) el(id).checked = false;
      });
      el("batchPanel").classList.add("hidden");
      readOptionsFromUI();
      forgeNormal(true);
      showStatus("Generator reset to defaults and forged a fresh weapon.", "info");
    });

    // Individual section randomizers
    const secButtons = [
      ["btnRandIdentity", "identity", "Identity"],
      ["btnRandAppearance", "appearance", "Appearance"],
      ["btnRandAbilities", "abilities", "Abilities"],
      ["btnRandStats", "stats", "Statistics"],
      ["btnRandLore", "lore", "Origin & Lore"],
      ["btnRandRequirements", "requirements", "Requirements"],
    ];
    secButtons.forEach(([id, secKey, label]) => {
      el(id).addEventListener("click", () => {
        const cfg = readOptionsFromUI();
        const updated = GEN.randomizeSection(
          state.currentWeapon,
          secKey,
          cfg.locks,
          { categoryFilter: cfg.categoryFilter, elementFilter: cfg.elementFilter }
        );
        renderWeapon(updated, { preserveArt: true });
        showStatus(`Rerolled ${label} section (locked attributes preserved).`, "info");
      });
    });

    // Set & Legendary buttons
    el("btnGenerateSet").addEventListener("click", () => {
      renderWeaponSet(SET_GEN.generateWeaponSet());
      showStatus("Generated a matching 4-weapon Armory Set!", "success");
    });

    el("btnGenerateLegendary").addEventListener("click", forgeLeg);

    // AI Image controls
    el("imageStyleSelect").addEventListener("change", () => {
      readOptionsFromUI();
      if (state.currentWeapon) {
        el("artPromptText").value = IMG.buildPrompt(state.currentWeapon, el("imageStyleSelect").value);
      }
    });
    el("btnGenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnRegenAiArt").addEventListener("click", handleGenerateAiArt);

    el("btnUploadArt").addEventListener("click", () => el("uploadArtInput").click());
    el("uploadArtInput").addEventListener("change", async (evt) => {
      const file = evt.target.files && evt.target.files[0];
      evt.target.value = "";
      if (!file || !state.currentWeapon) return;
      try {
        const dataUrl = await IMG.compressUploadedFile(file);
        STORE.saveUpload(state.currentWeapon.id, { mode: "uploaded", src: dataUrl });
        setDisplayedArt(dataUrl, "uploaded", "Uploaded & compressed local weapon artwork.");
        updateUploadQuotaUI();
        showStatus("Local weapon artwork uploaded and saved!", "success");
      } catch (err) {
        showStatus(err.message || "Could not upload image.", "warn");
      }
    });

    el("btnRestoreDefaultArt").addEventListener("click", () => {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Restored default pixel-art weapon placeholder.");
      showStatus("Default weapon placeholder restored.", "info");
    });

    el("btnRemoveUpload").addEventListener("click", () => {
      if (!state.currentWeapon) return;
      STORE.removeUpload(state.currentWeapon.id);
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Removed saved local upload for this weapon.");
      updateUploadQuotaUI();
      showStatus("Saved upload removed.", "info");
    });

    el("btnCopyPrompt").addEventListener("click", () =>
      copyText(el("artPromptText").value, "AI weapon art prompt copied!")
    );

    // Export & CORS buttons
    el("btnExportPng").addEventListener("click", () => handleExportPng(false));
    el("btnExportPdf").addEventListener("click", () => EXP.printPdf());
    el("btnCorsUsePdf").addEventListener("click", () => EXP.printPdf());
    el("btnCorsUsePlaceholder").addEventListener("click", () => handleExportPng(true));

    // Comparison controls
    el("btnCompareCurrentRandom").addEventListener("click", () => {
      const a = state.currentWeapon || GEN.generateWeapon();
      const b = GEN.generateWeapon();
      renderComparison(a, b);
      showStatus("Comparing current weapon against a freshly forged rival.", "info");
    });
    el("btnCompareTwoRandom").addEventListener("click", () => {
      renderComparison(GEN.generateWeapon(), GEN.generateWeapon());
      showStatus("Comparing two randomly forged weapons.", "info");
    });
    el("btnSwapCompare").addEventListener("click", () => {
      if (!state.compareA || !state.compareB) {
        showStatus("Generate a comparison first before swapping.", "warn");
        return;
      }
      renderComparison(state.compareB, state.compareA);
      showStatus("Swapped Slot A and Slot B.", "info");
    });

    // Armory search/filter controls
    ["armorySearch", "armoryCategoryFilter", "armoryRarityFilter", "armoryElementFilter", "armoryRankFilter", "armorySort", "armoryFavOnly"].forEach((id) => {
      const node = el(id);
      if (!node) return;
      const evtName = node.tagName === "INPUT" && node.type === "search" ? "input" : "change";
      node.addEventListener(evtName, refreshArmory);
    });

    el("btnClearArmory").addEventListener("click", () => {
      if (STORE.getArmory().length === 0) {
        showStatus("Armory is already empty.", "info");
        return;
      }
      const ok = typeof window.confirm === "function"
        ? window.confirm("Clear ALL saved weapons from your local WEAPON RNG Armory?")
        : true;
      if (!ok) return;
      STORE.clearArmory();
      refreshArmory();
      showStatus("Armory cleared.", "warn");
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
