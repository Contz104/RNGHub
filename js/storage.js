/**
 * HER RNG — LocalStorage Data Management (Phase 2)
 * Stores profile, latest character, generation history, and preferences locally.
 * Handles storage errors gracefully; nothing is transmitted to external servers.
 */
(function (window) {
  "use strict";

  const KEYS = {
    PROFILE: "her_rng_profile_v1",
    LATEST: "her_rng_latest_character_v1",
    HISTORY: "her_rng_history_v2",
    PREFS: "her_rng_prefs_v1",
    ROLL_COUNT: "her_rng_roll_count_v1",
  };

  const MAX_HISTORY = 15;

  function safeRead(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      const parsed = JSON.parse(raw);
      return parsed !== null && parsed !== undefined ? parsed : fallback;
    } catch (_err) {
      return fallback;
    }
  }

  function safeWrite(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_err) {
      return false;
    }
  }

  window.HerRngStorage = {
    getProfile() {
      return safeRead(KEYS.PROFILE, null);
    },

    saveProfile(profile) {
      return safeWrite(KEYS.PROFILE, profile);
    },

    clearProfile() {
      try {
        window.localStorage.removeItem(KEYS.PROFILE);
        return true;
      } catch (_err) {
        return false;
      }
    },

    getLatestCharacter() {
      return safeRead(KEYS.LATEST, null);
    },

    saveLatestCharacter(character) {
      return safeWrite(KEYS.LATEST, character);
    },

    getHistory() {
      const list = safeRead(KEYS.HISTORY, []);
      return Array.isArray(list) ? list : [];
    },

    pushHistory(character) {
      if (!character || !character.id) return false;
      const list = this.getHistory();
      list.unshift({
        id: character.id,
        name: character.name,
        generatedAt: character.generatedAt || new Date().toISOString(),
        compatibilityScore: character.compatibility ? character.compatibility.total : 0,
        character,
      });
      if (list.length > MAX_HISTORY) {
        list.length = MAX_HISTORY;
      }
      return safeWrite(KEYS.HISTORY, list);
    },

    clearHistory() {
      try {
        window.localStorage.removeItem(KEYS.HISTORY);
        return true;
      } catch (_err) {
        return false;
      }
    },

    getNextRollNumber() {
      const current = Number(safeRead(KEYS.ROLL_COUNT, 0)) || 0;
      const next = current + 1;
      safeWrite(KEYS.ROLL_COUNT, next);
      return next;
    },

    getPreferences() {
      return safeRead(KEYS.PREFS, { scanlines: true });
    },

    savePreferences(prefs) {
      return safeWrite(KEYS.PREFS, prefs);
    },

    clearAll() {
      Object.values(KEYS).forEach((key) => {
        try {
          window.localStorage.removeItem(key);
        } catch (_err) {
          /* ignore */
        }
      });
    },
  };
})(window);
