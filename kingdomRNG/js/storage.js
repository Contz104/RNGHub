/**
 * KINGDOM RNG — Isolated LocalStorage Manager
 * Uses KINGDOM RNG-specific keys; never touches HER RNG or CLASS RNG data.
 */
(function (window) {
  "use strict";

  const KEYS = {
    SAVED: "kingdom_rng_saved_v1",
    HISTORY: "kingdom_rng_history_v1",
    LATEST: "kingdom_rng_latest_v1",
    PREFS: "kingdom_rng_prefs_v1",
  };

  const MAX_HISTORY = 20;
  const MAX_SAVED = 30;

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

  window.KingdomStorage = {
    getLatest() {
      return safeRead(KEYS.LATEST, null);
    },

    saveLatest(kingdom) {
      return safeWrite(KEYS.LATEST, kingdom);
    },

    getHistory() {
      const list = safeRead(KEYS.HISTORY, []);
      return Array.isArray(list) ? list : [];
    },

    pushHistory(kingdom) {
      if (!kingdom || !kingdom.id) return false;
      const list = this.getHistory().filter((item) => item && item.id !== kingdom.id);
      list.unshift(kingdom);
      if (list.length > MAX_HISTORY) list.length = MAX_HISTORY;
      return safeWrite(KEYS.HISTORY, list);
    },

    deleteHistory(id) {
      const list = this.getHistory().filter((item) => item && item.id !== id);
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

    getSaved() {
      const list = safeRead(KEYS.SAVED, []);
      return Array.isArray(list) ? list : [];
    },

    saveKingdom(kingdom) {
      if (!kingdom || !kingdom.id) return { ok: false, reason: "invalid" };
      const list = this.getSaved();
      if (list.some((item) => item && item.id === kingdom.id)) {
        return { ok: false, reason: "duplicate" };
      }
      list.unshift(kingdom);
      if (list.length > MAX_SAVED) list.length = MAX_SAVED;
      const ok = safeWrite(KEYS.SAVED, list);
      return { ok, reason: ok ? "saved" : "error" };
    },

    deleteSaved(id) {
      const list = this.getSaved().filter((item) => item && item.id !== id);
      return safeWrite(KEYS.SAVED, list);
    },

    getPreferences() {
      return safeRead(KEYS.PREFS, { mode: "random", type: "Any", climate: "Any", government: "Any" });
    },

    savePreferences(prefs) {
      return safeWrite(KEYS.PREFS, prefs);
    },
  };
})(window);
