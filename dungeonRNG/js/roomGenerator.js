/**
 * DUNGEON RNG — Procedural Room & Node-Graph Generator
 * Generates coherent rooms per floor across all 14 Room Types with connected map coordinates.
 */
(function (window) {
  "use strict";

  const DATA = window.DungeonData;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  const ROOM_TEMPLATES = {
    "Entrance Hall": {
      names: ["Threshold Vestibule", "Shattered Entry Foyer", "Torchlit Gatehouse", "Arrival Landing"],
      desc: "A wide entry hall scarred by weather and ancient footsteps, leading deeper into the floor.",
      encounter: "Quiet watch — occasional lone scout creature",
      feature: "Carved lintel map fragment & weathered camp brazier",
      reward: "Leftover scout torches & minor coin pouch",
    },
    "Combat Room": {
      names: ["Hall of Broken Shields", "Pillared Skirmish Court", "Echoing Barracks", "Sunken Duel Arena"],
      desc: "An open chamber dotted with toppled columns providing cover amid roaming denizens.",
      encounter: "Patrolling pack of native dungeon inhabitants",
      feature: "Elevated stone balcony and cracked weapon racks",
      reward: "Salvaged gear & monster materials",
    },
    "Treasure Room": {
      names: ["Gilded Reliquary", "Vault of Silent Tribute", "Coin-Keeper's Alcove", "Crystalline Hoard Chamber"],
      desc: "A fortified chamber lined with antique coffers, display plinths, and glittering mineral veins.",
      encounter: "Stationary guardian construct or protective ward",
      feature: "Ornate lockbox pedestal bathed in faint gold light",
      reward: "Rare Treasure or Magical Item",
    },
    "Puzzle Room": {
      names: ["Chamber of Star-Dials", "Mirror-Glyph Rotunda", "Resonant Chime Gallery", "Astral Balance Hall"],
      desc: "Geometric floor inlays and rotating stone rings guard a sealed inner archway.",
      encounter: "Non-lethal arcane riddle mechanism",
      feature: "Interlocking constellation plates responding to light",
      reward: "Unlocks shortcut corridor or bonus chest",
    },
    "Trap Room": {
      names: ["Gallery of Shifting Flags", "Mist-Veiled Gauntlet", "Rumbling Archway", "Cursed Threshold"],
      desc: "Suspiciously pristine flagstones conceal ancient defensive mechanisms triggered by haste.",
      encounter: "Active dungeon challenge mechanism",
      feature: "Subtle wall vents and worn bypass markings from past scouts",
      reward: "Bypassed sentinel cache",
    },
    "Rest Area": {
      names: ["Warm Brazier Alcove", "Sanctuary Cloister", "Quiet Spring Grotto", "Traveler's Camp Niche"],
      desc: "A sheltered side chamber protected by faint calming wards where delvers can catch their breath.",
      encounter: "Safe zone (occasionally visited by a friendly wandering NPC)",
      feature: "Clear subterranean spring & dry stone hearth",
      reward: "Restored stamina & helpful scribbled map notes",
    },
    "Library": {
      names: ["Whispering Scriptorium", "Obsidian Tablet Stacks", "Sunken Archive Annex", "Scroll-Keeper's Rotunda"],
      desc: "Towering stone shelves packed with weather-proof clay tablets, bronze scrolls, and star charts.",
      encounter: "Quiet archive spirit murmuring ancient catalogs",
      feature: "Preserved lectern detailing the dungeon's founding era",
      reward: "Lore clues, spell notes, or secret passage coordinates",
    },
    "Prison": {
      names: ["Iron-Grate Cellblock", "Subterranean Holding Wing", "Silent Gaol Corridor", "Warden's Vault"],
      desc: "Rows of heavy corroded cells echoing with drafts and scratched messages along the walls.",
      encounter: "Restless spectral warden or trapped scavenger",
      feature: "Master lever-wheel unlocking old iron gates",
      reward: "Forgotten prisoner stash & rusted keyrings",
    },
    "Shrine": {
      names: ["Altar of Quiet Starlight", "Sanctum of the First Accord", "Glowing Crystal Font", "Votive Pillar Chamber"],
      desc: "A peaceful vaulted alcove radiating gentle ancient magic untouched by decay.",
      encounter: "Dormant blessing spirit",
      feature: "Luminous basin that mends minor fatigue and clears gloom",
      reward: "Temporary elemental ward blessing",
    },
    "Boss Arena": {
      names: ["Throne of the Deep Guardian", "Grand Sanctum Arena", "Vault Core Amphitheater", "Sovereign's Bastion"],
      desc: "A monumental domed chamber built around a pulsing central core where the floor's ruler awaits.",
      encounter: "Dungeon Boss Encounter",
      feature: "Destructible cover pillars and glowing arcane floor rings",
      reward: "Dungeon Completion Reward & Ancient Relic",
    },
    "Hidden Chamber": {
      names: ["Concealed Architect's Vault", "Secret Mural Cache", "Hollow Pillar Study", "Unmarked Reliquary"],
      desc: "A pristine secret room hidden behind a pivoting stone panel, untouched for centuries.",
      encounter: "Silent protective rune seal",
      feature: "False bookshelf or star-keyed wall seam",
      reward: "Hidden Reward & secret floor shortcut",
    },
    "Ancient Laboratory": {
      names: ["Alchemical Crucible Wing", "Aether-Distillery Hall", "Rune-Forging Workshop", "Crystal Assay Chamber"],
      desc: "Stone workbenches cluttered with intact glass alembics, brass scales, and glowing mineral shards.",
      encounter: "Unstable elemental slime or animated lab construct",
      feature: "Active transmutation brazier & intact specimen jars",
      reward: "Alchemical tonics & rare crafting catalysts",
    },
    "Storage Room": {
      names: ["Quartermaster's Cellar", "Sealed Provision Vault", "Antique Crate Gallery", "Granary Undercroft"],
      desc: "Stacked stone amphorae, timber crates, and dusty iron racks storing centuries-old supplies.",
      encounter: "Scavenging nest creatures or mimic chest",
      feature: "Intact expedition packs & iron tool chests",
      reward: "Common Treasure & useful delving supplies",
    },
    "Exit Chamber": {
      names: ["Return-Beacon Plinth", "Ascending Spiral Gate", "Sunlit Cliffside Threshold", "Surface Lift Landing"],
      desc: "A bright monumental chamber housing the ancient exit mechanism back toward the open sky.",
      encounter: "Clear upon unlocking the dungeon seal",
      feature: "Glowing return-sigil and carved victory stele",
      reward: "Safe extraction & completion registry mark",
    },
  };

  // Pre-spaced 2D grid coordinates on a 5x3 logical canvas so rooms NEVER overlap
  const GRID_SLOTS = [
    { gx: 0, gy: 1 }, // 0: Entrance (left-middle)
    { gx: 1, gy: 0 }, // 1: Upper left-mid
    { gx: 1, gy: 1 }, // 2: Center-left
    { gx: 1, gy: 2 }, // 3: Lower left-mid
    { gx: 2, gy: 0 }, // 4: Upper center
    { gx: 2, gy: 1 }, // 5: Exact center
    { gx: 2, gy: 2 }, // 6: Lower center
    { gx: 3, gy: 0 }, // 7: Upper right-mid
    { gx: 3, gy: 1 }, // 8: Center-right
    { gx: 3, gy: 2 }, // 9: Lower right-mid
    { gx: 4, gy: 1 }, // 10: Boss / Exit (far right-middle)
  ];

  function createRoomObj(floorIndex, roomIndex, roomType, slot, isHidden, context) {
    const tpl = ROOM_TEMPLATES[roomType] || ROOM_TEMPLATES["Combat Room"];
    const envNote = context && context.dungeonType ? context.dungeonType.arch : "ancient stonework";
    const nativeMob = context && context.inhabitants ? pick(context.inhabitants.species) : "Cavern Stalkers";

    let encounter = tpl.encounter;
    if (roomType === "Combat Room") {
      encounter = `Active squad of ${nativeMob} (${context.threatRank.name} intensity)`;
    } else if (roomType === "Boss Arena" && context.boss) {
      encounter = `BOSS: ${context.boss.name}, ${context.boss.title} (${context.boss.threatRank})`;
    } else if (roomType === "Trap Room" && context.challenges && context.challenges.length) {
      const ch = pick(context.challenges);
      encounter = `Challenge: ${ch.type} (${context.threatRank.challengeDiff} difficulty)`;
    }

    return {
      id: `F${floorIndex + 1}-R${roomIndex + 1}`,
      name: pick(tpl.names),
      type: roomType,
      description: `${tpl.desc} Architecture echoes ${envNote}.`,
      encounter,
      specialFeature: tpl.feature,
      possibleReward: tpl.reward,
      isHidden: Boolean(isHidden),
      isSpecial: ["Treasure Room", "Shrine", "Library", "Ancient Laboratory", "Puzzle Room", "Hidden Chamber"].includes(roomType),
      gx: slot.gx,
      gy: slot.gy,
      connections: [],
    };
  }

  function generateFloorRooms(floorIndex, totalFloors, context) {
    const isFinalFloor = floorIndex === totalFloors - 1;
    const roomCount = randInt(5, 8);

    const middlePool = [
      "Combat Room", "Treasure Room", "Puzzle Room", "Trap Room",
      "Rest Area", "Library", "Prison", "Shrine",
      "Ancient Laboratory", "Storage Room",
    ];

    const rooms = [];
    // Slot 0: Always Entrance Hall
    rooms.push(createRoomObj(floorIndex, 0, "Entrance Hall", GRID_SLOTS[0], false, context));

    // Middle slots: pick distinct interior slots from 1..9
    const interiorSlots = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    // Ensure a connected central path through slots 2, 5, 8 plus branches
    const chosenSlotIndices = [2, 5, 8];
    const branchCandidates = [1, 3, 4, 6, 7, 9];
    const neededMiddle = Math.max(3, roomCount - (isFinalFloor ? 3 : 2));
    while (chosenSlotIndices.length < neededMiddle && branchCandidates.length) {
      const idx = Math.floor(Math.random() * branchCandidates.length);
      chosenSlotIndices.push(branchCandidates.splice(idx, 1)[0]);
    }

    const usedTypes = new Set(["Entrance Hall"]);
    chosenSlotIndices.forEach((slotIdx) => {
      let rType = pick(middlePool);
      if (usedTypes.has(rType) && Math.random() < 0.75) {
        const fresh = middlePool.filter((t) => !usedTypes.has(t));
        if (fresh.length) rType = pick(fresh);
      }
      usedTypes.add(rType);
      rooms.push(createRoomObj(floorIndex, rooms.length, rType, GRID_SLOTS[slotIdx], false, context));
    });

    // Optional Hidden Chamber (higher chance on rarer dungeons)
    const hiddenChance = 0.45 + ((context.rarity && context.rarity.tier) || 1) * 0.06;
    if (branchCandidates.length && Math.random() < hiddenChance) {
      const hSlot = branchCandidates.shift();
      rooms.push(createRoomObj(floorIndex, rooms.length, "Hidden Chamber", GRID_SLOTS[hSlot], true, context));
    }

    // Final room(s) on right side
    if (isFinalFloor) {
      // Boss Arena at slot 10 + Exit Chamber if branch available or adjacent
      rooms.push(createRoomObj(floorIndex, rooms.length, "Boss Arena", GRID_SLOTS[10], false, context));
      const exitSlot = branchCandidates.length ? GRID_SLOTS[branchCandidates[0]] : { gx: 4, gy: 2 };
      rooms.push(createRoomObj(floorIndex, rooms.length, "Exit Chamber", exitSlot, false, context));
    } else {
      rooms.push(createRoomObj(floorIndex, rooms.length, "Exit Chamber", GRID_SLOTS[10], false, context));
    }

    // Build connected graph edges based on nearest grid Manhattan distance
    const addEdge = (a, b) => {
      if (!a || !b || a.id === b.id) return;
      if (!a.connections.includes(b.id)) a.connections.push(b.id);
      if (!b.connections.includes(a.id)) b.connections.push(a.id);
    };

    // Sort non-hidden rooms left-to-right to ensure a guaranteed navigable spine from Entrance -> Exit/Boss
    const visible = rooms.filter((r) => !r.isHidden).sort((a, b) => (a.gx - b.gx) || (a.gy - b.gy));
    for (let i = 1; i < visible.length; i += 1) {
      const cur = visible[i];
      // Connect to closest earlier room
      let best = visible[i - 1];
      let bestDist = Infinity;
      for (let j = 0; j < i; j += 1) {
        const cand = visible[j];
        const dist = Math.abs(cur.gx - cand.gx) + Math.abs(cur.gy - cand.gy);
        if (dist < bestDist) {
          bestDist = dist;
          best = cand;
        }
      }
      addEdge(cur, best);
      // Occasionally add a loop edge to another nearby visible room
      if (i >= 2 && Math.random() < 0.35) {
        const nearby = visible.slice(0, i).find((c) => c.id !== best.id && (Math.abs(cur.gx - c.gx) + Math.abs(cur.gy - c.gy)) <= 2);
        if (nearby) addEdge(cur, nearby);
      }
    }

    // Connect Exit Chamber directly to Boss Arena on final floor
    if (isFinalFloor) {
      const bossRoom = rooms.find((r) => r.type === "Boss Arena");
      const exitRoom = rooms.find((r) => r.type === "Exit Chamber");
      if (bossRoom && exitRoom) addEdge(bossRoom, exitRoom);
    }

    // Connect Hidden Chambers via a secret passage to their closest visible neighbor
    rooms.filter((r) => r.isHidden).forEach((hr) => {
      let closest = visible[0];
      let bestDist = Infinity;
      visible.forEach((vr) => {
        const dist = Math.abs(hr.gx - vr.gx) + Math.abs(hr.gy - vr.gy);
        if (dist < bestDist) {
          bestDist = dist;
          closest = vr;
        }
      });
      addEdge(hr, closest);
    });

    return rooms;
  }

  window.DungeonRoomGenerator = {
    ROOM_TYPES: DATA.ROOM_TYPES,
    generateFloorRooms,
  };
})(window);
