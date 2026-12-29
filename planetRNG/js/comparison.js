/**
 * PLANET RNG — Neutral Side-by-Side Planet Comparison Engine
 * Compares two worlds across Planet Type, Gravity, Climate, Environment,
 * Resources, Lifeforms, Civilization, and Exploration Rank.
 */
(function (window) {
  "use strict";

  function comparePlanets(planetA, planetB) {
    if (!planetA || !planetB) return null;

    const rows = [
      { label: "Planet Type", a: planetA.identity.classification, b: planetB.identity.classification },
      { label: "Rarity", a: planetA.rarity.name, b: planetB.rarity.name },
      { label: "Exploration Rank", a: `${planetA.rank.name} (${planetA.rank.difficulty})`, b: `${planetB.rank.name} (${planetB.rank.difficulty})` },
      { label: "Gravity Category", a: planetA.astronomy.gravityLevel, b: planetB.astronomy.gravityLevel },
      { label: "Climate", a: `${planetA.environment.climateClassification} — ${planetA.environment.averageTemperature}`, b: `${planetB.environment.climateClassification} — ${planetB.environment.averageTemperature}` },
      { label: "Environment", a: `${planetA.environment.mainEnvironment} / ${planetA.environment.secondaryEnvironment}`, b: `${planetB.environment.mainEnvironment} / ${planetB.environment.secondaryEnvironment}` },
      { label: "Resources", a: `${planetA.resources.uniquePlanetaryMaterials} (${planetA.resources.resourceAbundance})`, b: `${planetB.resources.uniquePlanetaryMaterials} (${planetB.resources.resourceAbundance})` },
      { label: "Lifeforms", a: `${planetA.ecosystem.dominantSpecies} — ${planetA.ecosystem.ecosystemType}`, b: `${planetB.ecosystem.dominantSpecies} — ${planetB.ecosystem.ecosystemType}` },
      { label: "Civilization", a: `${planetA.civilization.category} (${planetA.civilization.name})`, b: `${planetB.civilization.category} (${planetB.civilization.name})` },
      { label: "Moons & Rings", a: `${planetA.astronomy.numberOfMoons} Moons · ${planetA.astronomy.ringSystem}`, b: `${planetB.astronomy.numberOfMoons} Moons · ${planetB.astronomy.ringSystem}` },
    ];

    const summaryA = `${planetA.identity.name} is a ${planetA.rarity.name} ${planetA.identity.classification} (${planetA.rank.name}) noted for ${planetA.resources.uniquePlanetaryMaterials} and ${planetA.environment.climateClassification.toLowerCase()} conditions.`;
    const summaryB = `${planetB.identity.name} is a ${planetB.rarity.name} ${planetB.identity.classification} (${planetB.rank.name}) distinguished by ${planetB.resources.uniquePlanetaryMaterials} and ${planetB.environment.climateClassification.toLowerCase()} terrain.`;
    const note = "Each world offers distinct expedition opportunities, scientific value, and story hooks depending on your mission goals.";

    return {
      planetA,
      planetB,
      rows,
      summaryA,
      summaryB,
      note,
    };
  }

  window.PlanetComparison = {
    comparePlanets,
  };
})(window);
