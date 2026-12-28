/**
 * HER RNG — LocalStorage Data Management
 * Stores everything locally in the browser; no data leaves the device.
 */
(function (window) {
  "use strict";

  const KEYS = {
    PROFILE: "her_rng_profile_v1",
    LATEST: "her_rng_latest_character_v1",
    HISTORY: "her_rng_history_v1",
    PREFS: "her_rng_prefs_v1",
    ROLL_COUNT: "her_rng_roll_count_v1",
  };

  const MAX_HISTORY = 20;

  function safeRead(key, fallback) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw);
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
      } catch (_err) {
        /* ignore */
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
      const list = this.getHistory();
      list.unshift(character);
      if (list.length > MAX_HISTORY) {
        list.length = MAX_HISTORY;
      }
      return safeWrite(KEYS.HISTORY, list);
    },

    clearHistory() {
      try {
        window.localStorage.removeItem(KEYS.HISTORY);
      } catch (_err) {
        /* ignore */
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
