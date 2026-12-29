/**
 * DRAGON RNG — Standardized Settings & Isolated JSON Backup/Import Module (v2.0.0)
 * Strictly scoped to LocalStorage prefix `dragonRNG_`.
 * Never reads, overwrites, or clears keys belonging to other RNGHub generators.
 */
(function (window, document) {
  "use strict";

  const PREFIX = "dragonRNG_";
  const PREF_KEY = PREFIX + "preferences";
  const DEFAULT_PREFS = {
    soundEffects: true,
    animations: true,
    reduceMotion: false,
  };

  function el(id) {
    return document.getElementById(id);
  }

  function safeParse(raw, fallback) {
    if (!raw) return fallback;
    try {
      const p = JSON.parse(raw);
      return p == null ? fallback : p;
    } catch (_err) {
      return fallback;
    }
  }

  function getPreferences() {
    try {
      const stored = safeParse(window.localStorage.getItem(PREF_KEY), null);
      if (stored && typeof stored === "object" && !Array.isArray(stored)) {
        return Object.assign({}, DEFAULT_PREFS, stored);
      }
    } catch (_err) { /* ignore */ }
    return Object.assign({}, DEFAULT_PREFS);
  }

  function savePreferences(prefs) {
    const clean = Object.assign({}, DEFAULT_PREFS, prefs);
    try {
      window.localStorage.setItem(PREF_KEY, JSON.stringify(clean));
    } catch (_err) { /* ignore */ }
    return clean;
  }

  function setStatus(msg) {
    const box = el("hubToolsStatus");
    if (box) box.textContent = msg;
  }

  function applyPrefsToDom(prefs) {
    document.body.classList.toggle("no-anim", !prefs.animations || prefs.reduceMotion);
    const s = el("hubSoundToggle");
    const a = el("hubAnimToggle");
    const r = el("hubReduceMotionToggle");
    if (s) s.checked = Boolean(prefs.soundEffects);
    if (a) a.checked = Boolean(prefs.animations);
    if (r) r.checked = Boolean(prefs.reduceMotion);
  }

  function playChime(freq) {
    const prefs = getPreferences();
    if (!prefs.soundEffects) return;
    try {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      const ctx = new Ctx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.value = freq || 560;
      gain.gain.value = 0.025;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.08);
    } catch (_err) { /* ignore */ }
  }

  function collectPrefixKeys() {
    const keys = [];
    try {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(PREFIX)) keys.push(k);
      }
    } catch (_err) { /* ignore */ }
    return keys;
  }

  function exportJsonBackup() {
    const data = {};
    collectPrefixKeys().forEach((k) => {
      try {
        data[k] = safeParse(window.localStorage.getItem(k), window.localStorage.getItem(k));
      } catch (_err) { /* ignore */ }
    });
    return JSON.stringify(
      {
        app: "DRAGON RNG",
        prefix: PREFIX,
        version: "2.0.0",
        exportedAt: new Date().toISOString(),
        data,
      },
      null,
      2
    );
  }

  function validateBackupPayload(rawText) {
    let parsed;
    try {
      parsed = JSON.parse(String(rawText || ""));
    } catch (_err) {
      return { ok: false, error: "File is not valid JSON." };
    }
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, error: "Backup JSON must be an object." };
    }
    if (!parsed.data || typeof parsed.data !== "object" || Array.isArray(parsed.data)) {
      return { ok: false, error: "Backup JSON is missing a 'data' object." };
    }
    if (parsed.prefix && parsed.prefix !== PREFIX) {
      return { ok: false, error: "Prefix mismatch: expected " + PREFIX + " backup." };
    }
    const validEntries = [];
    Object.keys(parsed.data).forEach((k) => {
      if (k.startsWith(PREFIX)) {
        validEntries.push([k, parsed.data[k]]);
      }
    });
    if (validEntries.length === 0) {
      return { ok: false, error: "No valid " + PREFIX + "* entries found in backup JSON." };
    }
    return { ok: true, entries: validEntries };
  }

  function importJsonBackup(rawText) {
    const check = validateBackupPayload(rawText);
    if (!check.ok) return check;
    let imported = 0;
    check.entries.forEach(([k, val]) => {
      try {
        window.localStorage.setItem(k, typeof val === "string" ? val : JSON.stringify(val));
        imported += 1;
      } catch (_err) { /* ignore quota */ }
    });
    return { ok: true, imported };
  }

  function clearGeneratorData() {
    const keys = collectPrefixKeys();
    keys.forEach((k) => {
      try { window.localStorage.removeItem(k); } catch (_err) { /* ignore */ }
    });
    return keys.length;
  }

  function bindHubTools() {
    const prefs = getPreferences();
    applyPrefsToDom(prefs);

    ["hubSoundToggle", "hubAnimToggle", "hubReduceMotionToggle"].forEach((id) => {
      const node = el(id);
      if (!node) return;
      node.addEventListener("change", () => {
        const next = savePreferences({
          soundEffects: Boolean(el("hubSoundToggle") && el("hubSoundToggle").checked),
          animations: Boolean(el("hubAnimToggle") && el("hubAnimToggle").checked),
          reduceMotion: Boolean(el("hubReduceMotionToggle") && el("hubReduceMotionToggle").checked),
        });
        applyPrefsToDom(next);
        setStatus("Preferences saved locally under " + PREF_KEY + ".");
      });
    });

    const restoreBtn = el("hubRestoreSettingsBtn");
    if (restoreBtn) {
      restoreBtn.addEventListener("click", () => {
        const reset = savePreferences(DEFAULT_PREFS);
        applyPrefsToDom(reset);
        setStatus("Default settings restored.");
      });
    }

    const expBtn = el("hubExportJsonBtn");
    if (expBtn) {
      expBtn.addEventListener("click", () => {
        const text = exportJsonBackup();
        try {
          const blob = new window.Blob([text], { type: "application/json" });
          const url = window.URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = PREFIX.replace(/_$/, "") + "-backup.json";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          window.URL.revokeObjectURL(url);
          playChime(660);
          setStatus("Exported isolated " + PREFIX + "* JSON backup!");
        } catch (_err) {
          setStatus("Unable to trigger JSON download.");
        }
      });
    }

    const impBtn = el("hubImportJsonBtn");
    const impInput = el("hubImportJsonInput");
    if (impBtn && impInput) {
      impBtn.addEventListener("click", () => impInput.click());
      impInput.addEventListener("change", (evt) => {
        const file = evt.target && evt.target.files && evt.target.files[0];
        evt.target.value = "";
        if (!file) return;
        const reader = new window.FileReader();
        reader.onload = () => {
          const res = importJsonBackup(reader.result);
          if (res.ok) {
            playChime(720);
            setStatus("Imported " + res.imported + " key(s). Refresh page to display restored collections.");
          } else {
            setStatus("Import rejected: " + res.error);
          }
        };
        reader.onerror = () => setStatus("Failed to read JSON file.");
        reader.readAsText(file);
      });
    }

    const clearBtn = el("hubClearDataBtn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        const ok = typeof window.confirm === "function"
          ? window.confirm("Clear ALL local data for " + "DRAGON RNG" + " (" + PREFIX + "*)? Other RNGHub generators will NOT be affected.")
          : true;
        if (!ok) return;
        const removed = clearGeneratorData();
        applyPrefsToDom(getPreferences());
        setStatus("Cleared " + removed + " isolated " + PREFIX + "* key(s). Refresh page to reset view.");
      });
    }

    // Optional subtle chime on primary generate/save clicks
    document.addEventListener("click", (evt) => {
      const btn = evt.target && evt.target.closest ? evt.target.closest("button") : null;
      if (!btn || !btn.id) return;
      if (/gen|save|summon|forge/i.test(btn.id) && !/hub/i.test(btn.id)) {
        playChime(540);
      }
    });
  }

  window.RNGHubTools = {
    PREFIX,
    PREF_KEY,
    getPreferences,
    savePreferences,
    exportJsonBackup,
    validateBackupPayload,
    importJsonBackup,
    clearGeneratorData,
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindHubTools);
  } else {
    bindHubTools();
  }
})(window, document);


/* Unified Tabbed Supporting Tools Controller (v3.0.0) */
(function (document) {
  "use strict";
  function activatePane(panel, targetId) {
    if (!panel || !targetId) return;
    panel.querySelectorAll(".utool-tab").forEach((b) => {
      const on = b.getAttribute("data-target") === targetId;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
    });
    panel.querySelectorAll(".utool-pane").forEach((p) => {
      p.classList.toggle("is-active", p.getAttribute("data-pane-id") === targetId);
    });
  }
  function initUnifiedTabs() {
    document.querySelectorAll(".unified-tools-panel").forEach((panel) => {
      panel.querySelectorAll(".utool-tab").forEach((btn) => {
        btn.addEventListener("click", () => {
          activatePane(panel, btn.getAttribute("data-target"));
        });
      });
    });
    // Also auto-switch tab when clicking any in-page #anchor pointing inside a pane
    document.querySelectorAll('a[href^="#"]').forEach((a) => {
      a.addEventListener("click", () => {
        const id = a.getAttribute("href").slice(1);
        const target = id && document.getElementById(id);
        if (!target) return;
        const pane = target.closest ? target.closest(".utool-pane") : null;
        if (pane) {
          const panel = pane.closest(".unified-tools-panel");
          activatePane(panel, pane.getAttribute("data-pane-id"));
        }
      });
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initUnifiedTabs);
  } else {
    initUnifiedTabs();
  }
})(document);
