/**
 * DRAGON RNG — Physical Appearance Generator
 * Produces all 13 draconic physical attributes consistent with species,
 * size category, primary/secondary elements, and rarity.
 */
(function (window) {
  "use strict";

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  const HORNS = [
    "Sweeping Swept-Back Crown Antlers",
    "Twin Spiraled Obsidian Horns",
    "Gilded Curved Crescent Crest-Horns",
    "Branching Crystalline Halo Spires",
    "Heavy Ram-Curved Sovereign Horns",
    "Sleek Ribbed Aerodynamic Fin-Horns",
  ];

  const TAILS = [
    "Crescent Blade-Finned Tail",
    "Heavy Armored Club-Crest Tail",
    "Whip-Long Luminous Plume Tail",
    "Forked Elemental-Spade Tail",
    "Spined Prehensile Ridge Tail",
  ];

  const CLAWS = [
    "Razor-Honed Obsidian Talons",
    "Gilded Mythril-Hardened Claws",
    "Crystalline Prismatic Fore-Talons",
    "Hooked Cliff-Gripping Raptors Claws",
  ];

  const HEADS = [
    "Angular Crowned Wedge-Snout with Sculpted Cheek-Frills",
    "Noble Serpentine Whiskered Crest-Head",
    "Armored Broad Brow with Runic Nasal Ridge",
    "Sleek Falcon-Like Aerodynamic Skull",
  ];

  const TEXTURES = [
    "Overlapping Diamond-Plate Iridescent Scales",
    "Weathered Runic Obsidian Armor Plates",
    "Faceted Gemstone-Like Refractive Scales",
    "Velvety Metallic Shimmering Micro-Scales",
    "Layered Volcanic Basalt-Ridged Scales",
  ];

  const FEATURES = [
    "Glowing elemental vents running cleanly along the dorsal spine",
    "Subtle constellation freckles flickering softly beneath the wing membranes",
    "Ancient golden scar-runes etched naturally across its shoulder plates",
    "Luminous throat-crest that brightens moments before releasing breath energy",
    "Floating halo of tiny elemental sparks orbiting its crown horns",
  ];

  function generateAppearance(speciesObj, sizeObj, elemBundle, rarityObj) {
    const pri = elemBundle.primary;
    const sec = elemBundle.secondary;
    return {
      bodyStructure: speciesObj.body,
      sizeCategory: `${sizeObj.name} (${sizeObj.wingspan})`,
      wingsType: speciesObj.wings,
      wingColour: sec ? `${pri.wings} edged with ${sec.wings}` : pri.wings,
      scaleColour: sec ? `${pri.scales} veined with ${sec.scales}` : pri.scales,
      eyeColour: pri.eyes,
      hornDesign: pick(HORNS),
      tailDesign: pick(TAILS),
      clawAppearance: pick(CLAWS),
      headShape: pick(HEADS),
      scaleTexture: pick(TEXTURES),
      distinctiveFeatures: pick(FEATURES),
      auraAppearance: `${pri.aura}; ${rarityObj.aura}`,
    };
  }

  window.DragonAppearance = {
    generateAppearance,
  };
})(window);
