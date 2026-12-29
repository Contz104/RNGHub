/**
 * VTUBER RNG — Isolated Browser LocalStorage Persistence Layer
 * Strictly uses prefix `vtuberRNG_*` so zero keys collide with other RNGHub generators.
 * Supports 6-tab Virtual Talent Archive, inline edits, favourites, settings,
 * and 10-slot FIFO compressed image upload management.
 */
(function (window) {
  "use strict";

  const KEYS = {
    profiles: "vtuberRNG_profiles",
    avatars: "vtuberRNG_avatars",
    lores: "vtuberRNG_lores",
    brandings: "vtuberRNG_brandings",
    ideas: "vtuberRNG_ideas",
    collabs: "vtuberRNG_collabs",
    uploads: "vtuberRNG_uploads",
    settings: "vtuberRNG_settings",
    current: "vtuberRNG_current",
    lastAiTs: "vtuberRNG_last_ai_ts",
  };

  const MAX_UPLOADS = 10;
  let uploadSeq = 0;

  function safeParse(raw, fallback) {
    if (!raw) return fallback;
    try {
      const parsed = JSON.parse(raw);
      return parsed == null ? fallback : parsed;
    } catch (_err) {
      return fallback;
    }
  }

  function readKey(key, fallback) {
    try {
      return safeParse(window.localStorage.getItem(key), fallback);
    } catch (_err) {
      return fallback;
    }
  }

  function writeKey(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function tabKey(tab) {
    return KEYS[tab] || KEYS.profiles;
  }

  function getCollection(tab) {
    const arr = readKey(tabKey(tab), []);
    return Array.isArray(arr) ? arr : [];
  }

  function saveToCollection(tab, entry) {
    if (!entry || !entry.id) return { ok: false, reason: "invalid" };
    const list = getCollection(tab);
    if (list.some((x) => x && x.id === entry.id)) {
      return { ok: false, reason: "duplicate" };
    }
    const copy = Object.assign({ savedAt: Date.now(), isFavourite: false, customNote: "" }, entry);
    list.unshift(copy);
    const ok = writeKey(tabKey(tab), list);
    return ok ? { ok: true, entry: copy } : { ok: false, reason: "quota" };
  }

  function updateEntry(tab, id, patch) {
    if (!id || !patch) return false;
    const list = getCollection(tab);
    const idx = list.findIndex((x) => x && x.id === id);
    if (idx === -1) return false;
    list[idx] = Object.assign({}, list[idx], patch, { updatedAt: Date.now() });
    return writeKey(tabKey(tab), list);
  }

  function toggleFavourite(tab, id) {
    const list = getCollection(tab);
    const item = list.find((x) => x && x.id === id);
    if (!item) return false;
    item.isFavourite = !item.isFavourite;
    writeKey(tabKey(tab), list);
    return item.isFavourite;
  }

  function deleteFromCollection(tab, id) {
    const list = getCollection(tab).filter((x) => x && x.id !== id);
    return writeKey(tabKey(tab), list);
  }

  function clearCollection(tab) {
    return writeKey(tabKey(tab), []);
  }

  function getTotalCounts() {
    return {
      profiles: getCollection("profiles").length,
      avatars: getCollection("avatars").length,
      lores: getCollection("lores").length,
      brandings: getCollection("brandings").length,
      ideas: getCollection("ideas").length,
      collabs: getCollection("collabs").length,
    };
  }

  // 10-slot FIFO compressed uploads with monotonic savedSeq tie-breaker
  function getUploadsMap() {
    const map = readKey(KEYS.uploads, {});
    return map && typeof map === "object" && !Array.isArray(map) ? map : {};
  }

  function getUpload(id) {
    if (!id) return null;
    const map = getUploadsMap();
    return map[id] || null;
  }

  function saveUpload(id, payload) {
    if (!id || !payload || !payload.src) return false;
    const map = getUploadsMap();
    uploadSeq += 1;
    map[id] = Object.assign({}, payload, { savedAt: Date.now(), savedSeq: uploadSeq });

    const ids = Object.keys(map);
    if (ids.length > MAX_UPLOADS) {
      ids.sort((a, b) => {
        const ta = (map[a] && map[a].savedAt) || 0;
        const tb = (map[b] && map[b].savedAt) || 0;
        if (ta !== tb) return ta - tb;
        return ((map[a] && map[a].savedSeq) || 0) - ((map[b] && map[b].savedSeq) || 0);
      });
      while (ids.length > MAX_UPLOADS) {
        const oldest = ids.shift();
        delete map[oldest];
      }
    }
    return writeKey(KEYS.uploads, map);
  }

  function removeUpload(id) {
    const map = getUploadsMap();
    if (map[id]) {
      delete map[id];
      return writeKey(KEYS.uploads, map);
    }
    return true;
  }

  function getUploadCount() {
    return Object.keys(getUploadsMap()).length;
  }

  function getSettings() {
    const def = {
      profilePreset: "Any",
      archetypeFilter: "Any",
      outfitThemeFilter: "Any",
      worldPreset: "Any",
      personalityPreset: "Any",
      contentFilter: "Any",
      loreDetail: "detailed",
      batchCount: 3,
      archiveTab: "profiles",
      locks: {
        identity: false,
        archetype: false,
        avatar: false,
        lore: false,
        personality: false,
        streaming: false,
        branding: false,
      },
    };
    const stored = readKey(KEYS.settings, null);
    if (!stored || typeof stored !== "object") return def;
    return Object.assign({}, def, stored, {
      locks: Object.assign({}, def.locks, stored.locks || {}),
    });
  }

  function saveSettings(settings) {
    return writeKey(KEYS.settings, settings);
  }

  function getCurrentProfile() {
    const cur = readKey(KEYS.current, null);
    return cur && cur.id && cur.identity ? cur : null;
  }

  function saveCurrentProfile(profile) {
    return writeKey(KEYS.current, profile);
  }

  function getLastAiTimestamp() {
    const val = readKey(KEYS.lastAiTs, 0);
    return typeof val === "number" && isFinite(val) ? val : 0;
  }

  function setLastAiTimestamp(ts) {
    return writeKey(KEYS.lastAiTs, Number(ts) || Date.now());
  }

  window.VtuberStorage = {
    KEYS,
    MAX_UPLOADS,
    getCollection,
    saveToCollection,
    updateEntry,
    toggleFavourite,
    deleteFromCollection,
    clearCollection,
    getTotalCounts,
    getUpload,
    saveUpload,
    removeUpload,
    getUploadCount,
    getSettings,
    saveSettings,
    getCurrentProfile,
    saveCurrentProfile,
    getLastAiTimestamp,
    setLastAiTimestamp,
  };
})(window);
