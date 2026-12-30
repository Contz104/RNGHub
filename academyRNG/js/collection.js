/**
 * ACADEMY RNG — Strictly Isolated LocalStorage Collection, Settings & Uploads
 * Prefix: `academyRNG_*` (zero interference with other RNGHub generators).
 */
(function (window) {
  "use strict";

  const KEYS = {
    collection: "academyRNG_collection",
    recent: "academyRNG_recent",
    uploads: "academyRNG_uploads",
    settings: "academyRNG_settings",
    lastAiTs: "academyRNG_last_ai_ts",
  };

  const MAX_UPLOADS = 10;
  const MAX_RECENT = 6;
  let uploadSeq = 0;

  const DEFAULT_SETTINGS = {
    soundEffects: true,
    animations: true,
    theme: "dark-academia",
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
    try { return safeParse(window.localStorage.getItem(key), fallback); }
    catch (_err) { return fallback; }
  }

  function writeKey(key, val) {
    try { window.localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (_err) { return false; }
  }

  function isValidAcademy(a) {
    return Boolean(
      a &&
      typeof a.id === "string" &&
      a.identity && typeof a.identity.name === "string" && typeof a.identity.academyType === "string" &&
      a.emblem && a.students && typeof a.students.totalPopulation === "number" &&
      Array.isArray(a.curriculum) && Array.isArray(a.staff) && Array.isArray(a.facilities)
    );
  }

  function getCollection() {
    const arr = readKey(KEYS.collection, []);
    return Array.isArray(arr) ? arr.filter(isValidAcademy) : [];
  }

  function saveAcademy(academy) {
    if (!isValidAcademy(academy)) return { ok: false, reason: "invalid" };
    const list = getCollection();
    const existingIdx = list.findIndex((x) => x.id === academy.id);
    const copy = Object.assign({ savedAt: Date.now() }, JSON.parse(JSON.stringify(academy)));
    if (existingIdx >= 0) {
      list[existingIdx] = copy;
      return writeKey(KEYS.collection, list) ? { ok: true, updated: true, entry: copy } : { ok: false, reason: "quota" };
    }
    list.unshift(copy);
    return writeKey(KEYS.collection, list) ? { ok: true, updated: false, entry: copy } : { ok: false, reason: "quota" };
  }

  function deleteAcademy(id) {
    return writeKey(KEYS.collection, getCollection().filter((x) => x.id !== id));
  }

  function clearCollection() {
    return writeKey(KEYS.collection, []);
  }

  function queryCollection(filters) {
    const f = filters || {};
    const q = String(f.search || "").trim().toLowerCase();
    const type = f.type || "All";
    const size = f.size || "All";
    const rank = f.rank || "All";
    const rarity = f.rarity || "All";
    const sort = f.sort || "newest";

    const filtered = getCollection().filter((a) => {
      if (type !== "All" && a.identity.academyType !== type) return false;
      if (size !== "All" && a.identity.size !== size) return false;
      if (rank !== "All" && a.rank !== rank) return false;
      if (rarity !== "All" && (!a.rarity || a.rarity.name !== rarity)) return false;
      if (q && !`${a.identity.name} ${a.identity.fullName} ${a.identity.alias} ${a.id} ${a.identity.academyType}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const out = filtered.slice();
    if (sort === "oldest") out.sort((a, b) => (a.savedAt || 0) - (b.savedAt || 0));
    else if (sort === "reputation_desc") out.sort((a, b) => (b.metrics.academicReputation || 0) - (a.metrics.academicReputation || 0));
    else if (sort === "population_desc") out.sort((a, b) => (b.students.totalPopulation || 0) - (a.students.totalPopulation || 0));
    else out.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
    return out;
  }

  function exportJson() {
    return JSON.stringify(
      {
        app: "ACADEMY RNG",
        version: "1.0.0",
        exportedAt: new Date().toISOString(),
        academies: getCollection(),
      },
      null,
      2
    );
  }

  function importJson(rawText) {
    let parsed;
    try { parsed = JSON.parse(String(rawText || "")); }
    catch (_err) { return { ok: false, error: "File is not valid JSON." }; }

    const items = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.academies) ? parsed.academies : null;
    if (!items) return { ok: false, error: "JSON must be an array or an object with an 'academies' array." };

    const valid = items.filter(isValidAcademy);
    if (!valid.length) return { ok: false, error: "No valid ACADEMY RNG records found in JSON." };

    const existing = getCollection();
    const ids = new Set(existing.map((x) => x.id));
    let added = 0;
    valid.forEach((a) => {
      if (!ids.has(a.id)) {
        existing.unshift(Object.assign({ savedAt: Date.now() }, a));
        ids.add(a.id);
        added += 1;
      }
    });
    return writeKey(KEYS.collection, existing) ? { ok: true, added, total: existing.length } : { ok: false, error: "LocalStorage quota exceeded." };
  }

  function getRecent() {
    const arr = readKey(KEYS.recent, []);
    return Array.isArray(arr) ? arr.filter(isValidAcademy) : [];
  }

  function pushRecent(academy) {
    if (!isValidAcademy(academy)) return;
    const list = getRecent().filter((x) => x.id !== academy.id);
    list.unshift(academy);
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
    if (map[id]) { delete map[id]; return writeKey(KEYS.uploads, map); }
    return true;
  }

  function getUploadCount() {
    return Object.keys(getUploadsMap()).length;
  }

  function getSettings() {
    const s = readKey(KEYS.settings, null);
    return s && typeof s === "object" ? Object.assign({}, DEFAULT_SETTINGS, s) : Object.assign({}, DEFAULT_SETTINGS);
  }

  function saveSettings(s) {
    return writeKey(KEYS.settings, Object.assign({}, DEFAULT_SETTINGS, s));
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

  function clearAllAcademyData() {
    Object.values(KEYS).forEach((k) => {
      try { window.localStorage.removeItem(k); } catch (_err) { /* ignore */ }
    });
    return true;
  }

  window.AcademyCollection = {
    KEYS,
    MAX_UPLOADS,
    DEFAULT_SETTINGS,
    isValidAcademy,
    getCollection,
    saveAcademy,
    deleteAcademy,
    clearCollection,
    queryCollection,
    exportJson,
    importJson,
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
    clearAllAcademyData,
  };
})(window);
