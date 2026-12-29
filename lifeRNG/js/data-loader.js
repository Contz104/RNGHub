/**
 * LIFE RNG — Local JSON Data Loader
 */
(function (window) {
  "use strict";

  async function loadJson(name) {
    const res = await fetch(`data/${name}.json`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status} loading ${name}.json`);
    return res.json();
  }

  async function loadAll() {
    const names = [
      "names", "origins", "family_backgrounds", "childhood", "education",
      "careers", "life_events", "relationships", "personalities",
      "achievements", "financial_profiles", "life_outcomes", "rarities",
    ];
    const results = await Promise.all(names.map(loadJson));
    const datasets = {};
    names.forEach((n, idx) => { datasets[n] = results[idx]; });
    return datasets;
  }

  window.LifeDataLoader = { loadAll };
})(window);
