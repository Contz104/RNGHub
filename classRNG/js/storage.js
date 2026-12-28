/**
 * CLASS RNG — Isolated LocalStorage Manager
 * Uses CLASS RNG-specific keys so HER RNG data is NEVER touched.
 */
(function (window) {
  "use strict";

  const KEYS = {
    SAVED: "class_rng_saved_v1",
    HISTORY: "class_rng_history_v1",
    LATEST: "class_rng_latest_v1",
    IMAGES: "class_rng_images_v1",
    PREFS: "class_rng_prefs_v1",
  };

  const MAX_HISTORY = 20;
  const MAX_SAVED = 30;
  const MAX_IMAGES = 10;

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

  window.ClassRngStorage = {
    getLatest() {
      return safeRead(KEYS.LATEST, null);
    },

    saveLatest(character) {
      return safeWrite(KEYS.LATEST, character);
    },

    getHistory() {
      const list = safeRead(KEYS.HISTORY, []);
      return Array.isArray(list) ? list : [];
    },

    pushHistory(character) {
      if (!character || !character.id) return false;
      const list = this.getHistory().filter((item) => item && item.id !== character.id);
      list.unshift(character);
      if (list.length > MAX_HISTORY) list.length = MAX_HISTORY;
      return safeWrite(KEYS.HISTORY, list);
    },

    deleteHistoryEntry(id) {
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

    saveCharacter(character) {
      if (!character || !character.id) return { ok: false, reason: "invalid" };
      const list = this.getSaved();
      if (list.some((item) => item && item.id === character.id)) {
        return { ok: false, reason: "duplicate" };
      }
      list.unshift(character);
      if (list.length > MAX_SAVED) list.length = MAX_SAVED;
      const wrote = safeWrite(KEYS.SAVED, list);
      return { ok: wrote, reason: wrote ? "saved" : "error" };
    },

    deleteSaved(id) {
      const list = this.getSaved().filter((item) => item && item.id !== id);
      return safeWrite(KEYS.SAVED, list);
    },

    getPreferences() {
      return safeRead(KEYS.PREFS, { mode: "random", classCategory: "All", element: "Any" });
    },

    savePreferences(prefs) {
      return safeWrite(KEYS.PREFS, prefs);
    },

    getCharacterImage(id) {
      if (!id) return null;
      const map = safeRead(KEYS.IMAGES, {});
      return (map && map[id]) || null;
    },

    saveCharacterImage(id, record) {
      if (!id) return false;
      const map = safeRead(KEYS.IMAGES, {});
      const clean = map && typeof map === "object" ? map : {};
      clean[id] = { ...record, savedAt: Date.now() };
      const entries = Object.entries(clean).sort(
        (a, b) => ((b[1] && b[1].savedAt) || 0) - ((a[1] && a[1].savedAt) || 0)
      );
      const trimmed = {};
      entries.slice(0, MAX_IMAGES).forEach(([k, v]) => {
        trimmed[k] = v;
      });
      return safeWrite(KEYS.IMAGES, trimmed);
    },

    removeCharacterImage(id) {
      if (!id) return false;
      const map = safeRead(KEYS.IMAGES, {});
      if (!map || typeof map !== "object") return true;
      delete map[id];
      return safeWrite(KEYS.IMAGES, map);
    },
  };
})(window);
