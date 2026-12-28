/**
 * CYBER RNG — Isolated LocalStorage Manager
 * Required keys: rnghub_cyber_saved, rnghub_cyber_history, rnghub_cyber_settings
 */
(function (window) {
  "use strict";

  const KEYS = {
    SAVED: "rnghub_cyber_saved",
    HISTORY: "rnghub_cyber_history",
    IMAGES: "rnghub_cyber_images",
    SETTINGS: "rnghub_cyber_settings",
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

  window.CyberStorage = {
    KEYS,

    getSaved() {
      const list = safeRead(KEYS.SAVED, []);
      return Array.isArray(list) ? list : [];
    },

    saveCharacter(char) {
      if (!char || !char.id) return { ok: false, reason: "invalid" };
      const list = this.getSaved();
      if (list.some((item) => item && item.id === char.id)) {
        return { ok: false, reason: "duplicate" };
      }
      list.unshift(char);
      if (list.length > MAX_SAVED) list.length = MAX_SAVED;
      const ok = safeWrite(KEYS.SAVED, list);
      return { ok, reason: ok ? "saved" : "error" };
    },

    deleteSaved(id) {
      const list = this.getSaved().filter((item) => item && item.id !== id);
      return safeWrite(KEYS.SAVED, list);
    },

    getHistory() {
      const list = safeRead(KEYS.HISTORY, []);
      return Array.isArray(list) ? list : [];
    },

    pushHistory(char) {
      if (!char || !char.id) return false;
      const list = this.getHistory().filter((item) => item && item.id !== char.id);
      list.unshift(char);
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

    getSettings() {
      return safeRead(KEYS.SETTINGS, { mode: "random", factionType: "Any", specialization: "Any" });
    },

    saveSettings(settings) {
      return safeWrite(KEYS.SETTINGS, settings);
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
      entries.slice(0, MAX_IMAGES).forEach(([k, v]) => { trimmed[k] = v; });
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
