/**
 * RELIC RNG — Isolated LocalStorage Manager
 * Isolated keys:
 *   relic_rng_saved
 *   relic_rng_history
 *   relic_rng_uploads   (capped at 10 uploaded images)
 *   relic_rng_settings
 */
(function (window) {
  "use strict";

  const KEYS = {
    SAVED: "relic_rng_saved",
    HISTORY: "relic_rng_history",
    UPLOADS: "relic_rng_uploads",
    SETTINGS: "relic_rng_settings",
  };

  const MAX_SAVED = 30;
  const MAX_HISTORY = 25;
  const MAX_UPLOADS = 10;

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

  window.RelicStorage = {
    KEYS,
    MAX_UPLOADS,

    getSaved() {
      const list = safeRead(KEYS.SAVED, []);
      return Array.isArray(list) ? list.filter((item) => item && item.id) : [];
    },

    saveRelic(relic) {
      if (!relic || !relic.id) return { ok: false, reason: "invalid" };
      const list = this.getSaved();
      if (list.some((item) => item.id === relic.id)) {
        return { ok: false, reason: "duplicate" };
      }
      list.unshift(relic);
      if (list.length > MAX_SAVED) list.length = MAX_SAVED;
      const ok = safeWrite(KEYS.SAVED, list);
      return { ok, reason: ok ? "saved" : "quota" };
    },

    deleteSaved(id) {
      const next = this.getSaved().filter((item) => item.id !== id);
      return safeWrite(KEYS.SAVED, next);
    },

    getHistory() {
      const list = safeRead(KEYS.HISTORY, []);
      return Array.isArray(list) ? list.filter((item) => item && item.id) : [];
    },

    pushHistory(relic) {
      if (!relic || !relic.id) return false;
      const list = this.getHistory().filter((item) => item.id !== relic.id);
      list.unshift(relic);
      if (list.length > MAX_HISTORY) list.length = MAX_HISTORY;
      return safeWrite(KEYS.HISTORY, list);
    },

    deleteHistory(id) {
      const next = this.getHistory().filter((item) => item.id !== id);
      return safeWrite(KEYS.HISTORY, next);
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
      const defaults = {
        mode: "random",
        typePref: "Any",
        elementPref: "Any",
        rarityPref: "Legendary",
        originPref: "Any",
        statusPref: "Any",
        customName: "",
      };
      const stored = safeRead(KEYS.SETTINGS, null);
      if (!stored || typeof stored !== "object") return defaults;
      return { ...defaults, ...stored };
    },

    saveSettings(settings) {
      return safeWrite(KEYS.SETTINGS, settings);
    },

    getUploadsMap() {
      const map = safeRead(KEYS.UPLOADS, {});
      return map && typeof map === "object" && !Array.isArray(map) ? map : {};
    },

    getUpload(relicId) {
      if (!relicId) return null;
      const map = this.getUploadsMap();
      return map[relicId] || null;
    },

    saveUpload(relicId, record) {
      if (!relicId || !record || !record.src) return false;
      const map = this.getUploadsMap();
      const prevMaxSeq = Object.values(map).reduce(
        (max, item) => Math.max(max, (item && item.savedSeq) || 0),
        0
      );
      map[relicId] = {
        mode: record.mode || "uploaded",
        src: record.src,
        savedAt: Date.now(),
        savedSeq: prevMaxSeq + 1,
      };
      const sorted = Object.entries(map).sort((a, b) => {
        const dt = ((b[1] && b[1].savedAt) || 0) - ((a[1] && a[1].savedAt) || 0);
        if (dt !== 0) return dt;
        return ((b[1] && b[1].savedSeq) || 0) - ((a[1] && a[1].savedSeq) || 0);
      });
      const trimmed = {};
      sorted.slice(0, MAX_UPLOADS).forEach(([k, v]) => {
        trimmed[k] = v;
      });
      return safeWrite(KEYS.UPLOADS, trimmed);
    },

    removeUpload(relicId) {
      if (!relicId) return false;
      const map = this.getUploadsMap();
      if (!(relicId in map)) return true;
      delete map[relicId];
      return safeWrite(KEYS.UPLOADS, map);
    },

    getUploadCount() {
      return Object.keys(this.getUploadsMap()).length;
    },
  };
})(window);
