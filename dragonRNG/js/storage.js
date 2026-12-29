/**
 * DRAGON RNG — Isolated LocalStorage Manager
 * All keys strictly prefixed with: dragonRNG_
 *   dragonRNG_compendium  (saved dragons + persistent favourite toggle)
 *   dragonRNG_uploads     (capped at 10 compressed uploads with monotonic FIFO tie-breaker)
 *   dragonRNG_settings
 *   dragonRNG_current
 *   dragonRNG_last_ai_ts
 */
(function (window) {
  "use strict";

  const KEYS = {
    COMPENDIUM: "dragonRNG_compendium",
    UPLOADS: "dragonRNG_uploads",
    SETTINGS: "dragonRNG_settings",
    CURRENT: "dragonRNG_current",
    LAST_AI: "dragonRNG_last_ai_ts",
  };

  const MAX_COMPENDIUM = 60;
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

  window.DragonStorage = {
    KEYS,
    MAX_UPLOADS,

    getCompendium() {
      const list = safeRead(KEYS.COMPENDIUM, []);
      return Array.isArray(list) ? list.filter((d) => d && d.id) : [];
    },

    saveToCompendium(dragon) {
      if (!dragon || !dragon.id) return { ok: false, reason: "invalid" };
      const list = this.getCompendium();
      if (list.some((d) => d.id === dragon.id)) {
        return { ok: false, reason: "duplicate" };
      }
      list.unshift({ ...dragon, isFavourite: Boolean(dragon.isFavourite) });
      if (list.length > MAX_COMPENDIUM) list.length = MAX_COMPENDIUM;
      const ok = safeWrite(KEYS.COMPENDIUM, list);
      return { ok, reason: ok ? "saved" : "quota" };
    },

    toggleFavourite(id) {
      if (!id) return null;
      const list = this.getCompendium();
      let newVal = null;
      const next = list.map((d) => {
        if (d.id === id) {
          newVal = !d.isFavourite;
          return { ...d, isFavourite: newVal };
        }
        return d;
      });
      if (newVal === null) return null;
      safeWrite(KEYS.COMPENDIUM, next);
      return newVal;
    },

    deleteFromCompendium(id) {
      const next = this.getCompendium().filter((d) => d.id !== id);
      return safeWrite(KEYS.COMPENDIUM, next);
    },

    clearCompendium() {
      try {
        window.localStorage.removeItem(KEYS.COMPENDIUM);
        return true;
      } catch (_err) {
        return false;
      }
    },

    getCurrentDragon() {
      const d = safeRead(KEYS.CURRENT, null);
      return d && d.id ? d : null;
    },

    saveCurrentDragon(dragon) {
      if (!dragon) {
        try { window.localStorage.removeItem(KEYS.CURRENT); } catch (_e) { /* ignore */ }
        return true;
      }
      return safeWrite(KEYS.CURRENT, dragon);
    },

    getSettings() {
      const defaults = {
        speciesFilter: "Any",
        elementFilter: "Any",
        ageFilter: "Any",
        batchCount: 3,
        imageStyle: "portrait",
        locks: {
          species: false,
          rarity: false,
          rank: false,
          element: false,
          age: false,
          habitat: false,
        },
      };
      const stored = safeRead(KEYS.SETTINGS, null);
      if (!stored || typeof stored !== "object") return defaults;
      return {
        ...defaults,
        ...stored,
        locks: { ...defaults.locks, ...(stored.locks || {}) },
      };
    },

    saveSettings(settings) {
      return safeWrite(KEYS.SETTINGS, settings);
    },

    getUploadsMap() {
      const map = safeRead(KEYS.UPLOADS, {});
      return map && typeof map === "object" && !Array.isArray(map) ? map : {};
    },

    getUpload(dragonId) {
      if (!dragonId) return null;
      const map = this.getUploadsMap();
      return map[dragonId] || null;
    },

    saveUpload(dragonId, record) {
      if (!dragonId || !record || !record.src) return false;
      const map = this.getUploadsMap();
      const prevMaxSeq = Object.values(map).reduce(
        (max, item) => Math.max(max, (item && item.savedSeq) || 0),
        0
      );
      map[dragonId] = {
        mode: record.mode || "uploaded",
        imageStyle: record.imageStyle || "custom",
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

    removeUpload(dragonId) {
      if (!dragonId) return false;
      const map = this.getUploadsMap();
      if (!(dragonId in map)) return true;
      delete map[dragonId];
      return safeWrite(KEYS.UPLOADS, map);
    },

    getUploadCount() {
      return Object.keys(this.getUploadsMap()).length;
    },
  };
})(window);
