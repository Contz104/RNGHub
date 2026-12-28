/**
 * CREATURE RNG — Local JSON Data Loader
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
      "creature_types", "species", "elements", "habitats",
      "appearances", "body_structures", "behaviours", "diets",
      "abilities", "rarities", "lore", "relationships", "special_traits",
    ];
    const results = await Promise.all(names.map(loadJson));
    const datasets = {};
    names.forEach((n, idx) => { datasets[n] = results[idx]; });
    return datasets;
  }

  window.CreatureDataLoader = { loadAll };
})(window);
