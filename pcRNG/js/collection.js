/**
 * PC RNG — Isolated LocalStorage PC Build Collection, Settings & JSON Import/Export
 * Strictly uses prefix `pcRNG_*` so zero keys collide with other RNGHub generators.
 */
(function (window) {
  "use strict";

  const KEYS = {
    collection: "pcRNG_collection",
    recent: "pcRNG_recent",
    uploads: "pcRNG_uploads",
    settings: "pcRNG_settings",
    lastAiTs: "pcRNG_last_ai_ts",
  };

  const MAX_UPLOADS = 10;
  const MAX_RECENT = 6;
  let uploadSeq = 0;

  const DEFAULT_SETTINGS = {
    soundEffects: true,
    animations: true,
    theme: "dark-hardware",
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
    try { return safeParse(window.localStorage.getItem(key), fallback); }
    catch (_err) { return fallback; }
  }

  function writeKey(key, val) {
    try { window.localStorage.setItem(key, JSON.stringify(val)); return true; }
    catch (_err) { return false; }
  }

  function getCollection() {
    const arr = readKey(KEYS.collection, []);
    return Array.isArray(arr) ? arr.filter((b) => b && b.id && b.cpu && b.motherboard) : [];
  }

  function saveBuild(build) {
    if (!build || !build.id || !build.cpu) return { ok: false, reason: "invalid" };
    const list = getCollection();
    if (list.some((x) => x.id === build.id)) return { ok: false, reason: "duplicate" };
    const copy = Object.assign({ savedAt: Date.now() }, build);
    list.unshift(copy);
    return writeKey(KEYS.collection, list) ? { ok: true, entry: copy } : { ok: false, reason: "quota" };
  }

  function deleteBuild(id) {
    return writeKey(KEYS.collection, getCollection().filter((x) => x.id !== id));
  }

  function clearCollection() {
    return writeKey(KEYS.collection, []);
  }

  function queryCollection(filters) {
    const f = filters || {};
    const q = String(f.search || "").trim().toLowerCase();
    const budget = f.budget || "All";
    const usage = f.usage || "All";
    const rarity = f.rarity || "All";
    const rank = f.rank || "All";
    const sort = f.sort || "newest";

    const filtered = getCollection().filter((b) => {
      if (budget !== "All" && (!b.budgetTier || b.budgetTier.name !== budget)) return false;
      if (usage !== "All" && b.intendedUsage !== usage) return false;
      if (rarity !== "All" && (!b.rarity || b.rarity.name !== rarity)) return false;
      if (rank !== "All" && b.rank !== rank) return false;
      if (q && !`${b.name} ${b.codename} ${b.id} ${b.cpu.model} ${b.gpu.model}`.toLowerCase().includes(q)) return false;
      return true;
    });

    const out = filtered.slice();
    if (sort === "oldest") out.sort((a, b) => (a.savedAt || 0) - (b.savedAt || 0));
    else if (sort === "cost_asc") out.sort((a, b) => (a.estimatedCostRM || 0) - (b.estimatedCostRM || 0));
    else if (sort === "cost_desc") out.sort((a, b) => (b.estimatedCostRM || 0) - (a.estimatedCostRM || 0));
    else out.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
    return out;
  }

  function exportJson() {
    return JSON.stringify(
      {
        app: "PC RNG",
        version: "1.0.0",
        exportedAt: new Date().toISOString(),
        builds: getCollection(),
      },
      null,
      2
    );
  }

  function importJson(rawText) {
    let parsed;
    try { parsed = JSON.parse(String(rawText || "")); }
    catch (_err) { return { ok: false, error: "File is not valid JSON." }; }
    const items = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.builds) ? parsed.builds : null;
    if (!items) return { ok: false, error: "JSON must be an array or an object with a 'builds' array." };

    const valid = items.filter((b) =>
      b && typeof b.id === "string" && typeof b.name === "string" &&
      b.cpu && b.gpu && b.motherboard && b.ram && b.storage && b.psu && b.pcCase && b.cooler
    );
    if (!valid.length) return { ok: false, error: "No valid PC RNG build records found in JSON." };

    const existing = getCollection();
    const ids = new Set(existing.map((x) => x.id));
    let added = 0;
    valid.forEach((b) => {
      if (!ids.has(b.id)) {
        existing.unshift(Object.assign({ savedAt: Date.now() }, b));
        ids.add(b.id);
        added += 1;
      }
    });
    return writeKey(KEYS.collection, existing) ? { ok: true, added, total: existing.length } : { ok: false, error: "Storage quota full." };
  }

  function getRecent() {
    const arr = readKey(KEYS.recent, []);
    return Array.isArray(arr) ? arr : [];
  }

  function pushRecent(build) {
    if (!build || !build.id) return;
    const list = getRecent().filter((x) => x && x.id !== build.id);
    list.unshift(build);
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

  function clearAllPcData() {
    Object.values(KEYS).forEach((k) => {
      try { window.localStorage.removeItem(k); } catch (_err) { /* ignore */ }
    });
    return true;
  }

  window.PcCollection = {
    KEYS,
    MAX_UPLOADS,
    DEFAULT_SETTINGS,
    getCollection,
    saveBuild,
    deleteBuild,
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
    clearAllPcData,
  };
})(window);
