/**
 * DRAGON RNG — Main Legendary Dragon Archive UI Controller
 * Coordinates all 16 sections, attribute locks, section randomizers, Eggs,
 * Lineages, Dragon Pairs, Comparison, AI artwork, Compendium & PNG/PDF export.
 */
(function (window, document) {
  "use strict";

  const DATA = window.DragonData;
  const STORE = window.DragonStorage;
  const GEN = window.DragonGenerator;
  const STAT = window.DragonStatistics;
  const EGG = window.DragonEggGenerator;
  const LIN = window.DragonLineageGenerator;
  const PAIR = window.DragonPairGenerator;
  const CMP = window.DragonComparison;
  const COMP = window.DragonCompendium;
  const IMG = window.DragonImageGenerator;
  const EXP = window.DragonExport;

  const state = {
    currentDragon: null,
    currentArtSrc: IMG.DEFAULT_PLACEHOLDER,
    currentArtMode: "placeholder",
    currentEgg: null,
    currentLineage: null,
    currentPair: null,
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

  function formatDragonPlainText(d) {
    if (!d) return "";
    const statsLines = STAT.STAT_DEFS.map((s) => `  - ${s.label}: ${d.stats[s.key]}/${s.max}`).join("\n");
    return [
      `=== DRAGON RNG PROFILE (${d.id}) ===`,
      `Name: ${d.identity.name} — ${d.identity.title}`,
      `Species: ${d.identity.hybridDetail || d.identity.species} (${d.identity.classification})`,
      `Rarity: ${d.rarity.name} | Power Rank: ${d.rank.name} | Element: ${d.element.label}`,
      `Age: ${d.identity.ageCategory} (${d.identity.ageSpan}) | Size: ${d.identity.sizeCategory} (${d.identity.wingspan})`,
      ``,
      `[APPEARANCE]`,
      `  Body: ${d.appearance.bodyStructure} | Wings: ${d.appearance.wingsType} (${d.appearance.wingColour})`,
      `  Scales: ${d.appearance.scaleColour} (${d.appearance.scaleTexture}) | Eyes: ${d.appearance.eyeColour}`,
      `  Horns: ${d.appearance.hornDesign} | Tail: ${d.appearance.tailDesign} | Claws: ${d.appearance.clawAppearance}`,
      `  Features: ${d.appearance.distinctiveFeatures} | Aura: ${d.appearance.auraAppearance}`,
      ``,
      `[STATISTICS]`,
      statsLines,
      ``,
      `[ABILITIES]`,
      `  Primary: ${d.abilities.primary.name} — ${d.abilities.primary.desc}`,
      `  Secondary: ${d.abilities.secondary.name} — ${d.abilities.secondary.desc}`,
      `  Passive: ${d.abilities.passive.name} — ${d.abilities.passive.desc}`,
      `  Breath: ${d.abilities.breath.name} — ${d.abilities.breath.desc}`,
      `  Special: ${d.abilities.special.name} — ${d.abilities.special.desc}`,
      `  Ultimate: ${d.abilities.ultimate.name} — ${d.abilities.ultimate.desc}`,
      `  Defensive: ${d.abilities.defensiveTrait} | Movement: ${d.abilities.movementAbility}`,
      `  Evolution: ${d.abilities.uniqueEvolutionTrait} | Weakness: ${d.abilities.weakness}`,
      ``,
      `[HABITAT & PERSONALITY]`,
      `  Territory: ${d.habitat.territoryName} (${d.habitat.primaryHabitat}, ${d.habitat.climate})`,
      `  Temperament: ${d.personality.temperament} | Intelligence: ${d.personality.intelligence}`,
      ``,
      `[LORE & PROPHECY]`,
      `  ${d.lore.shortLore}`,
      `  Achievements: ${d.lore.legendaryAchievements}`,
      `  Prophecy: ${d.lore.prophecy}`,
      `  Secret: ${d.lore.hiddenSecret}`,
      `— Generated with DRAGON RNG (RNGHub · CONTZ104 / STARLESS STUDIO)`,
    ].join("\n");
  }

  function kvRow(label, value) {
    return `<div class="kv-row"><span class="kv-label">${escapeHtml(label)}</span><span class="kv-val">${escapeHtml(value)}</span></div>`;
  }

  function tileCell(label, value) {
    return `<div class="tele-tile"><span class="kv-label">${escapeHtml(label)}</span><div class="kv-val">${escapeHtml(value)}</div></div>`;
  }

  function populateDropdowns() {
    const spOpts = DATA.SPECIES.map((s) => `<option value="${escapeHtml(s.name)}">${escapeHtml(s.name)}</option>`).join("");
    const elOpts = DATA.ELEMENTS.map((e) => `<option value="${escapeHtml(e.name)}">${escapeHtml(e.name)}</option>`).join("");
    const ageOpts = DATA.AGES.map((a) => `<option value="${escapeHtml(a.name)}">${escapeHtml(a.name)}</option>`).join("");
    const rarOpts = DATA.RARITIES.map((r) => `<option value="${escapeHtml(r.name)}">${escapeHtml(r.name)}</option>`).join("");
    const rkOpts = DATA.RANKS.map((rk) => `<option value="${escapeHtml(rk.name)}">${escapeHtml(rk.name)}</option>`).join("");

    el("speciesFilter").innerHTML = '<option value="Any">Any Species (18)</option>' + spOpts;
    el("speciesFilter").value = state.settings.speciesFilter || "Any";

    el("elementFilter").innerHTML = '<option value="Any">Any Element (18)</option>' + elOpts;
    el("elementFilter").value = state.settings.elementFilter || "Any";

    el("ageFilter").innerHTML = '<option value="Any">Any Age (7)</option>' + ageOpts;
    el("ageFilter").value = state.settings.ageFilter || "Any";

    el("compSpeciesFilter").innerHTML = '<option value="All">All Species</option>' + spOpts;
    el("compRarityFilter").innerHTML = '<option value="All">All Rarities</option>' + rarOpts;
    el("compElementFilter").innerHTML = '<option value="All">All Elements</option>' + elOpts;
    el("compAgeFilter").innerHTML = '<option value="All">All Ages</option>' + ageOpts;
    el("compRankFilter").innerHTML = '<option value="All">All Ranks</option>' + rkOpts;

    el("batchCount").value = String(state.settings.batchCount || 3);
    el("imageStyleSelect").value = state.settings.imageStyle || "portrait";

    const lockMap = {
      lockSpecies: "species",
      lockRarity: "rarity",
      lockRank: "rank",
      lockElement: "element",
      lockAge: "age",
      lockHabitat: "habitat",
    };
    Object.entries(lockMap).forEach(([id, key]) => {
      const cb = el(id);
      if (cb) cb.checked = Boolean(state.settings.locks && state.settings.locks[key]);
    });
  }

  function readOptionsFromUI() {
    const locks = {
      species: Boolean(el("lockSpecies") && el("lockSpecies").checked),
      rarity: Boolean(el("lockRarity") && el("lockRarity").checked),
      rank: Boolean(el("lockRank") && el("lockRank").checked),
      element: Boolean(el("lockElement") && el("lockElement").checked),
      age: Boolean(el("lockAge") && el("lockAge").checked),
      habitat: Boolean(el("lockHabitat") && el("lockHabitat").checked),
    };
    state.settings = {
      speciesFilter: (el("speciesFilter") && el("speciesFilter").value) || "Any",
      elementFilter: (el("elementFilter") && el("elementFilter").value) || "Any",
      ageFilter: (el("ageFilter") && el("ageFilter").value) || "Any",
      batchCount: Number((el("batchCount") && el("batchCount").value) || 3),
      imageStyle: (el("imageStyleSelect") && el("imageStyleSelect").value) || "portrait",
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

    const imgEl = el("dragonArtImg");
    if (imgEl) imgEl.src = state.currentArtSrc;

    const badge = el("artModeBadge");
    if (badge) {
      const labels = { placeholder: "PLACEHOLDER", ai: "AI PIXEL ART", uploaded: "LOCAL UPLOAD" };
      badge.textContent = labels[state.currentArtMode] || "PLACEHOLDER";
    }

    const st = el("artStatusText");
    if (st && statusMsg) st.textContent = statusMsg;

    const rmBtn = el("btnRemoveUpload");
    if (rmBtn) {
      const hasSaved = Boolean(state.currentDragon && STORE.getUpload(state.currentDragon.id));
      rmBtn.classList.toggle("hidden", !hasSaved);
    }

    renderProfileCardPreview();
  }

  function updateArtForDragon(dragon, preserveArt) {
    const promptEl = el("artPromptText");
    const styleKey = (el("imageStyleSelect") && el("imageStyleSelect").value) || state.settings.imageStyle || "portrait";
    if (promptEl && dragon) promptEl.value = IMG.buildPrompt(dragon, styleKey);

    const corsBox = el("corsFallbackBox");
    if (corsBox) corsBox.classList.add("hidden");

    const saved = dragon ? STORE.getUpload(dragon.id) : null;
    if (saved && saved.src) {
      setDisplayedArt(saved.src, "uploaded", "Loaded saved local dragon artwork.");
    } else if (!preserveArt) {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Showing default pixel-art dragon placeholder.");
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

  function renderDragon(dragon, opts) {
    revealMainResults();
    if (!dragon) return;
    const preserveArt = Boolean(opts && opts.preserveArt);
    state.currentDragon = dragon;
    STORE.saveCurrentDragon(dragon);

    const rar = dragon.rarity;
    const rnk = dragon.rank;
    const elem = dragon.element;
    const elemColor = elem.primary.color || "#D4AF37";

    const prof = el("profileSection");
    if (prof) {
      prof.style.setProperty("--rarity-border", rar.border || rar.color);
      prof.style.setProperty("--elem-accent", elemColor);
    }

    el("dragonTitleHeading").textContent = dragon.identity.name;
    el("dragonSubtitle").textContent = `${dragon.identity.title} — ${dragon.identity.hybridDetail || dragon.identity.species}`;

    const rBadge = el("rarityBadge");
    rBadge.textContent = rar.name.toUpperCase();
    rBadge.style.color = rar.color;
    rBadge.style.borderColor = rar.border || rar.color;
    rBadge.style.backgroundColor = rar.badgeBg || "#1A1228";

    const rkBadge = el("rankBadge");
    rkBadge.textContent = rnk.name.toUpperCase();
    rkBadge.style.color = rnk.color || "#F5D76E";

    const eBadge = el("elementBadge");
    eBadge.textContent = elem.label.toUpperCase();
    eBadge.style.color = elemColor;
    eBadge.style.borderColor = elemColor;

    el("ageSizeBadge").textContent = `${dragon.identity.ageCategory.toUpperCase()} · ${dragon.identity.sizeCategory.toUpperCase()}`;
    el("dragonIdBadge").textContent = dragon.id;

    // 3. Profile: Identity, Personality, Habitat
    const idn = dragon.identity;
    el("identityBody").innerHTML = [
      kvRow("Dragon Name", idn.name),
      kvRow("Dragon Title", idn.title),
      kvRow("Dragon ID", dragon.id),
      kvRow("Species", idn.hybridDetail ? `${idn.species} (${idn.hybridDetail})` : idn.species),
      kvRow("Classification", idn.classification),
      kvRow("Rarity / Power Rank", `${rar.name} · ${rnk.name}`),
      kvRow("Age Category", `${idn.ageCategory} (${idn.ageSpan})`),
      kvRow("Size Category", `${idn.sizeCategory} (${idn.wingspan})`),
      kvRow("Discovery Status", idn.discoveryStatus),
      kvRow("Legendary Status", idn.legendaryStatus),
    ].join("");

    const p = dragon.personality;
    el("personalityBody").innerHTML = [
      kvRow("Temperament", p.temperament),
      kvRow("Intelligence", p.intelligence),
      kvRow("Aggression", p.aggression),
      kvRow("Loyalty", p.loyalty),
      kvRow("Curiosity", p.curiosity),
      kvRow("Social Behaviour", p.socialBehaviour),
      kvRow("Territorial Behaviour", p.territorialBehaviour),
      kvRow("Sleeping Habits", p.sleepingHabits),
      kvRow("Hunting Behaviour", p.huntingBehaviour),
      kvRow("Species Relations", p.speciesRelations),
    ].join("");

    const h = dragon.habitat;
    el("habitatBody").innerHTML = [
      kvRow("Territory Name", h.territoryName),
      kvRow("Primary Habitat", h.primaryHabitat),
      kvRow("Secondary Habitat", h.secondaryHabitat),
      kvRow("Climate", h.climate),
      kvRow("Nest Location", h.nestLocation),
      kvRow("Preferred Environment", h.preferredEnvironment),
      kvRow("Territory Size", h.territorySizeCategory),
      kvRow("Nearby Creatures", h.nearbyCreatures),
      kvRow("Environmental Influence", h.environmentalInfluence),
    ].join("");

    // 4. Physical Appearance
    const ap = dragon.appearance;
    el("appearanceGrid").innerHTML = [
      tileCell("Body Structure", ap.bodyStructure),
      tileCell("Size Category", ap.sizeCategory),
      tileCell("Wings Type", ap.wingsType),
      tileCell("Wing Colour", ap.wingColour),
      tileCell("Scale Colour", ap.scaleColour),
      tileCell("Eye Colour", ap.eyeColour),
      tileCell("Horn Design", ap.hornDesign),
      tileCell("Tail Design", ap.tailDesign),
      tileCell("Claw Appearance", ap.clawAppearance),
      tileCell("Head Shape", ap.headShape),
      tileCell("Scale Texture", ap.scaleTexture),
      tileCell("Distinctive Features", ap.distinctiveFeatures),
      tileCell("Aura Appearance", ap.auraAppearance),
    ].join("");

    // 5. Elemental Affinity
    el("elementTagSummary").textContent = elem.label.toUpperCase();
    const elemCards = [
      { role: "PRIMARY AFFINITY", obj: elem.primary },
      ...(elem.secondary ? [{ role: "SECONDARY AFFINITY", obj: elem.secondary }] : []),
    ];
    el("elementCardsGrid").innerHTML = elemCards
      .map(
        ({ role, obj }) => `
        <article class="elem-card" style="border-color:${escapeHtml(obj.color)}">
          <span class="mini-badge" style="color:${escapeHtml(obj.color)};border-color:${escapeHtml(obj.color)}">${escapeHtml(role)}</span>
          <h3 style="color:${escapeHtml(obj.color)}">${escapeHtml(obj.name)}</h3>
          <p><strong>Breath Signature:</strong> ${escapeHtml(obj.breath)}</p>
          <p><strong>Aura:</strong> ${escapeHtml(obj.aura)}</p>
          <p><strong>Natural Habitat:</strong> ${escapeHtml(obj.habitat)} (${escapeHtml(obj.climate)})</p>
          <p><strong>Elemental Weakness:</strong> ${escapeHtml(obj.weakness)}</p>
        </article>
      `
      )
      .join("");

    // 6. Abilities (10 cards)
    const ab = dragon.abilities;
    const abList = [
      { tag: "PRIMARY ABILITY", name: ab.primary.name, desc: ab.primary.desc, cls: "" },
      { tag: "SECONDARY ABILITY", name: ab.secondary.name, desc: ab.secondary.desc, cls: "" },
      { tag: "PASSIVE ABILITY", name: ab.passive.name, desc: ab.passive.desc, cls: "" },
      { tag: "BREATH ABILITY", name: ab.breath.name, desc: ab.breath.desc, cls: "ab-breath" },
      { tag: "SPECIAL ABILITY", name: ab.special.name, desc: ab.special.desc, cls: "" },
      { tag: "ULTIMATE ABILITY", name: ab.ultimate.name, desc: ab.ultimate.desc, cls: "ab-ultimate" },
      { tag: "DEFENSIVE TRAIT", name: "Draconic Ward", desc: ab.defensiveTrait, cls: "" },
      { tag: "MOVEMENT ABILITY", name: "Aerial / Terrain Mastery", desc: ab.movementAbility, cls: "" },
      { tag: "UNIQUE EVOLUTION TRAIT", name: "Bloodline Adaptation", desc: ab.uniqueEvolutionTrait, cls: "ab-ultimate" },
      { tag: "WEAKNESS", name: "Vulnerable Point", desc: ab.weakness, cls: "ab-limit" },
    ];
    el("abilitiesGrid").innerHTML = abList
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

    // 7. Statistics (9 bars)
    let sum = 0;
    el("statsGrid").innerHTML = STAT.STAT_DEFS.map((def) => {
      const val = Number((dragon.stats && dragon.stats[def.key]) || 0);
      sum += val;
      const pct = Math.max(0, Math.min(100, Math.round((val / def.max) * 100)));
      return `
        <div class="stat-row">
          <div class="stat-meta">
            <span>${escapeHtml(def.label)}</span>
            <strong style="color:${escapeHtml(elemColor)}">${val} <small>/${def.max}</small></strong>
          </div>
          <div class="stat-track">
            <div class="stat-fill" style="width:${pct}%;background:${escapeHtml(elemColor)}"></div>
          </div>
        </div>
      `;
    }).join("");
    el("statsSummaryBadge").textContent = `AVG ${Math.round(sum / STAT.STAT_DEFS.length)} · TOTAL ${sum}`;

    // 8. Lore
    const lr = dragon.lore;
    el("loreGrid").innerHTML = [
      tileCell("Origin", lr.origin),
      tileCell("Birthplace", lr.birthplace),
      tileCell("Parentage / Lineage", lr.parentage),
      tileCell("Ancient History", lr.ancientHistory),
      tileCell("Legendary Achievements", lr.legendaryAchievements),
      tileCell("Famous Battles", lr.famousBattles),
      tileCell("Relationship With Civilizations", lr.civilizationRelations),
      tileCell("Historical Records", lr.historicalRecords),
      tileCell("Hidden Secret", lr.hiddenSecret),
      tileCell("Prophecy", lr.prophecy),
      tileCell("Current Status", lr.currentStatus),
    ].join("");

    updateArtForDragon(dragon, preserveArt);
    renderProfileCardPreview();
  }

  function renderProfileCardPreview() {
    const host = el("profileCardPreview");
    const d = state.currentDragon;
    if (!host || !d) return;
    const elemColor = d.element.primary.color || "#D4AF37";

    const statsHtml = STAT.STAT_DEFS.map((def) => {
      const v = Number((d.stats && d.stats[def.key]) || 0);
      const pct = Math.round((v / def.max) * 100);
      return `
        <div class="pcard-stat">
          <div class="pcard-stat-top"><span>${escapeHtml(def.label)}</span><strong>${v}</strong></div>
          <div class="pcard-bar"><div style="width:${pct}%;background:${escapeHtml(elemColor)}"></div></div>
        </div>
      `;
    }).join("");

    host.style.borderColor = d.rarity.border || d.rarity.color;
    host.innerHTML = `
      <div class="pcard-top">
        <span class="pcard-id">DRAGON RNG // ${escapeHtml(d.id)}</span>
        <div class="pcard-pills">
          <span class="mini-badge" style="color:${escapeHtml(d.rarity.color)};border-color:${escapeHtml(d.rarity.color)}">${escapeHtml(d.rarity.name.toUpperCase())}</span>
          <span class="mini-badge rank-mini">${escapeHtml(d.rank.name.toUpperCase())}</span>
        </div>
      </div>
      <h3 class="pcard-title">${escapeHtml(d.identity.name)}</h3>
      <p class="pcard-sub">${escapeHtml(d.identity.title)} &middot; ${escapeHtml(d.identity.species)} &middot; <span style="color:${escapeHtml(elemColor)}">${escapeHtml(d.element.label)}</span></p>
      <div class="pcard-body">
        <div class="pcard-art-col">
          <img src="${escapeHtml(state.currentArtSrc)}" alt="${escapeHtml(d.identity.name)} artwork" class="pcard-art-img" />
          <div class="pcard-meta-mini">
            <div><strong>Age / Size:</strong> ${escapeHtml(d.identity.ageCategory)} · ${escapeHtml(d.identity.sizeCategory)}</div>
            <div><strong>Habitat:</strong> ${escapeHtml(d.habitat.primaryHabitat)}</div>
            <div><strong>Main Ability:</strong> ${escapeHtml(d.abilities.primary.name)}</div>
            <div><strong>Breath:</strong> ${escapeHtml(d.abilities.breath.name)}</div>
          </div>
        </div>
        <div class="pcard-info-col">
          <div class="pcard-stats-grid">${statsHtml}</div>
          <p class="pcard-lore">${escapeHtml(d.lore.shortLore)}</p>
          <p class="pcard-prophecy"><strong>Prophecy:</strong> ${escapeHtml(d.lore.prophecy)}</p>
        </div>
      </div>
      <div class="pcard-footer">RNGHUB &diams; DRAGON RNG v1.0.0 &diams; CONTZ104 &middot; STARLESS STUDIO</div>
    `;
  }

  function renderEgg(egg) {
    openDrawerFor("eggSection");
    const host = el("eggContainer");
    if (!host || !egg) return;
    state.currentEgg = egg;
    el("btnHatchEgg").classList.remove("hidden");

    host.innerHTML = `
      <div class="special-card" style="border-color:${escapeHtml(egg.elementColor)}">
        <div class="card-badge-row">
          <span class="mini-badge" style="color:${escapeHtml(egg.rarity.color)};border-color:${escapeHtml(egg.rarity.color)}">${escapeHtml(egg.rarity.name.toUpperCase())} EGG</span>
          <span class="mini-badge" style="color:${escapeHtml(egg.elementColor)};border-color:${escapeHtml(egg.elementColor)}">${escapeHtml(egg.elementalSignature.toUpperCase())}</span>
          <span class="mini-badge rank-mini">PREDICTED: ${escapeHtml(egg.speciesPrediction)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(egg.eggName)}</h3>
        <div class="telemetry-grid">
          ${tileCell("Egg Appearance", egg.appearance)}
          ${tileCell("Egg Colour", egg.colour)}
          ${tileCell("Shell Texture", egg.shellTexture)}
          ${tileCell("Elemental Signature", egg.elementalSignature)}
          ${tileCell("Incubation Environment", egg.incubationEnvironment)}
          ${tileCell("Estimated Hatching Period", egg.hatchingPeriod)}
          ${tileCell("Hidden Characteristics", egg.hiddenCharacteristics)}
          ${tileCell("Predicted Species", egg.speciesPrediction)}
        </div>
      </div>
    `;
  }

  function renderLineage(lin) {
    openDrawerFor("lineageSection");
    const host = el("lineageContainer");
    if (!host || !lin) return;
    state.currentLineage = lin;
    const hist = (lin.generationalHistory || []).map((x) => `<li>${escapeHtml(x)}</li>`).join("");
    host.innerHTML = `
      <div class="special-card">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(lin.bloodlineType)}</span>
          <span class="mini-badge">${escapeHtml(lin.id)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(lin.familyName)}</h3>
        <div class="telemetry-grid">
          ${tileCell("Ancestral Dragon", lin.ancestralDragon)}
          ${tileCell("Legendary Ancestor", lin.legendaryAncestor)}
          ${tileCell("Inherited Abilities", (lin.inheritedAbilities || []).join(" · "))}
          ${tileCell("Family Traits", lin.familyTraits)}
          ${tileCell("Lineage Secret", lin.lineageSecret)}
        </div>
        <div class="lore-events"><strong>Generational History:</strong><ul>${hist}</ul></div>
      </div>
    `;
  }

  function renderPair(pair) {
    openDrawerFor("pairSection");
    const host = el("pairContainer");
    if (!host || !pair) return;
    state.currentPair = pair;

    const card = (label, d, which) => `
      <article class="comp-card" style="border-color:${escapeHtml(d.rarity.color)}66">
        <div class="card-badge-row">
          <span class="mini-badge">${escapeHtml(label)}</span>
          <span class="mini-badge" style="color:${escapeHtml(d.rarity.color)};border-color:${escapeHtml(d.rarity.color)}">${escapeHtml(d.rarity.name)}</span>
          <span class="mini-badge rank-mini">${escapeHtml(d.rank.name)}</span>
        </div>
        <h4 class="comp-card-name">${escapeHtml(d.identity.name)}</h4>
        <p class="comp-card-sub">${escapeHtml(d.identity.species)} &middot; ${escapeHtml(d.element.label)}</p>
        <p class="comp-card-meta">${escapeHtml(d.identity.ageCategory)} (${escapeHtml(d.identity.sizeCategory)}) &middot; ${escapeHtml(d.habitat.territoryName)}</p>
        <div class="comp-card-actions">
          <button type="button" class="btn btn-xs btn-primary" data-pair-act="open" data-which="${which}">INSPECT</button>
          <button type="button" class="btn btn-xs btn-emerald" data-pair-act="save" data-which="${which}">SAVE</button>
        </div>
      </article>
    `;

    host.innerHTML = `
      <div class="special-card">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(pair.relationshipType.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(pair.elementDynamic)}</span>
          <span class="mini-badge">${escapeHtml(pair.compatibility)}</span>
        </div>
        <div class="pair-grid">
          ${card("DRAGON A", pair.dragonA, "A")}
          ${card("DRAGON B", pair.dragonB, "B")}
        </div>
        <p class="pair-lore"><strong>Shared History:</strong> ${escapeHtml(pair.sharedHistory)}</p>
        <p class="pair-lore"><strong>Combined Lore:</strong> ${escapeHtml(pair.combinedLore)}</p>
      </div>
    `;

    host.querySelectorAll("button[data-pair-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const d = btn.getAttribute("data-which") === "A" ? pair.dragonA : pair.dragonB;
        const act = btn.getAttribute("data-pair-act");
        if (act === "open") {
          renderDragon(d);
          el("profileSection").scrollIntoView({ behavior: "smooth" });
          showStatus(`Inspecting ${d.identity.name} from Dragon Pair.`, "info");
        } else {
          handleSaveDragon(d);
        }
      });
    });
  }

  function renderComparison(dragonA, dragonB) {
    const host = el("comparisonContainer");
    if (!host || !dragonA || !dragonB) return;
    state.compareA = dragonA;
    state.compareB = dragonB;
    const res = CMP.compareDragons(dragonA, dragonB);
    if (!res) return;

    const side = (tag, d) => `
      <div class="cmp-side" style="border-color:${escapeHtml(d.rarity.color)}66">
        <div class="card-badge-row">
          <span class="mini-badge">${escapeHtml(tag)}</span>
          <span class="mini-badge" style="color:${escapeHtml(d.rarity.color)};border-color:${escapeHtml(d.rarity.color)}">${escapeHtml(d.rarity.name)}</span>
          <span class="mini-badge rank-mini">${escapeHtml(d.rank.name)}</span>
        </div>
        <h4>${escapeHtml(d.identity.name)}</h4>
        <p class="comp-card-sub">${escapeHtml(d.identity.species)} &middot; ${escapeHtml(d.identity.ageCategory)} (${escapeHtml(d.identity.sizeCategory)})</p>
        <p class="cmp-ab"><strong>Element:</strong> ${escapeHtml(d.element.label)}</p>
        <p class="cmp-ab"><strong>Breath:</strong> ${escapeHtml(d.abilities.breath.name)}</p>
        <p class="cmp-ab"><strong>Ultimate:</strong> ${escapeHtml(d.abilities.ultimate.name)}</p>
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
              <div class="cmp-bar-left"><div style="width:${pctA}%;background:${escapeHtml(dragonA.element.primary.color)}"></div></div>
              <span class="cmp-stat-label">${escapeHtml(r.label)}</span>
              <div class="cmp-bar-right"><div style="width:${pctB}%;background:${escapeHtml(dragonB.element.primary.color)}"></div></div>
            </div>
            <span class="cmp-val-b ${r.lean === "B" ? "lean-hi" : ""}">${r.b}</span>
          </div>
        `;
      })
      .join("");

    host.innerHTML = `
      <div class="pair-grid">
        ${side("SLOT A", dragonA)}
        ${side("SLOT B", dragonB)}
      </div>
      <div class="cmp-stats-box">${rowsHtml}</div>
      <div class="cmp-summary">
        <p><strong>Slot A:</strong> ${escapeHtml(res.summaryA)}</p>
        <p><strong>Slot B:</strong> ${escapeHtml(res.summaryB)}</p>
        <p class="cmp-note">${escapeHtml(res.note)}</p>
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
        (d, idx) => `
        <article class="comp-card" style="border-color:${escapeHtml(d.rarity.color)}55">
          <div class="card-badge-row">
            <span class="mini-badge" style="color:${escapeHtml(d.rarity.color)};border-color:${escapeHtml(d.rarity.color)}">${escapeHtml(d.rarity.name)}</span>
            <span class="mini-badge rank-mini">${escapeHtml(d.rank.name)}</span>
          </div>
          <h4 class="comp-card-name">${escapeHtml(d.identity.name)}</h4>
          <p class="comp-card-sub">${escapeHtml(d.identity.species)} &middot; ${escapeHtml(d.element.label)}</p>
          <div class="comp-card-actions">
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
        const d = list[idx];
        if (!d) return;
        if (act === "open") {
          renderDragon(d);
          el("profileSection").scrollIntoView({ behavior: "smooth" });
        } else if (act === "save") {
          handleSaveDragon(d);
        } else if (act === "compare") {
          renderComparison(state.currentDragon || list[0], d);
          el("comparisonSection").scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  function getCompFilters() {
    return {
      search: (el("compSearch") && el("compSearch").value) || "",
      species: (el("compSpeciesFilter") && el("compSpeciesFilter").value) || "All",
      rarity: (el("compRarityFilter") && el("compRarityFilter").value) || "All",
      element: (el("compElementFilter") && el("compElementFilter").value) || "All",
      age: (el("compAgeFilter") && el("compAgeFilter").value) || "All",
      rank: (el("compRankFilter") && el("compRankFilter").value) || "All",
      sort: (el("compSort") && el("compSort").value) || "newest",
      favouritesOnly: Boolean(el("compFavOnly") && el("compFavOnly").checked),
    };
  }

  function refreshCompendium() {
    COMP.renderCompendiumList(el("compendiumList"), el("compendiumCountBadge"), getCompFilters(), {
      onOpen(dragon) {
        renderDragon(dragon);
        el("profileSection").scrollIntoView({ behavior: "smooth" });
        showStatus(`Loaded "${dragon.identity.name}" from Dragon Compendium.`, "info");
      },
      onCompare(dragon) {
        const a = state.currentDragon || GEN.generateDragon();
        renderComparison(a, dragon);
        el("comparisonSection").scrollIntoView({ behavior: "smooth" });
        showStatus(`Comparing "${a.identity.name}" vs "${dragon.identity.name}".`, "info");
      },
      onToggleFav(id) {
        const next = STORE.toggleFavourite(id);
        refreshCompendium();
        showStatus(next ? "Marked dragon as Favourite (★)." : "Removed Favourite mark.", "info");
      },
      onDelete(id) {
        STORE.deleteFromCompendium(id);
        refreshCompendium();
        showStatus("Dragon deleted from Compendium.", "warn");
      },
    });
  }

  function handleSaveDragon(dragon) {
    const target = dragon || state.currentDragon;
    if (!target) return;
    const res = STORE.saveToCompendium(target);
    if (res.ok) {
      refreshCompendium();
      showStatus(`Saved "${target.identity.name}" to Dragon Compendium!`, "success");
    } else if (res.reason === "duplicate") {
      showStatus(`"${target.identity.name}" is already in your Compendium.`, "info");
    } else {
      showStatus("Could not save dragon (storage limit reached).", "warn");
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
        if (b1) { b1.disabled = false; b1.textContent = "GENERATE IMAGE"; }
        if (b2) { b2.disabled = false; b2.textContent = "REGENERATE IMAGE"; }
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
    if (!state.currentDragon) return;
    const rem = IMG.getCooldownRemaining();
    if (rem > 0) {
      showStatus(`Pollinations.ai free cooldown active: wait ${rem}s.`, "warn");
      return;
    }
    const styleKey = (el("imageStyleSelect") && el("imageStyleSelect").value) || "portrait";
    readOptionsFromUI();
    const prompt = IMG.buildPrompt(state.currentDragon, styleKey);
    el("artPromptText").value = prompt;

    const url = IMG.generateAiImageUrl(prompt);
    IMG.markCooldownNow();
    startCooldownTicker();

    el("artStatusText").textContent = "Generating AI dragon pixel artwork... (dragon stats & lore unchanged)";
    showStatus("Requesting free AI dragon artwork...", "info");

    const loader = new window.Image();
    loader.onload = () => {
      setDisplayedArt(url, "ai", `AI artwork ready (${IMG.getStyle(styleKey).label}).`);
      showStatus("AI dragon artwork generated!", "success");
    };
    loader.onerror = () => {
      if (state.currentArtMode !== "uploaded") {
        setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "AI provider busy — default placeholder kept. Copy prompt or upload your own image.");
      }
      showStatus("Free AI image service unavailable. Dragon data untouched.", "warn");
    };
    loader.src = url;
  }

  async function handleExportPng(allowFallback) {
    if (!state.currentDragon) return;
    showStatus("Rendering 900x1280 PNG Dragon Profile Card...", "info");
    const src = allowFallback ? IMG.DEFAULT_PLACEHOLDER : state.currentArtSrc;
    const res = await EXP.exportCardPng(state.currentDragon, src, { allowPlaceholderFallback: Boolean(allowFallback) });
    const corsBox = el("corsFallbackBox");
    if (res.ok) {
      if (corsBox) corsBox.classList.add("hidden");
      showStatus("Dragon Profile Card PNG downloaded!", "success");
    } else if (res.corsBlocked) {
      if (corsBox) corsBox.classList.remove("hidden");
      showStatus(res.message, "warn");
    } else {
      showStatus(res.message || "PNG export failed.", "warn");
    }
  }

  function bindEvents() {
    const summon = (ignoreLocks) => {
      const cfg = readOptionsFromUI();
      const d = GEN.generateDragon(
        { speciesFilter: cfg.speciesFilter, elementFilter: cfg.elementFilter, ageFilter: cfg.ageFilter },
        ignoreLocks ? {} : cfg.locks,
        state.currentDragon
      );
      renderDragon(d);
      showStatus(`Summoned ${d.rarity.name} ${d.identity.species}: "${d.identity.name}" (${d.rank.name}).`, "success");
    };

    el("btnHeroGenerate").addEventListener("click", () => {
      summon(false);
      el("profileSection").scrollIntoView({ behavior: "smooth" });
    });
    if (el("btnHeroEgg")) el("btnHeroEgg").addEventListener("click", () => {
      renderEgg(EGG.generateEgg());
      el("eggSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Discovered a mystical Dragon Egg!", "success");
    });
    if (el("btnHeroPair")) el("btnHeroPair").addEventListener("click", () => {
      renderPair(PAIR.generatePair());
      el("pairSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Generated a Dragon Pair chronicle!", "success");
    });

    el("btnGenerate").addEventListener("click", () => summon(false));
    el("btnRegenerateAll").addEventListener("click", () => summon(true));

    el("btnGenerateBatch").addEventListener("click", () => {
      const cfg = readOptionsFromUI();
      const list = GEN.generateBatch(
        cfg.batchCount,
        { speciesFilter: cfg.speciesFilter, elementFilter: cfg.elementFilter, ageFilter: cfg.ageFilter },
        cfg.locks,
        state.currentDragon
      );
      renderBatch(list);
      showStatus(`Summoned a flight of ${list.length} dragons!`, "success");
    });
    el("btnClearBatch").addEventListener("click", () => el("batchPanel").classList.add("hidden"));

    el("btnSaveCompendium").addEventListener("click", () => handleSaveDragon(state.currentDragon));
    el("btnCardSaveCompendium").addEventListener("click", () => handleSaveDragon(state.currentDragon));

    el("btnCopyProfile").addEventListener("click", () =>
      copyText(formatDragonPlainText(state.currentDragon), "Full dragon profile copied!")
    );
    el("btnCardCopyProfile").addEventListener("click", () =>
      copyText(formatDragonPlainText(state.currentDragon), "Full dragon profile copied!")
    );

    el("btnResetGenerator").addEventListener("click", () => {
      el("speciesFilter").value = "Any";
      el("elementFilter").value = "Any";
      el("ageFilter").value = "Any";
      el("batchCount").value = "3";
      ["lockSpecies", "lockRarity", "lockRank", "lockElement", "lockAge", "lockHabitat"].forEach((id) => {
        if (el(id)) el(id).checked = false;
      });
      el("batchPanel").classList.add("hidden");
      readOptionsFromUI();
      summon(true);
      showStatus("Generator reset and summoned a fresh dragon.", "info");
    });

    // 8 Section Randomizers
    [
      ["btnRandIdentity", "identity", "Identity"],
      ["btnRandAppearance", "appearance", "Appearance"],
      ["btnRandElement", "element", "Element"],
      ["btnRandAbilities", "abilities", "Abilities"],
      ["btnRandPersonality", "personality", "Personality"],
      ["btnRandHabitat", "habitat", "Habitat"],
      ["btnRandStats", "stats", "Statistics"],
      ["btnRandLore", "lore", "Lore"],
    ].forEach(([id, key, label]) => {
      el(id).addEventListener("click", () => {
        const cfg = readOptionsFromUI();
        const upd = GEN.randomizeSection(state.currentDragon, key, cfg.locks, {
          speciesFilter: cfg.speciesFilter,
          elementFilter: cfg.elementFilter,
          ageFilter: cfg.ageFilter,
        });
        renderDragon(upd, { preserveArt: true });
        showStatus(`Rerolled ${label} section (locked attributes preserved).`, "info");
      });
    });

    // Egg, Lineage, Pair
    el("btnGenerateEgg").addEventListener("click", () => {
      renderEgg(EGG.generateEgg());
      showStatus("Discovered a new Dragon Egg!", "success");
    });
    el("btnHatchEgg").addEventListener("click", () => {
      if (!state.currentEgg) return;
      const hatched = GEN.generateDragon(
        {
          speciesFilter: state.currentEgg._predictedSpecies,
          elementFilter: state.currentEgg._predictedElement,
          ageFilter: "Hatchling",
          forcedRarity: state.currentEgg.rarity,
        },
        {},
        null
      );
      renderDragon(hatched);
      el("profileSection").scrollIntoView({ behavior: "smooth" });
      showStatus(`Egg hatched into Hatchling ${hatched.identity.species}: "${hatched.identity.name}"!`, "success");
    });
    el("btnGenerateLineage").addEventListener("click", () => {
      renderLineage(LIN.generateLineage(state.currentDragon));
      showStatus("Generated ancestral Dragon Lineage!", "success");
    });
    el("btnGeneratePair").addEventListener("click", () => {
      renderPair(PAIR.generatePair());
      showStatus("Generated a Dragon Pair chronicle!", "success");
    });

    // Comparison
    el("btnCompareCurrentRandom").addEventListener("click", () => {
      renderComparison(state.currentDragon || GEN.generateDragon(), GEN.generateDragon());
      showStatus("Comparing current dragon against a newly summoned challenger.", "info");
    });
    el("btnCompareTwoRandom").addEventListener("click", () => {
      renderComparison(GEN.generateDragon(), GEN.generateDragon());
      showStatus("Comparing two randomly summoned dragons.", "info");
    });
    el("btnSwapCompare").addEventListener("click", () => {
      if (!state.compareA || !state.compareB) {
        showStatus("Generate a comparison before swapping.", "warn");
        return;
      }
      renderComparison(state.compareB, state.compareA);
      showStatus("Swapped Slot A and Slot B.", "info");
    });

    // AI Image controls
    el("imageStyleSelect").addEventListener("change", () => {
      readOptionsFromUI();
      if (state.currentDragon) {
        el("artPromptText").value = IMG.buildPrompt(state.currentDragon, el("imageStyleSelect").value);
      }
    });
    el("btnGenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnRegenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnUploadArt").addEventListener("click", () => el("uploadArtInput").click());
    el("uploadArtInput").addEventListener("change", async (evt) => {
      const file = evt.target.files && evt.target.files[0];
      evt.target.value = "";
      if (!file || !state.currentDragon) return;
      try {
        const dataUrl = await IMG.compressUploadedFile(file);
        STORE.saveUpload(state.currentDragon.id, { mode: "uploaded", src: dataUrl });
        setDisplayedArt(dataUrl, "uploaded", "Uploaded & compressed local dragon artwork.");
        updateUploadQuotaUI();
        showStatus("Local dragon artwork uploaded and saved!", "success");
      } catch (err) {
        showStatus(err.message || "Upload failed.", "warn");
      }
    });
    el("btnRestoreDefaultArt").addEventListener("click", () => {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Restored default pixel-art dragon placeholder.");
      showStatus("Default dragon placeholder restored.", "info");
    });
    el("btnRemoveUpload").addEventListener("click", () => {
      if (!state.currentDragon) return;
      STORE.removeUpload(state.currentDragon.id);
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Removed saved local upload.");
      updateUploadQuotaUI();
      showStatus("Saved local upload removed.", "info");
    });
    el("btnCopyPrompt").addEventListener("click", () =>
      copyText(el("artPromptText").value, "AI dragon prompt copied!")
    );

    // Export & CORS
    el("btnExportPng").addEventListener("click", () => handleExportPng(false));
    el("btnExportPdf").addEventListener("click", () => EXP.printPdf());
    el("btnCorsUsePdf").addEventListener("click", () => EXP.printPdf());
    el("btnCorsUsePlaceholder").addEventListener("click", () => handleExportPng(true));

    // Compendium filters
    ["compSearch", "compSpeciesFilter", "compRarityFilter", "compElementFilter", "compAgeFilter", "compRankFilter", "compSort", "compFavOnly"].forEach((id) => {
      const node = el(id);
      if (!node) return;
      const ev = node.tagName === "INPUT" && node.type === "search" ? "input" : "change";
      node.addEventListener(ev, refreshCompendium);
    });
    el("btnClearCompendium").addEventListener("click", () => {
      if (STORE.getCompendium().length === 0) {
        showStatus("Dragon Compendium is already empty.", "info");
        return;
      }
      const ok = typeof window.confirm === "function"
        ? window.confirm("Clear ALL saved dragons from your local DRAGON RNG Compendium?")
        : true;
      if (!ok) return;
      STORE.clearCompendium();
      refreshCompendium();
      showStatus("Dragon Compendium cleared.", "warn");
    });
  }

  function init() {
    populateDropdowns();
    bindEvents();
    bindDrawerLinks();
    refreshCompendium();
    updateUploadQuotaUI();
    startCooldownTicker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
