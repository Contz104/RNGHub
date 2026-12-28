/**
 * CREATURE RNG — Fantasy Creature Generator Engine
 * Modes: random (Full Random), type (Type Focused), element (Element Focused), rarity (Rarity Hunt)
 * Dual elements supported; 8 stats (1–100); weighted rarities total 100%.
 */
(function (window) {
  "use strict";

  const STAT_KEYS = [
    { key: "strength", short: "STR", label: "Strength" },
    { key: "speed", short: "SPD", label: "Speed" },
    { key: "intelligence", short: "INT", label: "Intelligence" },
    { key: "durability", short: "DUR", label: "Durability" },
    { key: "magic", short: "MAG", label: "Magic Power" },
    { key: "adaptability", short: "ADP", label: "Adaptability" },
    { key: "awareness", short: "AWR", label: "Awareness" },
    { key: "potential", short: "POT", label: "Potential" },
  ];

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

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, Math.round(v)));
  }

  function rollRarity(rarities, mode) {
    const useHunt = mode === "rarity";
    const key = useHunt ? "huntChance" : "chance";
    const roll = Math.random() * 100;
    let acc = 0;
    for (let i = 0; i < rarities.length; i += 1) {
      acc += Number(rarities[i][key] || rarities[i].chance);
      if (roll < acc) return rarities[i];
    }
    return rarities[0];
  }

  function makeId() {
    const hex = Math.floor(Math.random() * 0xfffff).toString(16).toUpperCase().padStart(5, "0");
    return `CRTR-${Date.now().toString(36).toUpperCase().slice(-4)}-${hex}`;
  }

  function generateStats(typeDef, rarity) {
    const bias = (typeDef && typeDef.statBias) || {};
    const bonus = (rarity && rarity.bonus) || 0;
    const values = {};
    let total = 0;
    STAT_KEYS.forEach(({ key }) => {
      const base = 32;
      const tBias = Number(bias[key]) || 14;
      const rBoost = Math.round(bonus * (0.6 + Math.random() * 0.4));
      const val = clamp(base + tBias + rBoost + randInt(-6, 10), 1, 100);
      values[key] = val;
      total += val;
    });
    return { values, total, average: Math.round(total / STAT_KEYS.length), meta: STAT_KEYS };
  }

  function pickAbilities(elemNames, abilityPool, rarity) {
    const matching = abilityPool.filter(
      (a) => !a.elements.length || a.elements.some((e) => elemNames.includes(e))
    );
    const pool = matching.length >= 2 ? matching : abilityPool;
    const count = ["Legendary", "Mythic", "Divine"].includes(rarity.name) ? randInt(3, 4) : randInt(2, 3);
    return pickUnique(pool, count);
  }

  window.CreatureGenerator = {
    STAT_KEYS,
    rollRarity,

    generate(datasets, options, recentHistory) {
      const opts = options || {};
      const mode = opts.mode || "random";

      const types = datasets.creature_types.types;
      const speciesData = datasets.species;
      const elements = datasets.elements.elements;
      const habitats = datasets.habitats.habitats;
      const app = datasets.appearances;
      const body = datasets.body_structures;
      const beh = datasets.behaviours;
      const diets = datasets.diets.diets;
      const abilitiesPool = datasets.abilities.abilities;
      const rarities = datasets.rarities.rarities;
      const loreData = datasets.lore;
      const relTypes = datasets.relationships.types;
      const specialTraits = datasets.special_traits.traits;

      // 1. Creature Type
      let typeDef;
      if (mode === "type" && opts.type && opts.type !== "Any") {
        typeDef = types.find((t) => t.name === opts.type) || pick(types);
      } else {
        typeDef = pick(types);
      }

      // 2. Species & Original Name (anti-repeat)
      const recentNames = new Set((recentHistory || []).slice(0, 14).map((c) => c && c.name).filter(Boolean));
      const speciesPool = (speciesData.byType && speciesData.byType[typeDef.name]) || [typeDef.name];
      const species = pick(speciesPool);
      let name = `${pick(speciesData.namePrefixes)}${pick(speciesData.nameSuffixes)}`;
      for (let i = 0; i < 18; i += 1) {
        if (!recentNames.has(name)) break;
        name = `${pick(speciesData.namePrefixes)}${pick(speciesData.nameSuffixes)}`;
      }

      // 3. Elements (supports dual elements!)
      let primaryElem;
      if (mode === "element" && opts.element && opts.element !== "Any") {
        primaryElem = elements.find((e) => e.name === opts.element) || pick(elements);
      } else if (Array.isArray(typeDef.elementBias) && Math.random() < 0.8) {
        const compat = elements.filter((e) => typeDef.elementBias.includes(e.name));
        primaryElem = compat.length ? pick(compat) : pick(elements);
      } else {
        primaryElem = pick(elements);
      }
      const hasDual = Math.random() < 0.28;
      const secondaryElem = hasDual ? pick(elements.filter((e) => e.name !== primaryElem.name)) : null;
      const elemList = secondaryElem ? [primaryElem, secondaryElem] : [primaryElem];
      const elemNames = elemList.map((e) => e.name);

      // 4. Rarity
      const rarity = rollRarity(rarities, mode);

      // 5. Habitat (biased to creature type)
      const habBias = Array.isArray(typeDef.habitatBias)
        ? habitats.filter((h) => typeDef.habitatBias.includes(h.name))
        : [];
      const habitat = habBias.length && Math.random() < 0.8 ? pick(habBias) : pick(habitats);

      // 6. Appearance & Body
      const appearance = {
        structure: pick(body.structures),
        size: pick(body.sizes),
        limbs: pick(body.limbCounts),
        covering: pick(app.coverings),
        primaryColor: pick(app.primaryColors),
        secondaryColor: pick(app.secondaryColors),
        eyeType: pick(app.eyeTypes),
        specialFeature: pick(app.features),
        distinctive: pick(app.distinctive),
      };

      // 7. Behaviour
      const behaviour = {
        temperament: pick(beh.temperaments),
        intelligence: pick(beh.intelligences),
        social: pick(beh.social),
        activity: pick(beh.activity),
        diet: pick(diets),
        defense: pick(beh.defenses),
      };

      // 8. Abilities & Stats
      const abilities = pickAbilities(elemNames, abilitiesPool, rarity);
      const stats = generateStats(typeDef, rarity);

      // 9. Relationships
      const rel = pick(relTypes);
      const otherTypes = types.filter((t) => t.name !== typeDef.name);
      const partnerType = pick(otherTypes).name;
      const relationship = {
        type: rel.label,
        with: `${partnerType} species of ${habitat.region}`,
        detail: rel.detail,
      };

      // 10. Lore
      const lore = {
        origin: pick(loreData.origins),
        mythology: pick(loreData.mythologies),
        history: pick(loreData.histories),
        uniqueTrait: pick(specialTraits),
        fact: pick(loreData.facts),
        summary: `${name} is a ${rarity.name.toLowerCase()} ${species} dwelling in the ${habitat.name} of ${habitat.region}. ${pick(loreData.origins)} ${rarity.loreDepth}`,
      };

      return {
        id: makeId(),
        generatedAt: new Date().toISOString(),
        mode,
        name,
        species,
        type: typeDef.name,
        artStyle: typeDef.artStyle || "full-body fantasy creature",
        rarity,
        elements: elemList,
        alignment: pick(beh.alignments),
        classification: `${rarity.name} ${typeDef.name}`,
        appearance,
        habitat,
        behaviour,
        abilities,
        stats,
        relationship,
        lore,
      };
    },
  };
})(window);
