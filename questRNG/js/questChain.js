/**
 * QUEST RNG — Connected Quest Chain Generator
 * Supports Short (3), Medium (5), and Long (7) coherent RPG quest chains.
 * Each quest logically links to the previous and next step under a shared arc & antagonist.
 */
(function (window) {
  "use strict";

  const DATA = window.QuestData;
  const GEN = window.QuestGenerator;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  const STEP_BLUEPRINTS = {
    short: [
      { stage: "Starting Quest", cat: "Investigation Quest", note: "Uncover the first warning signs of the looming threat." },
      { stage: "Intermediate Quest", cat: "Exploration Quest", note: "Track the trail to the antagonist's hidden staging ground." },
      { stage: "Final Quest", cat: "Boss Quest", note: "Confront the main antagonist and resolve the story arc." },
    ],
    medium: [
      { stage: "Starting Quest", cat: "Side Quest", note: "Respond to an unusual distress notice on the frontier." },
      { stage: "Intermediate Quest", cat: "Investigation Quest", note: "Follow recovered clues to expose a larger conspiracy." },
      { stage: "Intermediate Quest", cat: "Dungeon Quest", note: "Delve into an ancient ruin to recover the counter-relic." },
      { stage: "Intermediate Quest", cat: "Rescue Quest", note: "Free a captured scholar who holds the final cipher." },
      { stage: "Final Quest", cat: "Legendary Quest", note: "Break the final seal and defeat the main antagonist." },
    ],
    long: [
      { stage: "Starting Quest", cat: "Delivery Quest", note: "Carry a sealed warning that sparks the entire saga." },
      { stage: "Intermediate Quest", cat: "Investigation Quest", note: "Uncover sabotage along the border trade roads." },
      { stage: "Intermediate Quest", cat: "Exploration Quest", note: "Chart a lost route toward the hidden sanctum." },
      { stage: "Intermediate Quest", cat: "Collection Quest", note: "Gather three resonant shard keys scattered across the realm." },
      { stage: "Intermediate Quest", cat: "Escort Quest", note: "Protect the archivist carrying the restored charter." },
      { stage: "Intermediate Quest", cat: "Dungeon Quest", note: "Breach the outer vault defenses before the eclipse peaks." },
      { stage: "Final Quest", cat: "World Event Quest", note: "Rally allies for the climactic showdown with the main antagonist." },
    ],
  };

  function generateChain(lengthKey) {
    const key = ["short", "medium", "long"].includes(lengthKey) ? lengthKey : "medium";
    const blueprints = STEP_BLUEPRINTS[key];
    const chainName = pick(DATA.CHAIN_DATA.arcNames);
    const antagonist = pick(DATA.CHAIN_DATA.antagonists);
    const finalReward = pick(DATA.CHAIN_DATA.finalRewards);
    const sharedLoc = pick(DATA.LOCATIONS);

    const quests = blueprints.map((bp, idx) => {
      const q = GEN.generateQuest({ categoryFilter: bp.cat }, {}, null);
      q.chainStage = bp.stage;
      q.chainStepNumber = idx + 1;
      q.chainBridgeNote = bp.note;
      // Tie each quest smoothly into the shared story arc
      q.connections.questChainName = chainName;
      q.connections.storyArc = `${chainName} (Act ${idx + 1} of ${blueprints.length})`;
      q.storyline.mainConflict = `${bp.note} Directly opposes the plans of ${antagonist}.`;
      return q;
    });

    // Wire logical previous/follow-up links across the chain
    for (let i = 0; i < quests.length; i += 1) {
      quests[i].connections.previousQuest = i === 0
        ? "Chain Prologue (Opening Notice)"
        : `Step ${i}: ${quests[i - 1].identity.name}`;
      quests[i].connections.followUpQuest = i === quests.length - 1
        ? "Chain Finale — Epilogue & Final Reward"
        : `Step ${i + 2}: ${quests[i + 1].identity.name}`;
    }

    return {
      id: `CHN-${Date.now().toString(36).toUpperCase().slice(-5)}`,
      length: key,
      chainName,
      storyArc: `${chainName} — ${sharedLoc.regionName} Saga`,
      mainAntagonist: antagonist,
      overallObjective: `Unravel the mystery across ${blueprints.length} linked chapters and stop ${antagonist} before ${sharedLoc.landmark} falls.`,
      startingQuest: quests[0],
      intermediateQuests: quests.slice(1, -1),
      finalQuest: quests[quests.length - 1],
      quests,
      finalReward,
      storyConclusion: `Following the triumph in "${quests[quests.length - 1].identity.name}", ${antagonist}'s scheme unravels permanently, earning the heroes ${finalReward}.`,
    };
  }

  window.QuestChainGenerator = {
    generateChain,
  };
})(window);
