/**
 * DUNGEON RNG — Isolated LocalStorage Manager
 * All keys strictly prefixed with: dungeonRNG_
 *   dungeonRNG_archive
 *   dungeonRNG_uploads    (capped at 10 compressed uploaded images with monotonic FIFO tie-breaker)
 *   dungeonRNG_settings
 *   dungeonRNG_current
 *   dungeonRNG_last_ai_ts
 */
(function (window) {
  "use strict";

  const KEYS = {
    ARCHIVE: "dungeonRNG_archive",
    UPLOADS: "dungeonRNG_uploads",
    SETTINGS: "dungeonRNG_settings",
    CURRENT: "dungeonRNG_current",
    LAST_AI: "dungeonRNG_last_ai_ts",
  };

  const MAX_ARCHIVE = 50;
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

  window.DungeonStorage = {
    KEYS,
    MAX_UPLOADS,

    getArchive() {
      const list = safeRead(KEYS.ARCHIVE, []);
      return Array.isArray(list) ? list.filter((d) => d && d.id) : [];
    },

    saveToArchive(dungeon) {
      if (!dungeon || !dungeon.id) return { ok: false, reason: "invalid" };
      const list = this.getArchive();
      if (list.some((d) => d.id === dungeon.id)) {
        return { ok: false, reason: "duplicate" };
      }
      list.unshift(dungeon);
      if (list.length > MAX_ARCHIVE) list.length = MAX_ARCHIVE;
      const ok = safeWrite(KEYS.ARCHIVE, list);
      return { ok, reason: ok ? "saved" : "quota" };
    },

    deleteFromArchive(id) {
      const next = this.getArchive().filter((d) => d.id !== id);
      return safeWrite(KEYS.ARCHIVE, next);
    },

    clearArchive() {
      try {
        window.localStorage.removeItem(KEYS.ARCHIVE);
        return true;
      } catch (_err) {
        return false;
      }
    },

    getCurrentDungeon() {
      const d = safeRead(KEYS.CURRENT, null);
      return d && d.id ? d : null;
    },

    saveCurrentDungeon(dungeon) {
      if (!dungeon) {
        try { window.localStorage.removeItem(KEYS.CURRENT); } catch (_e) { /* ignore */ }
        return true;
      }
      return safeWrite(KEYS.CURRENT, dungeon);
    },

    getSettings() {
      const defaults = {
        typeFilter: "Any",
        batchCount: 3,
        sceneMode: "exterior",
        locks: {
          type: false,
          rarity: false,
          threatRank: false,
          environment: false,
          floors: false,
          boss: false,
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

    getUpload(dungeonId) {
      if (!dungeonId) return null;
      const map = this.getUploadsMap();
      return map[dungeonId] || null;
    },

    saveUpload(dungeonId, record) {
      if (!dungeonId || !record || !record.src) return false;
      const map = this.getUploadsMap();
      const prevMaxSeq = Object.values(map).reduce(
        (max, item) => Math.max(max, (item && item.savedSeq) || 0),
        0
      );
      map[dungeonId] = {
        mode: record.mode || "uploaded",
        sceneMode: record.sceneMode || "custom",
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

    removeUpload(dungeonId) {
      if (!dungeonId) return false;
      const map = this.getUploadsMap();
      if (!(dungeonId in map)) return true;
      delete map[dungeonId];
      return safeWrite(KEYS.UPLOADS, map);
    },

    getUploadCount() {
      return Object.keys(this.getUploadsMap()).length;
    },
  };
})(window);
