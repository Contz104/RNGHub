/**
 * BACKSTORY RNG — 5-Tab Chronicle Archive Manager
 * Tabs: Characters, Backstories, Timelines, Character Arcs, Connections
 * Supports search, filters (setting, origin, personality, arc, favourites),
 * sorting (newest, oldest, A-Z, Z-A), open, edit, star, and delete.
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

  function extractFields(item) {
    return {
      setting: (item.identity && item.identity.worldSetting) || item.worldSetting || "",
      origin: (item.origin && item.origin.preset) || item.originPreset || "",
      personality: (item.personality && item.personality.mainPersonality) || item.personalityType || "",
      arc: (item.arc && item.arc.preset) || item.arcPreset || item.preset || "",
    };
  }

  function queryArchive(list, filters) {
    const f = filters || {};
    const q = String(f.search || "").trim().toLowerCase();
    const setting = f.setting || "All";
    const origin = f.origin || "All";
    const personality = f.personality || "All";
    const arc = f.arc || "All";
    const favOnly = Boolean(f.favouritesOnly);
    const sort = f.sort || "newest";

    const filtered = (Array.isArray(list) ? list : []).filter((item) => {
      if (!item || !item.id) return false;
      if (favOnly && !item.isFavourite) return false;

      const meta = extractFields(item);
      if (q) {
        const hay = [
          item.name,
          item.customNote,
          item.identity && item.identity.title,
          item.identity && item.identity.nickname,
          item.identity && item.identity.occupation,
          item.connectionType,
          item.writingStyle,
          meta.setting,
          meta.origin,
          meta.arc,
          item.id,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (setting !== "All" && meta.setting !== setting) return false;
      if (origin !== "All" && meta.origin !== origin) return false;
      if (personality !== "All" && meta.personality !== personality) return false;
      if (arc !== "All" && meta.arc !== arc) return false;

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
      case "oldest":
        sorted.sort((a, b) => String(a.savedAt || a.generatedAt || "").localeCompare(String(b.savedAt || b.generatedAt || "")));
        break;
      default:
        // newest first
        break;
    }

    return sorted;
  }

  function renderArchiveTab(container, countEl, tab, filters, callbacks) {
    if (!container) return;
    const all = window.BackstoryStorage.getCollection(tab);
    const shown = queryArchive(all, filters);
    const cb = callbacks || {};

    const labels = {
      characters: "CHARACTERS",
      backstories: "BACKSTORIES",
      timelines: "TIMELINES",
      arcs: "CHARACTER ARCS",
      connections: "CONNECTIONS",
    };

    if (countEl) {
      const favCount = all.filter((x) => x.isFavourite).length;
      countEl.textContent = `${shown.length} / ${all.length} ${labels[tab] || "ENTRIES"} (${favCount} FAV)`;
    }

    if (all.length === 0) {
      container.innerHTML = `<div class="empty-state">No saved ${escapeHtml((labels[tab] || "entries").toLowerCase())} in your Chronicle Archive yet. Generate one above and click <strong>SAVE TO CHRONICLE ARCHIVE</strong>.</div>`;
      return;
    }

    if (shown.length === 0) {
      container.innerHTML =
        '<div class="empty-state">No Chronicle Archive entries match your current search or filter settings.</div>';
      return;
    }

    container.innerHTML = shown
      .map((item) => {
        const meta = extractFields(item);
        const rName = (item.rarity && item.rarity.name) || "Archive";
        const rColor = (item.rarity && item.rarity.color) || "#D4AF37";
        const isFav = Boolean(item.isFavourite);
        const noteHtml = item.customNote
          ? `<p class="arch-note">Note: ${escapeHtml(item.customNote)}</p>`
          : "";

        return `
          <article class="arch-card" data-id="${escapeHtml(item.id)}" style="border-color:${escapeHtml(rColor)}55">
            <div class="card-badge-row">
              <span class="mini-badge" style="color:${escapeHtml(rColor)};border-color:${escapeHtml(rColor)}">${escapeHtml(rName)}</span>
              ${meta.setting ? `<span class="mini-badge rank-mini">${escapeHtml(meta.setting)}</span>` : ""}
              ${meta.arc ? `<span class="mini-badge">${escapeHtml(meta.arc)}</span>` : ""}
            </div>
            <h4 class="arch-card-name">${escapeHtml(item.name)}</h4>
            <p class="arch-card-sub">${escapeHtml(meta.origin || item.connectionType || item.writingStyle || "Chronicle Entry")} &middot; ${escapeHtml(meta.personality || "")}</p>
            ${noteHtml}
            <p class="arch-card-meta">${escapeHtml(item.id)}</p>
            <div class="arch-card-actions">
              <button type="button" class="btn btn-xs ${isFav ? "btn-gold" : "btn-ghost"}" data-action="fav" data-id="${escapeHtml(item.id)}">${isFav ? "★ FAV" : "☆ FAV"}</button>
              <button type="button" class="btn btn-xs btn-primary" data-action="open" data-id="${escapeHtml(item.id)}">OPEN</button>
              <button type="button" class="btn btn-xs btn-secondary" data-action="edit" data-id="${escapeHtml(item.id)}">EDIT</button>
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
        if (action === "fav" && cb.onToggleFav) cb.onToggleFav(tab, id);
        if (action === "delete" && cb.onDelete) cb.onDelete(tab, id);
      });
    });
  }

  window.BackstoryArchive = {
    queryArchive,
    renderArchiveTab,
  };
})(window);
