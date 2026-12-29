/**
 * MAGIC RNG — Main Arcane Grimoire UI Controller
 * Coordinates Dashboard, Magic Generator, Spell Generator, Magic Combination,
 * Magic System, Mastery & Evolution, 4-Tab Grimoire, Magic Comparison, AI Art & Export.
 */
(function (window, document) {
  "use strict";

  const DATA = window.MagicData;
  const STORE = window.MagicStorage;
  const GEN = window.MagicGenerator;
  const CMP = window.MagicComparison;
  const GRIM = window.MagicGrimoire;
  const IMG = window.MagicImageGenerator;
  const EXP = window.MagicExport;

  const state = {
    currentMagic: null,
    currentSpell: null,
    currentCombo: null,
    currentSystem: null,
    currentEvolution: null,
    evolutionStep: 1,
    artSubject: null,
    currentArtSrc: IMG.DEFAULT_PLACEHOLDER,
    currentArtMode: "placeholder",
    activeTab: "magic",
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
    el("dashMagicCount").textContent = String(c.magic);
    el("dashSpellCount").textContent = String(c.spells);
    el("dashHybridCount").textContent = String(c.hybrids);
    el("dashSystemCount").textContent = String(c.systems);
  }

  function populateDropdowns() {
    const catOpts = DATA.CATEGORIES.map((c) => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join("");
    const elOpts = DATA.ELEMENTS.map((e) => `<option value="${escapeHtml(e.name)}">${escapeHtml(e.name)}</option>`).join("");
    const spOpts = DATA.SPELL_TYPES.map((s) => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)}</option>`).join("");
    const rarOpts = DATA.RARITIES.map((r) => `<option value="${escapeHtml(r.name)}">${escapeHtml(r.name)}</option>`).join("");
    const rkOpts = DATA.RANKS.map((rk) => `<option value="${escapeHtml(rk.name)}">${escapeHtml(rk.name)}</option>`).join("");

    el("categoryFilter").innerHTML = '<option value="Any">Any Category (15+)</option>' + catOpts;
    el("categoryFilter").value = state.settings.categoryFilter || "Any";

    el("elementFilter").innerHTML = '<option value="Any">Any Element (20)</option>' + elOpts;
    el("elementFilter").value = state.settings.elementFilter || "Any";

    el("spellTypeFilter").innerHTML = '<option value="Any">Any Spell Type (9)</option>' + spOpts;
    el("spellElementFilter").innerHTML = '<option value="Any">Any Element</option>' + elOpts;

    el("grimCategoryFilter").innerHTML =
      '<option value="All">All Categories</option>' + catOpts + spOpts + '<option value="Hybrid">Hybrid Arts</option><option value="World Magic System">World Magic System</option>';
    el("grimRarityFilter").innerHTML = '<option value="All">All Rarities</option>' + rarOpts;
    el("grimRankFilter").innerHTML = '<option value="All">All Ranks</option>' + rkOpts;

    el("batchCount").value = String(state.settings.batchCount || 3);
    state.activeTab = state.settings.grimoireTab || "magic";

    const lockMap = {
      lockCategory: "category",
      lockSchool: "school",
      lockElement: "element",
      lockRarity: "rarity",
      lockRank: "rank",
      lockOrigin: "origin",
    };
    Object.entries(lockMap).forEach(([id, key]) => {
      const cb = el(id);
      if (cb) cb.checked = Boolean(state.settings.locks && state.settings.locks[key]);
    });
  }

  function readSettingsFromUI() {
    const locks = {
      category: Boolean(el("lockCategory") && el("lockCategory").checked),
      school: Boolean(el("lockSchool") && el("lockSchool").checked),
      element: Boolean(el("lockElement") && el("lockElement").checked),
      rarity: Boolean(el("lockRarity") && el("lockRarity").checked),
      rank: Boolean(el("lockRank") && el("lockRank").checked),
      origin: Boolean(el("lockOrigin") && el("lockOrigin").checked),
    };
    state.settings = {
      categoryFilter: (el("categoryFilter") && el("categoryFilter").value) || "Any",
      elementFilter: (el("elementFilter") && el("elementFilter").value) || "Any",
      batchCount: Number((el("batchCount") && el("batchCount").value) || 3),
      grimoireTab: state.activeTab || "magic",
      locks,
    };
    STORE.saveSettings(state.settings);
    return state.settings;
  }

  function updateUploadQuotaUI() {
    const q = el("uploadQuotaText");
    if (q) q.textContent = `${STORE.getUploadCount()} / ${STORE.MAX_UPLOADS}`;
  }

  function setDisplayedArt(src, mode, statusMsg) {
    state.currentArtSrc = src || IMG.DEFAULT_PLACEHOLDER;
    state.currentArtMode = mode || "placeholder";

    el("magicArtImg").src = state.currentArtSrc;
    const labels = { placeholder: "PLACEHOLDER", ai: "AI PIXEL ART", uploaded: "LOCAL UPLOAD" };
    el("artModeBadge").textContent = labels[state.currentArtMode] || "PLACEHOLDER";
    if (statusMsg) el("artStatusText").textContent = statusMsg;

    const sub = state.artSubject || state.currentMagic;
    const hasSaved = Boolean(sub && STORE.getUpload(sub.id));
    el("btnRemoveUpload").classList.toggle("hidden", !hasSaved);

    renderMagicCardPreview();
  }

  function syncArtSubject(entry, label, preserveArt) {
    state.artSubject = entry;
    el("artSubjectName").textContent = entry ? `${entry.name} (${label || "Magic"})` : "Current Magic";
    el("artPromptText").value = entry ? IMG.buildPrompt(entry, label) : "";
    el("corsFallbackBox").classList.add("hidden");

    const saved = entry ? STORE.getUpload(entry.id) : null;
    if (saved && saved.src) {
      setDisplayedArt(saved.src, "uploaded", "Loaded saved local artwork for this entry.");
    } else if (!preserveArt) {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Showing default pixel-art arcane placeholder.");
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

  function renderMagic(magic, opts) {
    revealMainResults();
    if (!magic) return;
    const preserveArt = Boolean(opts && opts.preserveArt);
    state.currentMagic = magic;
    state.evolutionStep = 1;
    STORE.saveCurrentMagic(magic);

    const rar = magic.rarity;
    const rnk = magic.rank;
    const sec = el("magicGenSection");
    if (sec) sec.style.setProperty("--rarity-border", rar.border || rar.color);

    el("magicTitleHeading").textContent = magic.name;
    el("magicSubtitle").textContent = `${magic.category} — ${magic.school} (${magic.masteryLevel})`;

    const rBadge = el("rarityBadge");
    rBadge.textContent = rar.name.toUpperCase();
    rBadge.style.color = rar.color;
    rBadge.style.borderColor = rar.border || rar.color;
    rBadge.style.backgroundColor = rar.badgeBg || "#1A1228";

    const rkBadge = el("rankBadge");
    rkBadge.textContent = rnk.name.toUpperCase();
    rkBadge.style.color = rnk.color || "#F5D76E";

    const eBadge = el("elementBadge");
    eBadge.textContent = magic.element.toUpperCase();
    eBadge.style.color = magic.elementColor || "#C084FC";
    eBadge.style.borderColor = magic.elementColor || "#C084FC";

    el("magicIdBadge").textContent = magic.id;

    el("magicIdentityBody").innerHTML = [
      kvRow("Magic Name", magic.name),
      kvRow("Magic ID", magic.id),
      kvRow("Category", magic.category),
      kvRow("Magic School", magic.school),
      kvRow("Elemental Affinity", magic.element),
      kvRow("Rank & Mastery Level", `${rnk.name} · ${magic.masteryLevel}`),
      kvRow("Rarity", rar.name),
      kvRow("Origin", magic.origin),
      kvRow("Description", magic.description),
      kvRow("Visual Appearance", magic.visualAppearance),
    ].join("");

    el("magicTraitsBody").innerHTML = [
      kvRow("Special Properties", (magic.specialProperties || []).join(" · ")),
      kvRow("Strengths", (magic.strengths || []).join(" · ")),
      kvRow("Weaknesses", (magic.weaknesses || []).join(" · ")),
      kvRow("Limitations", magic.limitations),
      kvRow("Advanced Evolution", magic.advancedEvolution),
    ].join("");

    syncArtSubject(magic, "fantasy RPG magic discipline", preserveArt);
    renderMagicCardPreview();
  }

  function renderMagicCardPreview() {
    const host = el("magicCardPreview");
    const m = state.currentMagic;
    if (!host || !m) return;
    host.style.borderColor = m.rarity.border || m.rarity.color;
    host.innerHTML = `
      <div class="pcard-top">
        <span class="pcard-id">MAGIC RNG GRIMOIRE // ${escapeHtml(m.id)}</span>
        <div class="pcard-pills">
          <span class="mini-badge" style="color:${escapeHtml(m.rarity.color)};border-color:${escapeHtml(m.rarity.color)}">${escapeHtml(m.rarity.name.toUpperCase())}</span>
          <span class="mini-badge rank-mini">${escapeHtml(m.rank.name.toUpperCase())}</span>
        </div>
      </div>
      <h3 class="pcard-title">${escapeHtml(m.name)}</h3>
      <p class="pcard-sub">${escapeHtml(m.category)} &middot; <span style="color:${escapeHtml(m.elementColor || "#C084FC")}">${escapeHtml(m.element)}</span> &middot; ${escapeHtml(m.masteryLevel)}</p>
      <div class="pcard-body">
        <div class="pcard-art-col">
          <img src="${escapeHtml(state.currentArtSrc)}" alt="${escapeHtml(m.name)} illustration" class="pcard-art-img" />
          <div class="pcard-meta-mini">
            <div><strong>School:</strong> ${escapeHtml(m.school)}</div>
            <div><strong>Evolution:</strong> ${escapeHtml(m.advancedEvolution)}</div>
          </div>
        </div>
        <div class="pcard-info-col">
          <p class="pcard-desc">${escapeHtml(m.description)}</p>
          <div class="pcard-facts">
            <div><strong>Visuals:</strong> ${escapeHtml(m.visualAppearance)}</div>
            <div><strong>Special Properties:</strong> ${escapeHtml((m.specialProperties || []).join(" · "))}</div>
            <div><strong>Strengths:</strong> ${escapeHtml((m.strengths || []).join(" · "))}</div>
            <div><strong>Weaknesses:</strong> ${escapeHtml((m.weaknesses || []).join(" · "))}</div>
            <div><strong>Limitation:</strong> ${escapeHtml(m.limitations)}</div>
          </div>
        </div>
      </div>
      <div class="pcard-footer">RNGHUB &diams; MAGIC RNG v1.0.0 &diams; CONTZ104 &middot; STARLESS STUDIO</div>
    `;
  }

  function renderSpell(sp) {
    if (!sp) return;
    state.currentSpell = sp;
    el("spellResultContainer").innerHTML = `
      <div class="special-card" style="border-color:${escapeHtml(sp.rarity.color)}88">
        <div class="card-badge-row">
          <span class="mini-badge" style="color:${escapeHtml(sp.rarity.color)};border-color:${escapeHtml(sp.rarity.color)}">${escapeHtml(sp.rarity.name.toUpperCase())}</span>
          <span class="mini-badge rank-mini">${escapeHtml(sp.rank.name.toUpperCase())}</span>
          <span class="mini-badge" style="color:${escapeHtml(sp.elementColor)};border-color:${escapeHtml(sp.elementColor)}">${escapeHtml(sp.element.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(sp.spellType.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(sp.id)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(sp.name)}</h3>
        <div class="telemetry-grid">
          ${tileCell("Magic School", sp.school)}
          ${tileCell("Fictional Effect", sp.fictionalEffect)}
          ${tileCell("Visual Effect", sp.visualEffect)}
          ${tileCell("Target Type", sp.targetType)}
          ${tileCell("Range Category", sp.rangeCategory)}
          ${tileCell("Duration Category", sp.durationCategory)}
          ${tileCell("Casting Concept", sp.castingConcept)}
          ${tileCell("Mastery Requirement", sp.masteryRequirement)}
          ${tileCell("Strengths", sp.strengths)}
          ${tileCell("Weaknesses", sp.weaknesses)}
          ${tileCell("Limitations", sp.limitations)}
        </div>
      </div>
    `;
  }

  function renderCombination(hyb) {
    if (!hyb) return;
    state.currentCombo = hyb;
    el("parentALabel").textContent = hyb.parentTypes[0];
    el("parentBLabel").textContent = hyb.parentTypes[1];

    el("comboResultContainer").innerHTML = `
      <div class="special-card" style="border-color:${escapeHtml(hyb.rarity.color)}">
        <div class="card-badge-row">
          <span class="mini-badge" style="color:${escapeHtml(hyb.rarity.color)};border-color:${escapeHtml(hyb.rarity.color)}">${escapeHtml(hyb.rarity.name.toUpperCase())}</span>
          <span class="mini-badge rank-mini">${escapeHtml(hyb.rank.name.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(hyb.parentTypes[0])} + ${escapeHtml(hyb.parentTypes[1])}</span>
          <span class="mini-badge">${escapeHtml(hyb.id)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(hyb.name)}</h3>
        <div class="telemetry-grid">
          ${tileCell("Hybrid Category", hyb.category)}
          ${tileCell("Parent Magic Types", hyb.parentTypes.join(" + "))}
          ${tileCell("Elemental Affinity", hyb.element)}
          ${tileCell("Description", hyb.description)}
          ${tileCell("Special Ability", hyb.specialAbility)}
          ${tileCell("Visual Appearance", hyb.visualAppearance)}
          ${tileCell("Strengths", hyb.strengths)}
          ${tileCell("Weaknesses", hyb.weaknesses)}
        </div>
      </div>
    `;
  }

  function renderMagicSystem(sys) {
    openDrawerFor("systemSection");
    if (!sys) return;
    state.currentSystem = sys;
    const schoolsList = (sys.magicSchools || []).map((s) => `<li>${escapeHtml(s)}</li>`).join("");
    const forbList = (sys.rareForbiddenBranches || []).map((f) => `<li>${escapeHtml(f)}</li>`).join("");
    el("systemResultContainer").innerHTML = `
      <div class="special-card" style="border-color:${escapeHtml(sys.rarity.color)}88">
        <div class="card-badge-row">
          <span class="mini-badge" style="color:${escapeHtml(sys.rarity.color)};border-color:${escapeHtml(sys.rarity.color)}">${escapeHtml(sys.rarity.name.toUpperCase())}</span>
          <span class="mini-badge rank-mini">${escapeHtml(sys.rank.name.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(sys.id)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(sys.name)}</h3>
        <div class="telemetry-grid">
          ${tileCell("Source of Magic", sys.sourceOfMagic)}
          ${tileCell("How Magic Works", sys.howMagicWorks)}
          ${tileCell("Access Requirements", sys.accessRequirements)}
          ${tileCell("Mastery Progression", sys.masteryProgression)}
          ${tileCell("Limitations", sys.limitations)}
          ${tileCell("Fictional Risks", sys.fictionalRisks)}
          ${tileCell("Social & Cultural Role", sys.socialCulturalRole)}
          ${tileCell("Historical Background", sys.historicalBackground)}
        </div>
        <div class="sys-lists-grid">
          <div class="lore-events"><strong>Core Magic Schools:</strong><ul>${schoolsList}</ul></div>
          <div class="lore-events"><strong>Rare / Forbidden Branches:</strong><ul>${forbList}</ul></div>
        </div>
      </div>
    `;
  }

  function renderEvolution(evo) {
    openDrawerFor("evolutionSection");
    if (!evo) return;
    state.currentEvolution = evo;
    const ladderHtml = (evo.ladder || [])
      .map((stage, i) => `<span class="ladder-step ${i <= evo.ladderIndex ? "active" : ""}">${escapeHtml(stage)}</span>`)
      .join("");
    const abList = (evo.newAbilities || []).map((a) => `<li>${escapeHtml(a)}</li>`).join("");

    el("evolutionResultContainer").innerHTML = `
      <div class="special-card" style="border-color:${escapeHtml(evo.evolutionRarity.color)}">
        <div class="card-badge-row">
          <span class="mini-badge">${escapeHtml(evo.currentRank)} &rarr; ${escapeHtml(evo.nextRank)}</span>
          <span class="mini-badge" style="color:${escapeHtml(evo.evolutionRarity.color)};border-color:${escapeHtml(evo.evolutionRarity.color)}">${escapeHtml(evo.evolutionRarity.name.toUpperCase())}</span>
        </div>
        <h3 class="special-title">${escapeHtml(evo.evolutionName)}</h3>
        <div class="ladder-track">${ladderHtml}</div>
        <div class="telemetry-grid">
          ${tileCell("Source Magic", `${evo.sourceMagicName} (${evo.currentMastery})`)}
          ${tileCell("Next Evolution Tier", evo.nextEvolution)}
          ${tileCell("Enhanced Properties", evo.enhancedProperties)}
          ${tileCell("New Visual Appearance", evo.newVisualAppearance)}
          ${tileCell("Evolution Requirements", evo.evolutionRequirements)}
        </div>
        <div class="lore-events"><strong>Unlocked Abilities:</strong><ul>${abList}</ul></div>
      </div>
    `;
  }

  function renderComparison(mA, mB) {
    openDrawerFor("comparisonSection");
    const host = el("comparisonContainer");
    if (!host || !mA || !mB) return;
    state.compareA = mA;
    state.compareB = mB;
    const res = CMP.compareMagic(mA, mB);
    if (!res) return;

    const simHtml = res.similarities.map((s) => `<li>${escapeHtml(s)}</li>`).join("");
    const difHtml = res.differences.map((d) => `<li>${escapeHtml(d)}</li>`).join("");

    host.innerHTML = `
      <div class="cmp-table-wrap">
        <table class="cmp-table">
          <thead>
            <tr>
              <th>ATTRIBUTE</th>
              <th>SLOT A: ${escapeHtml(mA.name)}</th>
              <th>SLOT B: ${escapeHtml(mB.name)}</th>
            </tr>
          </thead>
          <tbody>
            ${res.rows.map((r) => `<tr><td class="cmp-attr">${escapeHtml(r.label)}</td><td>${escapeHtml(r.a)}</td><td>${escapeHtml(r.b)}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div class="sys-lists-grid">
        <div class="cmp-summary"><strong>Similarities:</strong><ul>${simHtml}</ul></div>
        <div class="cmp-summary"><strong>Differences:</strong><ul>${difHtml}</ul></div>
      </div>
      <p class="cmp-note">${escapeHtml(res.note)}</p>
    `;
  }

  function renderBatch(list) {
    const panel = el("batchPanel");
    const host = el("batchList");
    panel.classList.remove("hidden");
    host.innerHTML = list
      .map(
        (m, idx) => `
        <article class="grim-card" style="border-color:${escapeHtml(m.rarity.color)}55">
          <div class="card-badge-row">
            <span class="mini-badge" style="color:${escapeHtml(m.rarity.color)};border-color:${escapeHtml(m.rarity.color)}">${escapeHtml(m.rarity.name)}</span>
            <span class="mini-badge rank-mini">${escapeHtml(m.rank.name)}</span>
          </div>
          <h4 class="grim-card-name">${escapeHtml(m.name)}</h4>
          <p class="grim-card-sub">${escapeHtml(m.category)} &middot; ${escapeHtml(m.element)}</p>
          <div class="grim-card-actions">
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
        const m = list[idx];
        if (!m) return;
        if (act === "open") {
          renderMagic(m);
        } else if (act === "save") {
          handleSaveEntry("magic", m);
        } else if (act === "compare") {
          renderComparison(state.currentMagic || list[0], m);
          el("comparisonSection").scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  function getGrimoireFilters() {
    return {
      search: (el("grimSearch") && el("grimSearch").value) || "",
      category: (el("grimCategoryFilter") && el("grimCategoryFilter").value) || "All",
      rarity: (el("grimRarityFilter") && el("grimRarityFilter").value) || "All",
      rank: (el("grimRankFilter") && el("grimRankFilter").value) || "All",
      sort: (el("grimSort") && el("grimSort").value) || "newest",
      favouritesOnly: Boolean(el("grimFavOnly") && el("grimFavOnly").checked),
    };
  }

  function refreshGrimoire() {
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-tab") === state.activeTab);
    });
    GRIM.renderGrimoireTab(el("grimoireList"), el("grimoireCountBadge"), state.activeTab, getGrimoireFilters(), {
      onOpen(tab, entry) {
        if (tab === "magic") {
          renderMagic(entry);
          el("magicGenSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "spells") {
          renderSpell(entry);
          el("spellGenSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "hybrids") {
          renderCombination(entry);
          el("comboSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "systems") {
          renderMagicSystem(entry);
          el("systemSection").scrollIntoView({ behavior: "smooth" });
        }
        showStatus(`Opened "${entry.name}" from Grimoire.`, "info");
      },
      onCompare(entry) {
        renderComparison(state.currentMagic || GEN.generateMagic(), entry);
        el("comparisonSection").scrollIntoView({ behavior: "smooth" });
        showStatus(`Loaded "${entry.name}" into Magic Comparison Slot B.`, "info");
      },
      onToggleFav(tab, id) {
        const val = STORE.toggleFavourite(tab, id);
        refreshGrimoire();
        showStatus(val ? "Marked as Favourite (★)." : "Removed Favourite mark.", "info");
      },
      onDelete(tab, id) {
        STORE.deleteFromCollection(tab, id);
        refreshGrimoire();
        updateDashboardCounts();
        showStatus("Entry removed from Grimoire.", "warn");
      },
    });
    updateDashboardCounts();
  }

  function handleSaveEntry(tab, entry) {
    if (!entry) {
      showStatus("Generate an entry first before saving to the Grimoire.", "warn");
      return;
    }
    const res = STORE.saveToCollection(tab, entry);
    if (res.ok) {
      refreshGrimoire();
      showStatus(`Saved "${entry.name}" to your Grimoire!`, "success");
    } else if (res.reason === "duplicate") {
      showStatus(`"${entry.name}" is already inscribed in your Grimoire.`, "info");
    } else {
      showStatus("Unable to save (storage limit reached).", "warn");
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
    const sub = state.artSubject || state.currentMagic;
    if (!sub) return;
    const rem = IMG.getCooldownRemaining();
    if (rem > 0) {
      showStatus(`Pollinations.ai free cooldown active: please wait ${rem}s.`, "warn");
      return;
    }
    const prompt = IMG.buildPrompt(sub);
    el("artPromptText").value = prompt;
    const url = IMG.generateAiImageUrl(prompt);
    IMG.markCooldownNow();
    startCooldownTicker();

    el("artStatusText").textContent = "Generating AI pixel artwork... (magic data unchanged)";
    showStatus("Requesting free AI arcane artwork...", "info");

    const loader = new window.Image();
    loader.onload = () => {
      setDisplayedArt(url, "ai", "AI pixel artwork generated successfully!");
      showStatus("AI arcane artwork ready!", "success");
    };
    loader.onerror = () => {
      if (state.currentArtMode !== "uploaded") {
        setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "AI service busy — default placeholder retained. Copy prompt or upload your own image.");
      }
      showStatus("Free AI image server unavailable. Generated data remains intact.", "warn");
    };
    loader.src = url;
  }

  async function handleExportPng(allowFallback) {
    if (!state.currentMagic) return;
    showStatus("Rendering 900x1280 PNG Grimoire Card...", "info");
    const src = allowFallback ? IMG.DEFAULT_PLACEHOLDER : state.currentArtSrc;
    const res = await EXP.exportCardPng(state.currentMagic, src, { allowPlaceholderFallback: Boolean(allowFallback) });
    if (res.ok) {
      el("corsFallbackBox").classList.add("hidden");
      showStatus("Grimoire Magic Card PNG downloaded!", "success");
    } else if (res.corsBlocked) {
      el("corsFallbackBox").classList.remove("hidden");
      showStatus(res.message, "warn");
    } else {
      showStatus(res.message || "PNG export failed.", "warn");
    }
  }

  function bindEvents() {
    const rollMagic = (ignoreLocks) => {
      const cfg = readSettingsFromUI();
      const m = GEN.generateMagic(
        { categoryFilter: cfg.categoryFilter, elementFilter: cfg.elementFilter },
        ignoreLocks ? {} : cfg.locks,
        state.currentMagic
      );
      renderMagic(m);
      showStatus(`Wove ${m.rarity.name} ${m.category}: "${m.name}" (${m.rank.name}).`, "success");
    };

    // Dashboard CTAs
    el("btnHeroMagic").addEventListener("click", () => {
      rollMagic(false);
      el("magicGenSection").scrollIntoView({ behavior: "smooth" });
    });
    if (el("btnHeroSpell")) el("btnHeroSpell").addEventListener("click", () => {
      renderSpell(GEN.generateSpell({ spellType: el("spellTypeFilter").value, element: el("spellElementFilter").value }));
      el("spellGenSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Conjured a new fantasy RPG Spell!", "success");
    });
    if (el("btnHeroCombo")) el("btnHeroCombo").addEventListener("click", () => {
      renderCombination(GEN.generateCombination(el("lockParentA").checked, el("lockParentB").checked, state.currentCombo));
      el("comboSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Fused a new Hybrid Magic combination!", "success");
    });
    if (el("btnHeroSystem")) el("btnHeroSystem").addEventListener("click", () => {
      renderMagicSystem(GEN.generateMagicSystem());
      el("systemSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Generated a complete worldbuilding Magic System!", "success");
    });

    // Magic Generator buttons
    el("btnGenerateMagic").addEventListener("click", () => rollMagic(false));
    el("btnRerollMagic").addEventListener("click", () => rollMagic(true));
    el("btnGenerateBatch").addEventListener("click", () => {
      const cfg = readSettingsFromUI();
      const list = GEN.generateMagicBatch(cfg.batchCount, { categoryFilter: cfg.categoryFilter, elementFilter: cfg.elementFilter }, cfg.locks, state.currentMagic);
      renderBatch(list);
      showStatus(`Generated ${list.length} Magic profiles!`, "success");
    });
    el("btnClearBatch").addEventListener("click", () => el("batchPanel").classList.add("hidden"));
    el("btnSaveMagic").addEventListener("click", () => handleSaveEntry("magic", state.currentMagic));
    el("btnCardSaveGrimoire").addEventListener("click", () => handleSaveEntry("magic", state.currentMagic));

    el("btnCopyMagic").addEventListener("click", () => {
      const m = state.currentMagic;
      if (!m) return;
      const txt = `=== MAGIC RNG (${m.id}) ===\nName: ${m.name}\nCategory: ${m.category} | School: ${m.school} | Element: ${m.element}\nRank: ${m.rank.name} (${m.masteryLevel}) | Rarity: ${m.rarity.name}\nOrigin: ${m.origin}\nDescription: ${m.description}\nVisuals: ${m.visualAppearance}\nProperties: ${(m.specialProperties || []).join("; ")}\nStrengths: ${(m.strengths || []).join("; ")}\nWeaknesses: ${(m.weaknesses || []).join("; ")}\nLimitations: ${m.limitations}\nEvolution: ${m.advancedEvolution}`;
      copyText(txt, "Magic profile copied!");
    });

    el("btnResetMagic").addEventListener("click", () => {
      el("categoryFilter").value = "Any";
      el("elementFilter").value = "Any";
      el("batchCount").value = "3";
      ["lockCategory", "lockSchool", "lockElement", "lockRarity", "lockRank", "lockOrigin"].forEach((id) => {
        if (el(id)) el(id).checked = false;
      });
      el("batchPanel").classList.add("hidden");
      readSettingsFromUI();
      rollMagic(true);
      showStatus("Magic Generator reset.", "info");
    });

    // Individual Section Rerolls
    [
      ["btnRandIdentity", "identity", "Identity"],
      ["btnRandAppearance", "appearance", "Appearance"],
      ["btnRandProperties", "properties", "Properties"],
      ["btnRandStrengths", "strengths", "Strengths & Weaknesses"],
      ["btnRandMastery", "mastery", "Mastery & Evolution"],
      ["btnRandOrigin", "origin", "Origin"],
    ].forEach(([id, key, label]) => {
      el(id).addEventListener("click", () => {
        const cfg = readSettingsFromUI();
        const upd = GEN.randomizeMagicSection(state.currentMagic, key, cfg.locks, {
          categoryFilter: cfg.categoryFilter,
          elementFilter: cfg.elementFilter,
        });
        renderMagic(upd, { preserveArt: true });
        showStatus(`Rerolled ${label} section (locked sections preserved).`, "info");
      });
    });

    // Spell Generator
    el("btnGenerateSpell").addEventListener("click", () => {
      renderSpell(GEN.generateSpell({ spellType: el("spellTypeFilter").value, element: el("spellElementFilter").value }));
      showStatus("Conjured a new Spell!", "success");
    });
    el("btnSaveSpell").addEventListener("click", () => handleSaveEntry("spells", state.currentSpell));
    el("btnCopySpell").addEventListener("click", () => {
      const s = state.currentSpell;
      if (!s) return showStatus("Generate a spell first.", "warn");
      copyText(`=== SPELL (${s.id}) ===\n${s.name} (${s.spellType} · ${s.element} · ${s.rarity.name} · ${s.rank.name})\nSchool: ${s.school}\nEffect: ${s.fictionalEffect}\nVisuals: ${s.visualEffect}\nTarget: ${s.targetType} | Range: ${s.rangeCategory} | Duration: ${s.durationCategory}\nCasting: ${s.castingConcept}\nMastery: ${s.masteryRequirement}`, "Spell copied!");
    });
    el("btnArtForSpell").addEventListener("click", () => {
      if (!state.currentSpell) return showStatus("Generate a spell first.", "warn");
      syncArtSubject(state.currentSpell, "fantasy RPG spell effect", false);
      el("aiSection").scrollIntoView({ behavior: "smooth" });
      showStatus(`Loaded "${state.currentSpell.name}" into AI Image Generator.`, "info");
    });

    // Combination Generator
    el("btnGenerateCombo").addEventListener("click", () => {
      renderCombination(GEN.generateCombination(el("lockParentA").checked, el("lockParentB").checked, state.currentCombo));
      showStatus("Generated a Hybrid Magic combination!", "success");
    });
    el("btnSaveCombo").addEventListener("click", () => handleSaveEntry("hybrids", state.currentCombo));
    el("btnCopyCombo").addEventListener("click", () => {
      const c = state.currentCombo;
      if (!c) return showStatus("Generate a combination first.", "warn");
      copyText(`=== HYBRID MAGIC (${c.id}) ===\n${c.name} (${c.parentTypes.join(" + ")})\nCategory: ${c.category} | ${c.rarity.name} | ${c.rank.name}\nAbility: ${c.specialAbility}\nDescription: ${c.description}`, "Hybrid Magic copied!");
    });
    el("btnArtForCombo").addEventListener("click", () => {
      if (!state.currentCombo) return showStatus("Generate a hybrid combination first.", "warn");
      syncArtSubject(state.currentCombo, "hybrid fantasy magic fusion emblem", false);
      el("aiSection").scrollIntoView({ behavior: "smooth" });
      showStatus(`Loaded "${state.currentCombo.name}" into AI Image Generator.`, "info");
    });

    // Magic System
    el("btnGenerateSystem").addEventListener("click", () => {
      renderMagicSystem(GEN.generateMagicSystem());
      showStatus("Forged a complete Magic System!", "success");
    });
    el("btnSaveSystem").addEventListener("click", () => handleSaveEntry("systems", state.currentSystem));
    el("btnCopySystem").addEventListener("click", () => {
      const sys = state.currentSystem;
      if (!sys) return showStatus("Generate a Magic System first.", "warn");
      copyText(`=== MAGIC SYSTEM (${sys.id}) ===\n${sys.name}\nSource: ${sys.sourceOfMagic}\nHow It Works: ${sys.howMagicWorks}\nSchools: ${sys.magicSchools.join(", ")}\nProgression: ${sys.masteryProgression}\nRisks: ${sys.fictionalRisks}`, "Magic System copied!");
    });

    // Magic Evolution
    el("btnGenerateEvolution").addEventListener("click", () => {
      state.evolutionStep = 1;
      renderEvolution(GEN.generateEvolution(state.currentMagic, 1));
      showStatus("Generated next Magic Evolution form!", "success");
    });
    el("btnNextEvolutionStep").addEventListener("click", () => {
      state.evolutionStep = Math.min(8, state.evolutionStep + 1);
      renderEvolution(GEN.generateEvolution(state.currentMagic, state.evolutionStep));
      showStatus("Ascended to higher Mastery Evolution stage!", "success");
    });

    // AI Image Controls
    el("btnGenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnRegenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnUploadArt").addEventListener("click", () => el("uploadArtInput").click());
    el("uploadArtInput").addEventListener("change", async (evt) => {
      const file = evt.target.files && evt.target.files[0];
      evt.target.value = "";
      const sub = state.artSubject || state.currentMagic;
      if (!file || !sub) return;
      try {
        const dataUrl = await IMG.compressUploadedFile(file);
        STORE.saveUpload(sub.id, { mode: "uploaded", src: dataUrl });
        setDisplayedArt(dataUrl, "uploaded", "Uploaded & compressed local artwork.");
        updateUploadQuotaUI();
        showStatus("Local pixel artwork uploaded and saved!", "success");
      } catch (err) {
        showStatus(err.message || "Upload failed.", "warn");
      }
    });
    el("btnRestoreDefaultArt").addEventListener("click", () => {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Restored default pixel-art arcane placeholder.");
      showStatus("Default placeholder restored.", "info");
    });
    el("btnRemoveUpload").addEventListener("click", () => {
      const sub = state.artSubject || state.currentMagic;
      if (!sub) return;
      STORE.removeUpload(sub.id);
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Removed saved upload.");
      updateUploadQuotaUI();
      showStatus("Saved local upload removed.", "info");
    });
    el("btnCopyPrompt").addEventListener("click", () =>
      copyText(el("artPromptText").value, "AI prompt copied!")
    );

    // Export & CORS
    el("btnExportPng").addEventListener("click", () => handleExportPng(false));
    el("btnExportPdf").addEventListener("click", () => EXP.printPdf());
    el("btnCorsUsePdf").addEventListener("click", () => EXP.printPdf());
    el("btnCorsUsePlaceholder").addEventListener("click", () => handleExportPng(true));

    // Grimoire Tabs & Filters
    ["tabMagic", "tabSpells", "tabHybrids", "tabSystems"].forEach((id) => {
      el(id).addEventListener("click", () => {
        state.activeTab = el(id).getAttribute("data-tab");
        readSettingsFromUI();
        refreshGrimoire();
      });
    });
    ["grimSearch", "grimCategoryFilter", "grimRarityFilter", "grimRankFilter", "grimSort", "grimFavOnly"].forEach((id) => {
      const node = el(id);
      if (!node) return;
      const ev = node.tagName === "INPUT" && node.type === "search" ? "input" : "change";
      node.addEventListener(ev, refreshGrimoire);
    });
    el("btnClearGrimoireTab").addEventListener("click", () => {
      if (STORE.getCollection(state.activeTab).length === 0) {
        showStatus("This Grimoire tab is already empty.", "info");
        return;
      }
      const ok = typeof window.confirm === "function"
        ? window.confirm(`Clear ALL entries inside the "${state.activeTab.toUpperCase()}" Grimoire tab?`)
        : true;
      if (!ok) return;
      STORE.clearCollection(state.activeTab);
      refreshGrimoire();
      showStatus("Grimoire tab cleared.", "warn");
    });

    // Comparison
    el("btnCompareSaved").addEventListener("click", () => {
      const saved = STORE.getCollection("magic");
      if (saved.length < 2) {
        showStatus("Save at least 2 Magic profiles to your Grimoire to compare saved entries (or use CURRENT VS RANDOM).", "warn");
        return;
      }
      renderComparison(saved[0], saved[1]);
      showStatus("Comparing your two most recently saved Grimoire Magic profiles.", "info");
    });
    el("btnCompareCurrentRandom").addEventListener("click", () => {
      renderComparison(state.currentMagic || GEN.generateMagic(), GEN.generateMagic());
      showStatus("Comparing current Magic against a newly woven Magic discipline.", "info");
    });
    el("btnSwapCompare").addEventListener("click", () => {
      if (!state.compareA || !state.compareB) {
        showStatus("Start a comparison first before swapping.", "warn");
        return;
      }
      renderComparison(state.compareB, state.compareA);
      showStatus("Swapped Slot A and Slot B.", "info");
    });
  }

  function init() {
    populateDropdowns();
    bindEvents();
    bindDrawerLinks();
    refreshGrimoire();
    updateUploadQuotaUI();
    startCooldownTicker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
