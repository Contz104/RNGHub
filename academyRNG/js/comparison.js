/**
 * ACADEMY RNG — Multi-Academy Side-by-Side Comparison Engine
 * Compares 2+ academies across 13 structured dimensions, highlights key differences,
 * and summarizes individual strengths without declaring an automatic single winner.
 */
(function (window) {
  "use strict";

  function compareAcademies(academies) {
    const list = (Array.isArray(academies) ? academies : []).filter(Boolean);
    if (list.length < 2) return null;

    const rows = [
      { label: "Academy Type", vals: list.map((a) => `${a.identity.academyType} (${a.identity.genre})`), numeric: false },
      { label: "Academy Size", vals: list.map((a) => a.identity.size), numeric: false },
      { label: "Academy Rank", vals: list.map((a) => `Rank ${a.rank} (${a.metrics.compositeScore}/100)`), raw: list.map((a) => a.metrics.compositeScore), numeric: true },
      { label: "Rarity", vals: list.map((a) => a.rarity.name), numeric: false },
      { label: "Academic Reputation", vals: list.map((a) => `${a.metrics.academicReputation} / 100`), raw: list.map((a) => a.metrics.academicReputation), numeric: true },
      { label: "Teaching Quality", vals: list.map((a) => `${a.metrics.teachingQuality} / 100`), raw: list.map((a) => a.metrics.teachingQuality), numeric: true },
      { label: "Student Population", vals: list.map((a) => a.students.totalPopulation.toLocaleString("en-US")), raw: list.map((a) => a.students.totalPopulation), numeric: true },
      { label: "Curriculum Diversity", vals: list.map((a) => `${a.curriculum.length} Subjects (${a.metrics.curriculumDiversity}/100)`), raw: list.map((a) => a.metrics.curriculumDiversity), numeric: true },
      { label: "Facilities", vals: list.map((a) => `${a.facilities.length} Facilities (${a.metrics.facilitiesScore}/100)`), raw: list.map((a) => a.metrics.facilitiesScore), numeric: true },
      { label: "Staff Roster", vals: list.map((a) => `${a.staff.length} Key Staff`), raw: list.map((a) => a.staff.length), numeric: true },
      { label: "Clubs & Activities", vals: list.map((a) => `${a.clubs.length} Active Clubs`), raw: list.map((a) => a.clubs.length), numeric: true },
      { label: "Factions & Orgs", vals: list.map((a) => `${a.factions.length} Organizations`), raw: list.map((a) => a.factions.length), numeric: true },
      { label: "Historical Prestige", vals: list.map((a) => `${a.metrics.historicalPrestige} / 100 (Est. ${a.identity.foundingYear})`), raw: list.map((a) => a.metrics.historicalPrestige), numeric: true },
    ];

    // Identify standout metric per academy without declaring one overall winner
    const metricLabels = [
      ["academicReputation", "Academic Reputation"],
      ["teachingQuality", "Teaching Quality"],
      ["facilitiesScore", "Campus Facilities"],
      ["historicalPrestige", "Historical Prestige"],
      ["curriculumDiversity", "Curriculum Diversity"],
      ["studentSatisfaction", "Student Culture & Satisfaction"],
    ];

    const strengths = list.map((a) => {
      const sorted = metricLabels
        .map(([k, lbl]) => ({ lbl, val: a.metrics[k] || 0 }))
        .sort((x, y) => y.val - x.val);
      return `${a.identity.name} (${a.identity.academyType}) excels in ${sorted[0].lbl} (${sorted[0].val}/100) and ${sorted[1].lbl} (${sorted[1].val}/100), serving ${a.students.totalPopulation.toLocaleString("en-US")} students.`;
    });

    const diffs = [];
    const pops = list.map((a) => a.students.totalPopulation);
    const popSpread = Math.max(...pops) - Math.min(...pops);
    if (popSpread > 0) {
      diffs.push(`Student population spans by ${popSpread.toLocaleString("en-US")} students across the compared academies.`);
    }
    const types = [...new Set(list.map((a) => a.identity.academyType))];
    if (types.length > 1) {
      diffs.push(`Compares ${types.length} distinct academy genres: ${types.join(", ")}.`);
    }

    return {
      academies: list,
      rows,
      strengths,
      differences: diffs,
      note: "Each academy serves a distinct genre, student scale, and philosophy—no single automatic winner is declared based on one metric.",
    };
  }

  window.AcademyComparison = {
    compareAcademies,
  };
})(window);
