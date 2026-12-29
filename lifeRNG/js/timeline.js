/**
 * LIFE RNG — Chronological Life Timeline Builder
 * Guarantees:
 *  - Strictly chronological ordering (Age ascending)
 *  - No future events beyond currentAge
 *  - Respects startingAge (default 0)
 *  - Always produces 8 to 15 meaningful, coherent entries
 *  - Education & career milestones always occur in valid sequence
 */
(function (window) {
  "use strict";

  function getLifeStage(age) {
    if (age <= 5) return "Early Childhood";
    if (age <= 12) return "Childhood";
    if (age <= 17) return "Teenage Years";
    if (age <= 25) return "Young Adulthood";
    if (age <= 35) return "Early Career";
    if (age <= 50) return "Established Adulthood";
    if (age <= 65) return "Later Career";
    return "Later Life";
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function buildTimeline(ctx, eventsDataset) {
    const {
      birthYear,
      startingAge,
      currentAge,
      origin,
      family,
      childhood,
      education,
      career,
      achievements,
      outcome,
      mode,
    } = ctx;

    const minAge = clamp(Number(startingAge) || 0, 0, Math.max(0, currentAge - 6));
    const entries = [];

    function pushEntry(age, category, event, description, consequence, impact) {
      if (age < minAge || age > currentAge) return;
      entries.push({
        age,
        year: birthYear + age,
        stage: getLifeStage(age),
        category,
        event,
        description,
        consequence,
        impact,
      });
    }

    // 1. Birth / Early Anchor
    if (minAge === 0) {
      pushEntry(
        0,
        "Family Events",
        `Born in ${origin.birthplace}`,
        `Welcomed into a ${family.name.toLowerCase()} household (${family.structure.toLowerCase()}) in ${origin.birthplace}.`,
        `Shaped early worldview with ${origin.culture.toLowerCase()}`,
        "Anchored lifelong roots and sense of home."
      );
    }

    // 2. Childhood milestone (Age 7–11)
    const childAge = clamp(randInt(7, 11), minAge, currentAge);
    if (childAge <= 12 && childAge >= minAge) {
      pushEntry(
        childAge,
        "Personal Milestones",
        "Memorable Childhood Spark",
        `${childhood.memorableEvent}.`,
        `Revealed a natural gift for ${childhood.talent.toLowerCase()}.`,
        `Inspired the early dream to ${childhood.dream.toLowerCase()}.`
      );
    }

    // 3. Secondary / Teenage milestone (Age 14–16)
    const teenAge = clamp(randInt(14, 16), minAge, currentAge);
    if (teenAge >= 13 && teenAge <= 17 && teenAge <= currentAge) {
      pushEntry(
        teenAge,
        "Education Milestones",
        `Excellence at ${education.secondary}`,
        `${education.schoolAchievement} while active in ${education.extracurricular}.`,
        `Developed strong interest in ${education.field}.`,
        "Set the trajectory for post-secondary study and early mentorship."
      );
    }

    // 4. Higher Education / Alternative Path Entry (Age 18) & Completion (valid gradAge > entryAge)
    const entryAge = 18;
    if (entryAge >= minAge && entryAge <= currentAge) {
      pushEntry(
        entryAge,
        "Education Milestones",
        `Began ${education.pathLabel}`,
        `Entered ${education.institution} focusing on ${education.field}.`,
        `${education.eduEvent}.`,
        "Equipped with foundational skills and lifelong peers."
      );
    }

    const gradAge = Math.max(entryAge + 1, education.gradAge || 22);
    if (gradAge >= minAge && gradAge <= currentAge) {
      pushEntry(
        gradAge,
        "Education Milestones",
        education.graduationStatus,
        `Finished ${education.pathLabel.toLowerCase()} in ${education.field} (${education.qualification}).`,
        "Transitioned confidently from study into working life.",
        `Prepared directly for a path in ${career.industry}.`
      );
    }

    // 5. First Job (always >= entryAge, and >= gradAge if graduated before currentAge)
    const firstJobAge = Math.min(currentAge, Math.max(minAge, gradAge <= currentAge ? gradAge : entryAge + 1));
    if (firstJobAge >= minAge && firstJobAge <= currentAge) {
      pushEntry(
        firstJobAge,
        "Career Milestones",
        `First Role: ${career.firstJob}`,
        `Started working as a ${career.firstJob} within a ${career.employerType.toLowerCase()}.`,
        "Earned independent income and real-world confidence.",
        "Built practical habits that fueled later career breakthroughs."
      );
    }

    // 6. Add curated chronological events from dataset fitting within [minAge, currentAge]
    const pool = (eventsDataset && Array.isArray(eventsDataset.events)) ? eventsDataset.events : [];
    const eligible = pool.filter((ev) => ev.minAge <= currentAge && ev.maxAge >= minAge);

    eligible.forEach((ev) => {
      const targetAge = clamp(randInt(ev.minAge, ev.maxAge), Math.max(minAge, ev.minAge), Math.min(currentAge, ev.maxAge));
      // Avoid crowding identical age unless needed
      if (!entries.some((e) => e.age === targetAge) && entries.length < 13) {
        pushEntry(targetAge, ev.category, ev.title, ev.desc, ev.consequence, ev.impact);
      }
    });

    // 7. Career Pivot or Alternative Path Twist (mid-career if age >= 26)
    if (currentAge >= 26) {
      const pivotAge = clamp(Math.round((firstJobAge + currentAge) * 0.55), firstJobAge + 1, currentAge);
      if (pivotAge >= minAge && pivotAge <= currentAge) {
        pushEntry(
          pivotAge,
          mode === "alternative" ? "Unexpected Opportunities" : "Career Milestones",
          `Role Progression: ${career.currentOccupation}`,
          `${career.careerChange}. Stepped into the role of ${career.currentOccupation}.`,
          `Overcame challenge: ${career.challenge.toLowerCase()}.`,
          `Defined their signature presence in ${career.industry}.`
        );
      }
    }

    // 7b. Background-focused family legacy milestone
    if (mode === "background") {
      const legacyAge = clamp(Math.round((minAge + currentAge) * 0.45), minAge, currentAge);
      pushEntry(
        legacyAge,
        "Family Events",
        `Honoring the ${family.name} Roots`,
        `Reconnected deeply with ${family.importantMember} and recorded oral family histories in ${origin.birthplace}.`,
        `Preserved the household's reputation: ${family.reputation}`,
        "Grounded later life choices in family memory and gratitude."
      );
    }

    // 8. Lifetime / Current Chapter Achievement near currentAge
    const recentAge = Math.max(minAge, currentAge - (currentAge > 30 ? randInt(0, 2) : 0));
    pushEntry(
      recentAge,
      "Personal Achievements",
      achievements.recognition,
      `${achievements.lifetime}.`,
      `Shaped their overall chapter toward: ${outcome.name}.`,
      outcome.summary
    );

    // Ensure at least 8 events even for young adults or tight Custom Life ranges
    const fillerTopics = [
      { category: "Travel Experiences", event: "Memorable Weekend Journey", desc: "Explored a neighboring region with friends and a notebook full of sketches.", consequence: "Returned refreshed with new creative energy.", impact: "Sparked a habit of mindful travel." },
      { category: "Community Contributions", event: "Local Volunteer Drive", desc: "Helped organize a community book exchange and skills clinic.", consequence: "Formed warm ties with neighbors across generations.", impact: "Strengthened sense of belonging." },
      { category: "Personal Milestones", event: "New Hobby Mastery", desc: "Dedicated quiet evenings to mastering a fulfilling personal craft.", consequence: "Balanced work intensity with genuine creative joy.", impact: "Became a grounding ritual for years ahead." },
      { category: "Financial Milestones", event: "Mindful Savings Goal", desc: "Set up a steady personal fund for future ambitions and family care.", consequence: "Gained calm breathing room during busy months.", impact: "Supported confident long-term decisions." },
      { category: "Life-Changing Discoveries", event: "Turning-Point Conversation", desc: "A long late-night conversation with a mentor clarified personal priorities.", consequence: "Let go of outdated expectations.", impact: "Aligned daily choices with core values." },
      { category: "Family Events", event: "Quiet Family Gathering", desc: "Shared stories and handwritten recipes across generations during a seasonal reunion.", consequence: "Deepened bonds with relatives near and far.", impact: "Created treasured memories carried forward." },
      { category: "Major Decisions", event: "Deliberate Pace Shift", desc: "Chose quality of life and meaningful projects over endless rushing.", consequence: "Reclaimed energy for health, learning, and friends.", impact: "Built a sustainable rhythm for the chapters ahead." },
    ];

    let fIdx = 0;
    while (entries.length < 8 && fIdx < fillerTopics.length) {
      const span = Math.max(1, currentAge - minAge);
      const age = clamp(minAge + Math.round(((fIdx + 1) / (fillerTopics.length + 1)) * span), minAge, currentAge);
      const t = fillerTopics[fIdx];
      pushEntry(age, t.category, t.event, t.desc, t.consequence, t.impact);
      fIdx += 1;
    }

    // Sort strictly chronologically by age, then preserve logical order for same-age milestones
    entries.sort((a, b) => a.age - b.age);

    // Cap at max 15 entries while preserving first & last anchors
    if (entries.length > 15) {
      const trimmed = [entries[0]];
      const middle = entries.slice(1, -1);
      const step = middle.length / 13;
      for (let i = 0; i < 13; i += 1) {
        trimmed.push(middle[Math.floor(i * step)]);
      }
      trimmed.push(entries[entries.length - 1]);
      return trimmed;
    }

    return entries;
  }

  window.LifeTimeline = {
    getLifeStage,
    build: buildTimeline,
  };
})(window);
