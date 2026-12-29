/**
 * PLANET RNG — Interactive Galaxy Database Manager
 * Search, filter (type, rarity, rank, climate, civilization, favourites),
 * sort (newest, name, rarity), open, compare, star, and delete saved worlds.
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

  function queryGalaxy(list, filters) {
    const f = filters || {};
    const q = String(f.search || "").trim().toLowerCase();
    const type = f.type || "All";
    const rar = f.rarity || "All";
    const rank = f.rank || "All";
    const climate = String(f.climate || "All").toLowerCase();
    const civ = f.civilization || "All";
    const favOnly = Boolean(f.favouritesOnly);
    const sort = f.sort || "newest";

    const filtered = (Array.isArray(list) ? list : []).filter((p) => {
      if (!p || !p.identity) return false;
      if (favOnly && !p.isFavourite) return false;

      if (q) {
        const hay = [
          p.identity.name,
          p.identity.designation,
          p.identity.nickname,
          p.identity.classification,
          p.astronomy && p.astronomy.starSystemName,
          p.civilization && p.civilization.name,
          p.id,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (type !== "All") {
        if (type === "Original") {
          if (!p.identity.isOriginalType) return false;
        } else if (p.identity.classification !== type && p.identity.typeFamily !== type) {
          return false;
        }
      }

      if (rar !== "All" && (!p.rarity || p.rarity.name !== rar)) return false;
      if (rank !== "All" && (!p.rank || p.rank.name !== rank)) return false;

      if (climate !== "all") {
        const pClim = String((p.environment && p.environment.climateClassification) || "").toLowerCase();
        if (!pClim.includes(climate)) return false;
      }

      if (civ !== "All" && (!p.civilization || p.civilization.category !== civ)) return false;

      return true;
    });

    const sorted = filtered.slice();
    switch (sort) {
      case "name_asc":
        sorted.sort((a, b) => a.identity.name.localeCompare(b.identity.name));
        break;
      case "name_desc":
        sorted.sort((a, b) => b.identity.name.localeCompare(a.identity.name));
        break;
      case "rarity_desc":
        sorted.sort((a, b) => {
          const dt = ((b.rarity && b.rarity.tier) || 0) - ((a.rarity && a.rarity.tier) || 0);
          return dt !== 0 ? dt : a.identity.name.localeCompare(b.identity.name);
        });
        break;
      case "rarity_asc":
        sorted.sort((a, b) => {
          const dt = ((a.rarity && a.rarity.tier) || 0) - ((b.rarity && b.rarity.tier) || 0);
          return dt !== 0 ? dt : a.identity.name.localeCompare(b.identity.name);
        });
        break;
      default:
        break;
    }

    return sorted;
  }

  function renderGalaxyList(container, countEl, filters, callbacks) {
    if (!container) return;
    const all = window.PlanetStorage.getGalaxy();
    const shown = queryGalaxy(all, filters);
    const cb = callbacks || {};

    if (countEl) {
      const favCount = all.filter((p) => p.isFavourite).length;
      countEl.textContent = `${shown.length} / ${all.length} PLANETS (${favCount} FAV)`;
    }

    if (all.length === 0) {
      container.innerHTML =
        '<div class="empty-state">Your Galaxy Database is empty. Generate a world and press <strong>SAVE TO GALAXY DATABASE</strong> to catalog it.</div>';
      return;
    }

    if (shown.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No cataloged planets match your current search or filter criteria.</div>';
      return;
    }

    container.innerHTML = shown
      .map((p) => {
        const rName = (p.rarity && p.rarity.name) || "Common";
        const rColor = (p.rarity && p.rarity.color) || "#94A3B8";
        const rkName = (p.rank && p.rank.name) || "Rank C";
        const isFav = Boolean(p.isFavourite);

        return `
          <article class="db-card" data-id="${escapeHtml(p.id)}" style="border-color:${escapeHtml(rColor)}55">
            <div class="card-badge-row">
              <span class="mini-badge" style="color:${escapeHtml(rColor)};border-color:${escapeHtml(rColor)}">${escapeHtml(rName)}</span>
              <span class="mini-badge rank-mini">${escapeHtml(rkName)}</span>
              <span class="mini-badge cyan-mini">${escapeHtml(p.environment.climateClassification)}</span>
            </div>
            <h4 class="db-card-name">${escapeHtml(p.identity.name)}</h4>
            <p class="db-card-sub">${escapeHtml(p.identity.classification)} &middot; ${escapeHtml(p.astronomy.starSystemName)}</p>
            <p class="db-card-meta">${escapeHtml(p.civilization.category)} &middot; ${escapeHtml(p.astronomy.numberOfMoons)} Moons &middot; ${escapeHtml(p.id)}</p>
            <div class="db-card-actions">
              <button type="button" class="btn btn-xs ${isFav ? "btn-gold" : "btn-ghost"}" data-action="fav" data-id="${escapeHtml(p.id)}">${isFav ? "★ FAV" : "☆ FAV"}</button>
              <button type="button" class="btn btn-xs btn-cyan" data-action="open" data-id="${escapeHtml(p.id)}">OPEN</button>
              <button type="button" class="btn btn-xs btn-secondary" data-action="compare" data-id="${escapeHtml(p.id)}">COMPARE B</button>
              <button type="button" class="btn btn-xs btn-danger" data-action="delete" data-id="${escapeHtml(p.id)}">DELETE</button>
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
        if (action === "open" && target && cb.onOpen) cb.onOpen(target);
        if (action === "compare" && target && cb.onCompare) cb.onCompare(target);
        if (action === "fav" && cb.onToggleFav) cb.onToggleFav(id);
        if (action === "delete" && cb.onDelete) cb.onDelete(id);
      });
    });
  }

  window.PlanetGalaxyDatabase = {
    queryGalaxy,
    renderGalaxyList,
  };
})(window);
