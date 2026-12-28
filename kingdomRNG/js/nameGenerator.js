/**
 * KINGDOM RNG — Fantasy Kingdom & City Name Generator
 */
(function (window) {
  "use strict";

  const PREFIXES = [
    "Aether", "Val", "Elder", "Drake", "Sol", "Vey", "Ashen", "Thal",
    "Raven", "Frost", "Aure", "Star", "Silver", "Iron", "Moon", "Dawn",
    "Cael", "High", "Myth", "Obsid"
  ];

  const ROOTS = [
    "or", "er", "mar", "en", "ar", "in", "al", "el", "un", "an"
  ];

  const SUFFIXES = [
    "ia", "ion", "mere", "moor", "vale", "crest", "haven", "rath",
    "holm", "spire", "gard", "fell", "wyn", "dor", "land", "keep"
  ];

  const SAMPLE_FAMOUS = [
    "Aetherion", "Valdoria", "Eldermere", "Drakemoor", "Solmaria",
    "Veyrath", "Ashenvale", "Thaloria", "Ravencrest", "Frosthaven"
  ];

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function generateKingdomName(avoidSet) {
    const blocked = avoidSet || new Set();
    for (let i = 0; i < 20; i += 1) {
      let candidate;
      const roll = Math.random();
      if (roll < 0.14) {
        candidate = pick(SAMPLE_FAMOUS);
      } else if (roll < 0.68) {
        candidate = `${pick(PREFIXES)}${pick(SUFFIXES)}`;
      } else {
        candidate = `${pick(PREFIXES)}${pick(ROOTS)}${pick(SUFFIXES)}`;
      }
      if (!blocked.has(candidate)) return candidate;
    }
    return `${pick(PREFIXES)}${pick(SUFFIXES)}`;
  }

  function generateCityName(citiesData) {
    const prefixes = (citiesData && citiesData.cityPrefixes) || PREFIXES;
    const suffixes = (citiesData && citiesData.citySuffixes) || SUFFIXES;
    return `${pick(prefixes)}${pick(suffixes)}`;
  }

  function generateHouseName(royalData) {
    const prefixes = (royalData && royalData.housePrefixes) || PREFIXES;
    const suffixes = (royalData && royalData.houseSuffixes) || ["mont", "crest", "vane"];
    return `House ${pick(prefixes)}${pick(suffixes)}`;
  }

  window.KingdomNameGenerator = {
    generateKingdomName,
    generateCityName,
    generateHouseName,
  };
})(window);
