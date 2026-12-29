/**
 * ASSASSIN'S CREED RNG — Main Animus Terminal UI Controller
 * Clean startup (zero auto-generation on load) & simplified collapsible layout matching RNG 1-9 UX.
 * Highlights the mandatory Hidden Blade System (cosmetic & lore only) alongside all 10 sections.
 */
(function (window, document) {
  "use strict";

  const DATA = window.AcData;
  const GEN = window.AcGenerator;
  const HB = window.AcHiddenBlade;
  const ARC = window.AcArchive;
  const IMG = window.AcImageGenerator;
  const EXP = window.AcExport;

  const state = {
    complete: null,
    activeBrotherhood: null,
    activeEra: null,
    activeBlade: null,
    activeCreed: null,
    activeMission: null,
    activeChain: null,
    activeArtifact: null,
    artSrc: IMG.DEFAULT_PLACEHOLDER,
    artMode: "placeholder",
    settings: ARC.getSettings(),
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

  function playBeep(freq) {
    if (!state.settings || !state.settings.soundEffects) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.value = freq || 440;
      g.gain.value = 0.03;
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch (_err) { /* ignore */ }
  }

  function copyText(text, okMsg) {
    const str = String(text || "");
    if (window.navigator && window.navigator.clipboard && window.navigator.clipboard.writeText) {
      window.navigator.clipboard.writeText(str)
        .then(() => showStatus(okMsg || "Copied to clipboard!", "success"))
        .catch(() => fallbackCopy(str, okMsg));
    } else {
      fallbackCopy(str, okMsg);
    }
  }

  function fallbackCopy(str, okMsg) {
    try {
      const ta = document.createElement("textarea");
      ta.value = str;
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
      showStatus(okMsg || "Copied to clipboard!", "success");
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

  function revealMainResults() {
    const empty = el("emptyState");
    if (empty) empty.classList.add("hidden");
    document.querySelectorAll(".requires-result").forEach((n) => n.classList.remove("hidden"));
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

  function applySettings() {
    const s = state.settings;
    document.body.dataset.theme = s.theme || "animus-obsidian";
    document.body.classList.toggle("no-anim", !s.animations || s.reduceMotion);
    el("setSoundToggle").checked = Boolean(s.soundEffects);
    el("setAnimToggle").checked = Boolean(s.animations);
    el("setReduceMotionToggle").checked = Boolean(s.reduceMotion);
    el("setThemeSelect").value = s.theme || "animus-obsidian";
  }

  function populateDropdowns() {
    const opts = (arr, key) =>
      arr.map((x) => {
        const v = typeof x === "string" ? x : x[key || "name"];
        return `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`;
      }).join("");

    el("assassinArchetypeFilter").innerHTML = '<option value="Any">Any Archetype (10)</option>' + opts(DATA.ARCHETYPES);
    el("assassinEraFilter").innerHTML = '<option value="Any">Any Historical-Inspired Era (9)</option>' + opts(DATA.ERAS);
    el("eraStandaloneFilter").innerHTML = '<option value="Any">Any Era (9)</option>' + opts(DATA.ERAS);

    // Hidden Blade filters & cosmetic selectors
    el("hbTypeFilter").innerHTML = '<option value="Any">Any Blade Type (10)</option>' + opts(DATA.HIDDEN_BLADE_TYPES);
    el("hbRarityFilter").innerHTML = '<option value="Any">Any Rarity (7)</option>' + opts(DATA.RARITIES);
    el("hbMaterialFilter").innerHTML = '<option value="Any">Any Material Theme</option>' + opts(DATA.BLADE_MATERIALS);
    el("hbEraFilter").innerHTML = '<option value="Any">Any Era Theme</option>' + opts(DATA.ERAS);

    el("hbCosMainColour").innerHTML = opts(DATA.BLADE_COLOURS);
    el("hbCosAccentColour").innerHTML = opts(DATA.BLADE_COLOURS);
    el("hbCosPattern").innerHTML = opts(DATA.BLADE_PATTERNS);
    el("hbCosEngraving").innerHTML = opts(DATA.BLADE_ENGRAVINGS);
    el("hbCosEmblem").innerHTML = opts(DATA.BLADE_EMBLEMS);
    el("hbCosRarityFrame").innerHTML = opts(DATA.RARITIES);
    el("hbCosEraTheme").innerHTML = opts(DATA.ERAS);
    el("hbCosOrnament").innerHTML = opts(DATA.BLADE_ORNAMENTS);

    el("hbColTypeFilter").innerHTML = '<option value="All">All Blade Types</option>' + opts(DATA.HIDDEN_BLADE_TYPES);
    el("hbColRarityFilter").innerHTML = '<option value="All">All Rarities</option>' + opts(DATA.RARITIES);

    el("missionCatFilter").innerHTML = '<option value="Any">Any Mission Category (10)</option>' + opts(DATA.MISSION_CATEGORIES);
    el("artifactCatFilter").innerHTML = '<option value="Any">Any Artifact Category (8)</option>' + opts(DATA.ARTIFACT_CATEGORIES);
  }

  function updateUploadQuotaUI() {
    el("uploadQuotaText").textContent = `${ARC.getUploadCount()} / ${ARC.MAX_UPLOADS}`;
  }

  function setDisplayedArt(src, mode, statusMsg) {
    state.artSrc = src || IMG.DEFAULT_PLACEHOLDER;
    state.artMode = mode || "placeholder";
    el("acArtImg").src = state.artSrc;
    el("artModeBadge").textContent = mode === "ai" ? "AI PIXEL ART" : mode === "uploaded" ? "LOCAL UPLOAD" : "PLACEHOLDER";
    if (statusMsg) el("artStatusText").textContent = statusMsg;
    el("btnRemoveUpload").classList.toggle("hidden", !(state.complete && ARC.getUpload(state.complete.id)));
    renderPrintSheet();
  }

  function syncArtPrompt(preserveArt) {
    if (!state.complete) return;
    const mode = el("aiSubjectSelect").value || "assassin";
    el("artPromptText").value = IMG.buildPrompt(state.complete, mode);
    el("corsFallbackBox").classList.add("hidden");
    const saved = mode === "assassin" ? ARC.getUpload(state.complete.id) : null;
    if (saved && saved.src) setDisplayedArt(saved.src, "uploaded", "Loaded saved local pixel-art upload.");
    else if (!preserveArt) setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Showing default Animus silhouette placeholder.");
    updateUploadQuotaUI();
  }

  function renderRecentAssassins() {
    const list = ARC.getRecent();
    const host = el("recentAssassinsGrid");
    if (!list.length) {
      host.innerHTML = '<div class="empty-state">No recently generated Assassins yet. Click <strong>GENERATE COMPLETE ASSASSIN</strong> to begin.</div>';
      return;
    }
    host.innerHTML = list.map((p, idx) => `
      <article class="mini-card">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(p.identity.archetype)}</span>
          <span class="mini-badge">${escapeHtml(p.id)}</span>
        </div>
        <h4 class="mini-card-title">${escapeHtml(p.identity.fullName)}</h4>
        <p class="mini-card-sub">"${escapeHtml(p.identity.codename)}" · ${escapeHtml(p.era.eraName)}</p>
        <button type="button" class="btn btn-xs btn-primary" data-recent-idx="${idx}">OPEN PROFILE</button>
      </article>
    `).join("");
    host.querySelectorAll("button[data-recent-idx]").forEach((b) => {
      b.addEventListener("click", () => {
        const p = list[Number(b.getAttribute("data-recent-idx"))];
        if (p) {
          loadCompleteAssassin(p, false);
          el("assassinSection").scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  function renderCompleteAssassin() {
    const c = state.complete;
    if (!c) return;
    revealMainResults();
    const idn = c.identity, brh = c.brotherhood, era = c.era, hb = c.hiddenBlade, crd = c.creed, msn = c.mission, art = c.artifact;

    el("assassinSection").style.setProperty("--rarity-border", idn.rarity.border || "#D4AF37");
    el("completeNameHeading").textContent = idn.fullName;
    el("completeSubtitle").textContent = `"${idn.codename}" — ${idn.archetype} · ${era.eraName} · ${brh.brotherhoodName}`;
    el("completeRarityBadge").textContent = idn.rarity.name.toUpperCase();
    el("completeRarityBadge").style.color = idn.rarity.color;
    el("completeArchetypeBadge").textContent = idn.archetype.toUpperCase();
    el("completeEraBadge").textContent = era.eraName.toUpperCase();
    el("completeIdBadge").textContent = c.id;

    el("identityBody").innerHTML = [
      kvRow("Full Name & Codename", `${idn.fullName} ("${idn.codename}" / ${idn.alias})`),
      kvRow("Age, Gender & Rank", `Age ${idn.age} · ${idn.gender} · ${idn.rank}`),
      kvRow("Origin & Culture", `${idn.origin} (${idn.culturalBackground})`),
      kvRow("Occupation & Era", `${idn.occupation} · ${idn.era}`),
      kvRow("Appearance", idn.appearance),
      kvRow("Personality", `${idn.personality} (Strength: ${idn.strength} | Weakness: ${idn.weakness})`),
      kvRow("Skills & Reputation", `${(idn.skills || []).join(" · ")} — ${idn.reputation}`),
      kvRow("Backstory", idn.backstory),
    ].join("");

    el("summaryBody").innerHTML = [
      kvRow("Brotherhood", `${brh.brotherhoodName} (${brh.organizationType})`),
      kvRow("Hidden Blade (Cosmetic)", `${hb.bladeName} — ${hb.bladeType} [${hb.rarity.name}]`),
      kvRow("Creed & Quote", `${crd.creedName}: ${crd.originalQuote}`),
      kvRow("Active Mission", `${msn.missionName} — ${msn.mainObjective}`),
      kvRow("Legendary Artifact", `${art.artifactName} (${art.category}) — ${art.fictionalProperties}`),
      kvRow("Historical Inspiration", `${era.approxInspiration} — ${era.mainConflict}`),
    ].join("");

    renderPrintSheet();
  }

  function renderBrotherhood(brh) {
    state.activeBrotherhood = brh;
    el("brotherhoodResult").innerHTML = `
      <div class="dossier-panel">
        <div class="card-badge-row"><span class="mini-badge rank-mini">${escapeHtml(brh.organizationType)}</span><span class="mini-badge">${escapeHtml(brh.id)}</span></div>
        <h3 class="sub-heading">${escapeHtml(brh.brotherhoodName)}</h3>
        <p class="lore-prose">${escapeHtml(brh.lore)}</p>
        <div class="telemetry-grid">
          ${tileCell("Symbol & Colours", `${brh.symbol} · ${brh.colourScheme}`)}
          ${tileCell("Founder & Leadership", `${brh.founderArchetype} | ${brh.leadershipStructure}`)}
          ${tileCell("Philosophy & Uniform", `${brh.philosophy} | ${brh.uniformTheme}`)}
          ${tileCell("Traditions & Event", `${brh.internalTraditions} | ${brh.notableEvent}`)}
          ${tileCell("Fictional Rival Order", brh.rivalOrganization)}
        </div>
      </div>
    `;
  }

  function renderEra(era) {
    state.activeEra = era;
    el("eraResult").innerHTML = `
      <div class="dossier-panel">
        <div class="card-badge-row"><span class="mini-badge rank-mini">${escapeHtml(era.eraName)}</span><span class="mini-badge">${escapeHtml(era.approxInspiration)}</span></div>
        <h3 class="sub-heading">${escapeHtml(era.name)}</h3>
        <p class="lore-prose">${escapeHtml(era.storyPremise)} <em>(${escapeHtml(era.eraLore)})</em></p>
        <div class="telemetry-grid">
          ${tileCell("Region & Culture", `${era.region} — ${era.culturalSetting}`)}
          ${tileCell("Architecture & Clothing", `${era.architectureTheme} | ${era.clothingTheme}`)}
          ${tileCell("Political & Social", `${era.politicalEnvironment} | ${era.socialEnvironment}`)}
          ${tileCell("Main Conflict", era.mainConflict)}
        </div>
      </div>
    `;
  }

  function syncBladeCosmeticsUI(hb) {
    if (!hb || !hb.cosmetics) return;
    el("hbCosMainColour").value = hb.cosmetics.mainColour;
    el("hbCosAccentColour").value = hb.cosmetics.accentColour;
    el("hbCosPattern").value = hb.cosmetics.pattern;
    el("hbCosEngraving").value = hb.cosmetics.engraving;
    el("hbCosEmblem").value = hb.cosmetics.emblem;
    el("hbCosRarityFrame").value = hb.cosmetics.rarityFrame || hb.rarity.name;
    el("hbCosEraTheme").value = hb.cosmetics.historicalTheme || hb.era;
    el("hbCosOrnament").value = hb.cosmetics.ornament;
  }

  function renderHiddenBlade(hb) {
    state.activeBlade = hb;
    syncBladeCosmeticsUI(hb);
    el("hiddenBladeResult").innerHTML = `
      <div class="dossier-panel" style="border-color:${escapeHtml(hb.rarity.border)}">
        <div class="card-badge-row">
          <span class="mini-badge" style="color:${escapeHtml(hb.rarity.color)};border-color:${escapeHtml(hb.rarity.color)}">${escapeHtml(hb.rarity.name.toUpperCase())}</span>
          <span class="mini-badge rank-mini">${escapeHtml(hb.bladeType)}</span>
          <span class="mini-badge">${escapeHtml(hb.id)}</span>
        </div>
        <h3 class="sub-heading">${escapeHtml(hb.bladeName)}</h3>
        <p class="lore-prose">${escapeHtml(hb.lore)}</p>
        <div class="telemetry-grid">
          ${tileCell("Type Identity (Fictional)", hb.typeIdentity)}
          ${tileCell("Visual Appearance", hb.visualAppearance)}
          ${tileCell("Material Theme & Colours", `${hb.materialTheme} · ${hb.colourScheme}`)}
          ${tileCell("Engraving & Decoration", hb.engravingDecoration)}
          ${tileCell("Emblem & Ornament", `${hb.cosmetics.emblem} · ${hb.cosmetics.ornament}`)}
          ${tileCell("Origin & Era", `${hb.brotherhoodOrigin} · ${hb.era}`)}
          ${tileCell("Symbolic Meaning", hb.symbolicMeaning)}
          ${tileCell("Legendary Status", hb.legendaryStatus)}
        </div>
      </div>
    `;
    renderBladeCollection();
    renderPrintSheet();
  }

  function renderBladeCollection() {
    const items = HB.queryCollection({
      search: el("hbColSearch").value || "",
      bladeType: el("hbColTypeFilter").value || "All",
      rarity: el("hbColRarityFilter").value || "All",
      sort: el("hbColSort").value || "newest",
    });
    const total = HB.getCollection().length;
    el("hbColCount").textContent = `${items.length} / ${total} DESIGNS`;
    const host = el("hbCollectionList");
    if (!total) {
      host.innerHTML = '<div class="empty-state">No Hidden Blade designs saved yet. Generate &amp; customize a cosmetic heirloom above!</div>';
      return;
    }
    if (!items.length) {
      host.innerHTML = '<div class="empty-state">No saved Hidden Blade designs match your filters.</div>';
      return;
    }
    host.innerHTML = items.map((b) => `
      <article class="mini-card" style="border-color:${escapeHtml(b.rarity.border)}">
        <div class="card-badge-row">
          <span class="mini-badge" style="color:${escapeHtml(b.rarity.color)}">${escapeHtml(b.rarity.name)}</span>
          <span class="mini-badge">${escapeHtml(b.bladeType)}</span>
        </div>
        <h4 class="mini-card-title">${escapeHtml(b.bladeName)}</h4>
        <p class="muted-note">${escapeHtml(b.colourScheme)} · ${escapeHtml(b.id)}</p>
        <div class="btn-row-tight">
          <button type="button" class="btn btn-xs btn-primary" data-hb-open="${escapeHtml(b.id)}">OPEN</button>
          <button type="button" class="btn btn-xs btn-secondary" data-hb-cmp="${escapeHtml(b.id)}">COMPARE B</button>
          <button type="button" class="btn btn-xs btn-danger" data-hb-del="${escapeHtml(b.id)}">DELETE</button>
        </div>
      </article>
    `).join("");

    host.querySelectorAll("button[data-hb-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const b = HB.getCollection().find((x) => x.id === btn.getAttribute("data-hb-open"));
        if (b) renderHiddenBlade(b);
      });
    });
    host.querySelectorAll("button[data-hb-cmp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const b = HB.getCollection().find((x) => x.id === btn.getAttribute("data-hb-cmp"));
        if (b) {
          const a = state.activeBlade || HB.generateHiddenBlade();
          renderCompareTable("hbCompareBox", HB.compareBlades(a, b), a.bladeName, b.bladeName);
        }
      });
    });
    host.querySelectorAll("button[data-hb-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        HB.deleteFromCollection(btn.getAttribute("data-hb-del"));
        renderBladeCollection();
        showStatus("Deleted Hidden Blade design.", "warn");
      });
    });
  }

  function renderCompareTable(targetId, cmp, labelA, labelB) {
    if (!cmp) return;
    el(targetId).innerHTML = `
      <div class="cmp-table-wrap">
        <table class="cmp-table">
          <thead><tr><th>ATTRIBUTE</th><th>${escapeHtml(labelA)}</th><th>${escapeHtml(labelB)}</th></tr></thead>
          <tbody>${cmp.rows.map((r) => `<tr><td class="cmp-attr">${escapeHtml(r.label)}</td><td>${escapeHtml(r.a)}</td><td>${escapeHtml(r.b)}</td></tr>`).join("")}</tbody>
        </table>
      </div>
      <p class="cmp-note">${escapeHtml(cmp.note)}</p>
    `;
  }

  function renderCreed(crd) {
    state.activeCreed = crd;
    el("creedResult").innerHTML = `
      <div class="dossier-panel">
        <div class="card-badge-row"><span class="mini-badge rank-mini">${escapeHtml(crd.rarity.name)}</span><span class="mini-badge">${escapeHtml(crd.id)}</span></div>
        <h3 class="sub-heading">${escapeHtml(crd.creedName)}</h3>
        <p class="quote-box">${escapeHtml(crd.originalQuote)}</p>
        <div class="telemetry-grid">
          ${tileCell("Main Principle", crd.mainPrinciple)}
          ${tileCell("Core Belief", crd.coreBelief)}
          ${tileCell("Motivation & Conflict", `${crd.personalMotivation} | ${crd.moralConflict}`)}
          ${tileCell("Symbol & Origin", `${crd.symbolicRepresentation} — ${crd.historicalOrigin}`)}
        </div>
      </div>
    `;
  }

  function renderMission(msn) {
    state.activeMission = msn;
    el("missionResult").innerHTML = `
      <div class="dossier-panel">
        <div class="card-badge-row"><span class="mini-badge rank-mini">${escapeHtml(msn.category)}</span><span class="mini-badge">${escapeHtml(msn.era)}</span><span class="mini-badge">${escapeHtml(msn.id)}</span></div>
        <h3 class="sub-heading">${escapeHtml(msn.missionName)}</h3>
        <p class="lore-prose">${escapeHtml(msn.mainObjective)}</p>
        <div class="telemetry-grid">
          ${tileCell("Mission Giver & Location", `${msn.missionGiver} · ${msn.location}`)}
          ${tileCell("Challenge & Clue", `${msn.narrativeChallenge} | Clue: ${msn.investigationClue}`)}
          ${tileCell("Important Character & Twist", `${msn.importantCharacter} | ${msn.storyComplication}`)}
          ${tileCell("Outcomes & Reward", `${msn.possibleOutcomes} | Reward: ${msn.reward}`)}
        </div>
      </div>
    `;
  }

  function renderMissionChain(chain) {
    state.activeChain = chain;
    el("missionChainResult").innerHTML = `
      <h4 class="recent-heading">${escapeHtml(chain.name)}</h4>
      <div class="cards-grid">
        ${chain.missions.map((m) => `
          <article class="mini-card">
            <div class="card-badge-row"><span class="mini-badge rank-mini">${escapeHtml(m.chapter)}</span><span class="mini-badge">${escapeHtml(m.category)}</span></div>
            <h4 class="mini-card-title">${escapeHtml(m.missionName)}</h4>
            <p class="muted-note">${escapeHtml(m.mainObjective)}</p>
          </article>
        `).join("")}
      </div>
    `;
  }

  function renderArtifact(art) {
    state.activeArtifact = art;
    el("artifactResult").innerHTML = `
      <div class="dossier-panel" style="border-color:${escapeHtml(art.rarity.border)}">
        <div class="card-badge-row">
          <span class="mini-badge" style="color:${escapeHtml(art.rarity.color)}">${escapeHtml(art.rarity.name)}</span>
          <span class="mini-badge rank-mini">${escapeHtml(art.category)}</span>
          <span class="mini-badge">${escapeHtml(art.id)}</span>
        </div>
        <h3 class="sub-heading">${escapeHtml(art.artifactName)}</h3>
        <p class="lore-prose">${escapeHtml(art.lore)}</p>
        <div class="telemetry-grid">
          ${tileCell("Origin & Era", `${art.origin} · ${art.era}`)}
          ${tileCell("Appearance & Symbol", `${art.appearance} | ${art.symbol}`)}
          ${tileCell("Fictional Properties", art.fictionalProperties)}
          ${tileCell("Previous Owner & Mystery", `${art.previousOwner} | ${art.historicalMystery}`)}
        </div>
      </div>
    `;
  }

  function renderPrintSheet() {
    const c = state.complete;
    if (!c) return;
    const hb = state.activeBlade || c.hiddenBlade;
    el("printSheetPreview").innerHTML = `
      <div class="print-head">
        <div>
          <span class="pcard-id">ANIMUS ARCHIVE // ${escapeHtml(c.id)} · UNOFFICIAL FAN-MADE</span>
          <h3 class="sub-heading">${escapeHtml(c.identity.fullName)} — "${escapeHtml(c.identity.codename)}"</h3>
          <p class="muted-note">${escapeHtml(c.identity.archetype)} · ${escapeHtml(c.era.eraName)} · ${escapeHtml(c.brotherhood.brotherhoodName)}</p>
        </div>
        <img src="${escapeHtml(state.artSrc)}" alt="Assassin pixel-art" class="print-art" />
      </div>
      <div class="sheet-grid">
        <div class="sheet-block"><h4>IDENTITY &amp; ERA</h4><p>${escapeHtml(c.identity.backstory)}</p><p><strong>Setting:</strong> ${escapeHtml(c.era.approxInspiration)}</p></div>
        <div class="sheet-block"><h4>HIDDEN BLADE (${escapeHtml(hb.bladeType)})</h4><p><strong>${escapeHtml(hb.bladeName)}</strong> [${escapeHtml(hb.rarity.name)}] — ${escapeHtml(hb.materialTheme)} (${escapeHtml(hb.colourScheme)}). Cosmetic/lore only.</p></div>
        <div class="sheet-block"><h4>BROTHERHOOD &amp; CREED</h4><p>${escapeHtml(c.brotherhood.brotherhoodName)} vs ${escapeHtml(c.brotherhood.rivalOrganization)}</p><p><em>${escapeHtml(c.creed.originalQuote)}</em></p></div>
        <div class="sheet-block"><h4>MISSION &amp; ARTIFACT</h4><p><strong>Mission:</strong> ${escapeHtml(c.mission.missionName)} — ${escapeHtml(c.mission.mainObjective)}</p><p><strong>Artifact:</strong> ${escapeHtml(c.artifact.artifactName)} — ${escapeHtml(c.artifact.fictionalProperties)}</p></div>
      </div>
      <p class="print-disclaimer">ASSASSIN'S CREED RNG v1.0.0 · Unofficial fan-made generator (not affiliated with Ubisoft) · CONTZ104 / STARLESS STUDIO</p>
    `;
  }

  function renderArchive() {
    const items = ARC.queryArchive({
      search: el("archiveSearch").value || "",
      category: el("archiveCatFilter").value || "All",
      sort: el("archiveSort").value || "newest",
    });
    const total = ARC.getArchive().length;
    el("archiveCount").textContent = `${items.length} / ${total} ARCHIVED`;
    const host = el("archiveList");
    if (!total) {
      host.innerHTML = '<div class="empty-state">Assassin Archive is empty. Save generated profiles, eras, missions, creeds, or artifacts above!</div>';
      return;
    }
    if (!items.length) {
      host.innerHTML = '<div class="empty-state">No archived entries match your search/filter.</div>';
      return;
    }
    host.innerHTML = items.map((x) => `
      <article class="mini-card">
        <div class="card-badge-row"><span class="mini-badge rank-mini">${escapeHtml(x.type.toUpperCase())}</span><span class="mini-badge">${escapeHtml(x.id)}</span></div>
        <h4 class="mini-card-title">${escapeHtml(x.name)}</h4>
        <div class="btn-row-tight">
          <button type="button" class="btn btn-xs btn-primary" data-arc-open="${escapeHtml(x.id)}">VIEW</button>
          <button type="button" class="btn btn-xs btn-danger" data-arc-del="${escapeHtml(x.id)}">DELETE</button>
        </div>
      </article>
    `).join("");

    host.querySelectorAll("button[data-arc-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const x = ARC.getArchive().find((e) => e.id === btn.getAttribute("data-arc-open"));
        if (!x) return;
        if (x.type === "complete") { loadCompleteAssassin(x, false); el("assassinSection").scrollIntoView({ behavior: "smooth" }); }
        else if (x.type === "brotherhood") { renderBrotherhood(x); openDrawerFor("brotherhoodSection"); el("brotherhoodSection").scrollIntoView({ behavior: "smooth" }); }
        else if (x.type === "era") { renderEra(x); openDrawerFor("eraSection"); el("eraSection").scrollIntoView({ behavior: "smooth" }); }
        else if (x.type === "hiddenBlade") { renderHiddenBlade(x); openDrawerFor("hiddenBladeSection"); el("hiddenBladeSection").scrollIntoView({ behavior: "smooth" }); }
        else if (x.type === "creed") { renderCreed(x); openDrawerFor("creedSection"); el("creedSection").scrollIntoView({ behavior: "smooth" }); }
        else if (x.type === "mission") { renderMission(x); openDrawerFor("missionSection"); el("missionSection").scrollIntoView({ behavior: "smooth" }); }
        else if (x.type === "artifact") { renderArtifact(x); openDrawerFor("artifactSection"); el("artifactSection").scrollIntoView({ behavior: "smooth" }); }
        else if (x.type === "assassin") {
          if (!state.complete) state.complete = GEN.generateCompleteAssassin();
          state.complete.identity = x;
          renderCompleteAssassin();
          el("assassinSection").scrollIntoView({ behavior: "smooth" });
        }
        showStatus(`Loaded "${x.name}" from Assassin Archive.`, "info");
      });
    });
    host.querySelectorAll("button[data-arc-del]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ARC.deleteEntry(btn.getAttribute("data-arc-del"));
        renderArchive();
        showStatus("Removed entry from Assassin Archive.", "warn");
      });
    });
  }

  function handleSaveArchive(entry) {
    if (!entry) return showStatus("Generate a record first before saving.", "warn");
    const res = ARC.saveEntry(entry);
    if (res.ok) { playBeep(620); renderArchive(); showStatus(`Saved "${entry.name}" to Assassin Archive!`, "success"); }
    else if (res.reason === "duplicate") showStatus(`"${entry.name}" is already archived.`, "info");
    else showStatus("Storage quota reached.", "warn");
  }

  function loadCompleteAssassin(profile, pushRecent) {
    state.complete = profile;
    if (pushRecent) ARC.pushRecent(profile);
    renderCompleteAssassin();
    renderBrotherhood(profile.brotherhood);
    renderEra(profile.era);
    renderHiddenBlade(profile.hiddenBlade);
    renderCreed(profile.creed);
    renderMission(profile.mission);
    renderArtifact(profile.artifact);
    renderRecentAssassins();
    syncArtPrompt(false);
  }

  function startCooldownTicker() {
    if (state.cooldownTimer) window.clearInterval(state.cooldownTimer);
    const tick = () => {
      const rem = IMG.getCooldownRemaining();
      const b1 = el("btnGenAiArt"), b2 = el("btnRegenAiArt");
      if (rem > 0) {
        if (b1) { b1.disabled = true; b1.textContent = `WAIT ${rem}s`; }
        if (b2) { b2.disabled = true; b2.textContent = `WAIT ${rem}s`; }
      } else {
        if (b1) { b1.disabled = false; b1.textContent = "GENERATE IMAGE"; }
        if (b2) { b2.disabled = false; b2.textContent = "REGENERATE IMAGE"; }
        if (state.cooldownTimer) { window.clearInterval(state.cooldownTimer); state.cooldownTimer = null; }
      }
    };
    tick();
    state.cooldownTimer = window.setInterval(tick, 1000);
  }

  function handleGenerateAiArt() {
    if (!state.complete) return showStatus("Generate an Assassin profile first.", "warn");
    const rem = IMG.getCooldownRemaining();
    if (rem > 0) return showStatus(`Pollinations.ai cooldown active: wait ${rem}s.`, "warn");
    const prompt = IMG.buildPrompt(state.complete, el("aiSubjectSelect").value || "assassin");
    el("artPromptText").value = prompt;
    const url = IMG.generateAiImageUrl(prompt);
    IMG.markCooldownNow();
    startCooldownTicker();
    el("artStatusText").textContent = "Requesting Animus AI pixel-art... (profile unchanged)";
    const loader = new window.Image();
    loader.onload = () => { playBeep(720); setDisplayedArt(url, "ai", "AI pixel-art ready!"); showStatus("AI artwork generated!", "success"); };
    loader.onerror = () => {
      if (state.artMode !== "uploaded") setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "AI service busy — placeholder kept.");
      showStatus("Free AI image server unavailable. Profile untouched.", "warn");
    };
    loader.src = url;
  }

  async function handleExportPng(cardType, allowFallback) {
    if (!state.complete) return showStatus("Generate a Complete Assassin first before exporting.", "warn");
    const snap = Object.assign({}, state.complete, {
      brotherhood: state.activeBrotherhood || state.complete.brotherhood,
      era: state.activeEra || state.complete.era,
      hiddenBlade: state.activeBlade || state.complete.hiddenBlade,
      creed: state.activeCreed || state.complete.creed,
      mission: state.activeMission || state.complete.mission,
      artifact: state.activeArtifact || state.complete.artifact,
    });
    const res = await EXP.exportCardPng(cardType, snap, allowFallback ? IMG.DEFAULT_PLACEHOLDER : state.artSrc, { allowPlaceholderFallback: Boolean(allowFallback) });
    if (res.ok) { el("corsFallbackBox").classList.add("hidden"); showStatus(`Downloaded ${cardType.toUpperCase()} PNG Card!`, "success"); }
    else if (res.corsBlocked) { el("corsFallbackBox").classList.remove("hidden"); showStatus(res.message, "warn"); }
    else showStatus(res.message || "PNG export failed.", "warn");
  }

  function downloadJsonFile(text, filename) {
    const blob = new window.Blob([text], { type: "application/json" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  function bindEvents() {
    const readLocks = () => ({
      name: Boolean(el("lockIdName").checked),
      appearance: Boolean(el("lockIdAppearance").checked),
      personality: Boolean(el("lockIdPersonality").checked),
      backstory: Boolean(el("lockIdBackstory").checked),
    });
    const readOpts = () => ({
      gender: el("assassinGenderFilter").value || "Gender-Neutral",
      archetype: el("assassinArchetypeFilter").value || "Any",
      era: el("assassinEraFilter").value || "Any",
    });
    const rollComplete = () => {
      playBeep(520);
      const prof = GEN.generateCompleteAssassin(readOpts(), readLocks(), state.complete && state.complete.identity);
      loadCompleteAssassin(prof, true);
      showStatus(`Synchronized Complete Assassin: ${prof.identity.fullName} ("${prof.identity.codename}").`, "success");
    };

    el("btnDashGenerate").addEventListener("click", () => { rollComplete(); el("assassinSection").scrollIntoView({ behavior: "smooth" }); });
    el("btnGenerateComplete").addEventListener("click", rollComplete);
    el("btnGenerateAnother").addEventListener("click", rollComplete);
    el("btnSaveComplete").addEventListener("click", () => handleSaveArchive(state.complete));
    el("btnSaveIdentity").addEventListener("click", () => handleSaveArchive(state.complete && state.complete.identity));
    el("btnCopyComplete").addEventListener("click", () => {
      const c = state.complete;
      if (!c) return showStatus("Generate a profile first.", "warn");
      copyText(
        `=== ASSASSIN'S CREED RNG (${c.id}) — Unofficial Fan-Made ===\n${c.identity.fullName} ("${c.identity.codename}") | ${c.identity.archetype} | ${c.era.eraName}\nBrotherhood: ${c.brotherhood.brotherhoodName}\nHidden Blade (Cosmetic): ${c.hiddenBlade.bladeName} (${c.hiddenBlade.bladeType})\nCreed: ${c.creed.creedName} — ${c.creed.originalQuote}\nMission: ${c.mission.missionName} — ${c.mission.mainObjective}\nArtifact: ${c.artifact.artifactName}`,
        "Complete Assassin profile copied!"
      );
    });

    // Identity partial rerolls
    [["btnRerollIdName", "name"], ["btnRerollIdAppearance", "appearance"], ["btnRerollIdPersonality", "personality"], ["btnRerollIdBackstory", "backstory"]].forEach(([id, field]) => {
      el(id).addEventListener("click", () => {
        if (!state.complete) state.complete = GEN.generateCompleteAssassin(readOpts(), {}, null);
        state.complete.identity = GEN.rerollIdentityField(state.complete.identity, field, el("assassinGenderFilter").value);
        state.complete.name = `${state.complete.identity.fullName} — "${state.complete.identity.codename}"`;
        renderCompleteAssassin();
        showStatus(`Rerolled Identity ${field} (unrelated fields preserved).`, "info");
      });
    });

    // Complete section rerolls
    [["btnRerollSecBrotherhood", "brotherhood"], ["btnRerollSecEra", "era"], ["btnRerollSecBlade", "hiddenBlade"], ["btnRerollSecCreed", "creed"], ["btnRerollSecMission", "mission"], ["btnRerollSecArtifact", "artifact"]].forEach(([id, key]) => {
      el(id).addEventListener("click", () => {
        state.complete = GEN.rerollCompleteSection(state.complete, key, readOpts());
        renderCompleteAssassin();
        if (key === "hiddenBlade") renderHiddenBlade(state.complete.hiddenBlade);
        syncArtPrompt(true);
        showStatus(`Rerolled ${key} section (other sections preserved).`, "info");
      });
    });

    // Standalone drawers: Brotherhood, Era, Creed, Mission, Artifact
    el("btnGenBrotherhood").addEventListener("click", () => { renderBrotherhood(GEN.generateBrotherhood()); showStatus("Generated fictional Brotherhood!", "success"); });
    el("btnSaveBrotherhood").addEventListener("click", () => handleSaveArchive(state.activeBrotherhood));
    el("btnGenEra").addEventListener("click", () => { renderEra(GEN.generateEra(el("eraStandaloneFilter").value)); showStatus("Generated Historical-Inspired Era!", "success"); });
    el("btnSaveEra").addEventListener("click", () => handleSaveArchive(state.activeEra));

    // Mandatory Hidden Blade System
    el("btnGenBlade").addEventListener("click", () => {
      playBeep(580);
      const hb = HB.generateHiddenBlade({
        bladeType: el("hbTypeFilter").value,
        rarity: el("hbRarityFilter").value,
        material: el("hbMaterialFilter").value,
        era: el("hbEraFilter").value,
      }, state.activeBrotherhood && state.activeBrotherhood.brotherhoodName);
      renderHiddenBlade(hb);
      showStatus(`Crafted cosmetic "${hb.bladeName}" (${hb.bladeType})!`, "success");
    });
    el("btnApplyBladeCosmetics").addEventListener("click", () => {
      if (!state.activeBlade) return showStatus("Generate a Hidden Blade first.", "warn");
      const next = HB.applyCosmetics(state.activeBlade, {
        mainColour: el("hbCosMainColour").value,
        accentColour: el("hbCosAccentColour").value,
        pattern: el("hbCosPattern").value,
        engraving: el("hbCosEngraving").value,
        emblem: el("hbCosEmblem").value,
        rarityFrame: el("hbCosRarityFrame").value,
        historicalTheme: el("hbCosEraTheme").value,
        ornament: el("hbCosOrnament").value,
      });
      renderHiddenBlade(next);
      showStatus("Applied cosmetic customization to Hidden Blade!", "success");
    });
    el("btnSaveBlade").addEventListener("click", () => {
      if (!state.activeBlade) return showStatus("Generate a Hidden Blade first.", "warn");
      const res = HB.saveToCollection(state.activeBlade);
      ARC.saveEntry(state.activeBlade);
      renderBladeCollection();
      renderArchive();
      showStatus(res.ok ? `Saved "${state.activeBlade.bladeName}" to Hidden Blade Collection!` : "Blade already saved.", res.ok ? "success" : "info");
    });
    el("btnCopyBlade").addEventListener("click", () => {
      const b = state.activeBlade;
      if (!b) return showStatus("Generate a Hidden Blade first.", "warn");
      copyText(`=== HIDDEN BLADE (${b.id}) — Cosmetic/Lore Only ===\n${b.bladeName} | ${b.bladeType} | ${b.rarity.name}\nMaterial Theme: ${b.materialTheme} | Colours: ${b.colourScheme}\nEngraving: ${b.engravingDecoration} | Emblem: ${b.cosmetics.emblem}\nLore: ${b.lore}`, "Hidden Blade profile copied!");
    });
    el("btnCompareBlades").addEventListener("click", () => {
      if (!state.activeBlade) return showStatus("Generate a Hidden Blade first.", "warn");
      const b2 = HB.generateHiddenBlade();
      renderCompareTable("hbCompareBox", HB.compareBlades(state.activeBlade, b2), state.activeBlade.bladeName, b2.bladeName);
      showStatus("Compared active Hidden Blade design (visual & lore only).", "info");
    });
    el("btnHbExportPng").addEventListener("click", () => handleExportPng("hiddenBlade", false));
    el("btnHbPrintPdf").addEventListener("click", () => EXP.printPdf());
    el("btnHbExportJson").addEventListener("click", () => { downloadJsonFile(HB.exportCollectionJson(), "hidden-blade-collection.json"); showStatus("Exported Hidden Blade JSON!", "success"); });
    el("btnHbImportJson").addEventListener("click", () => el("hbImportJsonInput").click());
    el("hbImportJsonInput").addEventListener("change", (evt) => {
      const file = evt.target.files && evt.target.files[0];
      evt.target.value = "";
      if (!file) return;
      const reader = new window.FileReader();
      reader.onload = () => {
        const res = HB.importCollectionJson(reader.result);
        if (res.ok) { renderBladeCollection(); showStatus(`Imported ${res.added} Hidden Blade design(s)!`, "success"); }
        else showStatus(`Import rejected: ${res.error}`, "warn");
      };
      reader.readAsText(file);
    });
    ["hbColSearch", "hbColTypeFilter", "hbColRarityFilter", "hbColSort"].forEach((id) => {
      const n = el(id);
      n.addEventListener(n.type === "search" ? "input" : "change", renderBladeCollection);
    });

    // Creed, Mission, Artifact
    el("btnGenCreed").addEventListener("click", () => { renderCreed(GEN.generateCreed()); showStatus("Generated original Creed!", "success"); });
    el("btnSaveCreed").addEventListener("click", () => handleSaveArchive(state.activeCreed));
    el("btnCopyCreed").addEventListener("click", () => {
      if (!state.activeCreed) return showStatus("Generate a Creed first.", "warn");
      copyText(`${state.activeCreed.creedName}\n${state.activeCreed.originalQuote}\n${state.activeCreed.mainPrinciple}`, "Creed copied!");
    });
    el("btnGenMission").addEventListener("click", () => { renderMission(GEN.generateMission(el("missionCatFilter").value)); showStatus("Generated narrative Mission!", "success"); });
    el("btnGenMissionChain").addEventListener("click", () => { renderMissionChain(GEN.generateMissionChain(3)); showStatus("Generated 3-chapter Mission Chain!", "success"); });
    el("btnSaveMission").addEventListener("click", () => handleSaveArchive(state.activeMission));
    el("btnGenArtifact").addEventListener("click", () => { renderArtifact(GEN.generateArtifact(el("artifactCatFilter").value)); showStatus("Generated Legendary Artifact!", "success"); });
    el("btnSaveArtifact").addEventListener("click", () => handleSaveArchive(state.activeArtifact));
    el("btnCompareArtifacts").addEventListener("click", () => {
      if (!state.activeArtifact) return showStatus("Generate an Artifact first.", "warn");
      const b = GEN.generateArtifact();
      renderCompareTable("artifactCompareBox", GEN.compareArtifacts(state.activeArtifact, b), state.activeArtifact.artifactName, b.artifactName);
    });

    // AI Art & Uploads
    el("aiSubjectSelect").addEventListener("change", () => syncArtPrompt(true));
    el("btnGenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnRegenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnCopyPrompt").addEventListener("click", () => copyText(el("artPromptText").value, "AI prompt copied!"));
    el("btnUploadArt").addEventListener("click", () => el("uploadArtInput").click());
    el("uploadArtInput").addEventListener("change", async (evt) => {
      const file = evt.target.files && evt.target.files[0];
      evt.target.value = "";
      if (!file || !state.complete) return;
      try {
        const url = await IMG.compressUploadedFile(file);
        ARC.saveUpload(state.complete.id, { mode: "uploaded", src: url });
        setDisplayedArt(url, "uploaded", "Custom image compressed & saved!");
        updateUploadQuotaUI();
      } catch (err) {
        showStatus(err.message || "Upload failed.", "warn");
      }
    });
    el("btnRestoreDefaultArt").addEventListener("click", () => setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Restored default placeholder."));
    el("btnRemoveUpload").addEventListener("click", () => {
      if (!state.complete) return;
      ARC.removeUpload(state.complete.id);
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Removed uploaded image.");
      updateUploadQuotaUI();
    });

    // 7 PNG Exports + PDF
    [["btnExportCompletePng", "complete"], ["btnExportAssassinPng", "assassin"], ["btnExportBrotherhoodPng", "brotherhood"], ["btnExportBladePng", "hiddenBlade"], ["btnExportCreedPng", "creed"], ["btnExportMissionPng", "mission"], ["btnExportArtifactPng", "artifact"]].forEach(([id, type]) => {
      el(id).addEventListener("click", () => handleExportPng(type, false));
    });
    el("btnExportPdf").addEventListener("click", () => EXP.printPdf());
    el("btnCorsUsePdf").addEventListener("click", () => EXP.printPdf());
    el("btnCorsUsePlaceholder").addEventListener("click", () => handleExportPng("complete", true));

    // Archive Search/Filter/Sort/Export/Import/Delete All
    ["archiveSearch", "archiveCatFilter", "archiveSort"].forEach((id) => {
      const n = el(id);
      n.addEventListener(n.type === "search" ? "input" : "change", renderArchive);
    });
    el("btnArchiveExportJson").addEventListener("click", () => { downloadJsonFile(ARC.exportArchiveJson(), "assassins-creed-rng-archive.json"); showStatus("Exported Archive JSON!", "success"); });
    el("btnArchiveImportJson").addEventListener("click", () => el("archiveImportJsonInput").click());
    el("archiveImportJsonInput").addEventListener("change", (evt) => {
      const file = evt.target.files && evt.target.files[0];
      evt.target.value = "";
      if (!file) return;
      const reader = new window.FileReader();
      reader.onload = () => {
        const res = ARC.importArchiveJson(reader.result);
        if (res.ok) { renderArchive(); showStatus(`Imported ${res.added} Archive entry/entries!`, "success"); }
        else showStatus(`Import rejected: ${res.error}`, "warn");
      };
      reader.readAsText(file);
    });
    el("btnArchiveDeleteAll").addEventListener("click", () => {
      if (!ARC.getArchive().length) return showStatus("Archive is already empty.", "info");
      if (typeof window.confirm === "function" && !window.confirm("Delete ALL saved Assassin Archive entries?")) return;
      ARC.clearArchive();
      renderArchive();
      showStatus("Assassin Archive cleared.", "warn");
    });

    // Settings
    const saveSettingsUI = () => {
      state.settings = {
        soundEffects: Boolean(el("setSoundToggle").checked),
        animations: Boolean(el("setAnimToggle").checked),
        reduceMotion: Boolean(el("setReduceMotionToggle").checked),
        theme: el("setThemeSelect").value || "animus-obsidian",
      };
      ARC.saveSettings(state.settings);
      applySettings();
      showStatus("Settings saved locally.", "info");
    };
    ["setSoundToggle", "setAnimToggle", "setReduceMotionToggle", "setThemeSelect"].forEach((id) => el(id).addEventListener("change", saveSettingsUI));
    el("btnRestoreSettings").addEventListener("click", () => { ARC.resetSettings(); state.settings = ARC.getSettings(); applySettings(); showStatus("Default settings restored.", "info"); });
    el("btnClearLocalData").addEventListener("click", () => {
      if (typeof window.confirm === "function" && !window.confirm("Clear ALL ASSASSIN'S CREED RNG local data? Other RNGHub generators remain untouched.")) return;
      ARC.clearAllAcData();
      state.settings = ARC.getSettings();
      applySettings();
      renderRecentAssassins();
      renderBladeCollection();
      renderArchive();
      updateUploadQuotaUI();
      showStatus("Cleared all ASSASSIN'S CREED RNG local data.", "warn");
    });
  }

  function init() {
    populateDropdowns();
    applySettings();
    bindEvents();
    bindDrawerLinks();
    renderRecentAssassins();
    renderBladeCollection();
    renderArchive();
    updateUploadQuotaUI();
    startCooldownTicker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);


/* Unified Tabbed Supporting Tools Controller (v3.0.0) */
(function (document) {
  "use strict";
  function activatePane(panel, targetId) {
    if (!panel || !targetId) return;
    panel.querySelectorAll(".utool-tab").forEach((b) => {
      const on = b.getAttribute("data-target") === targetId;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    panel.querySelectorAll(".utool-pane").forEach((p) => {
      p.classList.toggle("is-active", p.getAttribute("data-pane-id") === targetId);
    });
  }
  function initUnifiedTabs() {
    document.querySelectorAll(".unified-tools-panel").forEach((panel) => {
      panel.querySelectorAll(".utool-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          activatePane(panel, btn.getAttribute("data-target"));
        });
      });
    });
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", () => {
        const id = a.getAttribute("href").slice(1);
        const target = id && document.getElementById(id);
        if (!target) return;
        const pane = target.closest ? target.closest(".utool-pane") : null;
        if (pane) {
          const panel = pane.closest(".unified-tools-panel");
          activatePane(panel, pane.getAttribute("data-pane-id"));
        }
      });
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initUnifiedTabs);
  } else {
    initUnifiedTabs();
  }
})(document);
