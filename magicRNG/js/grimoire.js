/**
 * MAGIC RNG — 4-Tab Grimoire Collection Manager
 * Tabs: Magic, Spells, Hybrid Magic, Magic Systems
 * Supports search, category/rarity/rank/favourites filters, alphabetical & rarity sorting,
 * open/inspect, compare slot loading, favourite toggle, and deletion.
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

  function queryEntries(list, filters) {
    const f = filters || {};
    const q = String(f.search || "").trim().toLowerCase();
    const cat = f.category || "All";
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
          item.category,
          item.school,
          item.element,
          item.spellType,
          item.description,
          item.sourceOfMagic,
          item.id,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (cat !== "All") {
        const cVal = String(item.category || "").toLowerCase();
        if (!cVal.includes(cat.toLowerCase())) return false;
      }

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

  function renderGrimoireTab(container, countEl, tab, filters, callbacks) {
    if (!container) return;
    const all = window.MagicStorage.getCollection(tab);
    const shown = queryEntries(all, filters);
    const cb = callbacks || {};

    const tabLabels = {
      magic: "MAGIC PROFILES",
      spells: "SPELLS",
      hybrids: "HYBRID MAGIC",
      systems: "MAGIC SYSTEMS",
    };

    if (countEl) {
      const favCount = all.filter((x) => x.isFavourite).length;
      countEl.textContent = `${shown.length} / ${all.length} ${tabLabels[tab] || "ENTRIES"} (${favCount} FAV)`;
    }

    if (all.length === 0) {
      container.innerHTML = `<div class="empty-state">No saved ${escapeHtml((tabLabels[tab] || "entries").toLowerCase())} in your Grimoire yet. Generate one above and click <strong>SAVE TO GRIMOIRE</strong>.</div>`;
      return;
    }

    if (shown.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No Grimoire entries match your current search or filter settings.</div>';
      return;
    }

    container.innerHTML = shown
      .map((item) => {
        const rName = (item.rarity && item.rarity.name) || "Common";
        const rColor = (item.rarity && item.rarity.color) || "#94A3B8";
        const rkName = (item.rank && item.rank.name) || "Rank C";
        const isFav = Boolean(item.isFavourite);
        const sub = item.element
          ? `${item.category} · ${item.element}`
          : item.sourceOfMagic
          ? item.sourceOfMagic
          : item.category;
        const compareBtn =
          tab === "magic"
            ? `<button type="button" class="btn btn-xs btn-secondary" data-action="compare" data-id="${escapeHtml(item.id)}">COMPARE B</button>`
            : "";

        return `
          <article class="grim-card" data-id="${escapeHtml(item.id)}" style="border-color:${escapeHtml(rColor)}55">
            <div class="card-badge-row">
              <span class="mini-badge" style="color:${escapeHtml(rColor)};border-color:${escapeHtml(rColor)}">${escapeHtml(rName)}</span>
              <span class="mini-badge rank-mini">${escapeHtml(rkName)}</span>
            </div>
            <h4 class="grim-card-name">${escapeHtml(item.name)}</h4>
            <p class="grim-card-sub">${escapeHtml(sub)}</p>
            <p class="grim-card-meta">${escapeHtml(item.id)}</p>
            <div class="grim-card-actions">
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

  window.MagicGrimoire = {
    queryEntries,
    renderGrimoireTab,
  };
})(window);
