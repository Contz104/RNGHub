/**
 * WEAPON RNG — Interactive Armory Collection Manager
 * Supports search, category/rarity/element/rank filters, favourites-only toggle,
 * sorting by name/rarity/newest, inspect, compare-slot loading, and deletion.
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

  function queryArmory(list, filters) {
    const f = filters || {};
    const q = String(f.search || "").trim().toLowerCase();
    const cat = f.category || "All";
    const rar = f.rarity || "All";
    const elem = f.element || "All";
    const rank = f.rank || "All";
    const favOnly = Boolean(f.favouritesOnly);
    const sort = f.sort || "newest";

    const filtered = (Array.isArray(list) ? list : []).filter((w) => {
      if (!w || !w.identity) return false;

      if (favOnly && !w.isFavourite) return false;

      if (q) {
        const hay = [
          w.identity.name,
          w.identity.title,
          w.identity.category,
          w.identity.categoryFamily,
          w.identity.weaponType,
          w.lore && w.lore.creator,
          w.lore && w.lore.civilization,
          w.setTag,
          w.id,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (cat !== "All") {
        if (cat === "Original") {
          if (!w.identity.isOriginalCategory) return false;
        } else if (w.identity.category !== cat && w.identity.categoryFamily !== cat) {
          return false;
        }
      }

      if (rar !== "All" && (!w.rarity || w.rarity.name !== rar)) return false;

      if (rank !== "All" && (!w.rank || w.rank.name !== rank)) return false;

      if (elem !== "All") {
        const pName = w.element && w.element.primary && w.element.primary.name;
        const sName = w.element && w.element.secondary && w.element.secondary.name;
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
        // newest first (preserves storage unshift order; ties broken by generatedAt)
        break;
    }

    return sorted;
  }

  function renderArmoryList(container, countEl, filters, callbacks) {
    if (!container) return;
    const all = window.WeaponStorage.getArmory();
    const shown = queryArmory(all, filters);
    const cb = callbacks || {};

    if (countEl) {
      const favCount = all.filter((w) => w.isFavourite).length;
      countEl.textContent = `${shown.length} / ${all.length} WEAPONS (${favCount} FAV)`;
    }

    if (all.length === 0) {
      container.innerHTML =
        '<div class="empty-state">Your Armory is empty. Forge a weapon and click <strong>SAVE TO ARMORY</strong> to catalog it here.</div>';
      return;
    }

    if (shown.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No saved weapons match your current Armory search or filter criteria.</div>';
      return;
    }

    container.innerHTML = shown
      .map((w) => {
        const rName = (w.rarity && w.rarity.name) || "Common";
        const rColor = (w.rarity && w.rarity.color) || "#9A96A6";
        const rkName = (w.rank && w.rank.name) || "Rank C";
        const elemLabel = (w.element && w.element.label) || "Neutral";
        const elemColor = (w.element && w.element.primary && w.element.primary.color) || "#E2E8F0";
        const isFav = Boolean(w.isFavourite);
        const setChip = w.setTag
          ? `<span class="mini-pill set-pill">${escapeHtml(w.setTag)}</span>`
          : "";

        return `
          <article class="armory-card" data-id="${escapeHtml(w.id)}" style="border-color:${escapeHtml(rColor)}55">
            <div class="armory-card-top">
              <span class="mini-badge" style="color:${escapeHtml(rColor)};border-color:${escapeHtml(rColor)}">${escapeHtml(rName)}</span>
              <span class="mini-badge rank-mini">${escapeHtml(rkName)}</span>
              <span class="mini-badge" style="color:${escapeHtml(elemColor)};border-color:${escapeHtml(elemColor)}66">${escapeHtml(elemLabel)}</span>
              ${setChip}
            </div>
            <h4 class="armory-card-name">${escapeHtml(w.identity.name)}</h4>
            <p class="armory-card-sub">${escapeHtml(w.identity.category)} &middot; ${escapeHtml(w.identity.weaponType)}</p>
            <p class="armory-card-meta">By ${escapeHtml((w.lore && w.lore.creator) || "Unknown Smith")} &middot; ${escapeHtml(w.id)}</p>
            <div class="armory-card-actions">
              <button type="button" class="btn btn-xs ${isFav ? "btn-gold" : "btn-ghost"}" data-action="fav" data-id="${escapeHtml(w.id)}" aria-pressed="${isFav ? "true" : "false"}">${isFav ? "★ FAV" : "☆ FAV"}</button>
              <button type="button" class="btn btn-xs btn-primary" data-action="open" data-id="${escapeHtml(w.id)}">OPEN</button>
              <button type="button" class="btn btn-xs btn-secondary" data-action="compare" data-id="${escapeHtml(w.id)}">COMPARE B</button>
              <button type="button" class="btn btn-xs btn-danger" data-action="delete" data-id="${escapeHtml(w.id)}">DELETE</button>
            </div>
          </article>
        `;
      })
      .join("");

    container.querySelectorAll("button[data-action]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-id");
        const action = btn.getAttribute("data-action");
        const target = all.find((item) => item.id === id);
        if (action === "open" && target && cb.onOpen) cb.onOpen(target);
        if (action === "compare" && target && cb.onCompare) cb.onCompare(target);
        if (action === "fav" && cb.onToggleFav) cb.onToggleFav(id);
        if (action === "delete" && cb.onDelete) cb.onDelete(id);
      });
    });
  }

  window.WeaponArmory = {
    queryArmory,
    renderArmoryList,
  };
})(window);
