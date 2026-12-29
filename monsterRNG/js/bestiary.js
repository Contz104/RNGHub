/**
 * MONSTER RNG — Interactive Bestiary Collection Controller
 * Search by name, filter by species/rarity/element/threat rank, sort by name or rarity,
 * open complete profiles, delete entries, clear with confirmation.
 */
(function (window, document) {
  "use strict";

  const STORAGE = window.MonsterStorage;

  function queryBestiary(list, filters) {
    const f = filters || {};
    const q = String(f.search || "").trim().toLowerCase();

    const filtered = (list || []).filter((m) => {
      if (!m || !m.identity) return false;
      if (q) {
        const hay = `${m.identity.name} ${m.identity.species} ${m.identity.title} ${m.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (f.species && f.species !== "Any") {
        const matchesExact = m.identity.species === f.species;
        const matchesFamily = m.identity.speciesFamily === f.species;
        const matchesOrig = f.species === "Original" && Boolean(m.identity.isOriginalSpecies);
        if (!matchesExact && !matchesFamily && !matchesOrig) return false;
      }
      if (f.rarity && f.rarity !== "Any" && m.rarity.name !== f.rarity) return false;
      if (f.element && f.element !== "Any") {
        const p = m.element && m.element.primary && m.element.primary.name;
        const s = m.element && m.element.secondary && m.element.secondary.name;
        if (p !== f.element && s !== f.element) return false;
      }
      if (f.threatRank && f.threatRank !== "Any" && m.threatRank.name !== f.threatRank) return false;
      return true;
    });

    const sortBy = f.sort || "newest";
    const sorted = filtered.slice();
    if (sortBy === "name_asc") {
      sorted.sort((a, b) => a.identity.name.localeCompare(b.identity.name));
    } else if (sortBy === "name_desc") {
      sorted.sort((a, b) => b.identity.name.localeCompare(a.identity.name));
    } else if (sortBy === "rarity_desc") {
      sorted.sort((a, b) => (b.rarity.tier || 0) - (a.rarity.tier || 0));
    } else if (sortBy === "rarity_asc") {
      sorted.sort((a, b) => (a.rarity.tier || 0) - (b.rarity.tier || 0));
    }
    return sorted;
  }

  function renderBestiaryList(container, countEl, filters, callbacks) {
    if (!container) return;
    const all = STORAGE.getBestiary();
    const items = queryBestiary(all, filters);

    if (countEl) {
      countEl.textContent = `${items.length} / ${all.length} saved`;
    }

    container.innerHTML = "";
    if (!all.length) {
      const empty = document.createElement("p");
      empty.className = "bestiary-empty";
      empty.textContent = "Your Bestiary is empty. Generate a monster and click SAVE TO BESTIARY to catalog it.";
      container.appendChild(empty);
      return;
    }

    if (!items.length) {
      const none = document.createElement("p");
      none.className = "bestiary-empty";
      none.textContent = "No saved monsters match the current search or filter criteria.";
      container.appendChild(none);
      return;
    }

    items.forEach((m) => {
      const card = document.createElement("article");
      card.className = "bestiary-item";
      card.style.setProperty("--item-rarity", (m.rarity && m.rarity.color) || "#D4AF37");

      const info = document.createElement("div");
      info.className = "bestiary-info";

      const head = document.createElement("div");
      head.className = "bestiary-item-head";
      const name = document.createElement("strong");
      name.textContent = m.identity.name;
      const badgeR = document.createElement("span");
      badgeR.className = "mini-badge";
      badgeR.style.borderColor = m.rarity.border;
      badgeR.style.color = m.rarity.color;
      badgeR.textContent = m.rarity.name;
      const badgeT = document.createElement("span");
      badgeT.className = "mini-badge";
      badgeT.style.borderColor = m.threatRank.color;
      badgeT.style.color = m.threatRank.color;
      badgeT.textContent = m.threatRank.name;

      head.appendChild(name);
      head.appendChild(badgeR);
      head.appendChild(badgeT);

      const meta = document.createElement("div");
      meta.className = "bestiary-meta";
      meta.textContent = `${m.identity.species} · ${m.element.label} · ${m.habitat.primary} · HP ${m.stats.hp}`;

      info.appendChild(head);
      info.appendChild(meta);

      const actions = document.createElement("div");
      actions.className = "bestiary-actions";

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "btn btn-sm btn-secondary";
      openBtn.textContent = "OPEN";
      openBtn.addEventListener("click", () => {
        if (callbacks && typeof callbacks.onOpen === "function") callbacks.onOpen(m);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-sm btn-danger";
      delBtn.textContent = "DELETE";
      delBtn.addEventListener("click", () => {
        STORAGE.deleteFromBestiary(m.id);
        if (callbacks && typeof callbacks.onChange === "function") callbacks.onChange();
      });

      actions.appendChild(openBtn);
      actions.appendChild(delBtn);

      card.appendChild(info);
      card.appendChild(actions);
      container.appendChild(card);
    });
  }

  window.MonsterBestiary = {
    queryBestiary,
    renderBestiaryList,
  };
})(window, document);
