/**
 * GUILD RNG — Local JSON Data Loader
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window) {
  "use strict";

  const FILES = [
    "names",
    "types",
    "specialties",
    "ranks",
    "rarities",
    "resources",
    "relationships",
    "lore",
  ];

  async function loadJson(name) {
    const res = await fetch(`data/${name}.json?v=1.0.10`, { cache: "no-store" });
    if (!res.ok) throw new Error(`HTTP ${res.status} while loading data/${name}.json`);
    return res.json();
  }

  async function loadAll() {
    const results = await Promise.all(FILES.map(loadJson));
    const datasets = {};
    FILES.forEach((key, idx) => {
      datasets[key] = results[idx];
    });
    return datasets;
  }

  window.GuildDataLoader = { FILES, loadAll };
})(window);
