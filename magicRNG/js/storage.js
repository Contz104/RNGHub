/**
 * MAGIC RNG — Isolated LocalStorage Manager
 * All keys strictly prefixed with: magicRNG_
 *   magicRNG_grimoire_magic
 *   magicRNG_grimoire_spells
 *   magicRNG_grimoire_hybrids
 *   magicRNG_grimoire_systems
 *   magicRNG_uploads        (capped at 10 compressed uploads with monotonic FIFO tie-breaker)
 *   magicRNG_settings
 *   magicRNG_current
 *   magicRNG_last_ai_ts
 */
(function (window) {
  "use strict";

  const KEYS = {
    MAGIC: "magicRNG_grimoire_magic",
    SPELLS: "magicRNG_grimoire_spells",
    HYBRIDS: "magicRNG_grimoire_hybrids",
    SYSTEMS: "magicRNG_grimoire_systems",
    UPLOADS: "magicRNG_uploads",
    SETTINGS: "magicRNG_settings",
    CURRENT: "magicRNG_current",
    LAST_AI: "magicRNG_last_ai_ts",
  };

  const TAB_TO_KEY = {
    magic: KEYS.MAGIC,
    spells: KEYS.SPELLS,
    hybrids: KEYS.HYBRIDS,
    systems: KEYS.SYSTEMS,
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

  window.MagicStorage = {
    KEYS,
    MAX_UPLOADS,

    getCollection(tab) {
      const key = TAB_TO_KEY[tab] || KEYS.MAGIC;
      const list = safeRead(key, []);
      return Array.isArray(list) ? list.filter((item) => item && item.id) : [];
    },

    saveToCollection(tab, entry) {
      if (!entry || !entry.id) return { ok: false, reason: "invalid" };
      const key = TAB_TO_KEY[tab] || KEYS.MAGIC;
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
      const key = TAB_TO_KEY[tab] || KEYS.MAGIC;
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
      const key = TAB_TO_KEY[tab] || KEYS.MAGIC;
      const next = this.getCollection(tab).filter((x) => x.id !== id);
      return safeWrite(key, next);
    },

    clearCollection(tab) {
      const key = TAB_TO_KEY[tab] || KEYS.MAGIC;
      try {
        window.localStorage.removeItem(key);
        return true;
      } catch (_err) {
        return false;
      }
    },

    clearAllCollections() {
      Object.values(TAB_TO_KEY).forEach((k) => {
        try { window.localStorage.removeItem(k); } catch (_e) { /* ignore */ }
      });
      return true;
    },

    getTotalCounts() {
      return {
        magic: this.getCollection("magic").length,
        spells: this.getCollection("spells").length,
        hybrids: this.getCollection("hybrids").length,
        systems: this.getCollection("systems").length,
      };
    },

    getCurrentMagic() {
      const cur = safeRead(KEYS.CURRENT, null);
      return cur && cur.id ? cur : null;
    },

    saveCurrentMagic(magic) {
      if (!magic) {
        try { window.localStorage.removeItem(KEYS.CURRENT); } catch (_e) { /* ignore */ }
        return true;
      }
      return safeWrite(KEYS.CURRENT, magic);
    },

    getSettings() {
      const defaults = {
        categoryFilter: "Any",
        elementFilter: "Any",
        batchCount: 3,
        grimoireTab: "magic",
        locks: {
          category: false,
          school: false,
          element: false,
          rarity: false,
          rank: false,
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

    getUpload(entryId) {
      if (!entryId) return null;
      return this.getUploadsMap()[entryId] || null;
    },

    saveUpload(entryId, record) {
      if (!entryId || !record || !record.src) return false;
      const map = this.getUploadsMap();
      const prevMaxSeq = Object.values(map).reduce(
        (max, item) => Math.max(max, (item && item.savedSeq) || 0),
        0
      );
      map[entryId] = {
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

    removeUpload(entryId) {
      if (!entryId) return false;
      const map = this.getUploadsMap();
      if (!(entryId in map)) return true;
      delete map[entryId];
      return safeWrite(KEYS.UPLOADS, map);
    },

    getUploadCount() {
      return Object.keys(this.getUploadsMap()).length;
    },
  };
})(window);
