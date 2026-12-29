/**
 * PLANET RNG — Solar System Generator
 * Generates a cohesive multi-planet star system with ordered inner, habitable,
 * and outer worlds, asteroid belts, comets, astronomical features & system history.
 */
(function (window) {
  "use strict";

  const DATA = window.PlanetData;
  const GEN = window.PlanetGenerator;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  const INNER_TYPES = ["Lava Planet", "Volcanic Planet", "Desert Planet", "Toxic Planet", "Crystal Planet"];
  const MID_TYPES = ["Terrestrial Planet", "Habitable Planet", "Ocean Planet", "Forest Planet", "Artificial Planet", "Ancient Megastructure"];
  const OUTER_TYPES = ["Gas Giant", "Ice Giant", "Frozen Planet", "Oceanic Moon", "Unknown Planet"];

  const ASTEROID_BELTS = [
    "Main Silicate Belt between Orbit #3 and Orbit #4 rich in ironite shards",
    "Twin Trojan Clusters trailing the largest outer gas giant",
    "Inner Shattered-Moon Debris Belt glinting with reflective quartz",
    "Outer Cryo-Kuiper Halo of frozen comets and ancient dwarf planetoids",
  ];

  const COMETS = [
    "Comet Aurelia-7 (62-year luminous cyan tail cycle)",
    "The Starless Wanderer (140-year golden dust-trail perihelion)",
    "Twin Ice-Comets Vesper A & B (regular meteor-shower bringers)",
    "Prism-Tail Halcyon (rare retrograde icy visitor)",
  ];

  const FEATURES = [
    "Subtle interstellar nebula veil coloring the system's outer sky in violet and cyan",
    "Resonant orbital lock synchronizing the inner three worlds every twelve years",
    "Dormant ancient relay buoy drifting peacefully at the outer Lagrange point",
    "Dense golden zodiacal dust band illuminating twilight horizons across all worlds",
  ];

  const HISTORIES = [
    "Formed 5.1 billion years ago inside a luminous open star cluster before drifting to the frontier rim.",
    "Stabilized after an early outer-giant migration cleared debris and protected the habitable zone.",
    "Recorded as a peaceful navigation anchor by ancient stellar cartographers centuries ago.",
    "Experienced a dramatic comet influx in its youth, delivering abundant oceans to its middle orbits.",
  ];

  function generateSolarSystem() {
    const starName = `${pick(DATA.STARS.prefixes)}-${randInt(101, 999)}`;
    const starObj = pick(DATA.STARS.types);
    const numPlanets = randInt(4, 6);
    const roman = ["I", "II", "III", "IV", "V", "VI", "VII"];
    const planets = [];

    for (let i = 0; i < numPlanets; i += 1) {
      const orbitIdx = i + 1;
      let pool = MID_TYPES;
      if (orbitIdx === 1) pool = INNER_TYPES;
      else if (orbitIdx >= numPlanets - 1) pool = OUTER_TYPES;

      const chosenType = pick(pool);
      const p = GEN.generatePlanet(
        {
          typeFilter: chosenType,
          forcedName: `${starName} ${roman[i]}`,
          astroOverrides: {
            starSystemName: `${starName} System`,
            hostStarType: starObj.name,
            solarExposure: starObj.exposure,
            orbitalIndex: orbitIdx,
          },
        },
        {},
        null
      );
      planets.push(p);
    }

    return {
      id: `SYS-${Date.now().toString(36).toUpperCase().slice(-5)}`,
      starName: `${starName} System`,
      starClassification: starObj.name,
      numberOfPlanets: numPlanets,
      planetaryOrder: planets,
      asteroidBelts: pick(ASTEROID_BELTS),
      comets: pick(COMETS),
      specialFeatures: pick(FEATURES),
      systemHistory: pick(HISTORIES),
    };
  }

  window.PlanetSolarSystem = {
    generateSolarSystem,
  };
})(window);
