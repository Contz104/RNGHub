/**
 * HER RNG — Phase 2 Application Controller
 * Integrates Phase 1 Profile System with Phase 2 RNG Engine & History.
 * Developer: CONTZ | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const STORAGE = window.HerRngStorage;
  const ENGINE = window.HerRngEngine;
  const IMG_GEN = window.HerRngImageGenerator;
  const EXPORT = window.HerRngExport;

  // Safe fallbacks used only if local JSON fetch fails (e.g. file:// protocol)
  const FALLBACK_DATASETS = {
    config: {
      userPersonalities: ["Introvert", "Extrovert", "Ambivert", "Quiet", "Funny", "Serious", "Creative", "Analytical"],
      interests: ["Gaming", "Programming", "Anime", "Music", "Reading", "Sports", "Technology", "Travelling", "Art"],
      suggestedHobbies: ["Gaming", "Coding", "Drawing", "Reading", "Coffee Hunting", "Music", "Gym", "Photography", "Cooking", "Writing"],
    },
    names: {
      firstNames: ["Aiko", "Hana", "Mei", "Sora", "Yuna", "Nadia", "Aira", "Luna", "Mina", "Elena", "Chloe", "Kira"],
      lastNames: ["Takahashi", "Sato", "Tanaka", "Rahman", "Aziz", "Lin", "Chen", "Park", "Kim", "Vance", "Hayes", "Mercer"],
    },
    occupations: {
      occupations: [
        "University Student", "Software Developer", "Graphic Designer", "Teacher", "Doctor",
        "Architect", "Researcher", "Artist", "Photographer", "Writer",
        "Entrepreneur", "Game Developer", "Engineer", "Chef", "Musician",
      ],
      occupationNotes: {},
    },
    personalities: {
      personalities: [
        { id: "Cheerful", label: "Cheerful", description: "Happy and energetic.", synergy: ["Extrovert", "Ambivert", "Funny", "Quiet", "Introvert"], interactionNote: "Her bright energy lifts the mood and keeps conversations warm." },
        { id: "Shy", label: "Shy", description: "Quiet and reserved.", synergy: ["Introvert", "Quiet", "Creative", "Ambivert"], interactionNote: "She warms up gradually through gentle humor and thoughtful gestures." },
        { id: "Calm", label: "Calm", description: "Relaxed and peaceful.", synergy: ["Introvert", "Quiet", "Serious", "Analytical", "Ambivert"], interactionNote: "Her steady presence turns simple hangouts into recharging moments." },
        { id: "Intelligent", label: "Intelligent", description: "Analytical and curious.", synergy: ["Analytical", "Serious", "Introvert", "Creative", "Ambivert"], interactionNote: "She loves trading ideas and learning from each other's curiosity." },
        { id: "Playful", label: "Playful", description: "Enjoys joking and having fun.", synergy: ["Funny", "Extrovert", "Ambivert", "Creative"], interactionNote: "Expect witty banter and lighthearted inside jokes." },
        { id: "Independent", label: "Independent", description: "Self-reliant and confident.", synergy: ["Serious", "Analytical", "Ambivert", "Introvert"], interactionNote: "She respects personal space while cheering for your goals." },
        { id: "Creative", label: "Creative", description: "Imaginative and artistic.", synergy: ["Creative", "Quiet", "Introvert", "Ambivert", "Funny"], interactionNote: "Together you'd share playlists and turn small outings into inspiration." },
        { id: "Adventurous", label: "Adventurous", description: "Enjoys exploring new experiences.", synergy: ["Extrovert", "Ambivert", "Funny", "Creative"], interactionNote: "She brings a sense of discovery to ordinary weekends." },
        { id: "Mysterious", label: "Mysterious", description: "Quiet and unpredictable.", synergy: ["Quiet", "Introvert", "Analytical", "Creative"], interactionNote: "Every conversation reveals a new layer and subtle humor." },
        { id: "Social", label: "Social", description: "Friendly and outgoing.", synergy: ["Extrovert", "Ambivert", "Funny", "Creative"], interactionNote: "She keeps the pace lively and makes every hangout feel welcoming." },
      ],
      secondaryTraits: ["Loyal", "Witty", "Curious", "Gentle", "Spontaneous", "Observant", "Encouraging", "Optimistic", "Thoughtful", "Patient"],
    },
    traits: {
      interests: ["Anime", "Technology", "Literature", "Science", "Music", "Art", "Gaming", "Nature", "Fashion", "History", "Movies", "Travel"],
      interestAliases: { programming: "Technology", reading: "Literature", travelling: "Travel", sports: "Nature" },
      hobbies: ["Gaming", "Reading", "Drawing", "Cooking", "Photography", "Travelling", "Music", "Programming", "Watching Movies", "Gardening", "Sports", "Writing"],
      hobbyAliases: { coding: "Programming", sketching: "Drawing", baking: "Cooking", gym: "Sports", film: "Watching Movies" },
      favouriteFoods: ["Spicy ramen on rainy nights", "Warm matcha latte and butter croissants", "Homemade curry rice"],
      favouriteActivities: ["Golden-hour walks with shared headphones", "Visiting quiet bookshops", "Playing couch co-op games"],
      favouriteEntertainment: ["Classic slice-of-life anime series", "Indie story-driven RPGs", "Late-night lo-fi playlists"],
      lifestylePreferences: ["Night Owl", "Early Bird", "Balanced", "Cozy Homebody", "Spontaneous"],
      backgrounds: ["Loves calm evenings, honest conversations, and learning something new every week."],
    },
  };

  const state = {
    datasets: FALLBACK_DATASETS,
    selectedPersonalities: [],
    selectedInterests: [],
    hobbies: [],
    currentCharacter: null,
    currentView: "landing",
    isGenerating: false,
    isGeneratingImage: false,
    toastTimer: null,
    activeTimer: null,
  };

  const els = {};

  function cacheElements() {
    const ids = [
      "scanlineOverlay", "brandHomeBtn", "toggleScanlinesBtn", "openHistoryBtn", "historyCount",
      "view-landing", "view-profile", "view-generating", "view-result",
      "startGeneratingBtn", "viewLastMatchBtn",
      "profileForm", "profileSavedBadge",
      "userName", "userAge", "userOccupation", "userHeight", "userWeight", "userLifestyle", "userReason", "userReasonNote",
      "err-name", "err-age", "err-occupation", "err-height", "err-weight", "err-personalities", "err-interests",
      "personalityChips", "personalityCount", "interestChips", "interestCount",
      "hobbyInput", "addHobbyBtn", "selectedHobbies", "quickHobbies",
      "confirmProfileBtn", "saveProfileOnlyBtn", "resetProfileBtn", "clearAllDataBtn",
      "cycleName", "cycleOccupation", "cyclePersonality", "cycleInterest",
      "genProgressBar", "genProgressFill", "genStatusText",
      "resName", "resCharId", "resAge", "resHeight", "resOccupation", "resLifestyle",
      "resPortraitImg", "resImgBadge", "resPortraitLoading", "resImgCaption",
      "generateImgBtn", "regenerateImgBtn", "uploadImgBtn", "restoreDefaultImgBtn", "uploadImgInput", "imgStatusText",
      "corsFallbackBox", "corsFallbackMsg", "exportFallbackPngBtn", "dismissCorsBtn",
      "resPromptText", "copyPromptBtn",
      "resCompatScore", "resCompatFill", "resCompatTier", "resCompatDesc", "resCompatBreakdown",
      "resPrimaryPersonality", "resSecondaryTraits", "resPersonalityDesc", "resInteractionSummary",
      "resBackground", "resBfReason", "resUserReasonHint", "resInterests", "resSharedInterestsHint",
      "resHobbies", "resSharedHobbiesHint", "resFavourites",
      "generateAgainBtn", "exportPngBtn", "printPdfBtn", "backToProfileBtn",
      "historyModal", "closeHistoryBtn", "historyList", "clearHistoryBtn",
      "toast",
    ];
    ids.forEach((id) => {
      els[id] = document.getElementById(id);
    });
    els.stepBtns = Array.from(document.querySelectorAll(".step-btn"));
  }

  async function loadJson(path, fallback) {
    try {
      const res = await fetch(path, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (_err) {
      return fallback;
    }
  }

  async function loadAllDatasets() {
    const [config, names, occupations, personalities, traits] = await Promise.all([
      loadJson("data/config.json", FALLBACK_DATASETS.config),
      loadJson("data/names.json", FALLBACK_DATASETS.names),
      loadJson("data/occupations.json", FALLBACK_DATASETS.occupations),
      loadJson("data/personalities.json", FALLBACK_DATASETS.personalities),
      loadJson("data/traits.json", FALLBACK_DATASETS.traits),
    ]);
    state.datasets = { config, names, occupations, personalities, traits };
  }

  function showToast(message) {
    if (!els.toast) return;
    els.toast.textContent = message;
    els.toast.classList.remove("hidden");
    window.clearTimeout(state.toastTimer);
    state.toastTimer = window.setTimeout(() => {
      els.toast.classList.add("hidden");
    }, 2400);
  }

  function updateStepNav(viewName) {
    els.stepBtns.forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.navView === viewName);
    });
  }

  function updateHistoryUI() {
    const history = STORAGE.getHistory();
    els.historyCount.textContent = String(history.length);
    const latest = STORAGE.getLatestCharacter();
    els.viewLastMatchBtn.classList.toggle("hidden", !latest);
  }

  function switchView(viewName) {
    const map = {
      landing: els["view-landing"],
      profile: els["view-profile"],
      generating: els["view-generating"],
      result: els["view-result"],
    };

    if (viewName === "generating" && !state.isGenerating) {
      const profile = STORAGE.getProfile();
      if (!profile) {
        showToast("Please complete your profile first");
        viewName = "profile";
      } else {
        runGenerationSequence(profile);
        return;
      }
    }

    if (viewName === "result") {
      const latest = state.currentCharacter || STORAGE.getLatestCharacter();
      if (!latest) {
        showToast("Generate a character first!");
        viewName = STORAGE.getProfile() ? "profile" : "landing";
      } else {
        renderResult(latest);
      }
    }

    Object.values(map).forEach((sec) => {
      if (sec) sec.classList.remove("view-active");
    });
    if (map[viewName]) map[viewName].classList.add("view-active");
    state.currentView = viewName;
    updateStepNav(viewName);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function applyPreferences() {
    const prefs = STORAGE.getPreferences();
    const on = prefs.scanlines !== false;
    els.scanlineOverlay.classList.toggle("is-off", !on);
    els.toggleScanlinesBtn.textContent = on ? "CRT: ON" : "CRT: OFF";
    els.toggleScanlinesBtn.setAttribute("aria-pressed", String(on));
  }

  function renderProfileChips() {
    const { userPersonalities, interests, suggestedHobbies } = state.datasets.config;

    els.personalityChips.innerHTML = "";
    userPersonalities.forEach((trait) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "select-chip";
      btn.textContent = trait;
      const isSelected = state.selectedPersonalities.includes(trait);
      btn.setAttribute("aria-pressed", String(isSelected));
      if (isSelected) btn.classList.add("is-selected");
      btn.addEventListener("click", () => togglePersonality(trait, btn));
      els.personalityChips.appendChild(btn);
    });
    els.personalityCount.textContent = String(state.selectedPersonalities.length);

    els.interestChips.innerHTML = "";
    interests.forEach((interest) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "select-chip";
      btn.textContent = interest;
      const isSelected = state.selectedInterests.includes(interest);
      btn.setAttribute("aria-pressed", String(isSelected));
      if (isSelected) btn.classList.add("is-selected");
      btn.addEventListener("click", () => toggleInterest(interest, btn));
      els.interestChips.appendChild(btn);
    });
    els.interestCount.textContent = String(state.selectedInterests.length);

    els.quickHobbies.innerHTML = '<span class="quick-label">Quick add:</span>';
    (suggestedHobbies || []).forEach((hobby) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quick-hobby-btn";
      btn.textContent = `+ ${hobby}`;
      btn.addEventListener("click", () => addHobby(hobby));
      els.quickHobbies.appendChild(btn);
    });
  }

  function togglePersonality(trait, btn) {
    const idx = state.selectedPersonalities.indexOf(trait);
    if (idx >= 0) {
      state.selectedPersonalities.splice(idx, 1);
      btn.classList.remove("is-selected");
      btn.setAttribute("aria-pressed", "false");
    } else {
      if (state.selectedPersonalities.length >= 3) {
        showToast("Pick up to 3 personality traits");
        return;
      }
      state.selectedPersonalities.push(trait);
      btn.classList.add("is-selected");
      btn.setAttribute("aria-pressed", "true");
    }
    els.personalityCount.textContent = String(state.selectedPersonalities.length);
    els["err-personalities"].textContent = "";
    markProfileUnsaved();
  }

  function toggleInterest(interest, btn) {
    const idx = state.selectedInterests.indexOf(interest);
    if (idx >= 0) {
      state.selectedInterests.splice(idx, 1);
      btn.classList.remove("is-selected");
      btn.setAttribute("aria-pressed", "false");
    } else {
      state.selectedInterests.push(interest);
      btn.classList.add("is-selected");
      btn.setAttribute("aria-pressed", "true");
    }
    els.interestCount.textContent = String(state.selectedInterests.length);
    els["err-interests"].textContent = "";
    markProfileUnsaved();
  }

  function addHobby(raw) {
    const value = String(raw || "").trim().slice(0, 32);
    if (!value) return;
    if (state.hobbies.length >= 10) {
      showToast("Maximum 10 hobbies reached");
      return;
    }
    if (state.hobbies.some((h) => h.toLowerCase() === value.toLowerCase())) {
      showToast("Hobby already added");
      return;
    }
    state.hobbies.push(value);
    renderSelectedHobbies();
    markProfileUnsaved();
  }

  function renderSelectedHobbies() {
    els.selectedHobbies.innerHTML = "";
    state.hobbies.forEach((hobby, index) => {
      const tag = document.createElement("span");
      tag.className = "hobby-tag";
      tag.textContent = hobby;
      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.setAttribute("aria-label", `Remove ${hobby}`);
      removeBtn.textContent = "×";
      removeBtn.addEventListener("click", () => {
        state.hobbies.splice(index, 1);
        renderSelectedHobbies();
        markProfileUnsaved();
      });
      tag.appendChild(removeBtn);
      els.selectedHobbies.appendChild(tag);
    });
  }

  function markProfileUnsaved() {
    els.profileSavedBadge.textContent = "UNSAVED";
    els.profileSavedBadge.classList.remove("is-saved");
  }

  function markProfileSaved() {
    els.profileSavedBadge.textContent = "SAVED LOCALLY";
    els.profileSavedBadge.classList.add("is-saved");
  }

  function readProfileFromForm() {
    const parseNum = (val) => {
      const t = String(val || "").trim();
      return t === "" ? "" : Number(t);
    };
    return {
      name: els.userName.value.trim(),
      age: parseNum(els.userAge.value),
      occupation: els.userOccupation.value.trim(),
      height: parseNum(els.userHeight.value),
      weight: parseNum(els.userWeight.value),
      lifestyle: els.userLifestyle.value || "Balanced",
      reason: els.userReason ? els.userReason.value : "",
      reasonNote: (els.userReason && els.userReason.value === "Other" && els.userReasonNote)
        ? els.userReasonNote.value.trim()
        : "",
      personalities: state.selectedPersonalities.slice(),
      interests: state.selectedInterests.slice(),
      hobbies: state.hobbies.slice(),
      updatedAt: new Date().toISOString(),
    };
  }

  function toggleReasonNoteVisibility() {
    if (!els.userReason || !els.userReasonNote) return;
    const isOther = els.userReason.value === "Other";
    els.userReasonNote.classList.toggle("hidden", !isOther);
    if (!isOther) els.userReasonNote.value = "";
  }

  function populateForm(profile) {
    if (!profile) {
      els.userName.value = "";
      els.userAge.value = "";
      els.userOccupation.value = "";
      els.userHeight.value = "";
      els.userWeight.value = "";
      els.userLifestyle.value = "Balanced";
      if (els.userReason) els.userReason.value = "";
      if (els.userReasonNote) els.userReasonNote.value = "";
      toggleReasonNoteVisibility();
      state.selectedPersonalities = [];
      state.selectedInterests = [];
      state.hobbies = [];
      markProfileUnsaved();
    } else {
      els.userName.value = profile.name || "";
      els.userAge.value = profile.age !== "" && profile.age != null ? String(profile.age) : "";
      els.userOccupation.value = profile.occupation || "";
      els.userHeight.value = profile.height !== "" && profile.height != null ? String(profile.height) : "";
      els.userWeight.value = profile.weight !== "" && profile.weight != null ? String(profile.weight) : "";
      els.userLifestyle.value = profile.lifestyle || "Balanced";
      if (els.userReason) els.userReason.value = profile.reason || "";
      if (els.userReasonNote) els.userReasonNote.value = profile.reasonNote || "";
      toggleReasonNoteVisibility();
      state.selectedPersonalities = Array.isArray(profile.personalities) ? profile.personalities.slice() : [];
      state.selectedInterests = Array.isArray(profile.interests) ? profile.interests.slice() : [];
      state.hobbies = Array.isArray(profile.hobbies) ? profile.hobbies.slice() : [];
      markProfileSaved();
    }
    renderProfileChips();
    renderSelectedHobbies();
    clearErrors();
  }

  function clearErrors() {
    ["name", "age", "occupation", "height", "weight", "personalities", "interests"].forEach((k) => {
      if (els[`err-${k}`]) els[`err-${k}`].textContent = "";
    });
  }

  function validateProfile(profile) {
    clearErrors();
    let valid = true;

    if (!profile.name || profile.name.length < 2) {
      els["err-name"].textContent = "Name cannot be empty (minimum 2 characters).";
      valid = false;
    }
    if (profile.age === "" || Number.isNaN(profile.age) || !Number.isInteger(profile.age) || profile.age < 16 || profile.age > 99) {
      els["err-age"].textContent = "Enter a valid whole age between 16 and 99.";
      valid = false;
    }
    if (!profile.occupation) {
      els["err-occupation"].textContent = "Occupation or study status is required.";
      valid = false;
    }
    if (profile.height === "" || Number.isNaN(profile.height) || profile.height <= 0 || profile.height < 50 || profile.height > 250) {
      els["err-height"].textContent = "Enter a valid positive height (50–250 cm).";
      valid = false;
    }
    if (profile.weight === "" || Number.isNaN(profile.weight) || profile.weight <= 0 || profile.weight < 20 || profile.weight > 300) {
      els["err-weight"].textContent = "Enter a valid positive weight (20–300 kg).";
      valid = false;
    }
    if (!profile.personalities.length) {
      els["err-personalities"].textContent = "Select at least 1 personality trait.";
      valid = false;
    }
    if (!profile.interests.length) {
      els["err-interests"].textContent = "Select at least 1 interest.";
      valid = false;
    }

    return valid;
  }

  function runGenerationSequence(profile) {
    if (state.isGenerating) return;
    state.isGenerating = true;
    window.clearInterval(state.activeTimer);

    // Show generation view immediately
    ["view-landing", "view-profile", "view-result"].forEach((id) => {
      if (els[id]) els[id].classList.remove("view-active");
    });
    els["view-generating"].classList.add("view-active");
    state.currentView = "generating";
    updateStepNav("generating");
    window.scrollTo({ top: 0, behavior: "smooth" });

    const { names, occupations, personalities, traits } = state.datasets;
    const statusMessages = [
      "Reading local player profile...",
      "Blending shared interests & hobbies...",
      "Rolling random character attributes...",
      "Calculating compatibility (40 / 30 / 30)...",
      "Revealing match...",
    ];

    let step = 0;
    const totalSteps = 18;
    const intervalMs = 95;

    els.genProgressFill.style.width = "0%";
    els.genProgressBar.setAttribute("aria-valuenow", "0");

    state.activeTimer = window.setInterval(() => {
      step += 1;

      const fNames = (names && names.firstNames) || ["Aiko"];
      const lNames = (names && names.lastNames) || ["Lin"];
      const occs = (occupations && occupations.occupations) || ["Artist"];
      const pers = (personalities && personalities.personalities) || [{ label: "Cheerful" }];
      const ints = (traits && traits.interests) || ["Music"];

      els.cycleName.textContent = `${fNames[Math.floor(Math.random() * fNames.length)]} ${lNames[Math.floor(Math.random() * lNames.length)]}`;
      els.cycleOccupation.textContent = occs[Math.floor(Math.random() * occs.length)];
      els.cyclePersonality.textContent = pers[Math.floor(Math.random() * pers.length)].label;
      els.cycleInterest.textContent = ints[Math.floor(Math.random() * ints.length)];

      const pct = Math.min(100, Math.round((step / totalSteps) * 100));
      els.genProgressFill.style.width = `${pct}%`;
      els.genProgressBar.setAttribute("aria-valuenow", String(pct));
      const msgIdx = Math.min(statusMessages.length - 1, Math.floor((step / totalSteps) * statusMessages.length));
      els.genStatusText.textContent = statusMessages[msgIdx];

      if (step >= totalSteps) {
        window.clearInterval(state.activeTimer);

        const rollNumber = STORAGE.getNextRollNumber();
        const history = STORAGE.getHistory();
        const character = ENGINE.generateCharacter(profile, state.datasets, history, rollNumber);

        state.currentCharacter = character;
        STORAGE.saveLatestCharacter(character);
        STORAGE.pushHistory(character);
        updateHistoryUI();

        els.cycleName.textContent = character.name;
        els.cycleOccupation.textContent = character.occupation;
        els.cyclePersonality.textContent = character.personality.primary;
        els.cycleInterest.textContent = character.interests[0] || "Random";
        els.genStatusText.textContent = "Character generated!";

        window.setTimeout(() => {
          state.isGenerating = false;
          renderResult(character);
          els["view-generating"].classList.remove("view-active");
          els["view-result"].classList.add("view-active");
          state.currentView = "result";
          updateStepNav("result");
          window.scrollTo({ top: 0, behavior: "smooth" });
        }, 260);
      }
    }, intervalMs);
  }

  function setImageBadge(label, modeClass) {
    els.resImgBadge.textContent = label;
    els.resImgBadge.className = "img-mode-badge" + (modeClass ? ` ${modeClass}` : "");
  }

  function setImageStatus(message, cls) {
    els.imgStatusText.textContent = message || "";
    els.imgStatusText.className = "img-status-msg" + (cls ? ` ${cls}` : "");
  }

  function setImageLoading(loading) {
    state.isGeneratingImage = loading;
    els.resPortraitLoading.classList.toggle("hidden", !loading);
    [els.generateImgBtn, els.regenerateImgBtn, els.uploadImgBtn, els.restoreDefaultImgBtn].forEach((btn) => {
      if (btn) btn.disabled = loading;
    });
  }

  function hideCorsFallback() {
    if (els.corsFallbackBox) els.corsFallbackBox.classList.add("hidden");
  }

  async function handleExportPng(allowFallback) {
    if (!state.currentCharacter || !EXPORT) return;
    hideCorsFallback();
    showToast("Rendering Character Card PNG...");
    const savedImg = STORAGE.getCharacterImage(state.currentCharacter.id);
    const activeSrc = (savedImg && savedImg.url) || els.resPortraitImg.getAttribute("src") || IMG_GEN.DEFAULT_PLACEHOLDER;
    const fallbackSrc = (savedImg && savedImg.source === "upload" && savedImg.url)
      ? savedImg.url
      : IMG_GEN.DEFAULT_PLACEHOLDER;
    const srcToUse = allowFallback ? fallbackSrc : activeSrc;

    const res = await EXPORT.exportCardPng(state.currentCharacter, srcToUse, {
      allowFallback: Boolean(allowFallback),
      fallbackSrc,
    });
    if (res.ok) {
      showToast(res.usedFallback ? "Character Card PNG exported with fallback art!" : "Character Card PNG downloaded!");
    } else if (res.corsBlocked && els.corsFallbackBox) {
      els.corsFallbackMsg.textContent = res.message;
      els.corsFallbackBox.classList.remove("hidden");
      showToast("Remote AI portrait blocked by CORS — use fallback button.");
    } else {
      showToast(res.message || "Could not export Character Card PNG.");
    }
  }

  function applyPortraitRecord(record) {
    if (!record || !record.url) {
      els.resPortraitImg.src = IMG_GEN.DEFAULT_PLACEHOLDER;
      setImageBadge("PLACEHOLDER", "");
      els.resImgCaption.textContent = "Temporary placeholder — generate or upload artwork";
      return;
    }
    els.resPortraitImg.src = record.url;
    if (record.source === "ai") {
      setImageBadge("AI PORTRAIT", "is-ai");
      els.resImgCaption.textContent = record.caption || "Generated via Pollinations.ai (free tier)";
    } else if (record.source === "upload") {
      setImageBadge("UPLOADED", "is-upload");
      els.resImgCaption.textContent = record.caption || "Custom uploaded portrait (stored locally)";
    } else {
      setImageBadge("PLACEHOLDER", "");
      els.resImgCaption.textContent = "Temporary placeholder — generate or upload artwork";
    }
  }

  function renderPortraitState(character) {
    const prompt = IMG_GEN.buildPrompt(character);
    els.resPromptText.textContent = prompt;
    const savedImg = STORAGE.getCharacterImage(character.id);
    applyPortraitRecord(savedImg);
    setImageLoading(false);
    setImageStatus("", "");
  }

  async function handleGenerateImage(forceNewSeed) {
    const character = state.currentCharacter;
    if (!character) return;
    if (state.isGeneratingImage) {
      showToast("Portrait generation already in progress...");
      return;
    }
    hideCorsFallback();
    setImageLoading(true);
    setImageStatus("Requesting pixel-art portrait from free tier (Pollinations.ai)...", "");
    try {
      const result = await IMG_GEN.generateForCharacter(character, forceNewSeed);
      const record = {
        source: result.source,
        provider: result.provider,
        url: result.url,
        seed: result.seed,
        caption: `AI pixel portrait (seed #${result.seed})`,
      };
      character.imageSeed = result.seed;
      STORAGE.saveCharacterImage(character.id, record);
      STORAGE.saveLatestCharacter(character);
      applyPortraitRecord(record);
      setImageStatus("Pixel-art portrait generated!", "is-ok");
      showToast(forceNewSeed ? "New portrait generated!" : "Portrait generated!");
    } catch (err) {
      setImageStatus(err.message || "Generation failed. Try copying the prompt or uploading an image.", "is-error");
      showToast("AI portrait unavailable — fallback ready");
    } finally {
      setImageLoading(false);
    }
  }

  function renderResult(character) {
    if (!character) return;

    state.currentCharacter = character;
    renderPortraitState(character);

    els.resName.textContent = character.name || "Unknown";
    els.resCharId.textContent = character.id || "HRNG-000-0000";
    els.resAge.textContent = `${character.age || "--"} yrs`;
    els.resHeight.textContent = `${character.height || "--"} cm`;
    els.resOccupation.textContent = character.occupation || "--";
    els.resLifestyle.textContent = character.lifestyle || "Balanced";

    // Personality
    const pers = character.personality || { primary: "Cheerful", secondary: [], description: "" };
    els.resPrimaryPersonality.textContent = pers.primary;
    els.resSecondaryTraits.innerHTML = "";
    (pers.secondary || []).forEach((trait) => {
      const span = document.createElement("span");
      span.className = "badge badge-purple";
      span.textContent = trait;
      els.resSecondaryTraits.appendChild(span);
    });
    els.resPersonalityDesc.textContent = pers.description || "";

    const compat = character.compatibility || {
      total: 0,
      tier: "CURIOUS SPARK",
      description: "",
      sharedInterests: [],
      sharedHobbies: [],
      personalitySummary: "",
      breakdown: [],
    };
    els.resInteractionSummary.textContent = compat.personalitySummary || "";

    // Background & Why she's looking for a BF
    els.resBackground.textContent = character.background || "";
    els.resBfReason.textContent = character.bfReason || "Wants someone warm and genuine to share everyday moments with.";
    const savedProfile = STORAGE.getProfile();
    const myReason = savedProfile
      ? (savedProfile.reason === "Other" ? savedProfile.reasonNote : savedProfile.reason)
      : "";
    els.resUserReasonHint.textContent = myReason ? `Your reason: "${myReason}"` : "";

    // Interests
    const sharedIntSet = new Set(compat.sharedInterests || []);
    els.resInterests.innerHTML = "";
    (character.interests || []).forEach((interest) => {
      const span = document.createElement("span");
      span.className = sharedIntSet.has(interest) ? "badge badge-shared" : "badge";
      span.textContent = sharedIntSet.has(interest) ? `★ ${interest}` : interest;
      els.resInterests.appendChild(span);
    });
    els.resSharedInterestsHint.textContent = sharedIntSet.size > 0
      ? `★ Shared interests: ${compat.sharedInterests.join(", ")}`
      : "No direct shared interests—fresh topics to explore!";

    // Hobbies
    const sharedHobSet = new Set(compat.sharedHobbies || []);
    els.resHobbies.innerHTML = "";
    (character.hobbies || []).forEach((hobby) => {
      const span = document.createElement("span");
      span.className = sharedHobSet.has(hobby) ? "badge badge-shared" : "badge";
      span.textContent = sharedHobSet.has(hobby) ? `★ ${hobby}` : hobby;
      els.resHobbies.appendChild(span);
    });
    els.resSharedHobbiesHint.textContent = sharedHobSet.size > 0
      ? `★ Shared hobbies: ${compat.sharedHobbies.join(", ")}`
      : "Different hobbies—plenty of new things to try together!";

    // Favourite Things (categorized)
    const fav = character.favouriteThings || {};
    const favItems = [
      { label: "FOOD", value: fav.food || "--" },
      { label: "ACTIVITY", value: fav.activity || "--" },
      { label: "ENTERTAINMENT", value: fav.entertainment || "--" },
      { label: "LIFESTYLE", value: fav.lifestyle || character.lifestyle || "--" },
    ];
    els.resFavourites.innerHTML = "";
    favItems.forEach((item) => {
      const div = document.createElement("div");
      div.className = "summary-item";
      const k = document.createElement("span");
      k.className = "summary-k";
      k.textContent = item.label;
      const v = document.createElement("span");
      v.className = "summary-v";
      v.textContent = item.value;
      div.appendChild(k);
      div.appendChild(v);
      els.resFavourites.appendChild(div);
    });

    // Compatibility Box (with smooth count-up reveal)
    const targetScore = Number(compat.total) || 0;
    els.resCompatTier.textContent = compat.tier;
    els.resCompatDesc.textContent = compat.description || "";
    els.resCompatFill.style.width = "0%";
    animateScoreCounter(els.resCompatScore, targetScore);
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        els.resCompatFill.style.width = `${targetScore}%`;
      }, 40);
    });

    els.resCompatBreakdown.innerHTML = "";
    (compat.breakdown || []).forEach((row) => {
      const div = document.createElement("div");
      div.className = "compat-row";
      div.innerHTML = `<span>${row.label}</span><span>${row.score} / ${row.max}</span>`;
      els.resCompatBreakdown.appendChild(div);
    });
  }

  function animateScoreCounter(el, target) {
    const prefersReduced =
      window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced || target <= 0) {
      el.textContent = `${target}%`;
      return;
    }
    const duration = 520;
    const startTime = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(target * eased)}%`;
      if (progress < 1) {
        window.requestAnimationFrame(tick);
      } else {
        el.textContent = `${target}%`;
      }
    };
    window.requestAnimationFrame(tick);
  }

  function formatDate(iso) {
    try {
      const d = new Date(iso);
      return d.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
    } catch (_err) {
      return "";
    }
  }

  function renderHistoryModal() {
    const history = STORAGE.getHistory();
    els.historyList.innerHTML = "";

    if (!history.length) {
      const empty = document.createElement("div");
      empty.className = "history-empty";
      empty.textContent = "No generated characters yet. Generate a match to save it here!";
      els.historyList.appendChild(empty);
      return;
    }

    history.forEach((entry) => {
      const btn = document.createElement("button");
      btn.type = "button";
      const isCurrent = state.currentCharacter && state.currentCharacter.id === entry.id;
      btn.className = isCurrent ? "history-item is-current" : "history-item";
      const score = entry.compatibilityScore != null ? `${entry.compatibilityScore}%` : "--";
      const dateStr = formatDate(entry.generatedAt);

      const safeName = document.createElement("div");
      safeName.className = "history-name";
      safeName.textContent = entry.name || "Unknown";
      if (isCurrent) {
        const tag = document.createElement("span");
        tag.className = "history-current-tag";
        tag.textContent = "CURRENT";
        safeName.appendChild(tag);
      }

      const meta = document.createElement("div");
      meta.className = "history-meta";
      meta.textContent = `${entry.id || ""} · ${dateStr}`;

      const left = document.createElement("div");
      left.appendChild(safeName);
      left.appendChild(meta);

      const right = document.createElement("div");
      right.className = "history-score";
      right.textContent = score;

      btn.appendChild(left);
      btn.appendChild(right);

      btn.addEventListener("click", () => {
        if (entry.character) {
          state.currentCharacter = entry.character;
          STORAGE.saveLatestCharacter(entry.character);
          renderResult(entry.character);
          closeHistoryModal();
          els["view-landing"].classList.remove("view-active");
          els["view-profile"].classList.remove("view-active");
          els["view-generating"].classList.remove("view-active");
          els["view-result"].classList.add("view-active");
          state.currentView = "result";
          updateStepNav("result");
        }
      });
      els.historyList.appendChild(btn);
    });
  }

  function openHistoryModal() {
    renderHistoryModal();
    els.historyModal.classList.remove("hidden");
  }

  function closeHistoryModal() {
    els.historyModal.classList.add("hidden");
  }

  function bindEvents() {
    els.brandHomeBtn.addEventListener("click", () => switchView("landing"));

    els.toggleScanlinesBtn.addEventListener("click", () => {
      const prefs = STORAGE.getPreferences();
      prefs.scanlines = prefs.scanlines === false;
      STORAGE.savePreferences(prefs);
      applyPreferences();
    });

    els.openHistoryBtn.addEventListener("click", openHistoryModal);
    els.closeHistoryBtn.addEventListener("click", closeHistoryModal);
    els.historyModal.addEventListener("click", (e) => {
      if (e.target === els.historyModal) closeHistoryModal();
    });
    els.clearHistoryBtn.addEventListener("click", () => {
      if (!STORAGE.getHistory().length) return;
      STORAGE.clearHistory();
      renderHistoryModal();
      updateHistoryUI();
      showToast("Generation history cleared");
    });

    els.stepBtns.forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.navView));
    });

    els.startGeneratingBtn.addEventListener("click", () => switchView("profile"));

    els.viewLastMatchBtn.addEventListener("click", () => {
      const latest = STORAGE.getLatestCharacter();
      if (latest) {
        state.currentCharacter = latest;
        switchView("result");
      }
    });

    els.addHobbyBtn.addEventListener("click", () => {
      addHobby(els.hobbyInput.value);
      els.hobbyInput.value = "";
      els.hobbyInput.focus();
    });

    els.hobbyInput.addEventListener("keydown", (e) => {
      if (e.key === "Enter") {
        e.preventDefault();
        addHobby(els.hobbyInput.value);
        els.hobbyInput.value = "";
      }
    });

    [els.userName, els.userAge, els.userOccupation, els.userHeight, els.userWeight, els.userLifestyle, els.userReason, els.userReasonNote].forEach((input) => {
      if (!input) return;
      input.addEventListener("input", markProfileUnsaved);
      input.addEventListener("change", markProfileUnsaved);
    });

    if (els.userReason) {
      els.userReason.addEventListener("change", toggleReasonNoteVisibility);
    }

    els.saveProfileOnlyBtn.addEventListener("click", () => {
      const profile = readProfileFromForm();
      if (!validateProfile(profile)) {
        showToast("Please fix the highlighted fields");
        return;
      }
      STORAGE.saveProfile(profile);
      markProfileSaved();
      showToast("Profile saved locally");
    });

    els.resetProfileBtn.addEventListener("click", () => {
      populateForm(null);
      showToast("Form reset (saved profile unchanged)");
    });

    els.clearAllDataBtn.addEventListener("click", () => {
      const ok = window.confirm("Clear your locally saved profile data?");
      if (!ok) return;
      STORAGE.clearProfile();
      populateForm(null);
      showToast("Stored profile cleared");
    });

    els.profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const profile = readProfileFromForm();
      if (!validateProfile(profile)) {
        showToast("Please complete all required fields");
        return;
      }
      STORAGE.saveProfile(profile);
      markProfileSaved();
      runGenerationSequence(profile);
    });

    els.generateAgainBtn.addEventListener("click", () => {
      const profile = STORAGE.getProfile() || readProfileFromForm();
      if (!validateProfile(profile)) {
        switchView("profile");
        showToast("Please complete your profile first");
        return;
      }
      runGenerationSequence(profile);
    });

    els.backToProfileBtn.addEventListener("click", () => switchView("profile"));
    if (els.exportPngBtn) els.exportPngBtn.addEventListener("click", () => handleExportPng(false));
    if (els.exportFallbackPngBtn) els.exportFallbackPngBtn.addEventListener("click", () => handleExportPng(true));
    if (els.dismissCorsBtn) els.dismissCorsBtn.addEventListener("click", hideCorsFallback);
    if (els.printPdfBtn) els.printPdfBtn.addEventListener("click", () => EXPORT && EXPORT.printPdf());

    // v1.1.0 Image management controls (never regenerate character stats/personality)
    els.resPortraitImg.addEventListener("error", () => {
      if (els.resPortraitImg.getAttribute("src") !== IMG_GEN.DEFAULT_PLACEHOLDER) {
        els.resPortraitImg.src = IMG_GEN.DEFAULT_PLACEHOLDER;
        setImageBadge("PLACEHOLDER", "");
        setImageStatus("Saved image unavailable — restored default placeholder.", "is-error");
      }
    });

    els.generateImgBtn.addEventListener("click", () => handleGenerateImage(false));
    els.regenerateImgBtn.addEventListener("click", () => handleGenerateImage(true));

    els.uploadImgBtn.addEventListener("click", () => {
      els.uploadImgInput.value = "";
      els.uploadImgInput.click();
    });

    els.uploadImgInput.addEventListener("change", async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file || !state.currentCharacter) return;
      setImageLoading(true);
      setImageStatus("Compressing & saving uploaded image...", "");
      try {
        const dataUrl = await IMG_GEN.compressImageFile(file, 480, 0.78);
        const charId = state.currentCharacter.id;
        const record = {
          source: "upload",
          url: dataUrl,
          caption: "Custom uploaded portrait (compressed locally)",
        };
        STORAGE.saveCharacterImage(charId, record);
        applyPortraitRecord(record);
        setImageStatus("Uploaded image saved locally!", "is-ok");
        showToast("Custom portrait uploaded");
      } catch (err) {
        setImageStatus(err.message || "Upload failed.", "is-error");
        showToast("Image upload failed");
      } finally {
        setImageLoading(false);
      }
    });

    els.restoreDefaultImgBtn.addEventListener("click", () => {
      if (!state.currentCharacter) return;
      STORAGE.removeCharacterImage(state.currentCharacter.id);
      applyPortraitRecord(null);
      setImageStatus("Default placeholder restored.", "is-ok");
      showToast("Restored default placeholder");
    });

    els.copyPromptBtn.addEventListener("click", async () => {
      const text = (els.resPromptText.textContent || "").trim();
      if (!text) {
        showToast("No prompt available yet");
        return;
      }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          await navigator.clipboard.writeText(text);
        } else {
          throw new Error("Clipboard API unavailable");
        }
        showToast("Pixel-art prompt copied!");
      } catch (_err) {
        // Fallback for older browsers or non-HTTPS origins
        try {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          document.execCommand("copy");
          document.body.removeChild(ta);
          showToast("Pixel-art prompt copied!");
        } catch (_e2) {
          showToast("Select and copy the prompt manually");
        }
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !els.historyModal.classList.contains("hidden")) {
        closeHistoryModal();
      }
    });
  }

  async function init() {
    cacheElements();
    applyPreferences();
    await loadAllDatasets();
    populateForm(STORAGE.getProfile());
    updateHistoryUI();
    bindEvents();
    updateStepNav("landing");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
