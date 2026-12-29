/**
 * VTUBER RNG — 6-Tab Virtual Talent Archive Manager
 * Tabs: VTuber Profiles, Avatar Designs, Lore, Branding, Content Ideas, Collaborations.
 * Supports search (name/ID/note), filters (archetype, theme, content category, favourites),
 * sorting (newest, A-Z, Z-A, rarity), star, open, edit, compare B, and delete.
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

  function queryArchive(list, filters) {
    const f = filters || {};
    const q = String(f.search || "").trim().toLowerCase();
    const arch = f.archetype || "All";
    const theme = f.theme || "All";
    const cat = f.category || "All";
    const favOnly = Boolean(f.favouritesOnly);
    const sort = f.sort || "newest";

    const filtered = (Array.isArray(list) ? list : []).filter((item) => {
      if (!item || !item.id) return false;
      if (favOnly && !item.isFavourite) return false;

      if (q) {
        const hay = [
          item.name,
          item.stageName,
          item.customNote,
          item.archetype,
          item.overallTheme,
          item.outfitTheme,
          item.brandTheme,
          item.loreTheme,
          item.contentCategory,
          item.sharedContentCategory,
          item.id,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (arch !== "All") {
        const aVal = String(item.archetype || (item.identity && item.identity.archetype) || "");
        if (!aVal.toLowerCase().includes(arch.toLowerCase())) return false;
      }

      if (theme !== "All") {
        const tVal = [
          item.overallTheme,
          item.outfitTheme,
          item.avatar && item.avatar.outfitTheme,
          item.brandTheme,
          item.loreTheme,
          item.collaborationTheme,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!tVal.includes(theme.toLowerCase())) return false;
      }

      if (cat !== "All") {
        const cVal = String(
          item.contentCategory ||
            (item.streaming && item.streaming.mainCategory) ||
            item.sharedContentCategory ||
            ""
        );
        if (cVal !== cat) return false;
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

  function renderArchiveTab(container, countEl, tab, filters, callbacks) {
    if (!container) return;
    const all = window.VtuberStorage.getCollection(tab);
    const shown = queryArchive(all, filters);
    const cb = callbacks || {};

    const labels = {
      profiles: "VTUBER PROFILES",
      avatars: "AVATAR DESIGNS",
      lores: "LORE ENTRIES",
      brandings: "BRAND KITS",
      ideas: "CONTENT IDEAS",
      collabs: "COLLABORATIONS",
    };

    if (countEl) {
      const favCount = all.filter((x) => x.isFavourite).length;
      countEl.textContent = `${shown.length} / ${all.length} ${labels[tab] || "ENTRIES"} (${favCount} FAV)`;
    }

    if (all.length === 0) {
      container.innerHTML = `<div class="empty-state">No saved ${escapeHtml((labels[tab] || "entries").toLowerCase())} in Virtual Talent Archive yet. Generate one above and click <strong>SAVE TO VIRTUAL TALENT ARCHIVE</strong>.</div>`;
      return;
    }

    if (shown.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No Virtual Talent Archive entries match your current search or filters.</div>';
      return;
    }

    container.innerHTML = shown
      .map((item) => {
        const rName = (item.rarity && item.rarity.name) || "Common";
        const rColor = (item.rarity && item.rarity.color) || "#94A3B8";
        const isFav = Boolean(item.isFavourite);
        const subText =
          tab === "profiles"
            ? `${item.stageName || ""} · ${item.archetype || ""} · ${item.contentCategory || ""}`
            : tab === "avatars"
              ? `${item.outfitTheme || "Avatar"} · ${item.archetype || ""}`
              : tab === "lores"
                ? `${item.originWorld || ""} · ${item.detailMode || "detailed"}`
                : tab === "brandings"
                  ? `${item.channelName || ""} · ${item.communityName || ""}`
                  : tab === "ideas"
                    ? `${item.contentCategory || ""} · ${item.estimatedLength || ""}`
                    : `${item.sharedContentCategory || ""} · ${item.collaborationTheme || ""}`;
        const noteHtml = item.customNote
          ? `<p class="arch-note">Note: ${escapeHtml(item.customNote)}</p>`
          : "";
        const compareBtn =
          tab === "profiles"
            ? `<button type="button" class="btn btn-xs btn-secondary" data-action="compare" data-id="${escapeHtml(item.id)}">COMPARE B</button>`
            : "";

        return `
          <article class="arch-card" data-id="${escapeHtml(item.id)}" style="border-color:${escapeHtml(rColor)}55">
            <div class="card-badge-row">
              <span class="mini-badge" style="color:${escapeHtml(rColor)};border-color:${escapeHtml(rColor)}">${escapeHtml(rName)}</span>
              <span class="mini-badge">${escapeHtml(item.archetype || "VTuber")}</span>
            </div>
            <h4 class="arch-card-name">${escapeHtml(item.name)}</h4>
            <p class="arch-card-sub">${escapeHtml(subText)}</p>
            ${noteHtml}
            <p class="arch-card-meta">${escapeHtml(item.id)}</p>
            <div class="arch-card-actions">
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

  window.VtuberArchive = {
    queryArchive,
    renderArchiveTab,
  };
})(window);
