/**
 * RELIC RNG — Local JSON Data Loader
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window) {
  "use strict";

  const FILES = [
    "names",
    "types",
    "elements",
    "rarities",
    "abilities",
    "origins",
    "lore",
  ];

  async function loadJson(name) {
    const res = await fetch(`data/${name}.json?v=1.0.9`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status} while loading data/${name}.json`);
    return res.json();
  }

  async function loadAll() {
    const results = await Promise.all(FILES.map(loadJson));
    const datasets = {};
    FILES.forEach((key, i) => {
      datasets[key] = results[i];
    });
    return datasets;
  }

  window.RelicDataLoader = { FILES, loadAll };
})(window);
