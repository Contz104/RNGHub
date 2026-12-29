/**
 * DRAGON RNG — Interactive Dragon Compendium Manager
 * Search, filter (species, rarity, element, age, rank, favourites),
 * sort (newest, name, rarity), open, compare, star, and delete saved dragons.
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

  function queryCompendium(list, filters) {
    const f = filters || {};
    const q = String(f.search || "").trim().toLowerCase();
    const sp = f.species || "All";
    const rar = f.rarity || "All";
    const elem = f.element || "All";
    const age = f.age || "All";
    const rank = f.rank || "All";
    const favOnly = Boolean(f.favouritesOnly);
    const sort = f.sort || "newest";

    const filtered = (Array.isArray(list) ? list : []).filter((d) => {
      if (!d || !d.identity) return false;
      if (favOnly && !d.isFavourite) return false;

      if (q) {
        const hay = [
          d.identity.name,
          d.identity.title,
          d.identity.species,
          d.identity.hybridDetail,
          d.habitat && d.habitat.territoryName,
          d.id,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (sp !== "All" && d.identity.species !== sp) return false;
      if (rar !== "All" && (!d.rarity || d.rarity.name !== rar)) return false;
      if (age !== "All" && d.identity.ageCategory !== age) return false;
      if (rank !== "All" && (!d.rank || d.rank.name !== rank)) return false;

      if (elem !== "All") {
        const pName = d.element && d.element.primary && d.element.primary.name;
        const sName = d.element && d.element.secondary && d.element.secondary.name;
        if (pName !== elem && sName !== elem) return false;
      }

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

  function renderCompendiumList(container, countEl, filters, callbacks) {
    if (!container) return;
    const all = window.DragonStorage.getCompendium();
    const shown = queryCompendium(all, filters);
    const cb = callbacks || {};

    if (countEl) {
      const favCount = all.filter((d) => d.isFavourite).length;
      countEl.textContent = `${shown.length} / ${all.length} DRAGONS (${favCount} FAV)`;
    }

    if (all.length === 0) {
      container.innerHTML =
        '<div class="empty-state">Your Dragon Compendium is empty. Summon a dragon and press <strong>SAVE TO DRAGON COMPENDIUM</strong> to record it here.</div>';
      return;
    }

    if (shown.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No saved dragons match your current Compendium search or filters.</div>';
      return;
    }

    container.innerHTML = shown
      .map((d) => {
        const rName = (d.rarity && d.rarity.name) || "Common";
        const rColor = (d.rarity && d.rarity.color) || "#94A3B8";
        const rkName = (d.rank && d.rank.name) || "Rank C";
        const eColor = (d.element && d.element.primary && d.element.primary.color) || "#E2E8F0";
        const isFav = Boolean(d.isFavourite);

        return `
          <article class="comp-card" data-id="${escapeHtml(d.id)}" style="border-color:${escapeHtml(rColor)}55">
            <div class="card-badge-row">
              <span class="mini-badge" style="color:${escapeHtml(rColor)};border-color:${escapeHtml(rColor)}">${escapeHtml(rName)}</span>
              <span class="mini-badge rank-mini">${escapeHtml(rkName)}</span>
              <span class="mini-badge" style="color:${escapeHtml(eColor)};border-color:${escapeHtml(eColor)}66">${escapeHtml(d.element.label)}</span>
            </div>
            <h4 class="comp-card-name">${escapeHtml(d.identity.name)}</h4>
            <p class="comp-card-sub">${escapeHtml(d.identity.species)} &middot; ${escapeHtml(d.identity.ageCategory)} (${escapeHtml(d.identity.sizeCategory)})</p>
            <p class="comp-card-meta">${escapeHtml(d.habitat.territoryName)} &middot; ${escapeHtml(d.id)}</p>
            <div class="comp-card-actions">
              <button type="button" class="btn btn-xs ${isFav ? "btn-gold" : "btn-ghost"}" data-action="fav" data-id="${escapeHtml(d.id)}">${isFav ? "★ FAV" : "☆ FAV"}</button>
              <button type="button" class="btn btn-xs btn-primary" data-action="open" data-id="${escapeHtml(d.id)}">OPEN</button>
              <button type="button" class="btn btn-xs btn-secondary" data-action="compare" data-id="${escapeHtml(d.id)}">COMPARE B</button>
              <button type="button" class="btn btn-xs btn-danger" data-action="delete" data-id="${escapeHtml(d.id)}">DELETE</button>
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

  window.DragonCompendium = {
    queryCompendium,
    renderCompendiumList,
  };
})(window);
