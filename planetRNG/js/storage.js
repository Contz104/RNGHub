/**
 * PLANET RNG — Isolated LocalStorage Manager
 * All keys strictly prefixed with: planetRNG_
 *   planetRNG_galaxy      (saved planets + persistent favourite toggle)
 *   planetRNG_uploads     (capped at 10 compressed uploads with monotonic FIFO tie-breaker)
 *   planetRNG_settings
 *   planetRNG_current
 *   planetRNG_last_ai_ts
 */
(function (window) {
  "use strict";

  const KEYS = {
    GALAXY: "planetRNG_galaxy",
    UPLOADS: "planetRNG_uploads",
    SETTINGS: "planetRNG_settings",
    CURRENT: "planetRNG_current",
    LAST_AI: "planetRNG_last_ai_ts",
  };

  const MAX_GALAXY = 60;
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

  window.PlanetStorage = {
    KEYS,
    MAX_UPLOADS,

    getGalaxy() {
      const list = safeRead(KEYS.GALAXY, []);
      return Array.isArray(list) ? list.filter((p) => p && p.id) : [];
    },

    saveToGalaxy(planet) {
      if (!planet || !planet.id) return { ok: false, reason: "invalid" };
      const list = this.getGalaxy();
      if (list.some((p) => p.id === planet.id)) {
        return { ok: false, reason: "duplicate" };
      }
      list.unshift({ ...planet, isFavourite: Boolean(planet.isFavourite) });
      if (list.length > MAX_GALAXY) list.length = MAX_GALAXY;
      const ok = safeWrite(KEYS.GALAXY, list);
      return { ok, reason: ok ? "saved" : "quota" };
    },

    toggleFavourite(id) {
      if (!id) return null;
      const list = this.getGalaxy();
      let newVal = null;
      const next = list.map((p) => {
        if (p.id === id) {
          newVal = !p.isFavourite;
          return { ...p, isFavourite: newVal };
        }
        return p;
      });
      if (newVal === null) return null;
      safeWrite(KEYS.GALAXY, next);
      return newVal;
    },

    deleteFromGalaxy(id) {
      const next = this.getGalaxy().filter((p) => p.id !== id);
      return safeWrite(KEYS.GALAXY, next);
    },

    clearGalaxy() {
      try {
        window.localStorage.removeItem(KEYS.GALAXY);
        return true;
      } catch (_err) {
        return false;
      }
    },

    getCurrentPlanet() {
      const p = safeRead(KEYS.CURRENT, null);
      return p && p.id ? p : null;
    },

    saveCurrentPlanet(planet) {
      if (!planet) {
        try { window.localStorage.removeItem(KEYS.CURRENT); } catch (_e) { /* ignore */ }
        return true;
      }
      return safeWrite(KEYS.CURRENT, planet);
    },

    getSettings() {
      const defaults = {
        typeFilter: "Any",
        batchCount: 3,
        imageType: "overview",
        mapMode: "overview",
        locks: {
          type: false,
          rarity: false,
          rank: false,
          star: false,
          climate: false,
          civilization: false,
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

    getUpload(planetId) {
      if (!planetId) return null;
      const map = this.getUploadsMap();
      return map[planetId] || null;
    },

    saveUpload(planetId, record) {
      if (!planetId || !record || !record.src) return false;
      const map = this.getUploadsMap();
      const prevMaxSeq = Object.values(map).reduce(
        (max, item) => Math.max(max, (item && item.savedSeq) || 0),
        0
      );
      map[planetId] = {
        mode: record.mode || "uploaded",
        imageType: record.imageType || "custom",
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

    removeUpload(planetId) {
      if (!planetId) return false;
      const map = this.getUploadsMap();
      if (!(planetId in map)) return true;
      delete map[planetId];
      return safeWrite(KEYS.UPLOADS, map);
    },

    getUploadCount() {
      return Object.keys(this.getUploadsMap()).length;
    },
  };
})(window);
