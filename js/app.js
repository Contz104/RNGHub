/**
 * HER RNG — Phase 1 Application Controller
 * Foundation, Navigation & User Profile System (No RNG Engine Yet)
 * Developer: CONTZ | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  const STORAGE = window.HerRngStorage;

  // Embedded fallback used only if fetch('data/config.json') is blocked (e.g. file://)
  const FALLBACK_CONFIG = {
    userPersonalities: [
      "Introvert", "Extrovert", "Ambivert", "Quiet",
      "Funny", "Serious", "Creative", "Analytical",
    ],
    interests: [
      "Gaming", "Programming", "Anime", "Music", "Reading",
      "Sports", "Technology", "Travelling", "Art",
    ],
    suggestedHobbies: [
      "Gaming", "Coding", "Drawing", "Reading", "Coffee Hunting",
      "Music", "Gym", "Photography", "Cooking", "Writing",
    ],
  };

  const state = {
    config: FALLBACK_CONFIG,
    selectedPersonalities: [],
    selectedInterests: [],
    hobbies: [],
    currentView: "landing",
    toastTimer: null,
  };

  const els = {};

  function cacheElements() {
    const ids = [
      "scanlineOverlay", "brandHomeBtn", "toggleScanlinesBtn",
      "view-landing", "view-profile", "view-generating", "view-result",
      "startGeneratingBtn",
      "profileForm", "profileSavedBadge",
      "userName", "userAge", "userOccupation", "userHeight", "userWeight", "userLifestyle",
      "err-name", "err-age", "err-occupation", "err-height", "err-weight", "err-personalities", "err-interests",
      "personalityChips", "personalityCount", "interestChips", "interestCount",
      "hobbyInput", "addHobbyBtn", "selectedHobbies", "quickHobbies",
      "confirmProfileBtn", "saveProfileOnlyBtn", "resetProfileBtn", "clearAllDataBtn",
      "genSummaryName", "genSummaryPersonality", "goToResultPlaceholderBtn", "genBackToProfileBtn",
      "savedProfileSummary", "resProfilePersonalities", "resProfileInterests", "resProfileHobbies",
      "resultBackToProfileBtn", "resultBackToLandingBtn",
      "toast",
    ];
    ids.forEach((id) => {
      els[id] = document.getElementById(id);
    });
    els.stepBtns = Array.from(document.querySelectorAll(".step-btn"));
  }

  async function loadConfig() {
    try {
      const response = await fetch("data/config.json", { cache: "no-store" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data && Array.isArray(data.userPersonalities) && Array.isArray(data.interests)) {
        state.config = data;
      }
    } catch (_err) {
      state.config = FALLBACK_CONFIG;
    }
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

  function switchView(viewName) {
    const map = {
      landing: els["view-landing"],
      profile: els["view-profile"],
      generating: els["view-generating"],
      result: els["view-result"],
    };

    if ((viewName === "generating" || viewName === "result") && !STORAGE.getProfile()) {
      showToast("Please complete and save your profile first");
      viewName = "profile";
    }

    if (viewName === "generating") {
      populateGenerationPlaceholder();
    } else if (viewName === "result") {
      populateResultPlaceholder();
    }

    Object.values(map).forEach((section) => {
      if (section) section.classList.remove("view-active");
    });
    if (map[viewName]) {
      map[viewName].classList.add("view-active");
    }
    state.currentView = viewName;
    updateStepNav(viewName);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function applyPreferences() {
    const prefs = STORAGE.getPreferences();
    const scanlinesOn = prefs.scanlines !== false;
    els.scanlineOverlay.classList.toggle("is-off", !scanlinesOn);
    els.toggleScanlinesBtn.textContent = scanlinesOn ? "CRT: ON" : "CRT: OFF";
    els.toggleScanlinesBtn.setAttribute("aria-pressed", String(scanlinesOn));
  }

  function renderProfileChips() {
    const { userPersonalities, interests, suggestedHobbies } = state.config;

    els.personalityChips.innerHTML = "";
    userPersonalities.forEach((trait) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "select-chip";
      btn.textContent = trait;
      btn.dataset.value = trait;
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
      btn.dataset.value = interest;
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
    const parseNum = (val) => {
      const trimmed = String(val || "").trim();
      return trimmed === "" ? "" : Number(trimmed);
    };

    return {
      name: els.userName.value.trim(),
      age: parseNum(els.userAge.value),
      occupation: els.userOccupation.value.trim(),
      height: parseNum(els.userHeight.value),
      weight: parseNum(els.userWeight.value),
      lifestyle: els.userLifestyle.value || "Balanced",
      personalities: state.selectedPersonalities.slice(),
      interests: state.selectedInterests.slice(),
      hobbies: state.hobbies.slice(),
      updatedAt: new Date().toISOString(),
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

  function populateGenerationPlaceholder() {
    const profile = STORAGE.getProfile();
    if (!profile) return;
    els.genSummaryName.textContent = profile.name || "--";
    els.genSummaryPersonality.textContent = (profile.personalities || []).join(", ") || "--";
  }

  function populateResultPlaceholder() {
    const profile = STORAGE.getProfile();
    if (!profile) return;

    const fields = [
      { label: "NAME", value: profile.name },
      { label: "AGE", value: `${profile.age} yrs` },
      { label: "OCCUPATION", value: profile.occupation },
      { label: "LIFESTYLE", value: profile.lifestyle || "Balanced" },
      { label: "HEIGHT (INFO ONLY)", value: `${profile.height} cm` },
      { label: "WEIGHT (INFO ONLY)", value: `${profile.weight} kg` },
    ];

    els.savedProfileSummary.innerHTML = "";
    fields.forEach((f) => {
      const div = document.createElement("div");
      div.className = "summary-item";
      const k = document.createElement("span");
      k.className = "summary-k";
      k.textContent = f.label;
      const v = document.createElement("span");
      v.className = "summary-v";
      v.textContent = f.value;
      div.appendChild(k);
      div.appendChild(v);
      els.savedProfileSummary.appendChild(div);
    });

    const renderBadges = (container, items, cls, emptyText) => {
      container.innerHTML = "";
      if (!items || !items.length) {
        const span = document.createElement("span");
        span.className = "badge";
        span.textContent = emptyText;
        container.appendChild(span);
        return;
      }
      items.forEach((item) => {
        const span = document.createElement("span");
        span.className = cls;
        span.textContent = item;
        container.appendChild(span);
      });
    };

    renderBadges(els.resProfilePersonalities, profile.personalities, "badge badge-gold", "None");
    renderBadges(els.resProfileInterests, profile.interests, "badge badge-purple", "None");
    renderBadges(els.resProfileHobbies, profile.hobbies, "badge", "None added yet");
  }

  function bindEvents() {
    els.brandHomeBtn.addEventListener("click", () => switchView("landing"));

    els.toggleScanlinesBtn.addEventListener("click", () => {
      const prefs = STORAGE.getPreferences();
      prefs.scanlines = prefs.scanlines === false;
      STORAGE.savePreferences(prefs);
      applyPreferences();
    });

    els.stepBtns.forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.navView));
    });

    els.startGeneratingBtn.addEventListener("click", () => switchView("profile"));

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

    [els.userName, els.userAge, els.userOccupation, els.userHeight, els.userWeight, els.userLifestyle].forEach((input) => {
      input.addEventListener("input", markProfileUnsaved);
      input.addEventListener("change", markProfileUnsaved);
    });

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
      showToast("Profile saved! Moving to Generation Placeholder");
      switchView("generating");
    });

    els.goToResultPlaceholderBtn.addEventListener("click", () => switchView("result"));
    els.genBackToProfileBtn.addEventListener("click", () => switchView("profile"));
    els.resultBackToProfileBtn.addEventListener("click", () => switchView("profile"));
    els.resultBackToLandingBtn.addEventListener("click", () => switchView("landing"));
  }

  async function init() {
    cacheElements();
    applyPreferences();
    await loadConfig();
    populateForm(STORAGE.getProfile());
    bindEvents();
    updateStepNav("landing");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
