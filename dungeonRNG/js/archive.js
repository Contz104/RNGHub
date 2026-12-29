/**
 * DUNGEON RNG — Interactive Dungeon Archive Controller
 * Search by name, filter by dungeon type/rarity/threat rank/environment,
 * sort by name or rarity, open complete profiles, delete entries, clear with confirmation.
 */
(function (window, document) {
  "use strict";

  const STORAGE = window.DungeonStorage;

  function queryArchive(list, filters) {
    const f = filters || {};
    const q = String(f.search || "").trim().toLowerCase();

    const filtered = (list || []).filter((d) => {
      if (!d || !d.identity) return false;
      if (q) {
        const hay = `${d.identity.name} ${d.identity.type} ${d.boss && d.boss.name} ${d.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (f.type && f.type !== "Any") {
        const matchExact = d.identity.type === f.type;
        const matchFam = d.identity.typeFamily === f.type;
        const matchOrig = f.type === "Original" && Boolean(d.identity.isOriginalType);
        if (!matchExact && !matchFam && !matchOrig) return false;
      }
      if (f.rarity && f.rarity !== "Any" && d.rarity.name !== f.rarity) return false;
      if (f.threatRank && f.threatRank !== "Any" && d.threatRank.name !== f.threatRank) return false;
      if (f.environment && f.environment !== "Any" && d.environment.main !== f.environment) return false;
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

  function renderArchiveList(container, countEl, filters, callbacks) {
    if (!container) return;
    const all = STORAGE.getArchive();
    const items = queryArchive(all, filters);

    if (countEl) {
      countEl.textContent = `${items.length} / ${all.length} saved`;
    }

    container.innerHTML = "";
    if (!all.length) {
      const empty = document.createElement("p");
      empty.className = "archive-empty";
      empty.textContent = "Your Dungeon Archive is empty. Generate a dungeon and press SAVE TO ARCHIVE.";
      container.appendChild(empty);
      return;
    }

    if (!items.length) {
      const none = document.createElement("p");
      none.className = "archive-empty";
      none.textContent = "No saved dungeons matched your current search or filters.";
      container.appendChild(none);
      return;
    }

    items.forEach((d) => {
      const card = document.createElement("article");
      card.className = "archive-item";
      card.style.setProperty("--item-rarity", (d.rarity && d.rarity.color) || "#D4AF37");

      const info = document.createElement("div");
      info.className = "archive-info";

      const head = document.createElement("div");
      head.className = "archive-item-head";
      const name = document.createElement("strong");
      name.textContent = d.identity.name;

      const bR = document.createElement("span");
      bR.className = "mini-badge";
      bR.style.borderColor = d.rarity.border;
      bR.style.color = d.rarity.color;
      bR.textContent = d.rarity.name;

      const bT = document.createElement("span");
      bT.className = "mini-badge";
      bT.style.borderColor = d.threatRank.color;
      bT.style.color = d.threatRank.color;
      bT.textContent = d.threatRank.name;

      head.appendChild(name);
      head.appendChild(bR);
      head.appendChild(bT);

      const meta = document.createElement("div");
      meta.className = "archive-meta";
      meta.textContent = `${d.identity.type} · ${d.environment.main} · ${d.structure.totalFloors}F / ${d.structure.roomCount} Rooms · Boss: ${d.boss.name}`;

      info.appendChild(head);
      info.appendChild(meta);

      const actions = document.createElement("div");
      actions.className = "archive-actions";

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "btn btn-sm btn-secondary";
      openBtn.textContent = "OPEN";
      openBtn.addEventListener("click", () => {
        if (callbacks && typeof callbacks.onOpen === "function") callbacks.onOpen(d);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-sm btn-danger";
      delBtn.textContent = "DELETE";
      delBtn.addEventListener("click", () => {
        STORAGE.deleteFromArchive(d.id);
        if (callbacks && typeof callbacks.onChange === "function") callbacks.onChange();
      });

      actions.appendChild(openBtn);
      actions.appendChild(delBtn);

      card.appendChild(info);
      card.appendChild(actions);
      container.appendChild(card);
    });
  }

  window.DungeonArchive = {
    queryArchive,
    renderArchiveList,
  };
})(window, document);
