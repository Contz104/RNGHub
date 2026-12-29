/**
 * GUILD RNG — Isolated LocalStorage Manager
 * Isolated keys:
 *   guild_rng_saved
 *   guild_rng_history
 *   guild_rng_uploads   (capped at 10 uploaded images with monotonic FIFO tie-breaker)
 *   guild_rng_settings
 */
(function (window) {
  "use strict";

  const KEYS = {
    SAVED: "guild_rng_saved",
    HISTORY: "guild_rng_history",
    UPLOADS: "guild_rng_uploads",
    SETTINGS: "guild_rng_settings",
  };

  const MAX_SAVED = 30;
  const MAX_HISTORY = 25;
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

  window.GuildStorage = {
    KEYS,
    MAX_UPLOADS,

    getSaved() {
      const list = safeRead(KEYS.SAVED, []);
      return Array.isArray(list) ? list.filter((item) => item && item.id) : [];
    },

    saveGuild(guild) {
      if (!guild || !guild.id) return { ok: false, reason: "invalid" };
      const list = this.getSaved();
      if (list.some((item) => item.id === guild.id)) {
        return { ok: false, reason: "duplicate" };
      }
      list.unshift(guild);
      if (list.length > MAX_SAVED) list.length = MAX_SAVED;
      const ok = safeWrite(KEYS.SAVED, list);
      return { ok, reason: ok ? "saved" : "quota" };
    },

    deleteSaved(id) {
      return safeWrite(KEYS.SAVED, this.getSaved().filter((item) => item.id !== id));
    },

    getHistory() {
      const list = safeRead(KEYS.HISTORY, []);
      return Array.isArray(list) ? list.filter((item) => item && item.id) : [];
    },

    pushHistory(guild) {
      if (!guild || !guild.id) return false;
      const list = this.getHistory().filter((item) => item.id !== guild.id);
      list.unshift(guild);
      if (list.length > MAX_HISTORY) list.length = MAX_HISTORY;
      return safeWrite(KEYS.HISTORY, list);
    },

    deleteHistory(id) {
      return safeWrite(KEYS.HISTORY, this.getHistory().filter((item) => item.id !== id));
    },

    clearHistory() {
      try {
        window.localStorage.removeItem(KEYS.HISTORY);
        return true;
      } catch (_err) {
        return false;
      }
    },

    getSettings() {
      const defaults = {
        mode: "random",
        typePref: "Any",
        specialtyPref: "Any",
        rarityPref: "Legendary",
        hqLocationPref: "Any",
        recruitmentPref: "Any",
        customName: "",
      };
      const stored = safeRead(KEYS.SETTINGS, null);
      if (!stored || typeof stored !== "object") return defaults;
      return { ...defaults, ...stored };
    },

    saveSettings(settings) {
      return safeWrite(KEYS.SETTINGS, settings);
    },

    getUploadsMap() {
      const map = safeRead(KEYS.UPLOADS, {});
      return map && typeof map === "object" && !Array.isArray(map) ? map : {};
    },

    getUpload(guildId) {
      if (!guildId) return null;
      const map = this.getUploadsMap();
      return map[guildId] || null;
    },

    saveUpload(guildId, record) {
      if (!guildId || !record || !record.src) return false;
      const map = this.getUploadsMap();
      const prevMaxSeq = Object.values(map).reduce(
        (max, item) => Math.max(max, (item && item.savedSeq) || 0),
        0
      );
      map[guildId] = {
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

    removeUpload(guildId) {
      if (!guildId) return false;
      const map = this.getUploadsMap();
      if (!(guildId in map)) return true;
      delete map[guildId];
      return safeWrite(KEYS.UPLOADS, map);
    },

    getUploadCount() {
      return Object.keys(this.getUploadsMap()).length;
    },
  };
})(window);
