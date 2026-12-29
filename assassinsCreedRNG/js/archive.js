/**
 * ASSASSIN'S CREED RNG — Isolated LocalStorage Archive, Settings & JSON Import/Export
 * Strictly uses prefix `assassinsCreedRNG_*` so zero keys collide with other generators.
 * Hidden Blade collection is kept independently in `assassinsCreedRNG_hidden_blades`.
 */
(function (window) {
  "use strict";

  const KEYS = {
    archive: "assassinsCreedRNG_archive",
    recent: "assassinsCreedRNG_recent",
    uploads: "assassinsCreedRNG_uploads",
    settings: "assassinsCreedRNG_settings",
    current: "assassinsCreedRNG_current",
    lastAiTs: "assassinsCreedRNG_last_ai_ts",
  };

  const VALID_TYPES = ["complete", "assassin", "brotherhood", "era", "hiddenBlade", "creed", "mission", "artifact"];
  const MAX_UPLOADS = 10;
  const MAX_RECENT = 8;
  let uploadSeq = 0;

  const DEFAULT_SETTINGS = {
    soundEffects: true,
    animations: true,
    theme: "animus-obsidian",
    reduceMotion: false,
  };

  function safeParse(raw, fallback) {
    if (!raw) return fallback;
    try {
      const p = JSON.parse(raw);
      return p == null ? fallback : p;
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

  function writeKey(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function getArchive() {
    const arr = readKey(KEYS.archive, []);
    return Array.isArray(arr) ? arr.filter((x) => x && x.id && VALID_TYPES.includes(x.type)) : [];
  }

  function saveEntry(entry) {
    if (!entry || !entry.id || !VALID_TYPES.includes(entry.type)) {
      return { ok: false, reason: "invalid" };
    }
    const list = getArchive();
    if (list.some((x) => x.id === entry.id)) return { ok: false, reason: "duplicate" };
    const copy = Object.assign({ savedAt: Date.now() }, entry);
    list.unshift(copy);
    return writeKey(KEYS.archive, list) ? { ok: true, entry: copy } : { ok: false, reason: "quota" };
  }

  function deleteEntry(id) {
    return writeKey(KEYS.archive, getArchive().filter((x) => x.id !== id));
  }

  function clearArchive() {
    return writeKey(KEYS.archive, []);
  }

  function queryArchive(filters) {
    const f = filters || {};
    const q = String(f.search || "").trim().toLowerCase();
    const cat = f.category || "All";
    const sort = f.sort || "newest";

    const filtered = getArchive().filter((x) => {
      if (cat !== "All" && x.type !== cat) return false;
      if (q) {
        const hay = [
          x.name, x.id, x.type, x.codename, x.era, x.bladeType, x.category,
          x.identity && x.identity.fullName,
          x.brotherhood && x.brotherhood.brotherhoodName,
        ].filter(Boolean).join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const out = filtered.slice();
    if (sort === "oldest") out.sort((a, b) => (a.savedAt || 0) - (b.savedAt || 0));
    else if (sort === "name_asc") out.sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
    else out.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
    return out;
  }

  function exportArchiveJson() {
    return JSON.stringify(
      {
        app: "ASSASSIN'S CREED RNG",
        version: "1.0.0",
        exportedAt: new Date().toISOString(),
        entries: getArchive(),
      },
      null,
      2
    );
  }

  function importArchiveJson(rawText) {
    let parsed;
    try {
      parsed = JSON.parse(String(rawText || ""));
    } catch (_err) {
      return { ok: false, error: "File is not valid JSON." };
    }
    const items = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.entries) ? parsed.entries : null;
    if (!items) return { ok: false, error: "JSON must be an array or object with 'entries'." };
    const valid = items.filter((e) => e && typeof e.id === "string" && typeof e.name === "string" && VALID_TYPES.includes(e.type));
    if (!valid.length) return { ok: false, error: "No valid Assassin Archive entries found." };

    const existing = getArchive();
    const ids = new Set(existing.map((x) => x.id));
    let added = 0;
    valid.forEach((e) => {
      if (!ids.has(e.id)) {
        existing.unshift(Object.assign({ savedAt: Date.now() }, e));
        ids.add(e.id);
        added += 1;
      }
    });
    return writeKey(KEYS.archive, existing) ? { ok: true, added, total: existing.length } : { ok: false, error: "Storage quota full." };
  }

  function getRecent() {
    const arr = readKey(KEYS.recent, []);
    return Array.isArray(arr) ? arr : [];
  }

  function pushRecent(profile) {
    if (!profile || !profile.id) return;
    const list = getRecent().filter((x) => x && x.id !== profile.id);
    list.unshift(profile);
    writeKey(KEYS.recent, list.slice(0, MAX_RECENT));
  }

  function getUploadsMap() {
    const map = readKey(KEYS.uploads, {});
    return map && typeof map === "object" && !Array.isArray(map) ? map : {};
  }

  function getUpload(id) {
    return id ? getUploadsMap()[id] || null : null;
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
        return ta !== tb ? ta - tb : ((map[a] && map[a].savedSeq) || 0) - ((map[b] && map[b].savedSeq) || 0);
      });
      while (ids.length > MAX_UPLOADS) delete map[ids.shift()];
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
    const s = readKey(KEYS.settings, null);
    return s && typeof s === "object" ? Object.assign({}, DEFAULT_SETTINGS, s) : Object.assign({}, DEFAULT_SETTINGS);
  }

  function saveSettings(settings) {
    return writeKey(KEYS.settings, Object.assign({}, DEFAULT_SETTINGS, settings));
  }

  function resetSettings() {
    return saveSettings(DEFAULT_SETTINGS);
  }

  function getLastAiTimestamp() {
    const v = readKey(KEYS.lastAiTs, 0);
    return typeof v === "number" && isFinite(v) ? v : 0;
  }

  function setLastAiTimestamp(ts) {
    return writeKey(KEYS.lastAiTs, Number(ts) || Date.now());
  }

  function clearAllAcData() {
    Object.values(KEYS).forEach((k) => {
      try { window.localStorage.removeItem(k); } catch (_err) { /* ignore */ }
    });
    if (window.AcHiddenBlade) window.AcHiddenBlade.clearCollection();
    return true;
  }

  window.AcArchive = {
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
    importArchiveJson,
    getRecent,
    pushRecent,
    getUpload,
    saveUpload,
    removeUpload,
    getUploadCount,
    getSettings,
    saveSettings,
    resetSettings,
    getLastAiTimestamp,
    setLastAiTimestamp,
    clearAllAcData,
  };
})(window);
