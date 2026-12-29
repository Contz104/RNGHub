/**
 * WEAPON RNG — Isolated LocalStorage Manager
 * All keys strictly prefixed with: weaponRNG_
 *   weaponRNG_armory      (saved weapons + persistent favourite toggle)
 *   weaponRNG_uploads     (capped at 10 compressed uploaded images with monotonic FIFO tie-breaker)
 *   weaponRNG_settings
 *   weaponRNG_current
 *   weaponRNG_last_ai_ts
 */
(function (window) {
  "use strict";

  const KEYS = {
    ARMORY: "weaponRNG_armory",
    UPLOADS: "weaponRNG_uploads",
    SETTINGS: "weaponRNG_settings",
    CURRENT: "weaponRNG_current",
    LAST_AI: "weaponRNG_last_ai_ts",
  };

  const MAX_ARMORY = 60;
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

  window.WeaponStorage = {
    KEYS,
    MAX_UPLOADS,

    getArmory() {
      const list = safeRead(KEYS.ARMORY, []);
      return Array.isArray(list) ? list.filter((w) => w && w.id) : [];
    },

    saveToArmory(weapon) {
      if (!weapon || !weapon.id) return { ok: false, reason: "invalid" };
      const list = this.getArmory();
      if (list.some((w) => w.id === weapon.id)) {
        return { ok: false, reason: "duplicate" };
      }
      list.unshift({ ...weapon, isFavourite: Boolean(weapon.isFavourite) });
      if (list.length > MAX_ARMORY) list.length = MAX_ARMORY;
      const ok = safeWrite(KEYS.ARMORY, list);
      return { ok, reason: ok ? "saved" : "quota" };
    },

    toggleFavourite(id) {
      if (!id) return null;
      const list = this.getArmory();
      let newVal = null;
      const next = list.map((w) => {
        if (w.id === id) {
          newVal = !w.isFavourite;
          return { ...w, isFavourite: newVal };
        }
        return w;
      });
      if (newVal === null) return null;
      safeWrite(KEYS.ARMORY, next);
      return newVal;
    },

    deleteFromArmory(id) {
      const next = this.getArmory().filter((w) => w.id !== id);
      return safeWrite(KEYS.ARMORY, next);
    },

    clearArmory() {
      try {
        window.localStorage.removeItem(KEYS.ARMORY);
        return true;
      } catch (_err) {
        return false;
      }
    },

    getCurrentWeapon() {
      const w = safeRead(KEYS.CURRENT, null);
      return w && w.id ? w : null;
    },

    saveCurrentWeapon(weapon) {
      if (!weapon) {
        try { window.localStorage.removeItem(KEYS.CURRENT); } catch (_e) { /* ignore */ }
        return true;
      }
      return safeWrite(KEYS.CURRENT, weapon);
    },

    getSettings() {
      const defaults = {
        categoryFilter: "Any",
        elementFilter: "Any",
        batchCount: 3,
        imageStyle: "showcase",
        locks: {
          category: false,
          rarity: false,
          rank: false,
          element: false,
          material: false,
          origin: false,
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

    getUpload(weaponId) {
      if (!weaponId) return null;
      const map = this.getUploadsMap();
      return map[weaponId] || null;
    },

    saveUpload(weaponId, record) {
      if (!weaponId || !record || !record.src) return false;
      const map = this.getUploadsMap();
      const prevMaxSeq = Object.values(map).reduce(
        (max, item) => Math.max(max, (item && item.savedSeq) || 0),
        0
      );
      map[weaponId] = {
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

    removeUpload(weaponId) {
      if (!weaponId) return false;
      const map = this.getUploadsMap();
      if (!(weaponId in map)) return true;
      delete map[weaponId];
      return safeWrite(KEYS.UPLOADS, map);
    },

    getUploadCount() {
      return Object.keys(this.getUploadsMap()).length;
    },
  };
})(window);
