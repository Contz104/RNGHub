/**
 * KINGDOM RNG — Attribute Coherence & Compatibility Logic
 */
(function (window) {
  "use strict";

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function pickUnique(arr, count) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = copy[i];
      copy[i] = copy[j];
      copy[j] = tmp;
    }
    return copy.slice(0, Math.min(count, copy.length));
  }

  function selectGeographyAndClimate(kingdomType, geoList, climateList, preferredClimate) {
    const geoPool = Array.isArray(kingdomType.geoBias) && kingdomType.geoBias.length
      ? geoList.filter((g) => kingdomType.geoBias.includes(g.name))
      : geoList;
    const primaryGeo = geoPool.length > 0 && Math.random() < 0.8 ? pick(geoPool) : pick(geoList);

    let climate;
    if (preferredClimate && preferredClimate !== "Any") {
      climate = climateList.find((c) => c.name === preferredClimate) || pick(climateList);
    } else if (Array.isArray(primaryGeo.compatibleClimates) && primaryGeo.compatibleClimates.length) {
      const compat = climateList.filter((c) => primaryGeo.compatibleClimates.includes(c.name));
      climate = compat.length > 0 ? pick(compat) : pick(climateList);
    } else {
      climate = pick(climateList);
    }

    const otherGeos = geoList.filter((g) => g.name !== primaryGeo.name).map((g) => g.name);
    const secondary = pickUnique(otherGeos, 2);

    return { primaryGeo, secondary, climate };
  }

  function selectGovernment(kingdomType, govList, preferredGov) {
    if (preferredGov && preferredGov !== "Any") {
      return govList.find((g) => g.name === preferredGov) || pick(govList);
    }
    if (Array.isArray(kingdomType.preferredGovernments) && Math.random() < 0.8) {
      const compat = govList.filter((g) => kingdomType.preferredGovernments.includes(g.name));
      if (compat.length > 0) return pick(compat);
    }
    return pick(govList);
  }

  function selectEconomyAndResources(kingdomType, economyTypes, allResources) {
    const typeName = kingdomType.name;
    let econPool = economyTypes;
    if (typeName === "Merchant Kingdom" || typeName === "Island Kingdom") {
      econPool = economyTypes.filter((e) => ["Trade", "Maritime Commerce", "Mixed Economy"].includes(e.name));
    } else if (typeName === "Dwarven Kingdom" || typeName === "Underground Kingdom") {
      econPool = economyTypes.filter((e) => ["Mining", "Craftsmanship", "Manufacturing"].includes(e.name));
    } else if (typeName === "Arcane Kingdom") {
      econPool = economyTypes.filter((e) => ["Magical Industry", "Craftsmanship", "Trade"].includes(e.name));
    }
    const economyType = econPool.length > 0 && Math.random() < 0.8 ? pick(econPool) : pick(economyTypes);

    const typRes = Array.isArray(kingdomType.typicalResources) ? kingdomType.typicalResources : [];
    const chosen = pickUnique(typRes, Math.min(2, typRes.length));
    const rem = allResources.filter((r) => !chosen.includes(r));
    pickUnique(rem, 4 - chosen.length).forEach((r) => chosen.push(r));

    return { economyType, resources: chosen };
  }

  window.KingdomLogic = {
    selectGeographyAndClimate,
    selectGovernment,
    selectEconomyAndResources,
  };
})(window);
