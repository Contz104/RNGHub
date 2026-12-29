/**
 * MONSTER RNG — Isolated LocalStorage Manager
 * All keys strictly prefixed with: monsterRNG_
 *   monsterRNG_bestiary
 *   monsterRNG_uploads    (capped at 10 compressed uploaded images)
 *   monsterRNG_settings
 *   monsterRNG_current
 *   monsterRNG_last_ai_ts
 */
(function (window) {
  "use strict";

  const KEYS = {
    BESTIARY: "monsterRNG_bestiary",
    UPLOADS: "monsterRNG_uploads",
    SETTINGS: "monsterRNG_settings",
    CURRENT: "monsterRNG_current",
    LAST_AI: "monsterRNG_last_ai_ts",
  };

  const MAX_BESTIARY = 60;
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

  window.MonsterStorage = {
    KEYS,
    MAX_UPLOADS,

    getBestiary() {
      const list = safeRead(KEYS.BESTIARY, []);
      return Array.isArray(list) ? list.filter((m) => m && m.id) : [];
    },

    saveToBestiary(monster) {
      if (!monster || !monster.id) return { ok: false, reason: "invalid" };
      const list = this.getBestiary();
      if (list.some((m) => m.id === monster.id)) {
        return { ok: false, reason: "duplicate" };
      }
      list.unshift(monster);
      if (list.length > MAX_BESTIARY) list.length = MAX_BESTIARY;
      const ok = safeWrite(KEYS.BESTIARY, list);
      return { ok, reason: ok ? "saved" : "quota" };
    },

    deleteFromBestiary(id) {
      const next = this.getBestiary().filter((m) => m.id !== id);
      return safeWrite(KEYS.BESTIARY, next);
    },

    clearBestiary() {
      try {
        window.localStorage.removeItem(KEYS.BESTIARY);
        return true;
      } catch (_err) {
        return false;
      }
    },

    getCurrentMonster() {
      const m = safeRead(KEYS.CURRENT, null);
      return m && m.id ? m : null;
    },

    saveCurrentMonster(monster) {
      if (!monster) {
        try { window.localStorage.removeItem(KEYS.CURRENT); } catch (_e) { /* ignore */ }
        return true;
      }
      return safeWrite(KEYS.CURRENT, monster);
    },

    getSettings() {
      const defaults = {
        speciesFilter: "Any",
        elementFilter: "Any",
        batchCount: 3,
        locks: {
          species: false,
          element: false,
          rarity: false,
          threatRank: false,
          habitat: false,
          size: false,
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

    getUpload(monsterId) {
      if (!monsterId) return null;
      const map = this.getUploadsMap();
      return map[monsterId] || null;
    },

    saveUpload(monsterId, record) {
      if (!monsterId || !record || !record.src) return false;
      const map = this.getUploadsMap();
      const prevMaxSeq = Object.values(map).reduce(
        (max, item) => Math.max(max, (item && item.savedSeq) || 0),
        0
      );
      map[monsterId] = {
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

    removeUpload(monsterId) {
      if (!monsterId) return false;
      const map = this.getUploadsMap();
      if (!(monsterId in map)) return true;
      delete map[monsterId];
      return safeWrite(KEYS.UPLOADS, map);
    },

    getUploadCount() {
      return Object.keys(this.getUploadsMap()).length;
    },
  };
})(window);
