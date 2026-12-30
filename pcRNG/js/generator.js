/**
 * PC RNG — Budget-Aware, Compatibility-Verified PC Build Generator
 * Generates complete RM-budgeted desktop PCs with usage weighting, deterministic
 * RPG Rank (E -> SSS) & Rarity (Common -> Godlike) scoring, lock preservation,
 * compatibility-validated individual component rerolls, and customization.
 */
(function (window) {
  "use strict";

  const DATA = window.PcData;
  const CMP = window.PcCompatibility;

  function pick(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }

  function makeId() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let s = "";
    for (let i = 0; i < 6; i++) s += chars[Math.floor(Math.random() * chars.length)];
    return `PCR-${s}`;
  }

  function formatRM(num) {
    return "RM" + Math.round(Number(num) || 0).toLocaleString("en-MY");
  }

  function calcTotalCost(build) {
    return (
      ((build.cpu && build.cpu.priceRM) || 0) +
      ((build.gpu && build.gpu.priceRM) || 0) +
      ((build.motherboard && build.motherboard.priceRM) || 0) +
      ((build.ram && build.ram.priceRM) || 0) +
      ((build.storage && build.storage.priceRM) || 0) +
      ((build.psu && build.psu.priceRM) || 0) +
      ((build.pcCase && build.pcCase.priceRM) || 0) +
      ((build.cooler && build.cooler.priceRM) || 0)
    );
  }

  function resolveBudget(opts) {
    const o = opts || {};
    if (o.customMin != null || o.customMax != null) {
      const min = Math.max(0, Number(o.customMin) || 0);
      const max = Math.max(min, Number(o.customMax) || min + 2000);
      return { id: "custom", name: "Custom Budget", min, max, label: `${formatRM(min)}–${formatRM(max)}` };
    }
    if (o.budgetId && o.budgetId !== "random") {
      const found = DATA.BUDGET_TIERS.find((b) => b.id === o.budgetId);
      if (found) return found;
    }
    return pick(DATA.BUDGET_TIERS);
  }

  function resolveUsage(usageName) {
    if (usageName && usageName !== "Random") {
      const found = DATA.USAGES.find((u) => u.name === usageName);
      if (found) return found;
    }
    return pick(DATA.USAGES);
  }

  function generatePeripherals(tierHint) {
    const monIdx = Math.min(DATA.PERIPHERALS.monitors.length - 1, Math.max(0, Math.floor((tierHint - 1) / 2)));
    return {
      caseFans: pick(DATA.PERIPHERALS.fans),
      monitor: DATA.PERIPHERALS.monitors[monIdx],
      keyboard: pick(DATA.PERIPHERALS.keyboards),
      mouse: pick(DATA.PERIPHERALS.mice),
      headset: pick(DATA.PERIPHERALS.headsets),
      mousepad: pick(DATA.PERIPHERALS.mousepads),
      speakers: pick(DATA.PERIPHERALS.speakers),
      controller: pick(DATA.PERIPHERALS.controllers),
      webcam: pick(DATA.PERIPHERALS.webcams),
    };
  }

  // Transparent Rank (E -> SSS) & Rarity (Common -> Godlike) scoring — NOT purely price!
  function scoreAndRankBuild(build, budget, usage) {
    const cpuScore = (build.cpu.tier / 8) * 24;
    const gpuScore = (build.gpu.tier / 8) * 24;
    const ramScore = Math.min(14, (build.ram.capacityGB / 64) * 14);
    const stoScore = Math.min(10, (build.storage.totalGB / 4000) * 10);

    // Balance penalty if CPU & GPU tiers are wildly lopsided (unless iGPU office/student/coding)
    const gap = Math.abs(build.cpu.tier - build.gpu.tier);
    const balanceScore = usage.igpuOk && build.gpu.tier === 1 ? 14 : Math.max(2, 14 - gap * 2.5);

    // Usage fit & budget efficiency
    const ramFit = build.ram.capacityGB >= usage.ramTarget ? 7 : 3;
    const cost = calcTotalCost(build);
    const inRange = cost >= budget.min * 0.85 && cost <= budget.max * 1.1;
    const budgetScore = inRange ? 7 : 3;

    const totalScore = Math.round(Math.min(100, cpuScore + gpuScore + ramScore + stoScore + balanceScore + ramFit + budgetScore));

    const rankTable = [
      { min: 88, rank: "SSS", rarityIdx: 6 },
      { min: 78, rank: "SS", rarityIdx: 5 },
      { min: 68, rank: "S", rarityIdx: 4 },
      { min: 58, rank: "A", rarityIdx: 3 },
      { min: 47, rank: "B", rarityIdx: 2 },
      { min: 36, rank: "C", rarityIdx: 1 },
      { min: 25, rank: "D", rarityIdx: 0 },
      { min: 0, rank: "E", rarityIdx: 0 },
    ];
    const row = rankTable.find((r) => totalScore >= r.min) || rankTable[rankTable.length - 1];
    const rarity = Object.assign({}, DATA.RARITIES[row.rarityIdx]);

    const perfTier =
      totalScore >= 80 ? "Enthusiast / Extreme"
        : totalScore >= 64 ? "High-End"
          : totalScore >= 46 ? "Mid-Range"
            : "Entry-Level";

    const explanation = `Scored ${totalScore}/100 (${perfTier}) based on ${build.cpu.tierLabel} CPU + ${build.gpu.tierLabel} GPU balance, ${build.ram.capacityGB}GB RAM fit for ${usage.name}, ${build.storage.totalGB}GB storage, and ${inRange ? "strong budget efficiency" : "stretched budget ratio"}.`;

    return { score: totalScore, rank: row.rank, rarity, perfTier, explanation };
  }

  function buildStrengthsAndLimits(build, usage) {
    const strengths = [];
    const limits = [];

    if (build.cpu.tier >= 5) strengths.push(`Strong ${build.cpu.cores}-core / ${build.cpu.threads}-thread processing headroom`);
    else strengths.push(`Power-efficient ${build.cpu.cores}-core processor keeping thermals & cost modest`);

    if (build.gpu.tier >= 5) strengths.push(`Dedicated ${build.gpu.vram} graphics acceleration suited for high-detail workloads`);
    else if (build.gpu.tier === 1) limits.push("Relies on integrated graphics—not intended for demanding 3D gaming");
    else strengths.push(`Practical ${build.gpu.vram} discrete GPU for accessible 1080p gaming`);

    if (build.ram.capacityGB >= usage.ramTarget) strengths.push(`${build.ram.capacityGB}GB ${build.ram.gen} matches ${usage.name} multitasking needs`);
    else limits.push(`${build.ram.capacityGB}GB RAM may feel tight under heavy ${usage.name} workloads`);

    if (build.storage.totalGB < 1000) limits.push("500GB total storage fills quickly with large modern applications");
    else strengths.push(`${build.storage.totalGB}GB solid-state/hybrid storage capacity`);

    if (!limits.length) limits.push("Higher-tier components draw more power and require good desk airflow.");

    return { strengths, limits };
  }

  function findCompatibleBuildForBudget(budget, usage, locks, prev) {
    const lk = locks || {};
    const targetMid = (budget.min + budget.max) / 2;

    // Check minimum possible cost in dataset when nothing is locked
    const minPossible =
      Math.min(...DATA.CPUS.map((x) => x.priceRM)) +
      Math.min(...DATA.GPUS.map((x) => x.priceRM)) +
      Math.min(...DATA.MOTHERBOARDS.map((x) => x.priceRM)) +
      Math.min(...DATA.RAMS.map((x) => x.priceRM)) +
      Math.min(...DATA.STORAGES.map((x) => x.priceRM)) +
      Math.min(...DATA.PSUS.map((x) => x.priceRM)) +
      Math.min(...DATA.CASES.map((x) => x.priceRM)) +
      Math.min(...DATA.COOLERS.map((x) => x.priceRM));

    if (budget.max < minPossible && !Object.values(lk).some(Boolean)) {
      return {
        ok: false,
        error: `Selected maximum budget (${formatRM(budget.max)}) is below the curated dataset minimum (~${formatRM(minPossible)}). Please raise your budget to at least RM1,500.`,
      };
    }

    let bestCandidate = null;
    let bestDelta = Infinity;

    for (let attempt = 0; attempt < 90; attempt++) {
      const cpuPool = lk.cpu && prev ? [prev.cpu] : DATA.CPUS.filter((c) => {
        if (budget.max <= 2200) return c.tier <= 3;
        if (budget.max <= 3500) return c.tier >= 2 && c.tier <= 4;
        if (budget.max <= 6000) return c.tier >= 3 && c.tier <= 6;
        if (budget.max <= 10500) return c.tier >= 4 && c.tier <= 7;
        return c.tier >= 5;
      });
      const cpu = pick(cpuPool.length ? cpuPool : DATA.CPUS);

      const compatBoards = DATA.MOTHERBOARDS.filter((m) => m.socket === cpu.socket && m.supportedFamilies.includes(cpu.family));
      const mbPool = lk.motherboard && prev ? [prev.motherboard] : compatBoards;
      if (!mbPool.length) continue;
      const motherboard = pick(mbPool);

      const gpuPool = lk.gpu && prev
        ? [prev.gpu]
        : DATA.GPUS.filter((g) => {
            if (g.requiresIgpu && !cpu.hasIgpu) return false;
            if (!usage.igpuOk && g.requiresIgpu && budget.max >= 2000) return false;
            if (budget.max <= 2000) return g.tier <= 2;
            if (budget.max <= 3200) return g.tier >= 1 && g.tier <= 4;
            if (budget.max <= 5500) return g.tier >= 3 && g.tier <= 5;
            if (budget.max <= 8000) return g.tier >= 4 && g.tier <= 6;
            if (budget.max <= 14000) return g.tier >= 5 && g.tier <= 7;
            return g.tier >= 6;
          });
      const gpu = pick(gpuPool.length ? gpuPool : DATA.GPUS.filter((g) => !g.requiresIgpu || cpu.hasIgpu));

      const compatRams = DATA.RAMS.filter((r) => r.gen === motherboard.ramGen && r.capacityGB <= motherboard.maxRamGB);
      const ramPool = lk.ram && prev ? [prev.ram] : compatRams;
      if (!ramPool.length) continue;
      const ram = pick(ramPool);

      const compatSto = DATA.STORAGES.filter((s) => s.needsM2 <= motherboard.m2Slots && s.needsSata <= motherboard.sataPorts);
      const stoPool = lk.storage && prev ? [prev.storage] : compatSto;
      if (!stoPool.length) continue;
      const storage = pick(stoPool);

      const compatCases = DATA.CASES.filter((cs) => cs.supportedFormFactors.includes(motherboard.formFactor) && cs.maxGpuMm >= gpu.lengthMm);
      const casePool = lk.pcCase && prev ? [prev.pcCase] : compatCases;
      if (!casePool.length) continue;
      const pcCase = pick(casePool);

      const compatCoolers = DATA.COOLERS.filter((cl) => cl.supportedSockets.includes(cpu.socket) && cl.maxTdp >= cpu.tdp);
      const coolerPool = lk.cooler && prev ? [prev.cooler] : (compatCoolers.length ? compatCoolers : DATA.COOLERS);
      const cooler = pick(coolerPool);

      const estWatts = Math.round(cpu.tdp + gpu.tdp + 120);
      const recPsu = Math.ceil((estWatts * 1.25) / 50) * 50;
      const compatPsus = DATA.PSUS.filter((p) => p.wattage >= recPsu);
      const psuPool = lk.psu && prev ? [prev.psu] : (compatPsus.length ? compatPsus : [DATA.PSUS[DATA.PSUS.length - 1]]);
      const psu = pick(psuPool);

      const candidate = { cpu, gpu, motherboard, ram, storage, psu, pcCase, cooler };
      const compat = CMP.validateBuild(candidate);
      if (compat.status === "INCOMPATIBLE") continue;

      const cost = calcTotalCost(candidate);
      const delta = cost >= budget.min && cost <= budget.max ? Math.abs(cost - targetMid) * 0.25 : Math.min(Math.abs(cost - budget.min), Math.abs(cost - budget.max)) + 500;
      if (delta < bestDelta) {
        bestDelta = delta;
        bestCandidate = { candidate, compat, cost };
      }
      if (cost >= budget.min && cost <= budget.max && compat.status === "COMPATIBLE" && attempt > 15) {
        break;
      }
    }

    if (!bestCandidate) {
      return {
        ok: false,
        error: "Could not assemble a compatible build with the current locked components and budget. Try unlocking a part or widening your RM range.",
      };
    }
    return { ok: true, ...bestCandidate };
  }

  function decorateBuild(parts, budget, usage, prevStyle, prevPeripherals, locks) {
    const lk = locks || {};
    const style = prevStyle || pick(DATA.STYLE_PRESETS);
    const totalCost = calcTotalCost(parts);
    const compat = CMP.validateBuild(parts);
    const scoring = scoreAndRankBuild(parts, budget, usage);
    const { strengths, limits } = buildStrengthsAndLimits(parts, usage);
    const peripherals = lk.peripherals && prevPeripherals ? prevPeripherals : generatePeripherals(Math.round((parts.cpu.tier + parts.gpu.tier) / 2));

    const name = `${pick(DATA.PC_NAME_PREFIXES)} ${pick(DATA.PC_NAME_SUFFIXES)} ${scoring.rank}`;
    const codename = `PROJECT-${parts.cpu.brand.toUpperCase().slice(0, 3)}-${Math.floor(100 + Math.random() * 899)}`;
    const budgetDiff = totalCost - budget.max;
    const budgetDiffText =
      totalCost < budget.min
        ? `${formatRM(budget.min - totalCost)} under selected tier minimum (${budget.label})`
        : totalCost > budget.max
          ? `${formatRM(budgetDiff)} above selected tier ceiling (${budget.label})`
          : `Within target ${budget.label} (${formatRM(budget.max - totalCost)} below cap)`;

    return {
      id: makeId(),
      name,
      codename,
      category: usage.category,
      buildType: `${parts.pcCase.formFactor} Desktop`,
      budgetTier: budget,
      intendedUsage: usage.name,
      usageSummary: usage.summary,
      estimatedCostRM: totalCost,
      budgetDiffText,
      rarity: scoring.rarity,
      rank: scoring.rank,
      rankScore: scoring.score,
      rankExplanation: scoring.explanation,
      performanceTier: scoring.perfTier,
      colourTheme: `${style.mainColour} / ${style.secondaryColour}`,
      mainColour: style.mainColour,
      secondaryColour: style.secondaryColour,
      rgbTheme: style.rgbTheme,
      designStyle: style.designStyle,
      ...parts,
      peripherals,
      compatibility: compat,
      strengths,
      limitations: limits,
      description: `A ${scoring.perfTier.toLowerCase()} ${usage.name} configured in a ${style.designStyle.toLowerCase()} ${style.mainColour} / ${style.secondaryColour} aesthetic, pairing the ${parts.cpu.brand} ${parts.cpu.model} with ${parts.gpu.model} and ${parts.ram.capacityGB}GB ${parts.ram.gen}.`,
      createdAt: Date.now(),
    };
  }

  function generatePC(opts, locks, prev) {
    const budget = resolveBudget(opts);
    const usage = resolveUsage(opts && opts.usage);
    const res = findCompatibleBuildForBudget(budget, usage, locks, prev);
    if (!res.ok) return res;
    const prevStyle = prev ? { mainColour: prev.mainColour, secondaryColour: prev.secondaryColour, rgbTheme: prev.rgbTheme, designStyle: prev.designStyle } : null;
    const build = decorateBuild(res.candidate, budget, usage, null, prev && prev.peripherals, locks);
    if (prevStyle && opts && opts.keepStyle) {
      Object.assign(build, prevStyle, { colourTheme: `${prevStyle.mainColour} / ${prevStyle.secondaryColour}` });
    }
    return { ok: true, build };
  }

  // Compatibility-preserving individual component reroll!
  function rerollComponent(build, partKey) {
    if (!build) return { ok: false, error: "Generate a PC build first." };
    const copy = JSON.parse(JSON.stringify(build));

    if (partKey === "peripherals") {
      copy.peripherals = generatePeripherals(Math.round((copy.cpu.tier + copy.gpu.tier) / 2));
      return { ok: true, build: copy };
    }
    if (partKey === "colourTheme") {
      const m = pick(DATA.COLOURS);
      const s = pick(DATA.COLOURS.filter((c) => c !== m));
      copy.mainColour = m;
      copy.secondaryColour = s;
      copy.colourTheme = `${m} / ${s}`;
      return { ok: true, build: copy };
    }
    if (partKey === "rgbTheme") {
      const pool = DATA.RGB_THEMES.filter((r) => r !== copy.rgbTheme);
      copy.rgbTheme = pick(pool.length ? pool : DATA.RGB_THEMES);
      return { ok: true, build: copy };
    }

    const poolMap = {
      cpu: DATA.CPUS,
      gpu: DATA.GPUS,
      motherboard: DATA.MOTHERBOARDS,
      ram: DATA.RAMS,
      storage: DATA.STORAGES,
      psu: DATA.PSUS,
      pcCase: DATA.CASES,
      cooler: DATA.COOLERS,
    };
    const pool = poolMap[partKey];
    if (!pool) return { ok: false, error: "Unknown component." };

    const currentId = copy[partKey] && copy[partKey].id;
    const candidates = pool.filter((item) => {
      if (item.id === currentId) return false;
      const test = Object.assign({}, copy, { [partKey]: item });
      return CMP.validateBuild(test).status !== "INCOMPATIBLE";
    });

    if (!candidates.length) {
      return {
        ok: false,
        preserved: true,
        error: `No compatible alternative ${partKey.toUpperCase()} exists for the current configuration—preserved current component to prevent an incompatible build.`,
      };
    }

    copy[partKey] = pick(candidates);
    copy.estimatedCostRM = calcTotalCost(copy);
    copy.compatibility = CMP.validateBuild(copy);
    const usage = resolveUsage(copy.intendedUsage);
    const scoring = scoreAndRankBuild(copy, copy.budgetTier, usage);
    copy.rank = scoring.rank;
    copy.rankScore = scoring.score;
    copy.rarity = scoring.rarity;
    copy.performanceTier = scoring.perfTier;
    copy.rankExplanation = scoring.explanation;
    const sl = buildStrengthsAndLimits(copy, usage);
    copy.strengths = sl.strengths;
    copy.limitations = sl.limits;
    copy.budgetDiffText =
      copy.estimatedCostRM < copy.budgetTier.min
        ? `${formatRM(copy.budgetTier.min - copy.estimatedCostRM)} under tier minimum (${copy.budgetTier.label})`
        : copy.estimatedCostRM > copy.budgetTier.max
          ? `${formatRM(copy.estimatedCostRM - copy.budgetTier.max)} above tier ceiling (${copy.budgetTier.label})`
          : `Within target ${copy.budgetTier.label} (${formatRM(copy.budgetTier.max - copy.estimatedCostRM)} below cap)`;
    return { ok: true, build: copy };
  }

  function applyCustomization(build, custom) {
    if (!build) return null;
    const copy = JSON.parse(JSON.stringify(build));
    const c = custom || {};
    if (c.mainColour) copy.mainColour = c.mainColour;
    if (c.secondaryColour) copy.secondaryColour = c.secondaryColour;
    if (c.rgbTheme) copy.rgbTheme = c.rgbTheme;
    if (c.designStyle) copy.designStyle = c.designStyle;
    copy.colourTheme = `${copy.mainColour} / ${copy.secondaryColour}`;
    copy.description = `A ${copy.performanceTier.toLowerCase()} ${copy.intendedUsage} configured in a ${copy.designStyle.toLowerCase()} ${copy.colourTheme} aesthetic (${copy.rgbTheme}), pairing ${copy.cpu.brand} ${copy.cpu.model} with ${copy.gpu.model}.`;
    return copy;
  }

  function compareBuilds(builds) {
    const list = (Array.isArray(builds) ? builds : []).filter(Boolean);
    if (list.length < 2) return null;
    const rows = [
      { label: "Estimated Cost (RM)", vals: list.map((b) => formatRM(b.estimatedCostRM)) },
      { label: "Budget Tier", vals: list.map((b) => `${b.budgetTier.name} (${b.budgetTier.label})`) },
      { label: "CPU", vals: list.map((b) => `${b.cpu.brand} ${b.cpu.model} (${b.cpu.cores}C/${b.cpu.threads}T)`) },
      { label: "GPU", vals: list.map((b) => `${b.gpu.model} (${b.gpu.vram})`) },
      { label: "RAM", vals: list.map((b) => `${b.ram.capacityGB}GB ${b.ram.gen} ${b.ram.speedClass}`) },
      { label: "Storage", vals: list.map((b) => `${b.storage.totalGB}GB (${b.storage.storageType})`) },
      { label: "Motherboard", vals: list.map((b) => `${b.motherboard.brand} ${b.motherboard.model} (${b.motherboard.formFactor})`) },
      { label: "PSU", vals: list.map((b) => `${b.psu.wattage}W ${b.psu.efficiency}`) },
      { label: "Cooling", vals: list.map((b) => `${b.cooler.model} (${b.cooler.coolingKind})`) },
      { label: "Intended Usage", vals: list.map((b) => b.intendedUsage) },
      { label: "Compatibility", vals: list.map((b) => b.compatibility.status) },
      { label: "Rarity & Build Rank", vals: list.map((b) => `${b.rarity.name} · Rank ${b.rank} (${b.rankScore}/100)`) },
    ];
    const highlights = list.map((b) => `${b.name}: ${b.strengths[0] || b.usageSummary}`);
    return {
      builds: list,
      rows,
      highlights,
      note: "Each build targets different RM budgets and workloads—no single automatic winner is declared based on price or rank alone.",
    };
  }

  window.PcGenerator = {
    formatRM,
    calcTotalCost,
    generatePC,
    rerollComponent,
    applyCustomization,
    compareBuilds,
  };
})(window);
