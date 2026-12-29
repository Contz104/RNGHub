/**
 * BOSS RNG — 4-Tab Hall of Legends Collection Manager
 * Tabs: Bosses, Encounters, Evolutions, Relationships
 * Supports search (name/ID), filters (boss type, rarity, threat rank, favourites),
 * sorting (newest, alphabetical, threat rank), open, compare B, star, and delete.
 */
(function (window) {
  "use strict";

  function escapeHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function queryHall(list, filters) {
    const f = filters || {};
    const q = String(f.search || "").trim().toLowerCase();
    const bType = f.bossType || "All";
    const rar = f.rarity || "All";
    const rank = f.rank || "All";
    const favOnly = Boolean(f.favouritesOnly);
    const sort = f.sort || "newest";

    const filtered = (Array.isArray(list) ? list : []).filter((item) => {
      if (!item || !item.id) return false;
      if (favOnly && !item.isFavourite) return false;

      if (q) {
        const hay = [
          item.name,
          item.title,
          item.newTitle,
          item.bossType,
          item.species,
          item.relationshipType,
          item.difficultyPreset,
          item.id,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (bType !== "All" && item.bossType !== bType) return false;
      if (rar !== "All" && (!item.rarity || item.rarity.name !== rar)) return false;
      if (rank !== "All" && (!item.rank || item.rank.name !== rank)) return false;

      return true;
    });

    const sorted = filtered.slice();
    switch (sort) {
      case "name_asc":
        sorted.sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
        break;
      case "name_desc":
        sorted.sort((a, b) => String(b.name || "").localeCompare(String(a.name || "")));
        break;
      case "rank_desc":
        sorted.sort((a, b) => {
          const dl = ((b.rank && b.rank.level) || 0) - ((a.rank && a.rank.level) || 0);
          return dl !== 0 ? dl : String(a.name || "").localeCompare(String(b.name || ""));
        });
        break;
      case "rank_asc":
        sorted.sort((a, b) => {
          const dl = ((a.rank && a.rank.level) || 0) - ((b.rank && b.rank.level) || 0);
          return dl !== 0 ? dl : String(a.name || "").localeCompare(String(b.name || ""));
        });
        break;
      default:
        break;
    }

    return sorted;
  }

  function renderHallTab(container, countEl, tab, filters, callbacks) {
    if (!container) return;
    const all = window.BossStorage.getCollection(tab);
    const shown = queryHall(all, filters);
    const cb = callbacks || {};

    const labels = {
      bosses: "BOSSES",
      encounters: "ENCOUNTERS",
      evolutions: "EVOLUTIONS",
      relationships: "RELATIONSHIPS",
    };

    if (countEl) {
      const favCount = all.filter((x) => x.isFavourite).length;
      countEl.textContent = `${shown.length} / ${all.length} ${labels[tab] || "ENTRIES"} (${favCount} FAV)`;
    }

    if (all.length === 0) {
      container.innerHTML = `<div class="empty-state">No saved ${escapeHtml((labels[tab] || "entries").toLowerCase())} in the Hall of Legends yet. Generate one above and click <strong>SAVE TO HALL OF LEGENDS</strong>.</div>`;
      return;
    }

    if (shown.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No Hall of Legends records match your current search or filter settings.</div>';
      return;
    }

    container.innerHTML = shown
      .map((item) => {
        const rName = (item.rarity && item.rarity.name) || "Common";
        const rColor = (item.rarity && item.rarity.color) || "#94A3B8";
        const rkName = (item.rank && item.rank.name) || "Rank C";
        const isFav = Boolean(item.isFavourite);
        const sub =
          tab === "bosses"
            ? `${item.bossType} · ${item.element} · Lv. ${item.level}`
            : tab === "encounters"
            ? `${item.difficultyPreset} Preset · ${item.boss.phases.length} Phase(s)`
            : tab === "evolutions"
            ? `Evolved from ${item.originalBoss.name} · ${item.newElement}`
            : `${item.relationshipType}`;

        const compareBtn =
          tab === "bosses"
            ? `<button type="button" class="btn btn-xs btn-secondary" data-action="compare" data-id="${escapeHtml(item.id)}">COMPARE B</button>`
            : "";

        return `
          <article class="hall-card" data-id="${escapeHtml(item.id)}" style="border-color:${escapeHtml(rColor)}55">
            <div class="card-badge-row">
              <span class="mini-badge" style="color:${escapeHtml(rColor)};border-color:${escapeHtml(rColor)}">${escapeHtml(rName)}</span>
              <span class="mini-badge rank-mini">${escapeHtml(rkName)}</span>
            </div>
            <h4 class="hall-card-name">${escapeHtml(item.name)}</h4>
            <p class="hall-card-sub">${escapeHtml(sub)}</p>
            <p class="hall-card-meta">${escapeHtml(item.id)}</p>
            <div class="hall-card-actions">
              <button type="button" class="btn btn-xs ${isFav ? "btn-gold" : "btn-ghost"}" data-action="fav" data-id="${escapeHtml(item.id)}">${isFav ? "★ FAV" : "☆ FAV"}</button>
              <button type="button" class="btn btn-xs btn-primary" data-action="open" data-id="${escapeHtml(item.id)}">OPEN</button>
              ${compareBtn}
              <button type="button" class="btn btn-xs btn-danger" data-action="delete" data-id="${escapeHtml(item.id)}">DELETE</button>
            </div>
          </article>
        `;
      })
      .join("");

    container.querySelectorAll("button[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const action = btn.getAttribute("data-action");
        const target = all.find((x) => x.id === id);
        if (action === "open" && target && cb.onOpen) cb.onOpen(tab, target);
        if (action === "compare" && target && cb.onCompare) cb.onCompare(target);
        if (action === "fav" && cb.onToggleFav) cb.onToggleFav(tab, id);
        if (action === "delete" && cb.onDelete) cb.onDelete(tab, id);
      });
    });
  }

  window.BossHallOfLegends = {
    queryHall,
    renderHallTab,
  };
})(window);
