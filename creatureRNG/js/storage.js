/**
 * CREATURE RNG — Isolated LocalStorage Manager
 * Required keys:
 *   rnghub_creature_saved, rnghub_creature_history,
 *   rnghub_creature_settings, rnghub_creature_uploaded_images
 */
(function (window) {
  "use strict";

  const KEYS = {
    SAVED: "rnghub_creature_saved",
    HISTORY: "rnghub_creature_history",
    SETTINGS: "rnghub_creature_settings",
    IMAGES: "rnghub_creature_uploaded_images",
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

  window.CreatureStorage = {
    KEYS,

    getSaved() {
      const list = safeRead(KEYS.SAVED, []);
      return Array.isArray(list) ? list : [];
    },

    saveCreature(c) {
      if (!c || !c.id) return { ok: false, reason: "invalid" };
      const list = this.getSaved();
      if (list.some((item) => item && item.id === c.id)) {
        return { ok: false, reason: "duplicate" };
      }
      list.unshift(c);
      if (list.length > MAX_SAVED) list.length = MAX_SAVED;
      const ok = safeWrite(KEYS.SAVED, list);
      return { ok, reason: ok ? "saved" : "quota" };
    },

    deleteSaved(id) {
      return safeWrite(KEYS.SAVED, this.getSaved().filter((i) => i && i.id !== id));
    },

    getHistory() {
      const list = safeRead(KEYS.HISTORY, []);
      return Array.isArray(list) ? list : [];
    },

    pushHistory(c) {
      if (!c || !c.id) return false;
      const list = this.getHistory().filter((i) => i && i.id !== c.id);
      list.unshift(c);
      if (list.length > MAX_HISTORY) list.length = MAX_HISTORY;
      return safeWrite(KEYS.HISTORY, list);
    },

    deleteHistory(id) {
      return safeWrite(KEYS.HISTORY, this.getHistory().filter((i) => i && i.id !== id));
    },

    clearHistory() {
      try {
        window.localStorage.removeItem(KEYS.HISTORY);
        return true;
      } catch (_err) {
        return false;
      }
    },

    getSettings() {
      return safeRead(KEYS.SETTINGS, { mode: "random", type: "Any", element: "Any" });
    },

    saveSettings(settings) {
      return safeWrite(KEYS.SETTINGS, settings);
    },

    getImage(id) {
      if (!id) return null;
      const map = safeRead(KEYS.IMAGES, {});
      return (map && map[id]) || null;
    },

    saveImage(id, record) {
      if (!id) return false;
      const map = safeRead(KEYS.IMAGES, {});
      const clean = map && typeof map === "object" ? map : {};
      clean[id] = { ...record, savedAt: Date.now() };
      const entries = Object.entries(clean).sort(
        (a, b) => ((b[1] && b[1].savedAt) || 0) - ((a[1] && a[1].savedAt) || 0)
      );
      const trimmed = {};
      entries.slice(0, MAX_IMAGES).forEach(([k, v]) => { trimmed[k] = v; });
      return safeWrite(KEYS.IMAGES, trimmed);
    },

    removeImage(id) {
      if (!id) return false;
      const map = safeRead(KEYS.IMAGES, {});
      if (!map || typeof map !== "object") return true;
      delete map[id];
      return safeWrite(KEYS.IMAGES, map);
    },

    getImageCount() {
      const map = safeRead(KEYS.IMAGES, {});
      return map && typeof map === "object" ? Object.keys(map).length : 0;
    },
  };
})(window);
