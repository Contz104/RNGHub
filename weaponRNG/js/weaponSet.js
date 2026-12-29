/**
 * WEAPON RNG — Matching Weapon Set Generator
 * Generates a cohesive 4-weapon armory set sharing theme, civilization,
 * elemental identity, visual material palette, and RPG set bonuses.
 */
(function (window) {
  "use strict";

  const DATA = window.WeaponData;
  const GEN = window.WeaponGenerator;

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

  const SET_THEMES = [
    { prefix: "Starless Sovereign", bonus2: "Harmonizes elemental strikes (+10% narrative resonance).", bonus4: "Awakens the Sovereign Crest aura when all four arms are cataloged together." },
    { prefix: "First Dawn", bonus2: "Clears gloom and empowers opening strikes at twilight.", bonus4: "Unlocks radiant Dawnward Synergy across melee and caster styles." },
    { prefix: "Obsidian Watch", bonus2: "Steadies defensive footing and bolsters durability.", bonus4: "Projects a shared bastion ward across allied bearers." },
    { prefix: "Astral Horizon", bonus2: "Sharpens focus and accelerates spell/skill recovery.", bonus4: "Links all four armaments through shimmering constellation echoes." },
    { prefix: "Cinder Vanguard", bonus2: "Charges weapons with lingering ember momentum.", bonus4: "Ignites synchronized elemental bursts during combined assaults." },
  ];

  function generateWeaponSet() {
    const theme = pick(SET_THEMES);
    const sharedElem = pick(DATA.ELEMENTS);
    const sharedCiv = pick(DATA.LORE.civilizations);
    const sharedCreator = pick(DATA.LORE.creators);
    const sharedMat = pick(DATA.APPEARANCE.materials);
    const sharedColor = pick(DATA.APPEARANCE.colours);
    const sharedStyle = pick(DATA.APPEARANCE.styles);

    const chosenCats = pickUnique(DATA.CATEGORIES, 4);
    const weapons = chosenCats.map((cat) => {
      const w = GEN.generateWeapon(
        {
          categoryFilter: cat.name,
          elementFilter: sharedElem.name,
          appearanceOverrides: {
            mainMaterial: sharedMat,
            mainColour: sharedColor,
            designStyle: sharedStyle,
          },
          loreOverrides: {
            civilization: sharedCiv,
            creator: sharedCreator,
          },
        },
        {},
        null
      );
      w.identity.name = `${theme.prefix} ${cat.name}`;
      w.setTag = `${theme.prefix} Set`;
      return w;
    });

    return {
      id: `SET-${Date.now().toString(36).toUpperCase().slice(-5)}`,
      setName: `${theme.prefix} Armaments`,
      civilization: sharedCiv,
      creator: sharedCreator,
      element: sharedElem.name,
      elementColor: sharedElem.color,
      visualTheme: `${sharedMat} (${sharedColor}) · ${sharedStyle}`,
      bonus2: theme.bonus2,
      bonus4: theme.bonus4,
      weapons,
    };
  }

  window.WeaponSetGenerator = {
    generateWeaponSet,
  };
})(window);
