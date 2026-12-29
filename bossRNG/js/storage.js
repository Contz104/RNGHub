/**
 * BOSS RNG — Isolated LocalStorage Manager (Hall of Legends)
 * All keys strictly prefixed with: bossRNG_
 *   bossRNG_hall_bosses
 *   bossRNG_hall_encounters
 *   bossRNG_hall_evolutions
 *   bossRNG_hall_relationships
 *   bossRNG_uploads        (capped at 10 compressed uploads with monotonic FIFO tie-breaker)
 *   bossRNG_settings
 *   bossRNG_current
 *   bossRNG_last_ai_ts
 */
(function (window) {
  "use strict";

  const KEYS = {
    BOSSES: "bossRNG_hall_bosses",
    ENCOUNTERS: "bossRNG_hall_encounters",
    EVOLUTIONS: "bossRNG_hall_evolutions",
    RELATIONSHIPS: "bossRNG_hall_relationships",
    UPLOADS: "bossRNG_uploads",
    SETTINGS: "bossRNG_settings",
    CURRENT: "bossRNG_current",
    LAST_AI: "bossRNG_last_ai_ts",
  };

  const TAB_TO_KEY = {
    bosses: KEYS.BOSSES,
    encounters: KEYS.ENCOUNTERS,
    evolutions: KEYS.EVOLUTIONS,
    relationships: KEYS.RELATIONSHIPS,
  };

  const MAX_ENTRIES = 60;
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

  window.BossStorage = {
    KEYS,
    MAX_UPLOADS,

    getCollection(tab) {
      const key = TAB_TO_KEY[tab] || KEYS.BOSSES;
      const list = safeRead(key, []);
      return Array.isArray(list) ? list.filter((x) => x && x.id) : [];
    },

    saveToCollection(tab, entry) {
      if (!entry || !entry.id) return { ok: false, reason: "invalid" };
      const key = TAB_TO_KEY[tab] || KEYS.BOSSES;
      const list = this.getCollection(tab);
      if (list.some((x) => x.id === entry.id)) {
        return { ok: false, reason: "duplicate" };
      }
      list.unshift({ ...entry, isFavourite: Boolean(entry.isFavourite) });
      if (list.length > MAX_ENTRIES) list.length = MAX_ENTRIES;
      const ok = safeWrite(key, list);
      return { ok, reason: ok ? "saved" : "quota" };
    },

    toggleFavourite(tab, id) {
      if (!id) return null;
      const key = TAB_TO_KEY[tab] || KEYS.BOSSES;
      const list = this.getCollection(tab);
      let nextVal = null;
      const updated = list.map((item) => {
        if (item.id === id) {
          nextVal = !item.isFavourite;
          return { ...item, isFavourite: nextVal };
        }
        return item;
      });
      if (nextVal === null) return null;
      safeWrite(key, updated);
      return nextVal;
    },

    deleteFromCollection(tab, id) {
      const key = TAB_TO_KEY[tab] || KEYS.BOSSES;
      const next = this.getCollection(tab).filter((x) => x.id !== id);
      return safeWrite(key, next);
    },

    clearCollection(tab) {
      const key = TAB_TO_KEY[tab] || KEYS.BOSSES;
      try {
        window.localStorage.removeItem(key);
        return true;
      } catch (_err) {
        return false;
      }
    },

    getTotalCounts() {
      return {
        bosses: this.getCollection("bosses").length,
        encounters: this.getCollection("encounters").length,
        evolutions: this.getCollection("evolutions").length,
        relationships: this.getCollection("relationships").length,
      };
    },

    getCurrentBoss() {
      const b = safeRead(KEYS.CURRENT, null);
      return b && b.id ? b : null;
    },

    saveCurrentBoss(boss) {
      if (!boss) {
        try { window.localStorage.removeItem(KEYS.CURRENT); } catch (_e) { /* ignore */ }
        return true;
      }
      return safeWrite(KEYS.CURRENT, boss);
    },

    getSettings() {
      const defaults = {
        typeFilter: "Any",
        elementFilter: "Any",
        batchCount: 3,
        difficultyPreset: "Normal",
        hallTab: "bosses",
        locks: {
          bossType: false,
          species: false,
          element: false,
          rarity: false,
          rank: false,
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

    getUpload(id) {
      if (!id) return null;
      return this.getUploadsMap()[id] || null;
    },

    saveUpload(id, record) {
      if (!id || !record || !record.src) return false;
      const map = this.getUploadsMap();
      const prevMaxSeq = Object.values(map).reduce(
        (max, item) => Math.max(max, (item && item.savedSeq) || 0),
        0
      );
      map[id] = {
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

    removeUpload(id) {
      if (!id) return false;
      const map = this.getUploadsMap();
      if (!(id in map)) return true;
      delete map[id];
      return safeWrite(KEYS.UPLOADS, map);
    },

    getUploadCount() {
      return Object.keys(this.getUploadsMap()).length;
    },
  };
})(window);
