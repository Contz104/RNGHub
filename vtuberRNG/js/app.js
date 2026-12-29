/**
 * VTUBER RNG — Main Virtual Talent Studio UI Controller
 * Coordinates all 13 navigation sections: Dashboard, VTuber Generator, Avatar Appearance
 * (incl. alternate outfits), Lore Generator (short/detailed), Personality, Streaming Style,
 * Channel Branding, 11 VTuber Assets, Debut Planner, Content Ideas (1/5/10 + reroll/save),
 * Collaboration (with partner locks), 6-tab Virtual Talent Archive (with inline edit),
 * VTuber Comparison, AI Pixel-Art, Profile Card PNG & Creator Profile Sheet Print-to-PDF.
 */
(function (window, document) {
  "use strict";

  const DATA = window.VtuberData;
  const STORE = window.VtuberStorage;
  const GEN = window.VtuberGenerator;
  const CMP = window.VtuberComparison;
  const ARCH = window.VtuberArchive;
  const IMG = window.VtuberImageGenerator;
  const EXP = window.VtuberExport;

  const state = {
    currentProfile: null,
    currentAltAvatar: null,
    currentIdeas: [],
    currentCollab: null,
    currentArtSrc: IMG.DEFAULT_PLACEHOLDER,
    currentArtMode: "placeholder",
    activeTab: "profiles",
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
    el("dashProfilesCount").textContent = String(c.profiles);
    el("dashAvatarsCount").textContent = String(c.avatars);
    el("dashLoresCount").textContent = String(c.lores);
    el("dashBrandingsCount").textContent = String(c.brandings);
    el("dashIdeasCount").textContent = String(c.ideas);
    el("dashCollabsCount").textContent = String(c.collabs);
  }

  function populateDropdowns() {
    const optHtml = (list, key) =>
      list.map((x) => {
        const val = typeof x === "string" ? x : x[key || "name"];
        return `<option value="${escapeHtml(val)}">${escapeHtml(val)}</option>`;
      }).join("");

    el("presetFilter").innerHTML = '<option value="Any">Any Profile Preset (8)</option>' + optHtml(DATA.PROFILE_PRESETS);
    el("presetFilter").value = state.settings.profilePreset || "Any";

    el("archetypeFilter").innerHTML = '<option value="Any">Any Archetype (19)</option>' + optHtml(DATA.ARCHETYPES);
    el("archetypeFilter").value = state.settings.archetypeFilter || "Any";

    el("outfitThemeFilter").innerHTML = '<option value="Any">Any Outfit Theme (13)</option>' + optHtml(DATA.OUTFIT_THEMES);
    el("outfitThemeFilter").value = state.settings.outfitThemeFilter || "Any";

    el("altOutfitSelect").innerHTML = '<option value="Any">Random Alternate Theme</option>' + optHtml(DATA.OUTFIT_THEMES);

    el("worldPresetFilter").innerHTML = '<option value="Any">Any Origin World (10)</option>' + optHtml(DATA.LORE_WORLDS);
    el("worldPresetFilter").value = state.settings.worldPreset || "Any";

    el("loreDetailSelect").value = state.settings.loreDetail || "detailed";

    el("personalityPresetFilter").innerHTML = '<option value="Any">Any Personality (14)</option>' + optHtml(DATA.PERSONALITIES);
    el("personalityPresetFilter").value = state.settings.personalityPreset || "Any";

    el("contentCategoryFilter").innerHTML = '<option value="Any">Any Content Category (13)</option>' + optHtml(DATA.CONTENT_CATEGORIES);
    el("contentCategoryFilter").value = state.settings.contentFilter || "Any";

    el("assetCategorySelect").innerHTML = optHtml(DATA.ASSET_CATEGORIES);

    el("archArchetypeFilter").innerHTML = '<option value="All">All Archetypes</option>' + optHtml(DATA.ARCHETYPES);
    el("archThemeFilter").innerHTML = '<option value="All">All Themes</option>' + optHtml(DATA.OUTFIT_THEMES);
    el("archCategoryFilter").innerHTML = '<option value="All">All Categories</option>' + optHtml(DATA.CONTENT_CATEGORIES);

    el("batchCount").value = String(state.settings.batchCount || 3);
    state.activeTab = state.settings.archiveTab || "profiles";

    const lockMap = {
      lockIdentity: "identity",
      lockArchetype: "archetype",
      lockAvatar: "avatar",
      lockLore: "lore",
      lockPersonality: "personality",
      lockStreaming: "streaming",
      lockBranding: "branding",
    };
    Object.entries(lockMap).forEach(([id, key]) => {
      const cb = el(id);
      if (cb) cb.checked = Boolean(state.settings.locks && state.settings.locks[key]);
    });
  }

  function readSettingsFromUI() {
    const locks = {
      identity: Boolean(el("lockIdentity").checked),
      archetype: Boolean(el("lockArchetype").checked),
      avatar: Boolean(el("lockAvatar").checked),
      lore: Boolean(el("lockLore").checked),
      personality: Boolean(el("lockPersonality").checked),
      streaming: Boolean(el("lockStreaming").checked),
      branding: Boolean(el("lockBranding").checked),
    };
    state.settings = {
      profilePreset: el("presetFilter").value || "Any",
      archetypeFilter: el("archetypeFilter").value || "Any",
      outfitThemeFilter: el("outfitThemeFilter").value || "Any",
      worldPreset: el("worldPresetFilter").value || "Any",
      personalityPreset: el("personalityPresetFilter").value || "Any",
      contentFilter: el("contentCategoryFilter").value || "Any",
      loreDetail: el("loreDetailSelect").value || "detailed",
      batchCount: Number(el("batchCount").value || 3),
      archiveTab: state.activeTab || "profiles",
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
    el("vtuberArtImg").src = state.currentArtSrc;
    const labels = { placeholder: "PLACEHOLDER", ai: "AI PIXEL ART", uploaded: "LOCAL UPLOAD" };
    el("artModeBadge").textContent = labels[state.currentArtMode] || "PLACEHOLDER";
    if (statusMsg) el("artStatusText").textContent = statusMsg;

    const hasSaved = Boolean(state.currentProfile && STORE.getUpload(state.currentProfile.id));
    el("btnRemoveUpload").classList.toggle("hidden", !hasSaved);
    renderProfileCardPreview();
  }

  function syncArtPrompt(preserveArt) {
    const mode = el("aiSubjectSelect").value || "avatar";
    el("artPromptText").value = IMG.buildPrompt(state.currentProfile, state.currentAltAvatar, mode);
    el("corsFallbackBox").classList.add("hidden");

    const saved = mode === "avatar" && state.currentProfile ? STORE.getUpload(state.currentProfile.id) : null;
    if (saved && saved.src) {
      setDisplayedArt(saved.src, "uploaded", "Loaded saved local VTuber avatar artwork.");
    } else if (!preserveArt) {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Showing default pixel-art VTuber holographic placeholder.");
    }
    updateUploadQuotaUI();
  }

  function renderIdentityAndComplete(profile) {
    const idn = profile.identity;
    const rar = idn.rarity;
    el("generatorSection").style.setProperty("--rarity-border", rar.border || rar.color);

    el("vtuberNameHeading").textContent = idn.vtuberName;
    el("vtuberSubtitle").textContent = `${idn.stageName} — ${idn.classification} (${idn.overallTheme})`;

    const rBadge = el("rarityBadge");
    rBadge.textContent = rar.name.toUpperCase();
    rBadge.style.color = rar.color;
    rBadge.style.borderColor = rar.border || rar.color;
    rBadge.style.backgroundColor = rar.badgeBg || "#1A1228";

    el("archetypeBadge").textContent = idn.archetype.toUpperCase();
    el("categoryBadge").textContent = profile.streaming.mainCategory.toUpperCase();
    el("growthBadge").textContent = profile.debut.growthMilestone.name.toUpperCase();
    el("vtuberIdBadge").textContent = idn.id;

    el("identityBody").innerHTML = [
      kvRow("VTuber Name & Stage Name", `${idn.vtuberName} (${idn.stageName})`),
      kvRow("Nickname & Full Name", `${idn.nickname} · ${idn.fullName}`),
      kvRow("Archetype / Species", `${idn.archetype} (${idn.classification})`),
      kvRow("Age Category & Debut", `${idn.ageCategory} · Debut: ${idn.debutYear}`),
      kvRow("Presentation & Pronouns", `${idn.genderPresentation} (${idn.pronouns})`),
      kvRow("Origin World & Overall Theme", `${idn.originWorld} · ${idn.overallTheme}`),
    ].join("");

    el("quickSummaryBody").innerHTML = [
      kvRow("Main Personality", `${profile.personality.mainPersonality} — ${profile.personality.energyLevel}`),
      kvRow("Catchphrase", `"${profile.personality.catchphrase}"`),
      kvRow("Streaming Focus", `${profile.streaming.mainCategory} + ${profile.streaming.secondaryCategory}`),
      kvRow("Channel & Community", `${profile.branding.channelName} · Fans: ${profile.branding.communityName}`),
      kvRow("Avatar Palette", `${profile.avatar.outfitTheme} (${profile.avatar.colourPalette.name})`),
      kvRow("Fictional Milestone", `${profile.debut.growthMilestone.name} — ${profile.debut.growthMilestone.desc}`),
    ].join("");
  }

  function renderAvatarSection(avatar, altAvatar) {
    const pal = avatar.colourPalette;
    const renderAvatarCard = (avt, badgeText) => `
      <div class="special-card" style="border-color:${escapeHtml(pal.main)}">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(badgeText)}</span>
          <span class="mini-badge">${escapeHtml(avt.outfitTheme.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(avt.id)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(avt.name)}</h3>
        <div class="swatch-row">
          <span class="swatch-chip"><i style="background:${escapeHtml(avt.colourPalette.main)}"></i>Main ${escapeHtml(avt.colourPalette.main)}</span>
          <span class="swatch-chip"><i style="background:${escapeHtml(avt.colourPalette.secondary)}"></i>Secondary ${escapeHtml(avt.colourPalette.secondary)}</span>
          <span class="swatch-chip"><i style="background:${escapeHtml(avt.colourPalette.accent)}"></i>Accent ${escapeHtml(avt.colourPalette.accent)}</span>
        </div>
        <div class="telemetry-grid">
          ${tileCell("Hair Style & Colour", `${avt.hairStyle} — ${avt.hairColour}`)}
          ${tileCell("Eye Colour", avt.eyeColour)}
          ${tileCell("Outfit & Theme", `${avt.outfitTheme}: ${avt.outfit}`)}
          ${tileCell("Headwear & Accessories", `${avt.headwear} · ${avt.accessories}`)}
          ${tileCell("Distinctive Features", avt.distinctiveFeatures)}
          ${tileCell("Visual Motif & Rig", `${avt.visualMotif} · ${avt.animationStyle}`)}
        </div>
        <p class="panel-sub" style="margin-top:10px">${escapeHtml(avt.avatarDescription)}</p>
      </div>
    `;

    el("avatarContainer").innerHTML = renderAvatarCard(avatar, "PRIMARY AVATAR");
    el("altAvatarContainer").innerHTML = altAvatar
      ? renderAvatarCard(altAvatar, "ALTERNATE OUTFIT (IDENTITY PRESERVED)")
      : '<div class="empty-state">Click <strong>GENERATE ALTERNATE OUTFIT</strong> to dress this same VTuber identity in a new outfit theme.</div>';
  }

  function renderLoreSection(lore) {
    el("loreContainer").innerHTML = `
      <div class="special-card">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(lore.originWorld.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(lore.detailMode.toUpperCase())} LORE</span>
          <span class="mini-badge">${escapeHtml(lore.id)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(lore.loreTheme)}</h3>
        <p class="lore-prose">${escapeHtml(lore.loreNarrative)}</p>
        <div class="telemetry-grid">
          ${tileCell("Previous Identity", lore.previousIdentity)}
          ${tileCell("How They Became a VTuber", lore.howBecameVtuber)}
          ${tileCell("Reason for Streaming", lore.reasonForStreaming)}
          ${tileCell("Important Past Event", lore.importantPastEvent)}
          ${tileCell("Hidden Secret", lore.hiddenSecret)}
          ${tileCell("Personal Goal", lore.personalGoal)}
          ${tileCell("Connection to Audience", lore.audienceConnection)}
          ${tileCell("Signature Story Detail", lore.signatureStoryDetail)}
        </div>
      </div>
    `;
  }

  function renderPersonalitySection(pers) {
    el("personalityContainer").innerHTML = `
      <div class="special-card">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(pers.mainPersonality.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(pers.energyLevel)}</span>
        </div>
        <p class="catchphrase-box">&ldquo;${escapeHtml(pers.catchphrase)}&rdquo;</p>
        <div class="telemetry-grid">
          ${tileCell("Positive Traits", (pers.positiveTraits || []).join(" · "))}
          ${tileCell("Quirks & Habits", `${(pers.quirks || []).join("; ")} | ${(pers.habits || []).join("; ")}`)}
          ${tileCell("Humour & Communication", `${pers.humourStyle} — ${pers.communicationStyle}`)}
          ${tileCell("Social Behaviour", pers.socialBehaviour)}
          ${tileCell("Strengths & Weaknesses", `Strength: ${pers.strengths} | Weakness: ${pers.weaknesses}`)}
          ${tileCell("Favourites & Dislikes", `Loves: ${(pers.favouriteActivities || []).join(", ")} | Dislikes: ${(pers.dislikes || []).join(", ")}`)}
          ${tileCell("Signature Reaction", pers.signatureReaction)}
        </div>
      </div>
    `;
  }

  function renderStreamingSection(str) {
    el("streamingContainer").innerHTML = `
      <div class="special-card">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">MAIN: ${escapeHtml(str.mainCategory.toUpperCase())}</span>
          <span class="mini-badge">SECONDARY: ${escapeHtml(str.secondaryCategory.toUpperCase())}</span>
          <span class="mini-badge">${escapeHtml(str.typicalLength)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(str.streamingPersonality)}</h3>
        <div class="telemetry-grid">
          ${tileCell("Stream Atmosphere", str.streamAtmosphere)}
          ${tileCell("Fictional Schedule Frequency", str.streamFrequency)}
          ${tileCell("Audience Interaction Style", str.audienceInteraction)}
          ${tileCell("Special Stream Concept", str.specialStreamConcept)}
          ${tileCell("Community Activity", str.communityActivity)}
          ${tileCell("Signature Stream Moment", str.signatureStreamMoment)}
        </div>
        <div class="schedule-box">
          <strong>FICTIONAL WEEKLY STREAM SCHEDULE</strong>
          <ul>${(str.fictionalSchedule || []).map((s) => `<li>${escapeHtml(s)}</li>`).join("")}</ul>
        </div>
      </div>
    `;
  }

  function renderBrandingSection(brd) {
    el("brandingContainer").innerHTML = `
      <div class="special-card" style="border-color:${escapeHtml(brd.mainColour)}">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(brd.brandTheme.toUpperCase())}</span>
          <span class="mini-badge">COMMUNITY: ${escapeHtml(brd.communityName)}</span>
          <span class="mini-badge">${escapeHtml(brd.id)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(brd.channelName)}</h3>
        <p class="panel-sub" style="margin-bottom:10px">${escapeHtml(brd.channelDescription)}</p>
        <div class="swatch-row">
          <span class="swatch-chip"><i style="background:${escapeHtml(brd.mainColour)}"></i>Main ${escapeHtml(brd.mainColour)}</span>
          <span class="swatch-chip"><i style="background:${escapeHtml(brd.secondaryColour)}"></i>Secondary ${escapeHtml(brd.secondaryColour)}</span>
          <span class="swatch-chip"><i style="background:${escapeHtml(brd.accentColour)}"></i>Accent ${escapeHtml(brd.accentColour)}</span>
        </div>
        <div class="telemetry-grid">
          ${tileCell("Logo Concept", brd.logoConcept)}
          ${tileCell("Banner Concept", brd.bannerConcept)}
          ${tileCell("Profile Picture Concept", brd.profilePictureConcept)}
          ${tileCell("Community Theme", brd.communityTheme)}
          ${tileCell("Brand Personality", brd.brandPersonality)}
        </div>
      </div>
    `;
  }

  function renderAssetsSection(assets) {
    const filter = el("assetCategorySelect").value || "All Assets";
    const entries = Object.entries(assets || {}).filter(([k]) => filter === "All Assets" || k === filter);
    el("assetsContainer").innerHTML = `
      <div class="telemetry-grid">
        ${entries.map(([k, v]) => tileCell(k, v)).join("")}
      </div>
    `;
  }

  function renderDebutSection(debut) {
    el("debutContainer").innerHTML = `
      <div class="special-card">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(debut.growthMilestone.name.toUpperCase())}</span>
          <span class="mini-badge">FICTIONAL PROGRESSION TIER ${debut.growthMilestone.tier} / 6</span>
        </div>
        <h3 class="special-title">${escapeHtml(debut.debutTheme)}</h3>
        <p class="lore-prose">${escapeHtml(debut.debutAnnouncement)}</p>
        <div class="telemetry-grid">
          ${tileCell("Debut Introduction", debut.debutIntroduction)}
          ${tileCell("First Stream Concept", debut.firstStreamConcept)}
          ${tileCell("First Week Plan", debut.firstWeekPlan)}
          ${tileCell("First Month Plan", debut.firstMonthPlan)}
          ${tileCell("Special Milestone Event", debut.specialMilestoneEvent)}
          ${tileCell("Community Launch Concept", debut.communityLaunchConcept)}
          ${tileCell("Future Content Direction", debut.futureContentDirection)}
          ${tileCell("Progression Stage Note", debut.growthMilestone.desc)}
        </div>
      </div>
    `;
  }

  function renderIdeasSection(ideas) {
    openDrawerFor("ideasSection");
    state.currentIdeas = Array.isArray(ideas) ? ideas : [];
    if (state.currentIdeas.length === 0) {
      el("ideasContainer").innerHTML = '<div class="empty-state">Click <strong>1 IDEA</strong>, <strong>5 IDEAS</strong>, or <strong>10 IDEAS</strong> to brainstorm fresh concepts.</div>';
      return;
    }
    el("ideasContainer").innerHTML = `
      <div class="arch-grid">
        ${state.currentIdeas
          .map(
            (idea, idx) => `
          <article class="arch-card">
            <div class="card-badge-row">
              <span class="mini-badge rank-mini">${escapeHtml(idea.contentCategory)}</span>
              <span class="mini-badge">${escapeHtml(idea.estimatedLength)}</span>
            </div>
            <h4 class="arch-card-name">${escapeHtml(idea.videoTitle)}</h4>
            <p class="arch-card-meta">${escapeHtml(idea.conceptDescription)}</p>
            <p class="arch-card-meta"><strong>Audience:</strong> ${escapeHtml(idea.targetAudience)}</p>
            <p class="arch-card-meta"><strong>Twist:</strong> ${escapeHtml(idea.specialTwist)}</p>
            <p class="arch-card-meta"><strong>Thumbnail:</strong> ${escapeHtml(idea.thumbnailConcept)}</p>
            <div class="arch-card-actions">
              <button type="button" class="btn btn-xs btn-ghost" data-idea-act="reroll" data-idx="${idx}">REROLL</button>
              <button type="button" class="btn btn-xs btn-emerald" data-idea-act="save" data-idx="${idx}">SAVE IDEA</button>
            </div>
          </article>
        `
          )
          .join("")}
      </div>
    `;

    el("ideasContainer").querySelectorAll("button[data-idea-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.getAttribute("data-idx"));
        const act = btn.getAttribute("data-idea-act");
        if (act === "reroll") {
          state.currentIdeas[idx] = GEN.generateSingleIdea(state.currentProfile);
          if (state.currentProfile) state.currentProfile.contentIdeas = state.currentIdeas.slice();
          renderIdeasSection(state.currentIdeas);
          renderCreatorSheetPreview();
          showStatus("Rerolled individual content idea.", "info");
        } else if (act === "save") {
          handleSaveArchive("ideas", state.currentIdeas[idx]);
        }
      });
    });
  }

  function renderCollabSection(collab) {
    openDrawerFor("collabSection");
    state.currentCollab = collab;
    el("collabContainer").innerHTML = `
      <div class="special-card">
        <div class="card-badge-row">
          <span class="mini-badge rank-mini">${escapeHtml(collab.sharedContentCategory.toUpperCase())} COLLAB</span>
          <span class="mini-badge">${escapeHtml(collab.id)}</span>
        </div>
        <h3 class="special-title">${escapeHtml(collab.collaborationTitle)}</h3>
        <div class="collab-duo-grid">
          <div class="tele-tile">
            <span class="kv-label">VTUBER A</span>
            <div class="kv-val"><strong>${escapeHtml(collab.vtuberA.name)}</strong> (${escapeHtml(collab.vtuberA.stageName)}) — ${escapeHtml(collab.vtuberA.archetype)} · ${escapeHtml(collab.vtuberA.personality)}</div>
          </div>
          <div class="tele-tile">
            <span class="kv-label">VTUBER B</span>
            <div class="kv-val"><strong>${escapeHtml(collab.vtuberB.name)}</strong> (${escapeHtml(collab.vtuberB.stageName)}) — ${escapeHtml(collab.vtuberB.archetype)} · ${escapeHtml(collab.vtuberB.personality)}</div>
          </div>
        </div>
        <div class="telemetry-grid" style="margin-top:10px">
          ${tileCell("Activity Concept", collab.activityConcept)}
          ${tileCell("Interaction Dynamic", collab.interactionDynamic)}
          ${tileCell("Special Moment", collab.specialMoment)}
          ${tileCell("Thumbnail Concept", collab.thumbnailConcept)}
        </div>
      </div>
    `;
  }

  function renderProfileCardPreview() {
    const host = el("profileCardPreview");
    const p = state.currentProfile;
    if (!host || !p) return;
    const idn = p.identity;
    const pal = p.avatar.colourPalette;

    host.style.borderColor = idn.rarity.border || idn.rarity.color;
    host.innerHTML = `
      <div class="pcard-top">
        <span class="pcard-id">VTUBER RNG // ${escapeHtml(idn.id)}</span>
        <div class="pcard-pills">
          <span class="mini-badge" style="color:${escapeHtml(idn.rarity.color)};border-color:${escapeHtml(idn.rarity.color)}">${escapeHtml(idn.rarity.name.toUpperCase())}</span>
          <span class="mini-badge rank-mini">${escapeHtml(idn.archetype.toUpperCase())}</span>
        </div>
      </div>
      <h3 class="pcard-title">${escapeHtml(idn.vtuberName)}</h3>
      <p class="pcard-sub">${escapeHtml(idn.stageName)} &middot; ${escapeHtml(p.personality.mainPersonality)} &middot; ${escapeHtml(p.streaming.mainCategory)}</p>
      <div class="pcard-body">
        <div class="pcard-art-col">
          <img src="${escapeHtml(state.currentArtSrc)}" alt="${escapeHtml(idn.vtuberName)} avatar artwork" class="pcard-art-img" />
          <div class="swatch-row">
            <span class="swatch-dot" style="background:${escapeHtml(pal.main)}" title="Main"></span>
            <span class="swatch-dot" style="background:${escapeHtml(pal.secondary)}" title="Secondary"></span>
            <span class="swatch-dot" style="background:${escapeHtml(pal.accent)}" title="Accent"></span>
            <span class="swatch-label">${escapeHtml(pal.name)}</span>
          </div>
        </div>
        <div class="pcard-info-col">
          <div class="pcard-facts">
            <div><strong>Community:</strong> ${escapeHtml(p.branding.communityName)}</div>
            <div><strong>Channel:</strong> ${escapeHtml(p.branding.channelName)}</div>
            <div><strong>Outfit Theme:</strong> ${escapeHtml(p.avatar.outfitTheme)} (${escapeHtml(p.avatar.visualMotif)})</div>
            <div><strong>Catchphrase:</strong> <em>&ldquo;${escapeHtml(p.personality.catchphrase)}&rdquo;</em></div>
          </div>
          <p class="pcard-lore">${escapeHtml(p.lore.loreNarrative)}</p>
        </div>
      </div>
      <div class="pcard-footer">RNGHUB &diams; VTUBER RNG v1.0.0 &diams; CONTZ104 &middot; STARLESS STUDIO</div>
    `;
  }

  function renderCreatorSheetPreview() {
    const host = el("creatorSheetBody");
    const p = state.currentProfile;
    if (!host || !p) return;
    host.innerHTML = `
      <div class="sheet-block">
        <h4>1. FULL IDENTITY &amp; AVATAR APPEARANCE</h4>
        <p><strong>${escapeHtml(p.identity.vtuberName)}</strong> (${escapeHtml(p.identity.stageName)} · ${escapeHtml(p.identity.id)}) — ${escapeHtml(p.identity.archetype)}, ${escapeHtml(p.identity.genderPresentation)} (${escapeHtml(p.identity.pronouns)}), Origin: ${escapeHtml(p.identity.originWorld)}.</p>
        <p>${escapeHtml(p.avatar.avatarDescription)}</p>
      </div>
      <div class="sheet-block">
        <h4>2. LORE &amp; PERSONALITY</h4>
        <p>${escapeHtml(p.lore.loreNarrative)}</p>
        <p><strong>Personality:</strong> ${escapeHtml(p.personality.mainPersonality)} (${escapeHtml(p.personality.energyLevel)}) · <strong>Catchphrase:</strong> &ldquo;${escapeHtml(p.personality.catchphrase)}&rdquo;</p>
      </div>
      <div class="sheet-block">
        <h4>3. STREAMING STYLE &amp; CHANNEL BRANDING</h4>
        <p><strong>Channel:</strong> ${escapeHtml(p.branding.channelName)} · <strong>Community:</strong> ${escapeHtml(p.branding.communityName)} · <strong>Categories:</strong> ${escapeHtml(p.streaming.mainCategory)} / ${escapeHtml(p.streaming.secondaryCategory)}</p>
        <p><strong>Schedule:</strong> ${(p.streaming.fictionalSchedule || []).map((x) => escapeHtml(x)).join(" | ")}</p>
      </div>
      <div class="sheet-block">
        <h4>4. DEBUT CONCEPT &amp; CONTENT IDEAS</h4>
        <p><strong>${escapeHtml(p.debut.debutTheme)}:</strong> ${escapeHtml(p.debut.debutAnnouncement)} (Milestone: ${escapeHtml(p.debut.growthMilestone.name)})</p>
        <ul>${(p.contentIdeas || []).slice(0, 5).map((it) => `<li><strong>${escapeHtml(it.videoTitle)}</strong> (${escapeHtml(it.contentCategory)}) — ${escapeHtml(it.specialTwist)}</li>`).join("")}</ul>
      </div>
    `;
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

  function renderProfile(profile, opts) {
    revealMainResults();
    if (!profile) return;
    const preserveArt = Boolean(opts && opts.preserveArt);
    state.currentProfile = profile;
    STORE.saveCurrentProfile(profile);

    renderIdentityAndComplete(profile);
    renderAvatarSection(profile.avatar, state.currentAltAvatar);
    renderLoreSection(profile.lore);
    renderPersonalitySection(profile.personality);
    renderStreamingSection(profile.streaming);
    renderBrandingSection(profile.branding);
    renderAssetsSection(profile.assets);
    renderDebutSection(profile.debut);
    renderIdeasSection(profile.contentIdeas);
    renderCreatorSheetPreview();
    syncArtPrompt(preserveArt);
    renderProfileCardPreview();
  }

  function renderComparison(vA, vB) {
    openDrawerFor("comparisonSection");
    state.compareA = vA;
    state.compareB = vB;
    const res = CMP.compareVtubers(vA, vB);
    if (!res) return;
    el("comparisonContainer").innerHTML = `
      <div class="cmp-table-wrap">
        <table class="cmp-table">
          <thead>
            <tr><th>DIMENSION</th><th>SLOT A: ${escapeHtml(vA.identity.vtuberName)}</th><th>SLOT B: ${escapeHtml(vB.identity.vtuberName)}</th></tr>
          </thead>
          <tbody>
            ${res.rows.map((r) => `<tr><td class="cmp-attr">${escapeHtml(r.label)}</td><td>${escapeHtml(r.a)}</td><td>${escapeHtml(r.b)}</td></tr>`).join("")}
          </tbody>
        </table>
      </div>
      <div class="sys-lists-grid">
        <div class="cmp-summary"><strong>Similarities:</strong><ul>${res.similarities.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div>
        <div class="cmp-summary"><strong>Differences:</strong><ul>${res.differences.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}</ul></div>
      </div>
      <p class="cmp-note">${escapeHtml(res.note)}</p>
    `;
  }

  function renderBatch(list) {
    el("batchPanel").classList.remove("hidden");
    const host = el("batchList");
    host.innerHTML = list
      .map(
        (p, idx) => `
        <article class="arch-card" style="border-color:${escapeHtml(p.rarity.color)}55">
          <div class="card-badge-row">
            <span class="mini-badge" style="color:${escapeHtml(p.rarity.color)};border-color:${escapeHtml(p.rarity.color)}">${escapeHtml(p.rarity.name)}</span>
            <span class="mini-badge">${escapeHtml(p.archetype)}</span>
          </div>
          <h4 class="arch-card-name">${escapeHtml(p.name)}</h4>
          <p class="arch-card-sub">${escapeHtml(p.stageName)} &middot; ${escapeHtml(p.contentCategory)}</p>
          <div class="arch-card-actions">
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
        const p = list[idx];
        if (!p) return;
        if (act === "open") {
          state.currentAltAvatar = null;
          renderProfile(p);
        } else if (act === "save") {
          handleSaveArchive("profiles", p);
        } else if (act === "compare") {
          renderComparison(state.currentProfile || list[0], p);
          el("comparisonSection").scrollIntoView({ behavior: "smooth" });
        }
      });
    });
  }

  function getArchiveFilters() {
    return {
      search: el("archSearch").value || "",
      archetype: el("archArchetypeFilter").value || "All",
      theme: el("archThemeFilter").value || "All",
      category: el("archCategoryFilter").value || "All",
      sort: el("archSort").value || "newest",
      favouritesOnly: Boolean(el("archFavOnly").checked),
    };
  }

  function openEditPanel(tab, item) {
    state.editingTarget = { tab, id: item.id };
    el("editEntryId").textContent = item.id;
    el("editNameInput").value = item.name || "";
    el("editNoteInput").value = item.customNote || "";
    el("archiveEditPanel").classList.remove("hidden");
    el("editNameInput").focus();
  }

  function closeEditPanel() {
    state.editingTarget = null;
    el("archiveEditPanel").classList.add("hidden");
  }

  function refreshArchive() {
    document.querySelectorAll(".tab-btn").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-tab") === state.activeTab);
    });
    ARCH.renderArchiveTab(el("archiveList"), el("archiveCountBadge"), state.activeTab, getArchiveFilters(), {
      onOpen(tab, entry) {
        if (tab === "profiles") {
          state.currentAltAvatar = null;
          renderProfile(entry);
          el("generatorSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "avatars") {
          if (!state.currentProfile) {
            renderAvatarSection(entry, null);
          } else if (entry.isAlternate) {
            state.currentAltAvatar = entry;
            renderAvatarSection(state.currentProfile.avatar, entry);
          } else {
            state.currentProfile.avatar = entry;
            renderAvatarSection(entry, state.currentAltAvatar);
          }
          el("avatarSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "lores") {
          renderLoreSection(entry);
          el("loreSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "brandings") {
          renderBrandingSection(entry);
          el("brandingSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "ideas") {
          renderIdeasSection([entry]);
          el("ideasSection").scrollIntoView({ behavior: "smooth" });
        } else if (tab === "collabs") {
          renderCollabSection(entry);
          el("collabSection").scrollIntoView({ behavior: "smooth" });
        }
        showStatus(`Loaded "${entry.name}" from Virtual Talent Archive.`, "info");
      },
      onEdit(tab, entry) {
        openEditPanel(tab, entry);
      },
      onCompare(entry) {
        renderComparison(state.currentProfile || GEN.generateCompleteProfile(), entry);
        el("comparisonSection").scrollIntoView({ behavior: "smooth" });
        showStatus(`Loaded "${entry.name}" into Comparison Slot B.`, "info");
      },
      onToggleFav(tab, id) {
        const val = STORE.toggleFavourite(tab, id);
        refreshArchive();
        showStatus(val ? "Marked as Favourite (★)." : "Removed Favourite mark.", "info");
      },
      onDelete(tab, id) {
        STORE.deleteFromCollection(tab, id);
        if (state.editingTarget && state.editingTarget.id === id) closeEditPanel();
        refreshArchive();
        showStatus("Entry deleted from Virtual Talent Archive.", "warn");
      },
    });
    updateDashboardCounts();
  }

  function handleSaveArchive(tab, entry) {
    if (!entry) return showStatus("Generate a concept first before saving.", "warn");
    const res = STORE.saveToCollection(tab, entry);
    if (res.ok) {
      refreshArchive();
      showStatus(`Saved "${entry.name}" to Virtual Talent Archive!`, "success");
    } else if (res.reason === "duplicate") {
      showStatus(`"${entry.name}" is already saved in Virtual Talent Archive.`, "info");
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
    const mode = el("aiSubjectSelect").value || "avatar";
    const rem = IMG.getCooldownRemaining();
    if (rem > 0) return showStatus(`Pollinations.ai free cooldown active: wait ${rem}s.`, "warn");
    const prompt = IMG.buildPrompt(state.currentProfile, state.currentAltAvatar, mode);
    if (!prompt) return showStatus("Generate a VTuber profile first.", "warn");

    el("artPromptText").value = prompt;
    const url = IMG.generateAiImageUrl(prompt);
    IMG.markCooldownNow();
    startCooldownTicker();

    el("artStatusText").textContent = "Generating AI pixel-art portrait... (VTuber profile untouched)";
    showStatus("Requesting free AI pixel-art VTuber artwork...", "info");

    const loader = new window.Image();
    loader.onload = () => {
      setDisplayedArt(url, "ai", "AI pixel-art VTuber artwork ready!");
      showStatus("AI artwork generated!", "success");
    };
    loader.onerror = () => {
      if (state.currentArtMode !== "uploaded") {
        setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "AI service busy — default placeholder kept. Copy prompt or upload your own image.");
      }
      showStatus("Free AI image service unavailable. Profile remains intact.", "warn");
    };
    loader.src = url;
  }

  async function handleExportCardPng(allowFallback) {
    if (!state.currentProfile) return;
    showStatus("Rendering 900x1280 PNG VTuber Profile Card...", "info");
    const src = allowFallback ? IMG.DEFAULT_PLACEHOLDER : state.currentArtSrc;
    const res = await EXP.exportProfileCardPng(state.currentProfile, src, { allowPlaceholderFallback: Boolean(allowFallback) });
    if (res.ok) {
      el("corsFallbackBox").classList.add("hidden");
      showStatus("VTuber Profile Card PNG downloaded!", "success");
    } else if (res.corsBlocked) {
      el("corsFallbackBox").classList.remove("hidden");
      showStatus(res.message, "warn");
    } else {
      showStatus(res.message || "PNG export failed.", "warn");
    }
  }

  function bindEvents() {
    const rollProfile = (ignoreLocks) => {
      const cfg = readSettingsFromUI();
      state.currentAltAvatar = null;
      const p = GEN.generateCompleteProfile(cfg, ignoreLocks ? {} : cfg.locks, state.currentProfile);
      renderProfile(p);
      showStatus(`Generated ${p.rarity.name} ${p.archetype} VTuber: "${p.name}" (${p.stageName})!`, "success");
    };

    // Dashboard CTAs
    el("btnHeroGenerate").addEventListener("click", () => {
      rollProfile(false);
      el("generatorSection").scrollIntoView({ behavior: "smooth" });
    });
    if (el("btnHeroCollab")) el("btnHeroCollab").addEventListener("click", () => {
      renderCollabSection(GEN.generateCollaboration(state.currentProfile, null, {}));
      el("collabSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Generated a VTuber Collaboration concept!", "success");
    });
    if (el("btnHeroIdeas")) el("btnHeroIdeas").addEventListener("click", () => {
      renderIdeasSection(GEN.generateContentIdeas(state.currentProfile, 5));
      el("ideasSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Generated 5 VTuber content ideas!", "success");
    });

    // Main Generator Buttons
    el("btnGenerateVtuber").addEventListener("click", () => rollProfile(false));
    el("btnRerollVtuber").addEventListener("click", () => rollProfile(true));
    el("btnGenerateBatch").addEventListener("click", () => {
      const cfg = readSettingsFromUI();
      const list = GEN.generateBatch(cfg.batchCount, cfg, cfg.locks, state.currentProfile);
      renderBatch(list);
      showStatus(`Generated ${list.length} complete VTuber profiles!`, "success");
    });
    el("btnClearBatch").addEventListener("click", () => el("batchPanel").classList.add("hidden"));
    el("btnSaveProfile").addEventListener("click", () => handleSaveArchive("profiles", state.currentProfile));
    el("btnCardSaveProfile").addEventListener("click", () => handleSaveArchive("profiles", state.currentProfile));
    el("btnCopyProfile").addEventListener("click", () => {
      const p = state.currentProfile;
      if (!p) return;
      copyText(
        `=== VTUBER RNG (${p.id}) ===\n${p.identity.vtuberName} (${p.identity.stageName}) · ${p.identity.archetype} [${p.rarity.name}]\nPersonality: ${p.personality.mainPersonality} — "${p.personality.catchphrase}"\nStreaming: ${p.streaming.mainCategory} / ${p.streaming.secondaryCategory}\nChannel: ${p.branding.channelName} | Community: ${p.branding.communityName}\nAvatar: ${p.avatar.avatarDescription}\nLore: ${p.lore.loreNarrative}`,
        "Complete VTuber profile copied!"
      );
    });
    el("btnResetGenerator").addEventListener("click", () => {
      ["presetFilter", "archetypeFilter", "outfitThemeFilter", "worldPresetFilter", "personalityPresetFilter", "contentCategoryFilter"].forEach((id) => {
        el(id).value = "Any";
      });
      el("loreDetailSelect").value = "detailed";
      el("batchCount").value = "3";
      ["lockIdentity", "lockArchetype", "lockAvatar", "lockLore", "lockPersonality", "lockStreaming", "lockBranding"].forEach((id) => {
        el(id).checked = false;
      });
      el("batchPanel").classList.add("hidden");
      readSettingsFromUI();
      rollProfile(true);
      showStatus("VTuber Generator reset to defaults.", "info");
    });

    // Individual Section Rerolls
    [
      ["btnRerollIdentity", "identity", "Identity"],
      ["btnRerollAvatar", "avatar", "Avatar Appearance"],
      ["btnRerollLore", "lore", "Lore"],
      ["btnRerollPersonality", "personality", "Personality"],
      ["btnRerollStreaming", "streaming", "Streaming Style"],
      ["btnRerollBranding", "branding", "Channel Branding"],
      ["btnRerollDebut", "debut", "Debut Plan"],
    ].forEach(([id, key, label]) => {
      el(id).addEventListener("click", () => {
        const cfg = readSettingsFromUI();
        const upd = GEN.rerollSection(state.currentProfile, key, cfg.locks, cfg);
        renderProfile(upd, { preserveArt: true });
        showStatus(`Rerolled ${label} section (other sections preserved).`, "info");
      });
    });

    // Avatar & Alternate Outfit Controls
    el("btnGenAltOutfit").addEventListener("click", () => {
      if (!state.currentProfile) return showStatus("Generate a VTuber profile first.", "warn");
      const alt = GEN.generateAvatar(state.currentProfile.identity, el("altOutfitSelect").value, "Any", true);
      state.currentAltAvatar = alt;
      renderAvatarSection(state.currentProfile.avatar, alt);
      openDrawerFor("avatarSection");
      showStatus(`Generated "${alt.outfitTheme}" alternate outfit (VTuber identity preserved)!`, "success");
    });
    el("btnSaveAvatar").addEventListener("click", () =>
      handleSaveArchive("avatars", state.currentAltAvatar || (state.currentProfile && state.currentProfile.avatar))
    );
    el("btnArtForAltOutfit").addEventListener("click", () => {
      if (!state.currentAltAvatar) return showStatus("Generate an Alternate Outfit first.", "warn");
      el("aiSubjectSelect").value = "altOutfit";
      syncArtPrompt(true);
      el("aiSection").scrollIntoView({ behavior: "smooth" });
      showStatus("Switched AI Art prompt to Alternate Outfit mode.", "info");
    });

    // Lore Controls
    el("btnGenLore").addEventListener("click", () => {
      const cfg = readSettingsFromUI();
      const upd = GEN.rerollSection(state.currentProfile, "lore", cfg.locks, cfg);
      renderProfile(upd, { preserveArt: true });
      showStatus(`Generated ${cfg.loreDetail} lore profile!`, "success");
    });
    el("btnSaveLore").addEventListener("click", () => handleSaveArchive("lores", state.currentProfile && state.currentProfile.lore));

    // Branding & Assets Controls
    el("btnSaveBranding").addEventListener("click", () => handleSaveArchive("brandings", state.currentProfile && state.currentProfile.branding));
    el("assetCategorySelect").addEventListener("change", () => {
      if (state.currentProfile) renderAssetsSection(state.currentProfile.assets);
    });

    // Content Idea Generator (1, 5, 10)
    [
      ["btnIdeas1", 1],
      ["btnIdeas5", 5],
      ["btnIdeas10", 10],
    ].forEach(([id, count]) => {
      el(id).addEventListener("click", () => {
        const ideas = GEN.generateContentIdeas(state.currentProfile, count);
        if (state.currentProfile) state.currentProfile.contentIdeas = ideas;
        renderIdeasSection(ideas);
        renderCreatorSheetPreview();
        showStatus(`Generated ${count} VTuber content idea${count > 1 ? "s" : ""}!`, "success");
      });
    });

    // Collaboration Generator (with lock Partner A / Partner B)
    el("btnGenCollab").addEventListener("click", () => {
      const lockA = Boolean(el("lockCollabA").checked);
      const lockB = Boolean(el("lockCollabB").checked);
      const curA = lockA && state.currentCollab ? state.currentCollab.vtuberA._profile : state.currentProfile;
      const curB = lockB && state.currentCollab ? state.currentCollab.vtuberB._profile : null;
      renderCollabSection(GEN.generateCollaboration(curA, curB, { partnerA: lockA, partnerB: lockB }));
      showStatus("Generated VTuber Collaboration concept!", "success");
    });
    el("btnSaveCollab").addEventListener("click", () => handleSaveArchive("collabs", state.currentCollab));

    // Comparison
    el("btnCompareSaved").addEventListener("click", () => {
      const saved = STORE.getCollection("profiles");
      if (saved.length < 2) return showStatus("Save at least 2 VTuber profiles first (or click CURRENT VS RANDOM).", "warn");
      renderComparison(saved[0], saved[1]);
      showStatus("Comparing your two most recently saved VTuber profiles.", "info");
    });
    el("btnCompareCurrentRandom").addEventListener("click", () => {
      renderComparison(state.currentProfile || GEN.generateCompleteProfile(), GEN.generateCompleteProfile());
      showStatus("Comparing active VTuber profile against a newly generated creator.", "info");
    });
    el("btnSwapCompare").addEventListener("click", () => {
      if (!state.compareA || !state.compareB) return showStatus("Start a comparison first.", "warn");
      renderComparison(state.compareB, state.compareA);
      showStatus("Swapped Slot A and Slot B.", "info");
    });

    // AI Image & Exports
    el("aiSubjectSelect").addEventListener("change", () => syncArtPrompt(true));
    el("btnGenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnRegenAiArt").addEventListener("click", handleGenerateAiArt);
    el("btnUploadArt").addEventListener("click", () => el("uploadArtInput").click());
    el("uploadArtInput").addEventListener("change", async (evt) => {
      const file = evt.target.files && evt.target.files[0];
      evt.target.value = "";
      if (!file || !state.currentProfile) return;
      try {
        const dataUrl = await IMG.compressUploadedFile(file);
        STORE.saveUpload(state.currentProfile.id, { mode: "uploaded", src: dataUrl });
        setDisplayedArt(dataUrl, "uploaded", "Uploaded & compressed local VTuber artwork.");
        updateUploadQuotaUI();
        showStatus("Local artwork uploaded and saved!", "success");
      } catch (err) {
        showStatus(err.message || "Upload failed.", "warn");
      }
    });
    el("btnRestoreDefaultArt").addEventListener("click", () => {
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Restored default pixel-art VTuber placeholder.");
      showStatus("Default placeholder restored.", "info");
    });
    el("btnRemoveUpload").addEventListener("click", () => {
      if (!state.currentProfile) return;
      STORE.removeUpload(state.currentProfile.id);
      setDisplayedArt(IMG.DEFAULT_PLACEHOLDER, "placeholder", "Removed saved local upload.");
      updateUploadQuotaUI();
      showStatus("Saved local upload removed.", "info");
    });
    el("btnCopyPrompt").addEventListener("click", () => copyText(el("artPromptText").value, "AI prompt copied!"));
    el("btnExportCardPng").addEventListener("click", () => handleExportCardPng(false));
    el("btnExportPdf").addEventListener("click", () => EXP.printCreatorSheet());
    el("btnCorsUsePdf").addEventListener("click", () => EXP.printCreatorSheet());
    el("btnCorsUsePlaceholder").addEventListener("click", () => handleExportCardPng(true));

    // Virtual Talent Archive 6 Tabs, Filters & Inline Editor
    ["tabProfiles", "tabAvatars", "tabLores", "tabBrandings", "tabIdeas", "tabCollabs"].forEach((id) => {
      el(id).addEventListener("click", () => {
        state.activeTab = el(id).getAttribute("data-tab");
        closeEditPanel();
        readSettingsFromUI();
        refreshArchive();
      });
    });
    ["archSearch", "archArchetypeFilter", "archThemeFilter", "archCategoryFilter", "archSort", "archFavOnly"].forEach((id) => {
      const node = el(id);
      if (!node) return;
      const ev = node.tagName === "INPUT" && node.type === "search" ? "input" : "change";
      node.addEventListener(ev, refreshArchive);
    });
    el("btnSaveArchiveEdit").addEventListener("click", () => {
      if (!state.editingTarget) return;
      const newName = el("editNameInput").value.trim();
      const newNote = el("editNoteInput").value.trim();
      if (!newName) return showStatus("Entry name cannot be empty.", "warn");
      const patch = { name: newName, customNote: newNote };
      STORE.updateEntry(state.editingTarget.tab, state.editingTarget.id, patch);
      closeEditPanel();
      refreshArchive();
      showStatus(`Updated "${newName}" in Virtual Talent Archive!`, "success");
    });
    el("btnCancelArchiveEdit").addEventListener("click", closeEditPanel);
    el("btnClearArchiveTab").addEventListener("click", () => {
      if (STORE.getCollection(state.activeTab).length === 0) {
        return showStatus("This Virtual Talent Archive tab is already empty.", "info");
      }
      const ok = typeof window.confirm === "function"
        ? window.confirm(`Clear ALL saved entries in the "${state.activeTab.toUpperCase()}" tab?`)
        : true;
      if (!ok) return;
      STORE.clearCollection(state.activeTab);
      closeEditPanel();
      refreshArchive();
      showStatus("Archive tab cleared.", "warn");
    });
  }

  function init() {
    populateDropdowns();
    bindEvents();
    bindDrawerLinks();
    refreshArchive();
    updateUploadQuotaUI();
    startCooldownTicker();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
