/**
 * HER RNG — Main Application Controller
 * Developer: CONTZ | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const STORAGE = window.HerRngStorage;
  const ENGINE = window.HerRngEngine;

  // Embedded fallback only used if local JSON fetch is blocked (e.g. file:// protocol)
  const FALLBACK_DATASETS = {
    config: {
      userPersonalities: ["Introvert", "Extrovert", "Ambivert", "Quiet", "Funny", "Serious", "Creative", "Analytical"],
      interests: ["Gaming", "Programming", "Anime", "Music", "Reading", "Sports", "Technology", "Travelling", "Art"],
      suggestedHobbies: ["Gaming", "Coding", "Drawing", "Reading", "Coffee Hunting", "Music", "Gym", "Photography", "Cooking", "Writing"],
    },
    names: {
      firstNames: ["Aiko", "Hana", "Mei", "Sora", "Yuna", "Nadia", "Aira", "Luna", "Mina", "Elena", "Chloe", "Kira", "Rin", "Maya", "Clara", "Amira", "Zara", "Noor"],
      lastNames: ["Takahashi", "Sato", "Tanaka", "Rahman", "Aziz", "Lin", "Chen", "Park", "Kim", "Vance", "Mercer", "Hayes", "Keller", "Rivers"],
    },
    occupations: {
      occupations: ["Indie Game Artist", "Computer Science Student", "Bookshop Barista", "Freelance Illustrator", "Junior Frontend Developer", "Graphic Designer", "Music Producer", "Bakery Owner", "Digital Animator", "UI/UX Designer"],
    },
    personalities: {
      personalities: [
        { id: "Cheerful", label: "Cheerful", description: "Happy and energetic. Brings warmth and upbeat energy to everyday moments.", synergy: ["Extrovert", "Ambivert", "Funny", "Quiet", "Introvert"] },
        { id: "Shy", label: "Shy", description: "Quiet and reserved. Takes a little time to open up, then becomes deeply loyal and thoughtful.", synergy: ["Introvert", "Quiet", "Creative", "Ambivert"] },
        { id: "Calm", label: "Calm", description: "Relaxed and peaceful. Enjoys slow evenings, steady conversations, and unhurried routines.", synergy: ["Introvert", "Quiet", "Serious", "Analytical", "Ambivert"] },
        { id: "Intelligent", label: "Intelligent", description: "Analytical and curious. Loves diving into rabbit holes, trivia, and late-night problem solving.", synergy: ["Analytical", "Serious", "Introvert", "Creative", "Ambivert"] },
        { id: "Playful", label: "Playful", description: "Enjoys joking and having fun. Turns ordinary errands into mini-adventures and inside jokes.", synergy: ["Funny", "Extrovert", "Ambivert", "Creative"] },
        { id: "Independent", label: "Independent", description: "Self-reliant and confident. Appreciates personal space and admires people with their own goals.", synergy: ["Serious", "Analytical", "Ambivert", "Introvert"] },
        { id: "Creative", label: "Creative", description: "Imaginative and artistic. Always sketching, crafting, or dreaming up new stories and playlists.", synergy: ["Creative", "Quiet", "Introvert", "Ambivert", "Funny"] },
        { id: "Adventurous", label: "Adventurous", description: "Enjoys exploring new experiences. Always has a list of hidden cafés, trails, and weekend trips.", synergy: ["Extrovert", "Ambivert", "Funny", "Creative"] },
        { id: "Mysterious", label: "Mysterious", description: "Quiet and unpredictable. Keeps a small journal of odd thoughts and surprises you when least expected.", synergy: ["Quiet", "Introvert", "Analytical", "Creative"] },
        { id: "Social", label: "Social", description: "Friendly and outgoing. Remembers everyone's favourite drink and effortlessly connects people.", synergy: ["Extrovert", "Ambivert", "Funny", "Creative"] },
      ],
      secondaryTraits: ["Loyal", "Witty", "Curious", "Gentle", "Spontaneous", "Observant", "Encouraging", "Daydreamer", "Resourceful", "Optimistic", "Thoughtful", "Patient", "Passionate", "Night Owl", "Empathetic"],
    },
    traits: {
      interests: ["Gaming", "Programming", "Anime", "Music", "Reading", "Sports", "Technology", "Travelling", "Art"],
      hobbiesByInterest: {
        Gaming: ["Co-op RPGs", "Retro arcade runs", "Indie puzzle games"],
        Programming: ["Weekend game jams", "Tinkering with side projects", "Open-source UI themes"],
        Anime: ["Rewatching classic slice-of-life", "Collecting vinyl soundtracks", "Drawing fan concepts"],
        Music: ["Making late-night playlists", "Practicing acoustic guitar", "Attending small indie gigs"],
        Reading: ["Annotating mystery novels", "Visiting secondhand bookshops", "Late-night sci-fi chapters"],
        Sports: ["Evening badminton", "Scenic cycling", "Morning jogs"],
        Technology: ["Customizing desk setups", "Exploring retro handhelds", "Soldering small kits"],
        Travelling: ["Collecting train tickets", "Hunting hidden street food", "Weekend coastal drives"],
        Art: ["Watercolor postcards", "Sketching café regulars", "Pixel-art doodling"],
      },
      extraHobbies: ["Brewing pour-over coffee", "Stargazing from rooftops", "Baking cinnamon rolls", "Taking film photographs", "Board game nights"],
      favouriteThings: ["Rainy afternoons with a warm mug", "Golden-hour walks with headphones on", "Freshly opened sketchbooks", "Retro chiptune soundtracks", "Clean desk setups with soft purple lighting", "Stargazing away from city lights"],
      favouriteActivities: ["Sharing headphones on a late bus ride", "Playing couch co-op until midnight", "Exploring a night market with no plan", "Having quiet parallel-work café sessions"],
      lifestyles: [
        { id: "Night Owl", label: "Night Owl", compatibleWith: ["Night Owl", "Balanced", "Spontaneous"] },
        { id: "Early Bird", label: "Early Bird", compatibleWith: ["Early Bird", "Balanced"] },
        { id: "Balanced", label: "Balanced", compatibleWith: ["Balanced", "Night Owl", "Early Bird", "Cozy Homebody", "Spontaneous"] },
        { id: "Cozy Homebody", label: "Cozy Homebody", compatibleWith: ["Cozy Homebody", "Balanced", "Night Owl"] },
        { id: "Spontaneous", label: "Spontaneous", compatibleWith: ["Spontaneous", "Balanced", "Night Owl"] },
      ],
      backgrounds: [
        "Grew up above a small corner bookshop and learned to appreciate quiet stories, dusty records, and rainy-day conversations.",
        "Moved to the city to pursue creative projects and now splits her time between cafés, late-night playlists, and half-finished notebooks.",
        "Started out tinkering with old handheld consoles and never quite outgrew the thrill of figuring out how things tick.",
      ],
    },
  };

  const state = {
    datasets: null,
    selectedPersonalities: [],
    selectedInterests: [],
    hobbies: [],
    currentCharacter: null,
    isGenerating: false,
    toastTimer: null,
  };

  const els = {};

  function cacheElements() {
    const ids = [
      "scanlineOverlay", "brandHomeBtn", "toggleScanlinesBtn", "openHistoryBtn", "historyCount",
      "view-landing", "view-profile", "view-generating", "view-result",
      "startGeneratingBtn", "viewLastMatchBtn",
      "profileForm", "profileSavedBadge",
      "userName", "userAge", "userOccupation", "userHeight", "userWeight", "userLifestyle",
      "err-name", "err-age", "err-occupation", "err-height", "err-weight", "err-personalities", "err-interests",
      "personalityChips", "personalityCount", "interestChips", "interestCount",
      "hobbyInput", "addHobbyBtn", "selectedHobbies", "quickHobbies",
      "confirmProfileBtn", "saveProfileOnlyBtn", "resetProfileBtn", "clearAllDataBtn",
      "cycleName", "cycleOccupation", "cyclePersonality", "cycleInterest",
      "genProgressBar", "genProgressFill", "genStatusText",
      "resName", "resRollId", "resAge", "resHeight", "resOccupation", "resLifestyle",
      "resCompatScore", "resCompatFill", "resCompatTier", "resCompatBreakdown",
      "resPrimaryPersonality", "resSecondaryTraits", "resPersonalityDesc",
      "resBackground", "resInterests", "resSharedHint", "resHobbies", "resFavourites",
      "generateAgainBtn", "backToProfileBtn",
      "historyModal", "closeHistoryBtn", "historyList", "clearHistoryBtn",
      "toast",
    ];
    ids.forEach((id) => {
      els[id] = document.getElementById(id);
    });
  }

  async function loadJson(path, fallback) {
    try {
      const response = await fetch(path, { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      return await response.json();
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

  function switchView(viewName) {
    const map = {
      landing: els["view-landing"],
      profile: els["view-profile"],
      generating: els["view-generating"],
      result: els["view-result"],
    };
    Object.values(map).forEach((section) => {
      if (section) section.classList.remove("view-active");
    });
    if (map[viewName]) {
      map[viewName].classList.add("view-active");
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function applyPreferences() {
    const prefs = STORAGE.getPreferences();
    const scanlinesOn = prefs.scanlines !== false;
    els.scanlineOverlay.classList.toggle("is-off", !scanlinesOn);
    els.toggleScanlinesBtn.textContent = scanlinesOn ? "CRT: ON" : "CRT: OFF";
    els.toggleScanlinesBtn.setAttribute("aria-pressed", String(scanlinesOn));
  }

  function updateHistoryBadge() {
    const history = STORAGE.getHistory();
    els.historyCount.textContent = String(history.length);
    const latest = STORAGE.getLatestCharacter();
    els.viewLastMatchBtn.classList.toggle("hidden", !latest);
  }

  function renderProfileChips() {
    const { config } = state.datasets;

    // Personalities
    els.personalityChips.innerHTML = "";
    config.userPersonalities.forEach((trait) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "select-chip";
      btn.textContent = trait;
      btn.dataset.value = trait;
      btn.setAttribute("aria-pressed", String(state.selectedPersonalities.includes(trait)));
      if (state.selectedPersonalities.includes(trait)) {
        btn.classList.add("is-selected");
      }
      btn.addEventListener("click", () => togglePersonality(trait, btn));
      els.personalityChips.appendChild(btn);
    });
    els.personalityCount.textContent = String(state.selectedPersonalities.length);

    // Interests
    els.interestChips.innerHTML = "";
    config.interests.forEach((interest) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "select-chip";
      btn.textContent = interest;
      btn.dataset.value = interest;
      btn.setAttribute("aria-pressed", String(state.selectedInterests.includes(interest)));
      if (state.selectedInterests.includes(interest)) {
        btn.classList.add("is-selected");
      }
      btn.addEventListener("click", () => toggleInterest(interest, btn));
      els.interestChips.appendChild(btn);
    });
    els.interestCount.textContent = String(state.selectedInterests.length);

    // Quick hobbies
    els.quickHobbies.innerHTML = '<span class="quick-label">Quick add:</span>';
    (config.suggestedHobbies || []).forEach((hobby) => {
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
    const exists = state.hobbies.some((h) => h.toLowerCase() === value.toLowerCase());
    if (exists) {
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
    return {
      name: els.userName.value.trim(),
      age: els.userAge.value.trim() ? Number(els.userAge.value.trim()) : "",
      occupation: els.userOccupation.value.trim(),
      height: els.userHeight.value.trim() ? Number(els.userHeight.value.trim()) : "",
      weight: els.userWeight.value.trim() ? Number(els.userWeight.value.trim()) : "",
      lifestyle: els.userLifestyle.value || "Balanced",
      personalities: state.selectedPersonalities.slice(),
      interests: state.selectedInterests.slice(),
      hobbies: state.hobbies.slice(),
    };
  }

  function populateForm(profile) {
    if (!profile) {
      els.userName.value = "";
      els.userAge.value = "";
      els.userOccupation.value = "";
      els.userHeight.value = "";
      els.userWeight.value = "";
      els.userLifestyle.value = "Balanced";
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
    ["name", "age", "occupation", "height", "weight", "personalities", "interests"].forEach((key) => {
      if (els[`err-${key}`]) els[`err-${key}`].textContent = "";
    });
  }

  function validateProfile(profile) {
    clearErrors();
    let valid = true;

    if (!profile.name || profile.name.length < 2) {
      els["err-name"].textContent = "Please enter your name (at least 2 characters).";
      valid = false;
    }

    if (profile.age === "" || Number.isNaN(profile.age) || profile.age < 16 || profile.age > 99) {
      els["err-age"].textContent = "Please enter a valid age between 16 and 99.";
      valid = false;
    }

    if (!profile.occupation) {
      els["err-occupation"].textContent = "Please enter your occupation or study status.";
      valid = false;
    }

    if (profile.height !== "" && (Number.isNaN(profile.height) || profile.height < 100 || profile.height > 240)) {
      els["err-height"].textContent = "Height should be between 100 and 240 cm.";
      valid = false;
    }

    if (profile.weight !== "" && (Number.isNaN(profile.weight) || profile.weight < 30 || profile.weight > 250)) {
      els["err-weight"].textContent = "Weight should be between 30 and 250 kg.";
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

    switchView("generating");

    const { names, occupations, personalities, traits } = state.datasets;
    const statusMessages = [
      "Reading local player profile...",
      "Blending shared interests & hobbies...",
      "Rolling random character traits...",
      "Calculating fictional compatibility...",
      "Finalizing character sheet...",
    ];

    let step = 0;
    const totalSteps = 20;
    const intervalMs = 95;

    els.genProgressFill.style.width = "0%";
    els.genProgressBar.setAttribute("aria-valuenow", "0");

    const timer = window.setInterval(() => {
      step += 1;
      const randFirst = names.firstNames[Math.floor(Math.random() * names.firstNames.length)];
      const randLast = names.lastNames[Math.floor(Math.random() * names.lastNames.length)];
      const randOcc = occupations.occupations[Math.floor(Math.random() * occupations.occupations.length)];
      const randPers = personalities.personalities[Math.floor(Math.random() * personalities.personalities.length)];
      const randInt = traits.interests[Math.floor(Math.random() * traits.interests.length)];

      els.cycleName.textContent = `${randFirst} ${randLast}`;
      els.cycleOccupation.textContent = randOcc;
      els.cyclePersonality.textContent = randPers.label;
      els.cycleInterest.textContent = randInt;

      const pct = Math.min(100, Math.round((step / totalSteps) * 100));
      els.genProgressFill.style.width = `${pct}%`;
      els.genProgressBar.setAttribute("aria-valuenow", String(pct));

      const msgIdx = Math.min(statusMessages.length - 1, Math.floor((step / totalSteps) * statusMessages.length));
      els.genStatusText.textContent = statusMessages[msgIdx];

      if (step >= totalSteps) {
        window.clearInterval(timer);

        const rollNumber = STORAGE.getNextRollNumber();
        const history = STORAGE.getHistory();
        const character = ENGINE.generateCharacter(profile, state.datasets, history, rollNumber);

        state.currentCharacter = character;
        STORAGE.saveLatestCharacter(character);
        STORAGE.pushHistory(character);
        updateHistoryBadge();

        // Snap cycle readout to final values briefly before reveal
        els.cycleName.textContent = character.name;
        els.cycleOccupation.textContent = character.occupation;
        els.cyclePersonality.textContent = character.personality.primary;
        els.cycleInterest.textContent = character.interests[0] || "Random";
        els.genStatusText.textContent = "Match generated!";

        window.setTimeout(() => {
          renderResult(character);
          switchView("result");
          state.isGenerating = false;
        }, 280);
      }
    }, intervalMs);
  }

  function renderResult(character) {
    if (!character) return;

    els.resName.textContent = character.name;
    els.resRollId.textContent = `ROLL #${String(character.rollNumber || 1).padStart(3, "0")}`;
    els.resAge.textContent = `${character.age} yrs`;
    els.resHeight.textContent = `${character.height} cm`;
    els.resOccupation.textContent = character.occupation;
    els.resLifestyle.textContent = character.lifestyle || "Balanced";

    // Personality
    els.resPrimaryPersonality.textContent = character.personality.primary;
    els.resSecondaryTraits.innerHTML = "";
    (character.personality.secondary || []).forEach((trait) => {
      const span = document.createElement("span");
      span.className = "badge badge-purple";
      span.textContent = trait;
      els.resSecondaryTraits.appendChild(span);
    });
    els.resPersonalityDesc.textContent = character.personality.description;

    // Background
    els.resBackground.textContent = character.background;

    // Interests (highlight shared ones with user profile)
    const sharedSet = new Set(
      (character.compatibility && character.compatibility.sharedInterests) || []
    );
    els.resInterests.innerHTML = "";
    (character.interests || []).forEach((interest) => {
      const span = document.createElement("span");
      span.className = sharedSet.has(interest) ? "badge badge-shared" : "badge";
      span.textContent = sharedSet.has(interest) ? `★ ${interest}` : interest;
      els.resInterests.appendChild(span);
    });

    if (sharedSet.size > 0) {
      els.resSharedHint.textContent = `★ ${sharedSet.size} shared interest${sharedSet.size > 1 ? "s" : ""} with your profile`;
    } else {
      els.resSharedHint.textContent = "A completely fresh set of interests to discover!";
    }

    // Hobbies
    els.resHobbies.innerHTML = "";
    (character.hobbies || []).forEach((hobby) => {
      const span = document.createElement("span");
      span.className = "badge";
      span.textContent = hobby;
      els.resHobbies.appendChild(span);
    });

    // Favourites
    els.resFavourites.innerHTML = "";
    (character.favourites || []).forEach((fav) => {
      const li = document.createElement("li");
      li.textContent = fav;
      els.resFavourites.appendChild(li);
    });

    // Compatibility
    const compat = character.compatibility || { total: 50, tier: "CURIOUS SPARK", breakdown: [] };
    els.resCompatScore.textContent = `${compat.total}%`;
    els.resCompatTier.textContent = compat.tier;
    els.resCompatFill.style.width = "0%";
    window.requestAnimationFrame(() => {
      window.setTimeout(() => {
        els.resCompatFill.style.width = `${compat.total}%`;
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

  function renderHistoryModal() {
    const history = STORAGE.getHistory();
    els.historyList.innerHTML = "";

    if (!history.length) {
      const empty = document.createElement("div");
      empty.className = "history-empty";
      empty.textContent = "No generated characters yet. Start rolling to fill your log!";
      els.historyList.appendChild(empty);
      return;
    }

    history.forEach((char) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "history-item";
      const score = char.compatibility ? `${char.compatibility.total}%` : "--";
      btn.innerHTML = `
        <div>
          <div class="history-name">${char.name}</div>
          <div class="history-meta">#${String(char.rollNumber || 1).padStart(3, "0")} · ${char.occupation} · ${char.personality ? char.personality.primary : ""}</div>
        </div>
        <div class="history-score">${score}</div>
      `;
      btn.addEventListener("click", () => {
        state.currentCharacter = char;
        STORAGE.saveLatestCharacter(char);
        renderResult(char);
        closeHistoryModal();
        switchView("result");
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
    // Top bar
    els.brandHomeBtn.addEventListener("click", () => switchView("landing"));

    els.toggleScanlinesBtn.addEventListener("click", () => {
      const prefs = STORAGE.getPreferences();
      const next = prefs.scanlines === false;
      prefs.scanlines = next;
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
      updateHistoryBadge();
      showToast("Generation history cleared");
    });

    // Landing actions
    els.startGeneratingBtn.addEventListener("click", () => {
      switchView("profile");
    });

    els.viewLastMatchBtn.addEventListener("click", () => {
      const latest = STORAGE.getLatestCharacter();
      if (latest) {
        state.currentCharacter = latest;
        renderResult(latest);
        switchView("result");
      }
    });

    // Hobby adding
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

    // Mark unsaved on edits
    [els.userName, els.userAge, els.userOccupation, els.userHeight, els.userWeight, els.userLifestyle].forEach((input) => {
      input.addEventListener("input", markProfileUnsaved);
      input.addEventListener("change", markProfileUnsaved);
    });

    // Save Profile only
    els.saveProfileOnlyBtn.addEventListener("click", () => {
      const profile = readProfileFromForm();
      if (!validateProfile(profile)) {
        showToast("Please fix highlighted fields");
        return;
      }
      STORAGE.saveProfile(profile);
      markProfileSaved();
      showToast("Profile saved locally");
    });

    // Reset Form
    els.resetProfileBtn.addEventListener("click", () => {
      populateForm(null);
      STORAGE.clearProfile();
      showToast("Profile form reset");
    });

    // Clear all stored data
    els.clearAllDataBtn.addEventListener("click", () => {
      const ok = window.confirm("Clear all locally saved profile data, latest character, and generation history?");
      if (!ok) return;
      STORAGE.clearAll();
      state.currentCharacter = null;
      populateForm(null);
      applyPreferences();
      updateHistoryBadge();
      showToast("All local data cleared");
    });

    // Profile submit -> Generate
    els.profileForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const profile = readProfileFromForm();
      if (!validateProfile(profile)) {
        showToast("Please complete required fields");
        return;
      }
      STORAGE.saveProfile(profile);
      markProfileSaved();
      runGenerationSequence(profile);
    });

    // Result actions
    els.generateAgainBtn.addEventListener("click", () => {
      const profile = STORAGE.getProfile() || readProfileFromForm();
      if (!validateProfile(profile)) {
        switchView("profile");
        showToast("Please complete your profile first");
        return;
      }
      runGenerationSequence(profile);
    });

    els.backToProfileBtn.addEventListener("click", () => {
      switchView("profile");
    });

    // Escape closes modal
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

    const savedProfile = STORAGE.getProfile();
    populateForm(savedProfile);
    updateHistoryBadge();
    bindEvents();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
