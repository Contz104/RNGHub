/**
 * BACKSTORY RNG — Isolated LocalStorage Manager (Chronicle Archive)
 * All keys strictly prefixed with: backstoryRNG_
 *   backstoryRNG_characters
 *   backstoryRNG_backstories
 *   backstoryRNG_timelines
 *   backstoryRNG_arcs
 *   backstoryRNG_connections
 *   backstoryRNG_uploads      (capped at 10 compressed uploads with monotonic FIFO tie-breaker)
 *   backstoryRNG_settings
 *   backstoryRNG_current
 *   backstoryRNG_last_ai_ts
 */
(function (window) {
  "use strict";

  const KEYS = {
    CHARACTERS: "backstoryRNG_characters",
    BACKSTORIES: "backstoryRNG_backstories",
    TIMELINES: "backstoryRNG_timelines",
    ARCS: "backstoryRNG_arcs",
    CONNECTIONS: "backstoryRNG_connections",
    UPLOADS: "backstoryRNG_uploads",
    SETTINGS: "backstoryRNG_settings",
    CURRENT: "backstoryRNG_current",
    LAST_AI: "backstoryRNG_last_ai_ts",
  };

  const TAB_TO_KEY = {
    characters: KEYS.CHARACTERS,
    backstories: KEYS.BACKSTORIES,
    timelines: KEYS.TIMELINES,
    arcs: KEYS.ARCS,
    connections: KEYS.CONNECTIONS,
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

  window.BackstoryStorage = {
    KEYS,
    MAX_UPLOADS,

    getCollection(tab) {
      const key = TAB_TO_KEY[tab] || KEYS.CHARACTERS;
      const list = safeRead(key, []);
      return Array.isArray(list) ? list.filter((x) => x && x.id) : [];
    },

    saveToCollection(tab, entry) {
      if (!entry || !entry.id) return { ok: false, reason: "invalid" };
      const key = TAB_TO_KEY[tab] || KEYS.CHARACTERS;
      const list = this.getCollection(tab);
      if (list.some((x) => x.id === entry.id)) {
        return { ok: false, reason: "duplicate" };
      }
      list.unshift({
        ...entry,
        isFavourite: Boolean(entry.isFavourite),
        savedAt: entry.savedAt || new Date().toISOString(),
      });
      if (list.length > MAX_ENTRIES) list.length = MAX_ENTRIES;
      const ok = safeWrite(key, list);
      return { ok, reason: ok ? "saved" : "quota" };
    },

    updateEntry(tab, id, patch) {
      if (!id || !patch) return false;
      const key = TAB_TO_KEY[tab] || KEYS.CHARACTERS;
      const list = this.getCollection(tab);
      let found = false;
      const next = list.map((item) => {
        if (item.id === id) {
          found = true;
          return { ...item, ...patch, editedAt: new Date().toISOString() };
        }
        return item;
      });
      if (!found) return false;
      return safeWrite(key, next);
    },

    toggleFavourite(tab, id) {
      if (!id) return null;
      const key = TAB_TO_KEY[tab] || KEYS.CHARACTERS;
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
      const key = TAB_TO_KEY[tab] || KEYS.CHARACTERS;
      const next = this.getCollection(tab).filter((x) => x.id !== id);
      return safeWrite(key, next);
    },

    clearCollection(tab) {
      const key = TAB_TO_KEY[tab] || KEYS.CHARACTERS;
      try {
        window.localStorage.removeItem(key);
        return true;
      } catch (_err) {
        return false;
      }
    },

    getTotalCounts() {
      return {
        characters: this.getCollection("characters").length,
        backstories: this.getCollection("backstories").length,
        timelines: this.getCollection("timelines").length,
        arcs: this.getCollection("arcs").length,
        connections: this.getCollection("connections").length,
      };
    },

    getCurrentCharacter() {
      const c = safeRead(KEYS.CURRENT, null);
      return c && c.id ? c : null;
    },

    saveCurrentCharacter(charObj) {
      if (!charObj) {
        try { window.localStorage.removeItem(KEYS.CURRENT); } catch (_e) { /* ignore */ }
        return true;
      }
      return safeWrite(KEYS.CURRENT, charObj);
    },

    getSettings() {
      const defaults = {
        settingFilter: "Any",
        namingStyle: "Auto",
        originPreset: "Any",
        arcPreset: "Any",
        endingType: "Any",
        writingStyle: "Detailed Biography",
        eventCount: 5,
        relationCount: 3,
        batchCount: 3,
        archiveTab: "characters",
        locks: {
          setting: false,
          species: false,
          origin: false,
          personality: false,
          arc: false,
          secret: false,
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
