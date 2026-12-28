/**
 * ADVENTURER RNG — Local JSON Data Loader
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
      "races", "classes", "backgrounds", "equipment", "abilities",
      "attributes", "ranks", "rarities", "adventure_history",
      "guilds", "quests", "personalities",
    ];
    const results = await Promise.all(names.map(loadJson));
    const datasets = {};
    names.forEach((n, idx) => { datasets[n] = results[idx]; });
    return datasets;
  }

  window.AdventurerDataLoader = { loadAll };
})(window);
