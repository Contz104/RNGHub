/**
 * CLASS RNG — Fantasy RPG Character Generator Engine
 * Supports: Full Random, Class Focused (by category), Element Focused.
 */
(function (window) {
  "use strict";

  function pickOne(arr) {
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

  function makeId() {
    const rand = Math.floor(Math.random() * 0xfffff).toString(16).toUpperCase().padStart(5, "0");
    return `CRNG-${Date.now().toString(36).toUpperCase().slice(-4)}-${rand}`;
  }

  function buildStory(name, cls, race, origin, elem, rarity) {
    const templates = [
      `Born among the ${race.name} of the ${origin.name}, ${name} ${origin.hook}. Answering the call of the ${cls.name}, they mastered ${elem.name.toLowerCase()}-touched techniques in pursuit of an unfinished oath. ${rarity.note}`,
      `From the depths of the ${origin.name}, ${name} emerged as a ${race.name} ${cls.name} guided by ${elem.name} affinity. Known for ${cls.combatSpecialization.toLowerCase()}, they wander the realm seeking worthy trials. ${rarity.note}`,
      `Few expected a ${race.name} from the ${origin.name} to wield ${elem.name} magic as a ${cls.name}. Yet ${name} ${origin.hook}, carving a reputation built on ${cls.strengths[0].toLowerCase()}. ${rarity.note}`,
      `${name} remembers the quiet nights of the ${origin.name} before taking up the mantle of ${cls.name}. Blending ${race.trait.toLowerCase()} with ${elem.characteristic.toLowerCase()}, their journey has only begun. ${rarity.note}`,
    ];
    return pickOne(templates);
  }

  function selectAbilities(cls, elem, abilitiesData) {
    const byCat = (abilitiesData.mainByCategory && abilitiesData.mainByCategory[cls.category]) || [];
    const elemSkill = abilitiesData.mainByElement && abilitiesData.mainByElement[elem.name];
    const passivesPool = Array.isArray(abilitiesData.passives) ? abilitiesData.passives : [];

    // 2 class-compatible main abilities + 1 element-matched main ability (3 total)
    const chosenMains = pickUnique(byCat, 2).map((a) => ({ ...a, source: cls.category }));
    if (elemSkill) {
      chosenMains.push({ ...elemSkill, source: elem.name });
    } else if (byCat.length > 2) {
      chosenMains.push({ ...byCat[2], source: cls.category });
    }

    // 1–2 passive abilities
    const passiveCount = Math.random() < 0.55 ? 2 : 1;
    const chosenPassives = pickUnique(passivesPool, passiveCount);

    return { main: chosenMains, passive: chosenPassives };
  }

  window.ClassRngGenerator = {
    generate(datasets, options) {
      const opts = options || {};
      const mode = opts.mode || "random";
      const prefCategory = opts.classCategory || "All";
      const prefElement = opts.element || "Any";

      const classes = (datasets.classes && datasets.classes.classes) || [];
      const races = (datasets.races && datasets.races.races) || [];
      const origins = (datasets.origins && datasets.origins.origins) || [];
      const elements = (datasets.elements && datasets.elements.elements) || [];
      const names = datasets.names || { firstNames: ["Alaric"], epithets: ["the Wanderer"] };
      const abilitiesData = datasets.abilities || {};

      // 1. Class selection (respect Class Focused mode)
      let classPool = classes;
      if (mode === "class" && prefCategory && prefCategory !== "All") {
        const filtered = classes.filter((c) => c.category === prefCategory);
        if (filtered.length > 0) classPool = filtered;
      }
      const cls = pickOne(classPool);

      // 2. Element selection (respect Element Focused mode; otherwise lean toward compatible elements)
      let elem;
      if (mode === "element" && prefElement && prefElement !== "Any") {
        elem = elements.find((e) => e.name === prefElement) || pickOne(elements);
      } else if (Array.isArray(cls.compatibleElements) && cls.compatibleElements.length > 0 && Math.random() < 0.78) {
        const compatPool = elements.filter((e) => cls.compatibleElements.includes(e.name));
        elem = compatPool.length > 0 ? pickOne(compatPool) : pickOne(elements);
      } else {
        elem = pickOne(elements);
      }

      // 3. Race, Origin, Rarity, Name
      const race = pickOne(races);
      const origin = pickOne(origins);
      const rarity = window.ClassRngRarity.roll();
      const firstName = pickOne(names.firstNames || ["Alaric"]);
      const epithet = pickOne(names.epithets || ["the Wanderer"]);
      const fullName = `${firstName} ${epithet}`;

      // 4. Stats (1–100, class & race biased + modest rarity bonus)
      const stats = window.ClassRngStats.generate(cls, race, rarity);

      // 5. Compatible Abilities (at least 2 main + 1 passive)
      const abilities = selectAbilities(cls, elem, abilitiesData);

      // 6. Background Story
      const story = buildStory(firstName, cls, race, origin, elem, rarity);

      return {
        id: makeId(),
        generatedAt: new Date().toISOString(),
        mode,
        name: fullName,
        classTitle: rarity.titlePrefix ? `${rarity.titlePrefix} ${cls.name}` : cls.name,
        classDef: cls,
        race,
        origin,
        element: elem,
        rarity,
        stats,
        abilities,
        story,
      };
    },
  };
})(window);
