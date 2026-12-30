/**
 * PC RNG — 7-Point Structured Hardware Compatibility Validator
 * Validates:
 *   1. CPU & Motherboard (socket, supported CPU family, chipset)
 *   2. RAM & Motherboard (DDR generation, max capacity)
 *   3. Motherboard & Case (form factor support)
 *   4. GPU & Case (GPU lengthMm vs. case maxGpuMm)
 *   5. CPU Cooler & CPU (supported socket & cooling TDP headroom)
 *   6. PSU & System Power (estimated total wattage + headroom)
 *   7. Storage & Motherboard (M.2 & SATA port availability)
 *
 * Returns status: "COMPATIBLE", "WARNING", or "INCOMPATIBLE".
 * Never marks a build COMPATIBLE when required structured fields are missing.
 */
(function (window) {
  "use strict";

  function estimateSystemPowerWatts(build) {
    if (!build) return 0;
    const cpuTdp = build.cpu && typeof build.cpu.tdp === "number" ? build.cpu.tdp : null;
    const gpuTdp = build.gpu && typeof build.gpu.tdp === "number" ? build.gpu.tdp : null;
    if (cpuTdp === null || gpuTdp === null) return null;
    // Baseboard, RAM, NVMe/SATA, fans, and transient headroom (~120W overhead)
    return Math.round(cpuTdp + gpuTdp + 120);
  }

  function validateBuild(build) {
    if (!build) {
      return { status: "INCOMPATIBLE", estimatedWatts: 0, checks: [], summary: "No build loaded." };
    }
    const { cpu, gpu, motherboard: mb, ram, storage, psu, pcCase, cooler } = build;
    const checks = [];

    // 1. CPU & Motherboard
    if (!cpu || !mb || !cpu.socket || !mb.socket || !Array.isArray(mb.supportedFamilies)) {
      checks.push({ area: "CPU & Motherboard", status: "WARNING", detail: "Missing socket or supported CPU family specification." });
    } else if (cpu.socket !== mb.socket) {
      checks.push({ area: "CPU & Motherboard", status: "INCOMPATIBLE", detail: `Socket mismatch: ${cpu.model} (${cpu.socket}) cannot fit ${mb.model} (${mb.socket}).` });
    } else if (!mb.supportedFamilies.includes(cpu.family)) {
      checks.push({ area: "CPU & Motherboard", status: "INCOMPATIBLE", detail: `${mb.model} (${mb.chipset}) does not list ${cpu.family} in supported families.` });
    } else {
      checks.push({ area: "CPU & Motherboard", status: "COMPATIBLE", detail: `${cpu.socket} socket & ${mb.chipset} chipset match (${cpu.family}).` });
    }

    // 2. RAM & Motherboard
    if (!ram || !mb || !ram.gen || !mb.ramGen || typeof ram.capacityGB !== "number" || typeof mb.maxRamGB !== "number") {
      checks.push({ area: "RAM & Motherboard", status: "WARNING", detail: "Missing RAM generation or motherboard capacity data." });
    } else if (ram.gen !== mb.ramGen) {
      checks.push({ area: "RAM & Motherboard", status: "INCOMPATIBLE", detail: `Memory mismatch: ${ram.gen} kit is incompatible with ${mb.ramGen} motherboard.` });
    } else if (ram.capacityGB > mb.maxRamGB) {
      checks.push({ area: "RAM & Motherboard", status: "INCOMPATIBLE", detail: `${ram.capacityGB}GB exceeds ${mb.model}'s ${mb.maxRamGB}GB maximum.` });
    } else {
      checks.push({ area: "RAM & Motherboard", status: "COMPATIBLE", detail: `${ram.capacityGB}GB ${ram.gen} supported (board max ${mb.maxRamGB}GB).` });
    }

    // 3. Motherboard & Case
    if (!mb || !pcCase || !mb.formFactor || !Array.isArray(pcCase.supportedFormFactors)) {
      checks.push({ area: "Motherboard & Case", status: "WARNING", detail: "Missing motherboard form factor or case support list." });
    } else if (!pcCase.supportedFormFactors.includes(mb.formFactor)) {
      checks.push({ area: "Motherboard & Case", status: "INCOMPATIBLE", detail: `${mb.formFactor} board does not fit ${pcCase.model} (supports ${pcCase.supportedFormFactors.join(", ")}).` });
    } else {
      checks.push({ area: "Motherboard & Case", status: "COMPATIBLE", detail: `${mb.formFactor} fits inside ${pcCase.model} (${pcCase.formFactor}).` });
    }

    // 4. GPU & Case Clearance + iGPU check
    if (!gpu || !pcCase || typeof gpu.lengthMm !== "number" || typeof pcCase.maxGpuMm !== "number") {
      checks.push({ area: "GPU & Case", status: "WARNING", detail: "Missing GPU length or case clearance specification." });
    } else if (gpu.requiresIgpu && (!cpu || !cpu.hasIgpu)) {
      checks.push({ area: "GPU & Display Output", status: "INCOMPATIBLE", detail: `${cpu ? cpu.model : "CPU"} has no integrated graphics—a discrete GPU is required.` });
    } else if (gpu.lengthMm > pcCase.maxGpuMm) {
      checks.push({ area: "GPU & Case", status: "INCOMPATIBLE", detail: `${gpu.model} (${gpu.lengthMm}mm) exceeds ${pcCase.model} clearance (${pcCase.maxGpuMm}mm).` });
    } else {
      const msg = gpu.lengthMm === 0
        ? `Uses ${cpu.model} integrated graphics (zero GPU clearance needed).`
        : `${gpu.model} (${gpu.lengthMm}mm) clears ${pcCase.model} (${pcCase.maxGpuMm}mm max).`;
      checks.push({ area: "GPU & Case", status: "COMPATIBLE", detail: msg });
    }

    // 5. CPU Cooler & CPU
    if (!cooler || !cpu || !Array.isArray(cooler.supportedSockets) || typeof cooler.maxTdp !== "number") {
      checks.push({ area: "CPU Cooler & CPU", status: "WARNING", detail: "Missing cooler socket support or thermal rating." });
    } else if (!cooler.supportedSockets.includes(cpu.socket)) {
      checks.push({ area: "CPU Cooler & CPU", status: "INCOMPATIBLE", detail: `${cooler.model} does not list ${cpu.socket} mounting support.` });
    } else if (cpu.tdp > cooler.maxTdp) {
      checks.push({ area: "CPU Cooler & CPU", status: "WARNING", detail: `${cpu.model} (${cpu.tdp}W TDP) exceeds ${cooler.model}'s nominal ${cooler.maxTdp}W class—stronger cooling advised.` });
    } else {
      checks.push({ area: "CPU Cooler & CPU", status: "COMPATIBLE", detail: `${cooler.model} (${cooler.coolingKind}) supports ${cpu.socket} with thermal headroom.` });
    }

    // 6. PSU & System Power
    const estWatts = estimateSystemPowerWatts(build);
    const recommendedMin = estWatts !== null ? Math.ceil((estWatts * 1.25) / 50) * 50 : null;
    if (!psu || typeof psu.wattage !== "number" || estWatts === null) {
      checks.push({ area: "PSU & Build Power", status: "WARNING", detail: "Missing PSU wattage or component power estimate." });
    } else if (psu.wattage < estWatts) {
      checks.push({ area: "PSU & Build Power", status: "INCOMPATIBLE", detail: `${psu.wattage}W PSU is below estimated ${estWatts}W system draw.` });
    } else if (psu.wattage < recommendedMin) {
      checks.push({ area: "PSU & Build Power", status: "WARNING", detail: `${psu.wattage}W covers ${estWatts}W draw but sits below recommended ${recommendedMin}W headroom.` });
    } else {
      checks.push({ area: "PSU & Build Power", status: "COMPATIBLE", detail: `${psu.wattage}W (${psu.efficiency}) comfortably covers ~${estWatts}W estimated load.` });
    }

    // 7. Storage & Motherboard
    if (!storage || !mb || typeof storage.needsM2 !== "number" || typeof storage.needsSata !== "number" || typeof mb.m2Slots !== "number") {
      checks.push({ area: "Storage & Motherboard", status: "WARNING", detail: "Missing storage interface or motherboard slot count." });
    } else if (storage.needsM2 > mb.m2Slots) {
      checks.push({ area: "Storage & Motherboard", status: "INCOMPATIBLE", detail: `Storage requires ${storage.needsM2} M.2 slot(s), but ${mb.model} only has ${mb.m2Slots}.` });
    } else if (storage.needsSata > mb.sataPorts) {
      checks.push({ area: "Storage & Motherboard", status: "INCOMPATIBLE", detail: `Storage requires ${storage.needsSata} SATA port(s), but ${mb.model} only has ${mb.sataPorts}.` });
    } else {
      checks.push({ area: "Storage & Motherboard", status: "COMPATIBLE", detail: `${storage.storageType} fits available M.2 (${storage.needsM2}/${mb.m2Slots}) & SATA (${storage.needsSata}/${mb.sataPorts}) slots.` });
    }

    const hasIncompat = checks.some((c) => c.status === "INCOMPATIBLE");
    const hasWarn = checks.some((c) => c.status === "WARNING");
    const overall = hasIncompat ? "INCOMPATIBLE" : hasWarn ? "WARNING" : "COMPATIBLE";
    const summary =
      overall === "COMPATIBLE"
        ? `All 7 hardware compatibility checks passed (~${estWatts}W estimated load).`
        : overall === "WARNING"
          ? "Build is usable with caution—review warning item(s) below."
          : "Confirmed hardware conflict detected—reroll or adjust highlighted component(s).";

    return {
      status: overall,
      estimatedWatts: estWatts || 0,
      recommendedMinPsu: recommendedMin || 0,
      checks,
      summary,
    };
  }

  window.PcCompatibility = {
    estimateSystemPowerWatts,
    validateBuild,
  };
})(window);
