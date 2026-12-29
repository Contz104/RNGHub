/**
 * GUN RNG — 4-Tab Galactic Armory Collection Manager
 * Tabs: Equipment, Evolutions, Custom Designs, Equipment Sets (incl. Loadouts)
 * Supports search (name/ID), filters (category, rarity, rank, energy, favourites),
 * sorting (newest, A-Z, Z-A, rarity), edit, open, compare B, star, and delete.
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
    const rank = f.rank || "All";
    const energy = f.energy || "All";
    const favOnly = Boolean(f.favouritesOnly);
    const sort = f.sort || "newest";

    const filtered = (Array.isArray(list) ? list : []).filter((item) => {
      if (!item || !item.id) return false;
      if (favOnly && !item.isFavourite) return false;

      if (q) {
        const hay = [
          item.name,
          item.customNote,
          item.category,
          item.categoryGroup,
          item.energyType,
          item.manufacturer,
          item.setTheme,
          item.id,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (cat !== "All") {
        const cMatch = item.category === cat || item.categoryGroup === cat;
        if (!cMatch) return false;
      }
      if (rar !== "All" && (!item.rarity || item.rarity.name !== rar)) return false;
      if (rank !== "All" && (!item.rank || item.rank.name !== rank)) return false;
      if (energy !== "All") {
        const eVal = String(item.energyType || "").toLowerCase();
        if (!eVal.includes(energy.toLowerCase())) return false;
      }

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
      case "rarity_desc":
        sorted.sort((a, b) => {
          const dt = ((b.rarity && b.rarity.tier) || 0) - ((a.rarity && a.rarity.tier) || 0);
          return dt !== 0 ? dt : String(a.name || "").localeCompare(String(b.name || ""));
        });
        break;
      case "rarity_asc":
        sorted.sort((a, b) => {
          const dt = ((a.rarity && a.rarity.tier) || 0) - ((b.rarity && b.rarity.tier) || 0);
          return dt !== 0 ? dt : String(a.name || "").localeCompare(String(b.name || ""));
        });
        break;
      default:
        break;
    }

    return sorted;
  }

  function renderArmoryTab(container, countEl, tab, filters, callbacks) {
    if (!container) return;
    const all = window.GunStorage.getCollection(tab);
    const shown = queryArmory(all, filters);
    const cb = callbacks || {};

    const labels = {
      equipment: "EQUIPMENT",
      evolutions: "EVOLUTIONS",
      customs: "CUSTOM DESIGNS",
      sets: "SETS & LOADOUTS",
    };

    if (countEl) {
      const favCount = all.filter((x) => x.isFavourite).length;
      countEl.textContent = `${shown.length} / ${all.length} ${labels[tab] || "ENTRIES"} (${favCount} FAV)`;
    }

    if (all.length === 0) {
      container.innerHTML = `<div class="empty-state">No saved ${escapeHtml((labels[tab] || "entries").toLowerCase())} in your Galactic Armory yet. Generate one above and click <strong>SAVE TO GALACTIC ARMORY</strong>.</div>`;
      return;
    }

    if (shown.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No Galactic Armory entries match your current search or filters.</div>';
      return;
    }

    container.innerHTML = shown
      .map((item) => {
        const rName = (item.rarity && item.rarity.name) || "Common";
        const rColor = (item.rarity && item.rarity.color) || "#94A3B8";
        const rkName = (item.rank && item.rank.name) || "C Rank";
        const isFav = Boolean(item.isFavourite);
        const noteHtml = item.customNote
          ? `<p class="arm-note">Note: ${escapeHtml(item.customNote)}</p>`
          : "";
        const compareBtn =
          tab === "equipment"
            ? `<button type="button" class="btn btn-xs btn-secondary" data-action="compare" data-id="${escapeHtml(item.id)}">COMPARE B</button>`
            : "";

        return `
          <article class="arm-card" data-id="${escapeHtml(item.id)}" style="border-color:${escapeHtml(rColor)}55">
            <div class="card-badge-row">
              <span class="mini-badge" style="color:${escapeHtml(rColor)};border-color:${escapeHtml(rColor)}">${escapeHtml(rName)}</span>
              <span class="mini-badge rank-mini">${escapeHtml(rkName)}</span>
              <span class="mini-badge">${escapeHtml(item.energyType || "Energy")}</span>
            </div>
            <h4 class="arm-card-name">${escapeHtml(item.name)}</h4>
            <p class="arm-card-sub">${escapeHtml(item.category || "Equipment")}${item.isLoadout ? " · Saved Loadout" : ""}</p>
            ${noteHtml}
            <p class="arm-card-meta">${escapeHtml(item.id)}</p>
            <div class="arm-card-actions">
              <button type="button" class="btn btn-xs ${isFav ? "btn-gold" : "btn-ghost"}" data-action="fav" data-id="${escapeHtml(item.id)}">${isFav ? "★ FAV" : "☆ FAV"}</button>
              <button type="button" class="btn btn-xs btn-primary" data-action="open" data-id="${escapeHtml(item.id)}">OPEN</button>
              <button type="button" class="btn btn-xs btn-ghost" data-action="edit" data-id="${escapeHtml(item.id)}">EDIT</button>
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
        if (action === "edit" && target && cb.onEdit) cb.onEdit(tab, target);
        if (action === "compare" && target && cb.onCompare) cb.onCompare(target);
        if (action === "fav" && cb.onToggleFav) cb.onToggleFav(tab, id);
        if (action === "delete" && cb.onDelete) cb.onDelete(tab, id);
      });
    });
  }

  window.GunArmory = {
    queryArmory,
    renderArmoryTab,
  };
})(window);
