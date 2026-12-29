/**
 * GUN RNG — Isolated LocalStorage Manager (Galactic Armory)
 * All keys strictly prefixed with: gunRNG_
 *   gunRNG_equipment
 *   gunRNG_evolutions
 *   gunRNG_customs
 *   gunRNG_sets        (stores themed Equipment Sets & saved Random Loadouts)
 *   gunRNG_loadouts    (dedicated loadout persistence mirror)
 *   gunRNG_uploads     (capped at 10 compressed uploads with monotonic FIFO tie-breaker)
 *   gunRNG_settings
 *   gunRNG_current
 *   gunRNG_last_ai_ts
 */
(function (window) {
  "use strict";

  const KEYS = {
    EQUIPMENT: "gunRNG_equipment",
    EVOLUTIONS: "gunRNG_evolutions",
    CUSTOMS: "gunRNG_customs",
    SETS: "gunRNG_sets",
    LOADOUTS: "gunRNG_loadouts",
    UPLOADS: "gunRNG_uploads",
    SETTINGS: "gunRNG_settings",
    CURRENT: "gunRNG_current",
    LAST_AI: "gunRNG_last_ai_ts",
  };

  const TAB_TO_KEY = {
    equipment: KEYS.EQUIPMENT,
    evolutions: KEYS.EVOLUTIONS,
    customs: KEYS.CUSTOMS,
    sets: KEYS.SETS,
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

  window.GunStorage = {
    KEYS,
    MAX_UPLOADS,

    getCollection(tab) {
      const key = TAB_TO_KEY[tab] || KEYS.EQUIPMENT;
      const list = safeRead(key, []);
      return Array.isArray(list) ? list.filter((x) => x && x.id) : [];
    },

    saveToCollection(tab, entry) {
      if (!entry || !entry.id) return { ok: false, reason: "invalid" };
      const key = TAB_TO_KEY[tab] || KEYS.EQUIPMENT;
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
      if (ok && entry.isLoadout) {
        const loadouts = safeRead(KEYS.LOADOUTS, []);
        loadouts.unshift(entry);
        if (loadouts.length > MAX_ENTRIES) loadouts.length = MAX_ENTRIES;
        safeWrite(KEYS.LOADOUTS, loadouts);
      }
      return { ok, reason: ok ? "saved" : "quota" };
    },

    updateEntry(tab, id, patch) {
      if (!id || !patch) return false;
      const key = TAB_TO_KEY[tab] || KEYS.EQUIPMENT;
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
      const key = TAB_TO_KEY[tab] || KEYS.EQUIPMENT;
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
      const key = TAB_TO_KEY[tab] || KEYS.EQUIPMENT;
      const next = this.getCollection(tab).filter((x) => x.id !== id);
      return safeWrite(key, next);
    },

    clearCollection(tab) {
      const key = TAB_TO_KEY[tab] || KEYS.EQUIPMENT;
      try {
        window.localStorage.removeItem(key);
        return true;
      } catch (_err) {
        return false;
      }
    },

    getTotalCounts() {
      return {
        equipment: this.getCollection("equipment").length,
        evolutions: this.getCollection("evolutions").length,
        customs: this.getCollection("customs").length,
        sets: this.getCollection("sets").length,
      };
    },

    getCurrentEquipment() {
      const cur = safeRead(KEYS.CURRENT, null);
      return cur && cur.id ? cur : null;
    },

    saveCurrentEquipment(eq) {
      if (!eq) {
        try { window.localStorage.removeItem(KEYS.CURRENT); } catch (_e) { /* ignore */ }
        return true;
      }
      return safeWrite(KEYS.CURRENT, eq);
    },

    getSettings() {
      const defaults = {
        categoryFilter: "Any",
        energyFilter: "Any",
        batchCount: 3,
        setSize: "medium",
        armoryTab: "equipment",
        locks: {
          category: false,
          manufacturer: false,
          energy: false,
          rarity: false,
          rank: false,
          theme: false,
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
