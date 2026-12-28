/**
 * CYBER RNG — Local JSON Data Loader
 */
(function (window) {
  "use strict";

  async function loadJson(path) {
    const res = await fetch(path, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status} loading ${path}`);
    return res.json();
  }

  async function loadAll() {
    const names = ["characters", "factions", "technology", "abilities", "specializations", "backgrounds"];
    const results = await Promise.all(names.map((n) => loadJson(`data/${n}.json`)));
    const datasets = {};
    names.forEach((n, idx) => {
      datasets[n] = results[idx];
    });
    return datasets;
  }

  window.CyberDataLoader = { loadAll };
})(window);
