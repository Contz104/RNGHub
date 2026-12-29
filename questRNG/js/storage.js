/**
 * QUEST RNG — Isolated LocalStorage Manager
 * All keys strictly prefixed with: questRNG_
 *   questRNG_board       (saved quests + persistent status)
 *   questRNG_uploads     (capped at 10 compressed uploaded images with FIFO tie-breaker)
 *   questRNG_settings
 *   questRNG_current
 *   questRNG_chain
 *   questRNG_last_ai_ts
 */
(function (window) {
  "use strict";

  const KEYS = {
    BOARD: "questRNG_board",
    UPLOADS: "questRNG_uploads",
    SETTINGS: "questRNG_settings",
    CURRENT: "questRNG_current",
    CHAIN: "questRNG_chain",
    LAST_AI: "questRNG_last_ai_ts",
  };

  const MAX_BOARD = 60;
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

  window.QuestStorage = {
    KEYS,
    MAX_UPLOADS,

    getBoard() {
      const list = safeRead(KEYS.BOARD, []);
      return Array.isArray(list) ? list.filter((q) => q && q.id) : [];
    },

    saveToBoard(quest) {
      if (!quest || !quest.id) return { ok: false, reason: "invalid" };
      const list = this.getBoard();
      if (list.some((q) => q.id === quest.id)) {
        return { ok: false, reason: "duplicate" };
      }
      list.unshift(quest);
      if (list.length > MAX_BOARD) list.length = MAX_BOARD;
      const ok = safeWrite(KEYS.BOARD, list);
      return { ok, reason: ok ? "saved" : "quota" };
    },

    updateQuestStatus(id, newStatus) {
      const valid = ["Available", "Accepted", "Completed", "Failed"];
      if (!id || !valid.includes(newStatus)) return false;
      const list = this.getBoard();
      let changed = false;
      const next = list.map((q) => {
        if (q.id === id) {
          changed = true;
          return { ...q, identity: { ...q.identity, status: newStatus } };
        }
        return q;
      });
      if (!changed) return false;
      return safeWrite(KEYS.BOARD, next);
    },

    deleteFromBoard(id) {
      const next = this.getBoard().filter((q) => q.id !== id);
      return safeWrite(KEYS.BOARD, next);
    },

    clearBoard() {
      try {
        window.localStorage.removeItem(KEYS.BOARD);
        return true;
      } catch (_err) {
        return false;
      }
    },

    getCurrentQuest() {
      const q = safeRead(KEYS.CURRENT, null);
      return q && q.id ? q : null;
    },

    saveCurrentQuest(quest) {
      if (!quest) {
        try { window.localStorage.removeItem(KEYS.CURRENT); } catch (_e) { /* ignore */ }
        return true;
      }
      return safeWrite(KEYS.CURRENT, quest);
    },

    getChain() {
      return safeRead(KEYS.CHAIN, null);
    },

    saveChain(chain) {
      return safeWrite(KEYS.CHAIN, chain);
    },

    getSettings() {
      const defaults = {
        categoryFilter: "Any",
        batchCount: 3,
        chainLength: "medium",
        imageType: "scene",
        locks: {
          category: false,
          rarity: false,
          difficulty: false,
          giver: false,
          location: false,
          objective: false,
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

    getUpload(questId) {
      if (!questId) return null;
      const map = this.getUploadsMap();
      return map[questId] || null;
    },

    saveUpload(questId, record) {
      if (!questId || !record || !record.src) return false;
      const map = this.getUploadsMap();
      const prevMaxSeq = Object.values(map).reduce(
        (max, item) => Math.max(max, (item && item.savedSeq) || 0),
        0
      );
      map[questId] = {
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

    removeUpload(questId) {
      if (!questId) return false;
      const map = this.getUploadsMap();
      if (!(questId in map)) return true;
      delete map[questId];
      return safeWrite(KEYS.UPLOADS, map);
    },

    getUploadCount() {
      return Object.keys(this.getUploadsMap()).length;
    },
  };
})(window);
