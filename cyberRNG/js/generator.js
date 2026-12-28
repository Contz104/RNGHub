/**
 * CYBER RNG — Cyberpunk Identity Generator Engine
 * Rarity weights: Common 38%, Uncommon 26%, Rare 18%, Epic 11%, Legendary 5%, Mythic 2% (Total = 100%)
 * Modes: random (Full Random), faction (Faction Focused), specialization (Specialization Focused)
 */
(function (window) {
  "use strict";

  const RARITIES = [
    { id: "common", name: "Common", chance: 38, bonus: 0, color: "#B8B8B8" },
    { id: "uncommon", name: "Uncommon", chance: 26, bonus: 3, color: "#79B88C" },
    { id: "rare", name: "Rare", chance: 18, bonus: 6, color: "#4AD8E6" },
    { id: "epic", name: "Epic", chance: 11, bonus: 9, color: "#B37CF0" },
    { id: "legendary", name: "Legendary", chance: 5, bonus: 12, color: "#E2C46D" },
    { id: "mythic", name: "Mythic", chance: 2, bonus: 15, color: "#FF6B8A" },
  ];

  const STAT_KEYS = [
    { key: "intelligence", short: "INT", label: "Intelligence" },
    { key: "agility", short: "AGI", label: "Agility" },
    { key: "strength", short: "STR", label: "Strength" },
    { key: "technical", short: "TEC", label: "Technical Skill" },
    { key: "charisma", short: "CHA", label: "Charisma" },
    { key: "awareness", short: "AWR", label: "Awareness" },
    { key: "luck", short: "LCK", label: "Luck" },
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

  function rollRarity() {
    const r = Math.random() * 100;
    let acc = 0;
    for (let i = 0; i < RARITIES.length; i += 1) {
      acc += RARITIES[i].chance;
      if (r < acc) return RARITIES[i];
    }
    return RARITIES[0];
  }

  function makeId() {
    const hex = Math.floor(Math.random() * 0xfffff).toString(16).toUpperCase().padStart(5, "0");
    return `CYBR-${Date.now().toString(36).toUpperCase().slice(-4)}-${hex}`;
  }

  function generateStats(spec, rarity, mode) {
    const bias = (spec && spec.statBias) || {};
    const values = {};
    let total = 0;
    STAT_KEYS.forEach(({ key }) => {
      const base = 36;
      const specBoost = Number(bias[key]) || 10;
      const modeBoost = mode === "specialization" && specBoost >= 20 ? 5 : 0;
      const rareBoost = Math.round(rarity.bonus * (0.6 + Math.random() * 0.4));
      const val = clamp(base + specBoost + modeBoost + rareBoost + randInt(-6, 8), 1, 100);
      values[key] = val;
      total += val;
    });
    return { values, total, average: Math.round(total / STAT_KEYS.length), meta: STAT_KEYS };
  }

  function generateAbilities(specName, abilitiesData, mode) {
    const specPool = (abilitiesData.bySpecialization && abilitiesData.bySpecialization[specName]) || [];
    const generalPool = Array.isArray(abilitiesData.general) ? abilitiesData.general : [];

    // 2–4 fictional abilities (Specialization Focused leans toward 3–4 matching abilities)
    const count = mode === "specialization" ? randInt(3, 4) : randInt(2, 4);
    const chosen = pickUnique(specPool, Math.min(count, specPool.length));
    const needed = Math.max(0, count - chosen.length);
    if (needed > 0) {
      pickUnique(generalPool, needed).forEach((a) => chosen.push(a));
    }
    return chosen;
  }

  window.CyberGenerator = {
    RARITIES,
    STAT_KEYS,
    rollRarity,

    generate(datasets, options, recentHistory) {
      const opts = options || {};
      const mode = opts.mode || "random";
      const chars = datasets.characters;
      const facData = datasets.factions;
      const tech = datasets.technology;
      const bg = datasets.backgrounds;
      const specs = datasets.specializations.specializations;

      const recentNames = new Set((recentHistory || []).slice(0, 12).map((c) => c && c.identity && c.identity.name).filter(Boolean));
      let name = pick(chars.names);
      for (let i = 0; i < 15; i += 1) {
        if (!recentNames.has(name)) break;
        name = pick(chars.names);
      }

      // Faction selection
      let faction;
      if (mode === "faction" && opts.factionType && opts.factionType !== "Any") {
        const pool = facData.factions.filter((f) => f.type === opts.factionType);
        faction = pool.length ? pick(pool) : pick(facData.factions);
      } else {
        faction = pick(facData.factions);
      }

      // Specialization selection
      let spec;
      if (mode === "specialization" && opts.specialization && opts.specialization !== "Any") {
        spec = specs.find((s) => s.name === opts.specialization) || pick(specs);
      } else {
        spec = pick(specs);
      }

      const rarity = rollRarity();
      const relationship = mode === "faction"
        ? pick(["Trusted Operative", "Key Liaison", "Rising Prospect"])
        : pick(facData.relationships);

      const identity = {
        name,
        codename: pick(chars.codenames),
        gender: pick(chars.genders),
        age: randInt(20, 48), // strictly fictional adult characters
        origin: pick(chars.origins),
        occupation: pick(chars.occupations),
        personality: pick(chars.personalities),
        archetype: pick(chars.archetypes),
      };

      const background = {
        city: pick(bg.cities),
        district: pick(bg.districts),
        socialClass: pick(bg.socialClasses),
        history: pick(bg.histories),
        motivation: pick(bg.motivations),
        reputation: pick(bg.reputations),
        wantedStatus: pick(bg.wantedStatuses),
      };

      const technology = {
        enhancement: pick(tech.enhancements),
        aiCompanion: pick(tech.aiCompanions),
        neuralInterface: pick(tech.neuralInterfaces),
        visualAug: pick(tech.visualAugmentations),
        mechanicalLimb: pick(tech.mechanicalLimbs),
        equipment: pick(tech.equipment),
        signatureTech: pick(tech.signatureTech),
      };

      const abilities = generateAbilities(spec.name, datasets.abilities, mode);
      const stats = generateStats(spec, rarity, mode);

      return {
        id: makeId(),
        generatedAt: new Date().toISOString(),
        mode,
        rarity,
        identity,
        background,
        faction: {
          name: faction.name,
          type: faction.type,
          reputation: faction.reputation,
          relationship,
          background: faction.background,
        },
        technology,
        specialization: {
          name: spec.name,
          description: spec.description,
        },
        abilities,
        stats,
      };
    },
  };
})(window);
