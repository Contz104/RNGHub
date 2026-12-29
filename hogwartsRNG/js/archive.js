/**
 * HOGWARTS RNG — Isolated LocalStorage Wizard Archive, Settings & JSON Import/Export
 * Strictly uses prefix `hogwartsRNG_*` so zero keys collide with other RNGHub generators.
 * Supports all 8 entry categories, search, filter, sort, delete, JSON export/import validation,
 * recent profiles, settings persistence, and 10-slot FIFO compressed image uploads.
 */
(function (window) {
  "use strict";

  const KEYS = {
    archive: "hogwartsRNG_archive",
    recent: "hogwartsRNG_recent",
    houseHistory: "hogwartsRNG_house_history",
    uploads: "hogwartsRNG_uploads",
    settings: "hogwartsRNG_settings",
    current: "hogwartsRNG_current",
    lastAiTs: "hogwartsRNG_last_ai_ts",
  };

  const VALID_TYPES = ["complete", "wizard", "house", "wand", "patronus", "spell", "creature", "schoolLife"];
  const MAX_UPLOADS = 10;
  const MAX_RECENT = 8;
  let uploadSeq = 0;

  const DEFAULT_SETTINGS = {
    soundEffects: true,
    animations: true,
    theme: "castle-midnight",
    reduceMotion: false,
  };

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

  // Unified Archive (supports all 8 categories)
  function getArchive() {
    const arr = readKey(KEYS.archive, []);
    return Array.isArray(arr) ? arr.filter((x) => x && x.id && x.type) : [];
  }

  function saveEntry(entry) {
    if (!entry || !entry.id || !VALID_TYPES.includes(entry.type)) {
      return { ok: false, reason: "invalid" };
    }
    const list = getArchive();
    if (list.some((x) => x.id === entry.id)) {
      return { ok: false, reason: "duplicate" };
    }
    const copy = Object.assign({ savedAt: Date.now() }, entry);
    list.unshift(copy);
    const ok = writeKey(KEYS.archive, list);
    return ok ? { ok: true, entry: copy } : { ok: false, reason: "quota" };
  }

  function deleteEntry(id) {
    const list = getArchive().filter((x) => x.id !== id);
    return writeKey(KEYS.archive, list);
  }

  function clearArchive() {
    return writeKey(KEYS.archive, []);
  }

  function queryArchive(filters) {
    const f = filters || {};
    const q = String(f.search || "").trim().toLowerCase();
    const category = f.category || "All";
    const sort = f.sort || "newest";

    const filtered = getArchive().filter((item) => {
      if (category !== "All" && item.type !== category) return false;
      if (q) {
        const hay = [
          item.name,
          item.id,
          item.type,
          item.assignedHouse,
          item.woodType,
          item.coreType,
          item.animal,
          item.category,
          item.species,
          item.house && item.house.assignedHouse,
          item.wizard && item.wizard.fullName,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const sorted = filtered.slice();
    if (sort === "oldest") {
      sorted.sort((a, b) => (a.savedAt || 0) - (b.savedAt || 0));
    } else if (sort === "name_asc") {
      sorted.sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
    } else {
      sorted.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
    }
    return sorted;
  }

  // Export & Validated JSON Import
  function exportArchiveJson() {
    return JSON.stringify(
      {
        app: "HOGWARTS RNG",
        version: "1.0.0",
        exportedAt: new Date().toISOString(),
        entries: getArchive(),
      },
      null,
      2
    );
  }

  function validateImportedPayload(rawText) {
    let parsed;
    try {
      parsed = JSON.parse(String(rawText || ""));
    } catch (_err) {
      return { ok: false, error: "File is not valid JSON." };
    }

    const entries = Array.isArray(parsed)
      ? parsed
      : parsed && typeof parsed === "object" && Array.isArray(parsed.entries)
        ? parsed.entries
        : null;

    if (!entries) {
      return { ok: false, error: "JSON must be an array or an object with an 'entries' array." };
    }

    const valid = [];
    for (let i = 0; i < entries.length; i++) {
      const e = entries[i];
      if (!e || typeof e !== "object") continue;
      if (typeof e.id !== "string" || !e.id.trim()) continue;
      if (typeof e.name !== "string" || !e.name.trim()) continue;
      if (!VALID_TYPES.includes(e.type)) continue;
      valid.push(Object.assign({ savedAt: Date.now() }, e));
    }

    if (valid.length === 0) {
      return { ok: false, error: "No valid HOGWARTS RNG archive entries found in JSON." };
    }
    return { ok: true, entries: valid };
  }

  function importArchiveJson(rawText) {
    const check = validateImportedPayload(rawText);
    if (!check.ok) return check;
    const existing = getArchive();
    const existingIds = new Set(existing.map((x) => x.id));
    let added = 0;
    check.entries.forEach((entry) => {
      if (!existingIds.has(entry.id)) {
        existing.unshift(entry);
        existingIds.add(entry.id);
        added += 1;
      }
    });
    const saved = writeKey(KEYS.archive, existing);
    if (!saved) return { ok: false, error: "Storage quota exceeded while importing JSON." };
    return { ok: true, added, total: existing.length };
  }

  // Recently Generated Profiles
  function getRecentProfiles() {
    const arr = readKey(KEYS.recent, []);
    return Array.isArray(arr) ? arr : [];
  }

  function pushRecentProfile(profile) {
    if (!profile || !profile.id) return;
    const list = getRecentProfiles().filter((x) => x && x.id !== profile.id);
    list.unshift(profile);
    writeKey(KEYS.recent, list.slice(0, MAX_RECENT));
  }

  // House Sorting History
  function getHouseHistory() {
    const arr = readKey(KEYS.houseHistory, []);
    return Array.isArray(arr) ? arr : [];
  }

  function pushHouseHistory(houseResult) {
    if (!houseResult || !houseResult.id) return;
    const list = getHouseHistory().filter((x) => x && x.id !== houseResult.id);
    list.unshift(houseResult);
    writeKey(KEYS.houseHistory, list.slice(0, 12));
  }

  // 10-Slot FIFO Uploads (strictly isolated hogwartsRNG_uploads key)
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
        delete map[ids.shift()];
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

  // Settings & Current Profile
  function getSettings() {
    const stored = readKey(KEYS.settings, null);
    if (!stored || typeof stored !== "object") return Object.assign({}, DEFAULT_SETTINGS);
    return Object.assign({}, DEFAULT_SETTINGS, stored);
  }

  function saveSettings(settings) {
    return writeKey(KEYS.settings, Object.assign({}, DEFAULT_SETTINGS, settings));
  }

  function resetSettings() {
    return saveSettings(DEFAULT_SETTINGS);
  }

  function getCurrentComplete() {
    const cur = readKey(KEYS.current, null);
    return cur && cur.id && cur.wizard ? cur : null;
  }

  function saveCurrentComplete(profile) {
    return writeKey(KEYS.current, profile);
  }

  function getLastAiTimestamp() {
    const val = readKey(KEYS.lastAiTs, 0);
    return typeof val === "number" && isFinite(val) ? val : 0;
  }

  function setLastAiTimestamp(ts) {
    return writeKey(KEYS.lastAiTs, Number(ts) || Date.now());
  }

  // Clear ONLY hogwartsRNG_* keys
  function clearAllHogwartsData() {
    Object.values(KEYS).forEach((k) => {
      try {
        window.localStorage.removeItem(k);
      } catch (_err) {
        // ignore
      }
    });
    return true;
  }

  window.HogwartsArchive = {
    KEYS,
    VALID_TYPES,
    MAX_UPLOADS,
    DEFAULT_SETTINGS,
    getArchive,
    saveEntry,
    deleteEntry,
    clearArchive,
    queryArchive,
    exportArchiveJson,
    validateImportedPayload,
    importArchiveJson,
    getRecentProfiles,
    pushRecentProfile,
    getHouseHistory,
    pushHouseHistory,
    getUpload,
    saveUpload,
    removeUpload,
    getUploadCount,
    getSettings,
    saveSettings,
    resetSettings,
    getCurrentComplete,
    saveCurrentComplete,
    getLastAiTimestamp,
    setLastAiTimestamp,
    clearAllHogwartsData,
  };
})(window);
