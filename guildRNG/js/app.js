/**
 * GUILD RNG — Main UI Controller
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const LOADER = window.GuildDataLoader;
  const GEN = window.GuildGenerator;
  const STORAGE = window.GuildStorage;
  const IMG_GEN = window.GuildImageGenerator;
  const EXPORT = window.GuildExport;

  const state = {
    datasets: null,
    currentGuild: null,
    activeArt: { mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER },
    activeTab: "saved",
    isGeneratingImage: false,
    pendingFallbackExport: "card",
    toastTimer: null,
  };

  const els = {};

  function cacheElements() {
    const ids = [
      "modeSelect", "modeHint",
      "typeControlWrap", "specialtyControlWrap", "rarityControlWrap", "customControlsWrap",
      "typeSelect", "specialtySelect", "raritySelect", "hqLocationSelect", "recruitmentSelect", "customNameInput",
      "heroGenerateBtn", "generateBtn", "resetBtn",
      "emptyState", "resultSection", "guildCardFrame",
      "resId", "resModeTag", "resHuntNote", "resRarityBadge",
      "resName", "resTitle", "resTypeClass", "resSpecBadges",
      "resHq", "resFounded", "resStatus", "resMemberCounts", "resRecruitment",
      "resImgBadge", "resArtImg", "resArtLoading", "resImgCaption",
      "generateImgBtn", "regenerateImgBtn", "uploadImgBtn", "restoreDefaultImgBtn", "uploadImgInput",
      "removeUploadBtn", "uploadQuotaText", "imgStatusText",
      "corsFallbackBox", "corsFallbackMsg", "exportFallbackPngBtn", "dismissCorsBtn",
      "resPromptText", "copyPromptBtn",
      "resStatBars",
      "resRankStructName", "resRankList",
      "resFoundingMembers", "resLeadershipList", "resNotableList", "resMemReq", "resMemRestr",
      "resResFin", "resResEquip", "resResFac", "resResMag", "resResResearch", "resResTrans", "resResSpecial",
      "resRelAllies", "resRelRivals", "resRelNeutrals", "resRelPolitical", "resRelRoyal", "resRelEnemies",
      "resFounderBg", "resFoundingStory", "resHistEvents", "resAchievement", "resFailure",
      "resFamousMembers", "resTraditions", "resRules", "resSecret", "resObjectives",
      "generateAgainBtn", "saveGuildBtn", "exportCardBtn", "exportBannerBtn", "printPdfBtn", "copyProfileBtn",
      "tabSavedBtn", "tabHistoryBtn", "savedCount", "historyCount", "clearHistoryBtn", "archiveList",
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
    state.toastTimer = window.setTimeout(() => els.toast.classList.add("hidden"), 2800);
  }

  async function copyText(text, successMsg) {
    const value = String(text || "");
    if (!value) {
      showToast("Nothing to copy yet.");
      return;
    }
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(value);
        showToast(successMsg || "Copied to clipboard.");
        return;
      }
    } catch (_err) {
      /* fallback */
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = value;
      ta.setAttribute("readonly", "true");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      const copied = document.execCommand("copy");
      document.body.removeChild(ta);
      showToast(copied ? (successMsg || "Copied to clipboard.") : "Copy failed — select and copy manually.");
    } catch (_err) {
      showToast("Copy failed — select and copy manually.");
    }
  }

  function fillSelect(sel, anyLabel, items) {
    if (!sel) return;
    sel.innerHTML = `<option value="Any">${anyLabel}</option>`;
    items.forEach((val) => {
      const opt = document.createElement("option");
      opt.value = val;
      opt.textContent = val;
      sel.appendChild(opt);
    });
  }

  function populateControls() {
    fillSelect(els.typeSelect, "Any Guild Type", state.datasets.types.types.map((t) => t.name));
    fillSelect(els.specialtySelect, "Any Specialty", state.datasets.specialties.specialties.map((s) => s.name));
    fillSelect(els.raritySelect, "Any Rarity (Weighted)", state.datasets.rarities.rarities.map((r) => r.name));
    fillSelect(els.hqLocationSelect, "Any HQ Location", state.datasets.resources.hqLocations);
    fillSelect(els.recruitmentSelect, "Any Recruitment Status", state.datasets.resources.recruitmentStatuses);

    const s = STORAGE.getSettings();
    els.modeSelect.value = s.mode || "random";
    els.typeSelect.value = s.typePref || "Any";
    els.specialtySelect.value = s.specialtyPref || "Any";
    els.raritySelect.value = s.rarityPref || "Legendary";
    els.hqLocationSelect.value = s.hqLocationPref || "Any";
    els.recruitmentSelect.value = s.recruitmentPref || "Any";
    els.customNameInput.value = s.customName || "";
    updateModeUI();
  }

  function updateModeUI() {
    const mode = els.modeSelect.value;
    const hints = {
      random: "Generates a completely random fantasy guild with weighted rarity (40/25/16/10/5/3/1%), members, ranks, resources & lore.",
      type: "Choose one of 20 Guild Types while randomizing specialties, rarity, leadership, resources & history.",
      specialty: "Choose a primary Specialization to shape compatible guild type, attributes, leadership & lore.",
      rarity_hunt: "Choose a target Guild Rarity — rolls transparently against the exact weighted table until found.",
      custom: "Customize Guild Type, Primary Specialty, Target Rarity, HQ Location, Recruitment Status or Name.",
    };
    els.modeHint.textContent = hints[mode] || hints.random;

    els.typeControlWrap.classList.toggle("hidden", mode !== "type" && mode !== "custom");
    els.specialtyControlWrap.classList.toggle("hidden", mode !== "specialty" && mode !== "custom");
    els.rarityControlWrap.classList.toggle("hidden", mode !== "rarity_hunt" && mode !== "custom");
    els.customControlsWrap.classList.toggle("hidden", mode !== "custom");

    if (mode === "rarity_hunt" && els.raritySelect.value === "Any") {
      els.raritySelect.value = "Legendary";
    }
  }

  function readOptions() {
    return {
      mode: els.modeSelect.value,
      typePref: els.typeSelect.value,
      specialtyPref: els.specialtySelect.value,
      rarityPref: els.raritySelect.value,
      hqLocationPref: els.hqLocationSelect.value,
      recruitmentPref: els.recruitmentSelect.value,
      customName: els.customNameInput.value.trim(),
    };
  }

  function persistSettings() {
    STORAGE.saveSettings(readOptions());
  }

  function hideCorsFallback() {
    if (els.corsFallbackBox) els.corsFallbackBox.classList.add("hidden");
  }

  function setImgStatus(msg, cls) {
    els.imgStatusText.textContent = msg || "";
    els.imgStatusText.className = "img-status-msg" + (cls ? ` ${cls}` : "");
  }

  function setImgLoading(loading) {
    state.isGeneratingImage = loading;
    els.resArtLoading.classList.toggle("hidden", !loading);
    [els.generateImgBtn, els.regenerateImgBtn, els.uploadImgBtn, els.restoreDefaultImgBtn, els.removeUploadBtn].forEach((btn) => {
      if (btn) btn.disabled = loading;
    });
  }

  function refreshUploadQuota() {
    const count = STORAGE.getUploadCount();
    els.uploadQuotaText.textContent = `Uploaded emblem slots: ${count}/${STORAGE.MAX_UPLOADS} (local compressed)`;
    const hasUpload = Boolean(state.currentGuild && STORAGE.getUpload(state.currentGuild.id));
    els.removeUploadBtn.classList.toggle("hidden", !hasUpload);
  }

  function applyArtwork(record) {
    const safe = record && record.src
      ? record
      : { mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER };

    state.activeArt = safe;
    els.resArtImg.onerror = () => {
      els.resArtImg.onerror = null;
      state.activeArt = { mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER };
      els.resArtImg.src = IMG_GEN.DEFAULT_PLACEHOLDER;
      els.resImgBadge.textContent = "DEFAULT PLACEHOLDER";
      els.resImgBadge.className = "img-mode-badge";
      els.resImgCaption.textContent = "Artwork failed to load — restored safe heraldic pixel placeholder.";
    };
    els.resArtImg.src = safe.src;

    if (safe.mode === "ai") {
      els.resImgBadge.textContent = "AI GUILD EMBLEM";
      els.resImgBadge.className = "img-mode-badge is-ai";
      els.resImgCaption.textContent = "Generated via Pollinations.ai Classic free tier.";
    } else if (safe.mode === "uploaded") {
      els.resImgBadge.textContent = "CUSTOM UPLOAD";
      els.resImgBadge.className = "img-mode-badge is-uploaded";
      els.resImgCaption.textContent = "Compressed custom emblem stored locally in guild_rng_uploads.";
    } else {
      els.resImgBadge.textContent = "DEFAULT PLACEHOLDER";
      els.resImgBadge.className = "img-mode-badge";
      els.resImgCaption.textContent = "Press GENERATE IMAGE or upload your own guild crest/banner.";
    }

    hideCorsFallback();
    refreshUploadQuota();
  }

  function fillBulletList(ul, items) {
    ul.innerHTML = "";
    (items || []).forEach((text) => {
      const li = document.createElement("li");
      li.textContent = text;
      ul.appendChild(li);
    });
  }

  function renderGuild(guild) {
    if (!guild) return;
    state.currentGuild = guild;

    els.emptyState.classList.add("hidden");
    els.resultSection.classList.remove("hidden");

    const raritySlug = (guild.rarity.name || "common").toLowerCase();
    els.guildCardFrame.className = `pixel-panel guild-card rarity-${raritySlug}`;
    els.guildCardFrame.style.setProperty("--rarity-color", guild.rarity.color);
    els.guildCardFrame.style.setProperty("--rarity-border", guild.rarity.border);
    els.guildCardFrame.style.setProperty("--rarity-bg", guild.rarity.badgeBg);

    els.resId.textContent = guild.id;
    const modeMap = {
      random: "FULL RANDOM",
      type: "TYPE FOCUSED",
      specialty: "SPECIALTY FOCUSED",
      rarity_hunt: "RARITY HUNT",
      custom: "CUSTOM GUILD",
    };
    els.resModeTag.textContent = modeMap[guild.mode] || "FULL RANDOM";
    els.resRarityBadge.textContent = `${guild.rarity.name.toUpperCase()} (${guild.rarity.chance}%)`;

    if (guild.huntRolls) {
      els.resHuntNote.textContent = `HUNT FOUND ON ROLL #${guild.huntRolls}`;
      els.resHuntNote.classList.remove("hidden");
    } else {
      els.resHuntNote.classList.add("hidden");
    }

    els.resName.textContent = guild.identity.name;
    els.resTitle.textContent = `"${guild.identity.title}"`;
    els.resTypeClass.textContent = `${guild.identity.type}  ·  ${guild.identity.classification}`;

    els.resSpecBadges.innerHTML = "";
    guild.specialization.all.forEach((sp, idx) => {
      const span = document.createElement("span");
      span.className = idx === 0 ? "spec-pill is-primary" : "spec-pill";
      span.textContent = idx === 0 ? `PRIMARY: ${sp.toUpperCase()}` : sp.toUpperCase();
      els.resSpecBadges.appendChild(span);
    });

    els.resHq.textContent = `${guild.identity.hqName} — ${guild.identity.hqLocation}`;
    els.resFounded.textContent = `${guild.identity.foundingDate} (${guild.identity.age})`;
    els.resStatus.textContent = guild.identity.status;
    els.resMemberCounts.textContent = `${guild.membership.activeMembers.toLocaleString()} Active / ${guild.membership.totalMembers.toLocaleString()} Total`;
    els.resRecruitment.textContent = guild.membership.recruitmentStatus;

    // 8 Guild Attributes (1–100)
    els.resStatBars.innerHTML = "";
    GEN.ATTRIBUTE_DEFS.forEach((def) => {
      const val = Number((guild.attributes && guild.attributes[def.key]) || 0);
      const row = document.createElement("div");
      row.className = "stat-row";

      const head = document.createElement("div");
      head.className = "stat-row-head";
      const label = document.createElement("span");
      label.className = "stat-name";
      label.textContent = `${def.short} · ${def.label}`;
      const num = document.createElement("span");
      num.className = "stat-val";
      num.textContent = `${val}/100`;
      head.appendChild(label);
      head.appendChild(num);

      const track = document.createElement("div");
      track.className = "stat-track";
      const fill = document.createElement("div");
      fill.className = "stat-fill";
      fill.style.width = `${Math.max(1, Math.min(100, val))}%`;
      track.appendChild(fill);

      row.appendChild(head);
      row.appendChild(track);
      els.resStatBars.appendChild(row);
    });

    // Rank Structure
    els.resRankStructName.textContent = guild.rankSystem.structureName;
    els.resRankList.innerHTML = "";
    (guild.rankSystem.ranks || []).forEach((rk, i) => {
      const li = document.createElement("li");
      li.className = "rank-row";
      li.innerHTML = `<span class="rank-tier">T${i + 1}</span><div><strong>${rk.title}</strong><p>${rk.role}</p></div>`;
      els.resRankList.appendChild(li);
    });

    // Membership
    fillBulletList(els.resFoundingMembers, guild.membership.foundingMembers);
    els.resLeadershipList.innerHTML = "";
    (guild.membership.leadershipTeam || []).forEach((l) => {
      const card = document.createElement("div");
      card.className = "member-card";
      card.innerHTML = `<div class="member-head"><strong>${l.name}</strong><span class="member-rank">${l.rank}</span></div><p>${l.note}</p>`;
      els.resLeadershipList.appendChild(card);
    });
    els.resNotableList.innerHTML = "";
    (guild.membership.notableMembers || []).forEach((m) => {
      const card = document.createElement("div");
      card.className = "member-card";
      card.innerHTML = `<div class="member-head"><strong>${m.name}</strong><span class="member-rank">${m.rank}</span></div><p>Specialty: ${m.specialty}</p>`;
      els.resNotableList.appendChild(card);
    });
    els.resMemReq.textContent = guild.membership.requirements;
    els.resMemRestr.textContent = guild.membership.restrictions;

    // Resources
    els.resResFin.textContent = guild.resources.financial;
    els.resResEquip.textContent = guild.resources.equipment;
    els.resResFac.textContent = guild.resources.facilities;
    els.resResMag.textContent = guild.resources.magical;
    els.resResResearch.textContent = guild.resources.research;
    els.resResTrans.textContent = guild.resources.transportation;
    els.resResSpecial.textContent = guild.resources.specialAssets;

    // Relationships
    fillBulletList(els.resRelAllies, guild.relationships.allies);
    fillBulletList(els.resRelRivals, guild.relationships.rivals);
    fillBulletList(els.resRelNeutrals, guild.relationships.neutrals);
    els.resRelPolitical.textContent = guild.relationships.political;
    els.resRelRoyal.textContent = guild.relationships.royal;
    fillBulletList(els.resRelEnemies, guild.relationships.enemies);

    // History, Lore & Objectives
    els.resFounderBg.textContent = guild.lore.founderBackground;
    els.resFoundingStory.textContent = guild.lore.foundingStory;
    fillBulletList(els.resHistEvents, guild.lore.historicalEvents);
    els.resAchievement.textContent = guild.lore.greatestAchievement;
    els.resFailure.textContent = guild.lore.biggestFailure;
    fillBulletList(els.resFamousMembers, guild.lore.famousMembers);
    els.resTraditions.textContent = guild.lore.traditions;
    fillBulletList(els.resRules, guild.lore.rules);
    els.resSecret.textContent = guild.lore.secrets;
    fillBulletList(els.resObjectives, guild.lore.currentObjectives);

    // Prompt & Artwork
    els.resPromptText.value = IMG_GEN.buildPrompt(guild);
    const savedUpload = STORAGE.getUpload(guild.id);
    if (savedUpload && savedUpload.src) {
      applyArtwork(savedUpload);
    } else {
      applyArtwork({ mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER });
    }
    setImgStatus("", "");
  }

  function handleGenerate() {
    if (!state.datasets) {
      showToast("Guild datasets are still loading...");
      return;
    }
    persistSettings();
    try {
      const guild = GEN.generate(state.datasets, readOptions(), STORAGE.getHistory());
      STORAGE.pushHistory(guild);
      renderGuild(guild);
      renderArchive();
      els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
      showToast(
        guild.huntRolls
          ? `Chartered ${guild.rarity.name} guild on roll #${guild.huntRolls}!`
          : `Founded ${guild.rarity.name} ${guild.identity.type}!`
      );
    } catch (err) {
      showToast(err && err.message ? err.message : "Failed to generate guild.");
    }
  }

  async function handleGenerateImage(isRegenerate) {
    if (!state.currentGuild) {
      showToast("Generate a guild first.");
      return;
    }
    if (state.isGeneratingImage) {
      showToast("An emblem request is already running — please wait.");
      return;
    }

    const guildSnapshotId = state.currentGuild.id;
    setImgLoading(true);
    setImgStatus(
      isRegenerate
        ? "Regenerating guild emblem for the SAME guild (data untouched)..."
        : "Forging 2D pixel-art guild crest via Pollinations.ai Classic...",
      "is-info"
    );

    try {
      const result = await IMG_GEN.generateArtwork(state.currentGuild);
      if (!state.currentGuild || state.currentGuild.id !== guildSnapshotId) return;
      applyArtwork({ mode: "ai", src: result.src });
      setImgStatus("AI pixel-art guild emblem generated! (~45s cooldown before next request)", "is-ok");
      showToast(isRegenerate ? "Emblem regenerated (guild stats unchanged)!" : "Guild emblem generated!");
    } catch (err) {
      setImgStatus(err && err.message ? err.message : "AI emblem could not be generated right now.", "is-err");
      showToast("AI image unavailable — copy prompt or upload custom emblem.");
    } finally {
      setImgLoading(false);
    }
  }

  async function handleUploadImage(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file || !state.currentGuild || state.isGeneratingImage) return;

    setImgLoading(true);
    setImgStatus("Compressing uploaded emblem...", "is-info");
    try {
      const compressed = await IMG_GEN.compressUploadedFile(file);
      const saved = STORAGE.saveUpload(state.currentGuild.id, compressed);
      if (!saved) {
        setImgStatus("LocalStorage quota full — remove an older upload first.", "is-err");
        showToast("Storage full for uploaded emblem.");
      } else {
        applyArtwork(compressed);
        setImgStatus("Custom emblem compressed and saved locally.", "is-ok");
        showToast("Uploaded custom guild emblem!");
      }
    } catch (err) {
      setImgStatus(err && err.message ? err.message : "Upload failed.", "is-err");
      showToast("Invalid image file.");
    } finally {
      setImgLoading(false);
    }
  }

  function handleRemoveUpload() {
    if (!state.currentGuild) return;
    STORAGE.removeUpload(state.currentGuild.id);
    applyArtwork({ mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER });
    setImgStatus("Uploaded emblem removed from local storage.", "is-info");
    showToast("Uploaded emblem removed.");
  }

  function handleRestoreDefault() {
    if (!state.currentGuild) return;
    STORAGE.removeUpload(state.currentGuild.id);
    applyArtwork({ mode: "default", src: IMG_GEN.DEFAULT_PLACEHOLDER });
    setImgStatus("Restored default heraldic pixel placeholder.", "is-info");
    showToast("Default placeholder restored.");
  }

  async function runExport(kind, allowFallback) {
    if (!state.currentGuild) return;
    hideCorsFallback();
    state.pendingFallbackExport = kind;

    const label = kind === "banner" ? "wide Guild Banner PNG" : "collectible Guild Card PNG";
    showToast(`Rendering ${label}...`);

    const savedUpload = STORAGE.getUpload(state.currentGuild.id);
    const fallbackSrc = savedUpload && savedUpload.src ? savedUpload.src : IMG_GEN.DEFAULT_PLACEHOLDER;
    const srcToUse = allowFallback ? fallbackSrc : state.activeArt.src;

    const fn = kind === "banner" ? EXPORT.exportBannerPng : EXPORT.exportGuildCardPng;
    const res = await fn(state.currentGuild, srcToUse, {
      allowFallback: Boolean(allowFallback),
      fallbackSrc,
    });

    if (res.ok) {
      showToast(res.usedFallback ? `${label} exported with fallback art!` : `${label} downloaded!`);
    } else if (res.corsBlocked) {
      els.corsFallbackMsg.textContent = res.message;
      const targetWord = kind === "banner" ? "BANNER" : "GUILD CARD";
      els.exportFallbackPngBtn.textContent = savedUpload
        ? `EXPORT ${targetWord} WITH UPLOADED ART`
        : `EXPORT ${targetWord} WITH DEFAULT PLACEHOLDER`;
      els.corsFallbackBox.classList.remove("hidden");
      showToast("Remote AI image blocked by CORS — use fallback button below artwork.");
    } else {
      showToast(res.message || `Could not export ${label}.`);
    }
  }

  function buildPlainTextProfile(g) {
    const stats = GEN.ATTRIBUTE_DEFS
      .map((d) => `  - ${d.label}: ${g.attributes[d.key]}/100`)
      .join("\n");
    const leaders = (g.membership.leadershipTeam || [])
      .map((l) => `  * ${l.rank}: ${l.name}`)
      .join("\n");
    return [
      `=== GUILD RNG // ${g.id} ===`,
      `Name: ${g.identity.name}`,
      `Title: "${g.identity.title}"`,
      `Rarity: ${g.rarity.name} (${g.rarity.chance}%)`,
      `Type: ${g.identity.type} (${g.identity.classification})`,
      `Specializations: ${g.specialization.all.join(", ")}`,
      `Headquarters: ${g.identity.hqName} — ${g.identity.hqLocation}`,
      `Founded: ${g.identity.foundingDate} (${g.identity.age}) | Status: ${g.identity.status}`,
      `Members: ${g.membership.activeMembers}/${g.membership.totalMembers} active (${g.membership.recruitmentStatus})`,
      "",
      "LEADERSHIP:",
      leaders,
      "",
      "ATTRIBUTES:",
      stats,
      "",
      "LORE & OBJECTIVES:",
      `  Founding: ${g.lore.foundingStory}`,
      `  Greatest Achievement: ${g.lore.greatestAchievement}`,
      `  Biggest Failure: ${g.lore.biggestFailure}`,
      `  Secret: ${g.lore.secrets}`,
      `  Current Objectives: ${(g.lore.currentObjectives || []).join(" | ")}`,
      "",
      "Generated by RNGHub · GUILD RNG — STARLESS STUDIO",
    ].join("\n");
  }

  function renderArchive() {
    const saved = STORAGE.getSaved();
    const history = STORAGE.getHistory();
    els.savedCount.textContent = String(saved.length);
    els.historyCount.textContent = String(history.length);

    els.tabSavedBtn.classList.toggle("is-active", state.activeTab === "saved");
    els.tabHistoryBtn.classList.toggle("is-active", state.activeTab === "history");
    els.clearHistoryBtn.classList.toggle("hidden", state.activeTab !== "history" || history.length === 0);

    const items = state.activeTab === "saved" ? saved : history;
    els.archiveList.innerHTML = "";

    if (!items.length) {
      const empty = document.createElement("p");
      empty.className = "archive-empty";
      empty.textContent = state.activeTab === "saved"
        ? "No saved guilds yet. Press SAVE GUILD to archive a favorite organization."
        : "No guilds chartered yet. Press GENERATE GUILD above to begin.";
      els.archiveList.appendChild(empty);
      return;
    }

    items.forEach((g) => {
      const row = document.createElement("div");
      row.className = "archive-item";
      row.style.setProperty("--item-rarity", (g.rarity && g.rarity.color) || "#D4AF37");

      const info = document.createElement("div");
      info.className = "archive-info";

      const title = document.createElement("div");
      title.className = "archive-title";
      title.textContent = g.identity.name;

      const meta = document.createElement("div");
      meta.className = "archive-meta";
      meta.textContent = `${g.rarity.name} · ${g.identity.type} · ${g.specialization.primary} · ${g.membership.totalMembers} members · ${g.id}`;

      info.appendChild(title);
      info.appendChild(meta);

      const actions = document.createElement("div");
      actions.className = "archive-actions";

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "btn btn-sm btn-secondary";
      openBtn.textContent = "OPEN";
      openBtn.addEventListener("click", () => {
        renderGuild(g);
        els.resultSection.scrollIntoView({ behavior: "smooth", block: "start" });
        showToast(`Opened ${g.identity.name}`);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-sm btn-danger";
      delBtn.textContent = "DELETE";
      delBtn.addEventListener("click", () => {
        if (state.activeTab === "saved") {
          STORAGE.deleteSaved(g.id);
        } else {
          STORAGE.deleteHistory(g.id);
        }
        renderArchive();
        showToast("Guild entry deleted.");
      });

      actions.appendChild(openBtn);
      actions.appendChild(delBtn);

      row.appendChild(info);
      row.appendChild(actions);
      els.archiveList.appendChild(row);
    });
  }

  function bindEvents() {
    els.modeSelect.addEventListener("change", () => {
      updateModeUI();
      persistSettings();
    });
    [els.typeSelect, els.specialtySelect, els.raritySelect, els.hqLocationSelect, els.recruitmentSelect].forEach((sel) => {
      sel.addEventListener("change", persistSettings);
    });
    els.customNameInput.addEventListener("input", persistSettings);

    els.heroGenerateBtn.addEventListener("click", handleGenerate);
    els.generateBtn.addEventListener("click", handleGenerate);
    els.generateAgainBtn.addEventListener("click", handleGenerate);

    els.resetBtn.addEventListener("click", () => {
      els.modeSelect.value = "random";
      els.typeSelect.value = "Any";
      els.specialtySelect.value = "Any";
      els.raritySelect.value = "Legendary";
      els.hqLocationSelect.value = "Any";
      els.recruitmentSelect.value = "Any";
      els.customNameInput.value = "";
      updateModeUI();
      persistSettings();
      showToast("Generation controls reset.");
    });

    els.generateImgBtn.addEventListener("click", () => handleGenerateImage(false));
    els.regenerateImgBtn.addEventListener("click", () => handleGenerateImage(true));
    els.uploadImgBtn.addEventListener("click", () => els.uploadImgInput.click());
    els.uploadImgInput.addEventListener("change", handleUploadImage);
    els.removeUploadBtn.addEventListener("click", handleRemoveUpload);
    els.restoreDefaultImgBtn.addEventListener("click", handleRestoreDefault);

    els.copyPromptBtn.addEventListener("click", () => {
      copyText(els.resPromptText.value, "Guild emblem prompt copied!");
    });

    els.saveGuildBtn.addEventListener("click", () => {
      if (!state.currentGuild) return;
      const res = STORAGE.saveGuild(state.currentGuild);
      if (res.ok) {
        state.activeTab = "saved";
        renderArchive();
        showToast("Guild saved to charter vault!");
      } else if (res.reason === "duplicate") {
        showToast("This guild is already saved.");
      } else {
        showToast("Could not save guild (storage full).");
      }
    });

    els.exportCardBtn.addEventListener("click", () => runExport("card", false));
    els.exportBannerBtn.addEventListener("click", () => runExport("banner", false));
    els.exportFallbackPngBtn.addEventListener("click", () => runExport(state.pendingFallbackExport, true));
    els.dismissCorsBtn.addEventListener("click", hideCorsFallback);
    els.printPdfBtn.addEventListener("click", () => EXPORT.printPdf());

    els.copyProfileBtn.addEventListener("click", () => {
      if (!state.currentGuild) return;
      copyText(buildPlainTextProfile(state.currentGuild), "Guild profile copied!");
    });

    els.tabSavedBtn.addEventListener("click", () => {
      state.activeTab = "saved";
      renderArchive();
    });
    els.tabHistoryBtn.addEventListener("click", () => {
      state.activeTab = "history";
      renderArchive();
    });
    els.clearHistoryBtn.addEventListener("click", () => {
      if (!window.confirm("Clear all GUILD RNG generation history?")) return;
      STORAGE.clearHistory();
      renderArchive();
      showToast("Generation history cleared.");
    });
  }

  async function init() {
    cacheElements();
    bindEvents();
    try {
      state.datasets = await LOADER.loadAll();
      populateControls();
      renderArchive();
      const history = STORAGE.getHistory();
      if (history.length) {
        renderGuild(history[0]);
      }
    } catch (err) {
      showToast("Failed to load GUILD RNG datasets. Serve via HTTP or GitHub Pages.");
      console.error("[GUILD RNG]", err);
    }
  }

  document.addEventListener("DOMContentLoaded", init);
})(window, document);
