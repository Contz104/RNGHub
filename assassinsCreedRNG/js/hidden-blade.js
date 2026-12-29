/**
 * ASSASSIN'S CREED RNG — Mandatory Hidden Blade System (Cosmetic & Lore Only)
 * Covers all 10 fictional Hidden Blade types, aesthetic material themes, rarity tiers,
 * cosmetic customization, isolated collection management, search/filter/sort,
 * comparison (non-operational), and JSON export/import validation.
 *
 * SAFETY: Strictly fictional equipment identity, aesthetics, and lore.
 * ZERO real-world construction, mechanisms, concealment, modification, or usage guidance.
 */
(function (window) {
  "use strict";

  const DATA = window.AcData;
  const STORAGE_KEY = "assassinsCreedRNG_hidden_blades";

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function makeId() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let code = "";
    for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
    return `HBL-${code}`;
  }

  function rollRarity(targetName) {
    if (targetName && targetName !== "Any") {
      const exact = DATA.RARITIES.find((r) => r.name === targetName);
      if (exact) return Object.assign({}, exact);
    }
    const total = DATA.RARITIES.reduce((s, r) => s + r.chance, 0);
    let r = Math.random() * total;
    for (let i = 0; i < DATA.RARITIES.length; i++) {
      r -= DATA.RARITIES[i].chance;
      if (r <= 0) return Object.assign({}, DATA.RARITIES[i]);
    }
    return Object.assign({}, DATA.RARITIES[0]);
  }

  function generateHiddenBlade(opts, brotherhoodName, eraName) {
    const o = opts || {};
    const typeObj =
      o.bladeType && o.bladeType !== "Any"
        ? DATA.HIDDEN_BLADE_TYPES.find((t) => t.name === o.bladeType) || pick(DATA.HIDDEN_BLADE_TYPES)
        : pick(DATA.HIDDEN_BLADE_TYPES);
    const rarity = rollRarity(o.rarity);
    const material = o.material && o.material !== "Any" ? o.material : pick(DATA.BLADE_MATERIALS);
    const mainColour = o.mainColour || pick(DATA.BLADE_COLOURS);
    const accentColour = o.accentColour || pick(DATA.BLADE_COLOURS.filter((c) => c !== mainColour));
    const pattern = o.pattern || pick(DATA.BLADE_PATTERNS);
    const engraving = o.engraving || pick(DATA.BLADE_ENGRAVINGS);
    const emblem = o.emblem || pick(DATA.BLADE_EMBLEMS);
    const ornament = o.ornament || pick(DATA.BLADE_ORNAMENTS);
    const era = o.era && o.era !== "Any" ? o.era : eraName || pick(DATA.ERAS).name;
    const origin =
      brotherhoodName ||
      `${pick(DATA.BROTHERHOOD_PREFIXES)} ${pick(DATA.BROTHERHOOD_NOUNS)} Brotherhood`;

    const prefixAdjs = ["Silent", "Gilded", "Obsidian", "Starless", "Echoing", "Nocturne", "Sovereign", "Astral", "Velvet", "Crimson"];
    const name = `${pick(prefixAdjs)} ${typeObj.name.replace("Hidden Blade", "Heirloom")}`;
    const legendaryStatus =
      rarity.tier >= 6
        ? "Mythic Archival Legend — featured in centuries of fictional guild chronicles"
        : rarity.tier === 5
          ? "Legendary Heirloom — remembered across regional brotherhood lore"
          : rarity.tier >= 3
            ? "Distinguished Guild Design — prized by senior fictional collectors"
            : "Standard Fictional Atelier Design — crafted for classic visual aesthetics";

    return {
      id: makeId(),
      type: "hiddenBlade",
      name,
      bladeName: name,
      bladeType: typeObj.name,
      typeIdentity: typeObj.identity,
      brotherhoodOrigin: origin,
      era,
      rarity,
      visualAppearance: typeObj.visual,
      materialTheme: material,
      colourScheme: `${mainColour} / ${accentColour}`,
      engravingDecoration: `${pattern} · ${engraving}`,
      symbolicMeaning: `Symbolizes quiet resolve, archival memory, and allegiance to the ${origin}.`,
      legendaryStatus,
      lore: `Fictional heirloom crafted in the ${era} style from aesthetic ${material.toLowerCase()}. Bearing the ${emblem.toLowerCase()} emblem, it serves as a purely ceremonial narrative centerpiece inside ${origin} folklore.`,
      cosmetics: {
        mainColour,
        accentColour,
        pattern,
        engraving,
        emblem,
        rarityFrame: rarity.name,
        historicalTheme: era,
        ornament,
      },
      createdAt: Date.now(),
    };
  }

  function applyCosmetics(blade, custom) {
    if (!blade) return null;
    const c = custom || {};
    const copy = JSON.parse(JSON.stringify(blade));
    copy.cosmetics = Object.assign({}, copy.cosmetics, c);
    if (c.rarityFrame) {
      const nextRar = DATA.RARITIES.find((r) => r.name === c.rarityFrame);
      if (nextRar) copy.rarity = Object.assign({}, nextRar);
    }
    if (c.historicalTheme) copy.era = c.historicalTheme;
    copy.colourScheme = `${copy.cosmetics.mainColour} / ${copy.cosmetics.accentColour}`;
    copy.engravingDecoration = `${copy.cosmetics.pattern} · ${copy.cosmetics.engraving}`;
    copy.lore = `Customized fictional heirloom in the ${copy.era} theme using aesthetic ${copy.materialTheme.toLowerCase()}, ${copy.cosmetics.pattern.toLowerCase()}, ${copy.cosmetics.engraving.toLowerCase()}, ${copy.cosmetics.ornament.toLowerCase()}, and the ${copy.cosmetics.emblem.toLowerCase()} emblem.`;
    return copy;
  }

  function compareBlades(bA, bB) {
    if (!bA || !bB) return null;
    return {
      rows: [
        { label: "Design Name", a: bA.bladeName, b: bB.bladeName },
        { label: "Blade Type", a: bA.bladeType, b: bB.bladeType },
        { label: "Rarity", a: bA.rarity.name, b: bB.rarity.name },
        { label: "Visual Theme", a: `${bA.materialTheme} · ${bA.colourScheme}`, b: `${bB.materialTheme} · ${bB.colourScheme}` },
        { label: "Decoration", a: bA.engravingDecoration, b: bB.engravingDecoration },
        { label: "Brotherhood Origin", a: bA.brotherhoodOrigin, b: bB.brotherhoodOrigin },
        { label: "Historical-Inspired Era", a: bA.era, b: bB.era },
        { label: "Legendary Status", a: bA.legendaryStatus, b: bB.legendaryStatus },
      ],
      note: "Comparison reflects fictional visual aesthetics and story lore only — not real-world performance.",
    };
  }

  // Isolated Collection Storage (assassinsCreedRNG_hidden_blades)
  function getCollection() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr.filter((x) => x && x.id && x.bladeType) : [];
    } catch (_err) {
      return [];
    }
  }

  function writeCollection(list) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      return true;
    } catch (_err) {
      return false;
    }
  }

  function saveToCollection(blade) {
    if (!blade || !blade.id) return { ok: false, reason: "invalid" };
    const list = getCollection();
    if (list.some((x) => x.id === blade.id)) return { ok: false, reason: "duplicate" };
    const copy = Object.assign({ savedAt: Date.now() }, blade);
    list.unshift(copy);
    return writeCollection(list) ? { ok: true, entry: copy } : { ok: false, reason: "quota" };
  }

  function deleteFromCollection(id) {
    return writeCollection(getCollection().filter((x) => x.id !== id));
  }

  function clearCollection() {
    return writeCollection([]);
  }

  function queryCollection(filters) {
    const f = filters || {};
    const q = String(f.search || "").trim().toLowerCase();
    const bType = f.bladeType || "All";
    const rar = f.rarity || "All";
    const sort = f.sort || "newest";

    const filtered = getCollection().filter((x) => {
      if (bType !== "All" && x.bladeType !== bType) return false;
      if (rar !== "All" && (!x.rarity || x.rarity.name !== rar)) return false;
      if (q && !`${x.bladeName} ${x.bladeType} ${x.id} ${x.brotherhoodOrigin}`.toLowerCase().includes(q)) return false;
      return true;
    });
    const out = filtered.slice();
    if (sort === "oldest") out.sort((a, b) => (a.savedAt || 0) - (b.savedAt || 0));
    else if (sort === "name_asc") out.sort((a, b) => String(a.bladeName || "").localeCompare(String(b.bladeName || "")));
    else out.sort((a, b) => (b.savedAt || 0) - (a.savedAt || 0));
    return out;
  }

  function exportCollectionJson() {
    return JSON.stringify(
      {
        app: "ASSASSIN'S CREED RNG — Hidden Blade Collection",
        version: "1.0.0",
        exportedAt: new Date().toISOString(),
        blades: getCollection(),
      },
      null,
      2
    );
  }

  function importCollectionJson(rawText) {
    let parsed;
    try {
      parsed = JSON.parse(String(rawText || ""));
    } catch (_err) {
      return { ok: false, error: "File is not valid JSON." };
    }
    const items = Array.isArray(parsed) ? parsed : parsed && Array.isArray(parsed.blades) ? parsed.blades : null;
    if (!items) return { ok: false, error: "JSON must contain a 'blades' array." };

    const validTypes = new Set(DATA.HIDDEN_BLADE_TYPES.map((t) => t.name));
    const valid = items.filter((b) => b && typeof b.id === "string" && typeof b.bladeName === "string" && validTypes.has(b.bladeType));
    if (!valid.length) return { ok: false, error: "No valid Hidden Blade designs found." };

    const existing = getCollection();
    const ids = new Set(existing.map((x) => x.id));
    let added = 0;
    valid.forEach((b) => {
      if (!ids.has(b.id)) {
        existing.unshift(Object.assign({ savedAt: Date.now() }, b));
        ids.add(b.id);
        added += 1;
      }
    });
    return writeCollection(existing) ? { ok: true, added, total: existing.length } : { ok: false, error: "Storage quota full." };
  }

  window.AcHiddenBlade = {
    STORAGE_KEY,
    generateHiddenBlade,
    applyCosmetics,
    compareBlades,
    getCollection,
    saveToCollection,
    deleteFromCollection,
    clearCollection,
    queryCollection,
    exportCollectionJson,
    importCollectionJson,
  };
})(window);
