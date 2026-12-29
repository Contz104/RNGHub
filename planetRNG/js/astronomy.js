/**
 * PLANET RNG — Astronomical Characteristics Engine
 * Generates internally consistent star systems, orbital mechanics, gravity,
 * atmospheres, magnetic fields, moon counts, ring systems, and solar exposure.
 */
(function (window) {
  "use strict";

  const DATA = window.PlanetData;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function generateAstronomy(typeObj, rarityObj, rankObj, overrides) {
    const ov = overrides || {};
    const isRogue = typeObj.name === "Rogue Planet" || typeObj.baseFamily === "Rogue Planet";
    const isMega = typeObj.group === "constructed";

    const starSystemName =
      ov.starSystemName ||
      (isRogue
        ? `Interstellar Drift Sector-${randInt(10, 99)}`
        : `${pick(DATA.STARS.prefixes)}-${randInt(104, 998)}`);

    const hostStarObj = ov.hostStarType
      ? { name: ov.hostStarType, exposure: ov.solarExposure || "Balanced Stellar Radiance" }
      : isRogue
      ? { name: "None (Unbound Interstellar Wanderer)", exposure: "Deep Starlight Only (Internal Geothermal Warmth)" }
      : pick(DATA.STARS.types);

    const orbitPosNum = ov.orbitalIndex || (typeObj.group === "gas" ? randInt(4, 8) : typeObj.group === "volcanic" ? randInt(1, 2) : randInt(2, 6));
    const orbitalPosition = isRogue
      ? "Unbound Galactic Drift"
      : `Orbit #${orbitPosNum} (${orbitPosNum <= 2 ? "Inner Zone" : orbitPosNum <= 4 ? "Goldilocks / Mid-Zone" : "Outer System"})`;

    const orbitalPeriod = isRogue
      ? "Drifting (~240M Years / Galactic Revolution)"
      : `${randInt(48, 920) * Math.max(1, Math.floor(orbitPosNum / 2))} Local Days`;

    const rotationPeriod = typeObj.name === "Lava Planet"
      ? "Tidally Locked (Perpetual Day & Night Sides)"
      : `${randInt(11, 64)} Standard Hours`;

    const gravityLevel = pick(typeObj.gravityPool);
    const radiusCategory = pick(typeObj.radiusPool);
    const massCategory = pick(typeObj.massPool);
    const atmosphericComposition = typeObj.atmoBase;

    let magneticField = "Strong Protective Magnetosphere";
    if (isMega) {
      magneticField = "Engineered Polar Field Generators (Stable)";
    } else if (typeObj.group === "gas") {
      magneticField = "Colossal Radiation-Belt Magnetosphere";
    } else if (typeObj.name === "Desert Planet" || typeObj.name === "Toxic Planet") {
      magneticField = pick(["Moderate Shifting Magnetosphere", "Weakened Relic Magnetic Shield"]);
    } else if (rarityObj && rarityObj.tier >= 5) {
      magneticField = "Resonant Dual-Dipole Aurora Magnetosphere";
    }

    const [mMin, mMax] = typeObj.moonRange || [0, 3];
    const numberOfMoons = randInt(mMin, mMax);

    const hasRings = Math.random() < (typeObj.ringChance || 0.25);
    const ringSystem = hasRings
      ? pick(DATA.STARS.ringStyles.slice(1))
      : "None Detected";

    return {
      starSystemName,
      hostStarType: hostStarObj.name,
      orbitalPosition,
      orbitalPeriod,
      rotationPeriod,
      gravityLevel,
      radiusCategory,
      massCategory,
      atmosphericComposition,
      magneticField,
      numberOfMoons,
      ringSystem,
      solarExposure: hostStarObj.exposure,
    };
  }

  function generateMoons(planetName, count, typeObj) {
    const safeCount = Math.min(count, 6); // display up to 6 detailed major moons
    const list = [];
    const suffixes = ["I", "II", "III", "IV", "V", "VI"];
    for (let i = 0; i < safeCount; i += 1) {
      const mType = pick(DATA.MOONS.types);
      const env = mType.includes("Ice")
        ? "Sub-zero glacial crust over subsurface tidal vents"
        : mType.includes("Volcanic")
        ? "Tidal-heated obsidian ridges and sulfur plumes"
        : mType.includes("Sanctuary")
        ? "Thin breathable twilight valley with moss basins"
        : mType.includes("Metallic")
        ? "Smooth alloy plating inlaid with dormant conduits"
        : "Airless dust plains and sharp lunar escarpments";
      list.push({
        name: `${planetName} ${suffixes[i]}`,
        type: mType,
        appearance: `${mType.toLowerCase()} shimmering in ${typeObj.palette.accent} orbital light`,
        environment: env,
        surfaceFeatures: pick(DATA.MOONS.features),
        specialCharacteristics: pick(DATA.MOONS.specials),
        relationship: i === 0
          ? "Primary Tidal Shepherd — governs planetary tides and nocturnal skies"
          : `Outer Companion #${i + 1} — completes resonant orbital cycles with ${planetName}`,
      });
    }
    return list;
  }

  window.PlanetAstronomy = {
    generateAstronomy,
    generateMoons,
  };
})(window);
