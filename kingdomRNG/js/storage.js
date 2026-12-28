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
    MAPS: "kingdom_rng_maps_v1",
    PREFS: "kingdom_rng_prefs_v1",
  };

  const MAX_HISTORY = 20;
  const MAX_SAVED = 30;
  const MAX_MAPS = 10;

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

    getKingdomMap(id) {
      if (!id) return null;
      const map = safeRead(KEYS.MAPS, {});
      return (map && map[id]) || null;
    },

    saveKingdomMap(id, record) {
      if (!id) return false;
      const map = safeRead(KEYS.MAPS, {});
      const clean = map && typeof map === "object" ? map : {};
      clean[id] = { ...record, savedAt: Date.now() };
      const entries = Object.entries(clean).sort(
        (a, b) => ((b[1] && b[1].savedAt) || 0) - ((a[1] && a[1].savedAt) || 0)
      );
      const trimmed = {};
      entries.slice(0, MAX_MAPS).forEach(([k, v]) => {
        trimmed[k] = v;
      });
      return safeWrite(KEYS.MAPS, trimmed);
    },

    removeKingdomMap(id) {
      if (!id) return false;
      const map = safeRead(KEYS.MAPS, {});
      if (!map || typeof map !== "object") return true;
      delete map[id];
      return safeWrite(KEYS.MAPS, map);
    },
  };
})(window);
