/**
 * QUEST RNG — Interactive Quest Board Controller
 * Search by name, filter by category/rarity/difficulty/status, sort by name or difficulty,
 * mark Available / Accepted / Completed / Failed with persistent LocalStorage,
 * view full details, delete individual entries, clear with confirmation.
 */
(function (window, document) {
  "use strict";

  const STORAGE = window.QuestStorage;
  const STATUS_OPTIONS = ["Available", "Accepted", "Completed", "Failed"];

  function queryBoard(list, filters) {
    const f = filters || {};
    const q = String(f.search || "").trim().toLowerCase();

    const filtered = (list || []).filter((quest) => {
      if (!quest || !quest.identity) return false;
      if (q) {
        const hay = `${quest.identity.name} ${quest.identity.category} ${quest.giver && quest.giver.name} ${quest.location && quest.location.locationName} ${quest.id}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (f.category && f.category !== "Any") {
        const matchExact = quest.identity.category === f.category;
        const matchFam = quest.identity.categoryFamily === f.category;
        const matchOrig = f.category === "Original" && Boolean(quest.identity.isOriginalCategory);
        if (!matchExact && !matchFam && !matchOrig) return false;
      }
      if (f.rarity && f.rarity !== "Any" && quest.rarity.name !== f.rarity) return false;
      if (f.difficulty && f.difficulty !== "Any" && quest.difficulty.name !== f.difficulty) return false;
      if (f.status && f.status !== "Any" && quest.identity.status !== f.status) return false;
      return true;
    });

    const sortBy = f.sort || "newest";
    const sorted = filtered.slice();
    if (sortBy === "name_asc") {
      sorted.sort((a, b) => a.identity.name.localeCompare(b.identity.name));
    } else if (sortBy === "name_desc") {
      sorted.sort((a, b) => b.identity.name.localeCompare(a.identity.name));
    } else if (sortBy === "diff_desc") {
      sorted.sort((a, b) => (b.difficulty.level || 0) - (a.difficulty.level || 0));
    } else if (sortBy === "diff_asc") {
      sorted.sort((a, b) => (a.difficulty.level || 0) - (b.difficulty.level || 0));
    }
    return sorted;
  }

  function renderBoardList(container, countEl, filters, callbacks) {
    if (!container) return;
    const all = STORAGE.getBoard();
    const items = queryBoard(all, filters);

    if (countEl) {
      countEl.textContent = `${items.length} / ${all.length} posted`;
    }

    container.innerHTML = "";
    if (!all.length) {
      const empty = document.createElement("p");
      empty.className = "board-empty";
      empty.textContent = "The Quest Board is empty. Generate a quest and click SAVE TO QUEST BOARD.";
      container.appendChild(empty);
      return;
    }

    if (!items.length) {
      const none = document.createElement("p");
      none.className = "board-empty";
      none.textContent = "No saved quests match your current search or filter settings.";
      container.appendChild(none);
      return;
    }

    items.forEach((quest) => {
      const card = document.createElement("article");
      const statusSlug = (quest.identity.status || "Available").toLowerCase();
      card.className = `board-item status-${statusSlug}`;
      card.style.setProperty("--item-rarity", (quest.rarity && quest.rarity.color) || "#D4AF37");

      const top = document.createElement("div");
      top.className = "board-item-top";

      const info = document.createElement("div");
      info.className = "board-info";

      const head = document.createElement("div");
      head.className = "board-item-head";
      const name = document.createElement("strong");
      name.textContent = quest.identity.name;

      const bR = document.createElement("span");
      bR.className = "mini-badge";
      bR.style.borderColor = quest.rarity.border;
      bR.style.color = quest.rarity.color;
      bR.textContent = quest.rarity.name;

      const bD = document.createElement("span");
      bD.className = "mini-badge";
      bD.style.borderColor = quest.difficulty.color;
      bD.style.color = quest.difficulty.color;
      bD.textContent = quest.difficulty.name;

      const bS = document.createElement("span");
      bS.className = `status-pill is-${statusSlug}`;
      bS.textContent = quest.identity.status.toUpperCase();

      head.appendChild(name);
      head.appendChild(bR);
      head.appendChild(bD);
      head.appendChild(bS);

      const meta = document.createElement("div");
      meta.className = "board-meta";
      meta.textContent = `${quest.identity.category} · ${quest.location.locationName} · Giver: ${quest.giver.name} · ${quest.rewards.gold.toLocaleString()}g`;

      info.appendChild(head);
      info.appendChild(meta);

      const actions = document.createElement("div");
      actions.className = "board-actions";

      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.className = "btn btn-sm btn-secondary";
      openBtn.textContent = "OPEN";
      openBtn.addEventListener("click", () => {
        if (callbacks && typeof callbacks.onOpen === "function") callbacks.onOpen(quest);
      });

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "btn btn-sm btn-danger";
      delBtn.textContent = "DELETE";
      delBtn.addEventListener("click", () => {
        STORAGE.deleteFromBoard(quest.id);
        if (callbacks && typeof callbacks.onDelete === "function") callbacks.onDelete(quest);
      });

      actions.appendChild(openBtn);
      actions.appendChild(delBtn);
      top.appendChild(info);
      top.appendChild(actions);

      // Persistent Status Toggle Strip: Available | Accepted | Completed | Failed
      const statusRow = document.createElement("div");
      statusRow.className = "board-status-strip";
      const lbl = document.createElement("span");
      lbl.className = "status-strip-label";
      lbl.textContent = "MARK STATUS:";
      statusRow.appendChild(lbl);

      STATUS_OPTIONS.forEach((st) => {
        const sBtn = document.createElement("button");
        sBtn.type = "button";
        sBtn.className = st === quest.identity.status ? "status-btn is-current" : "status-btn";
        sBtn.textContent = st.toUpperCase();
        sBtn.addEventListener("click", () => {
          STORAGE.updateQuestStatus(quest.id, st);
          if (callbacks && typeof callbacks.onStatusChange === "function") {
            callbacks.onStatusChange(quest.id, st);
          }
        });
        statusRow.appendChild(sBtn);
      });

      card.appendChild(top);
      card.appendChild(statusRow);
      container.appendChild(card);
    });
  }

  window.QuestBoard = {
    STATUS_OPTIONS,
    queryBoard,
    renderBoardList,
  };
})(window, document);
