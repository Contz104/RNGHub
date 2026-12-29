/**
 * RNGHub — Main Entry Point (Final Integration — Phase 11)
 * Developer: CONTZ104 | Studio: STARLESS STUDIO
 */
(function (window, document) {
  "use strict";

  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove("hidden");
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.add("hidden");
    }, 2600);
  }

  function bindRandomGenerator() {
    const btn = document.getElementById("randomGenBtn");
    if (!btn || !window.RNGHubCollection) return;
    btn.addEventListener("click", () => {
      const picked = window.RNGHubCollection.pickRandomAvailable();
      if (!picked || !picked.folderPath) {
        showToast("No available generator found.");
        return;
      }
      showToast(`Launching ${picked.name}...`);
      window.setTimeout(() => {
        window.location.href = picked.folderPath;
      }, 240);
    });
  }

  function init() {
    if (window.RNGHubNavigation) {
      window.RNGHubNavigation.init();
    }
    if (window.RNGHubCollection) {
      window.RNGHubCollection.init((gen) => {
        showToast(`${gen.name} is coming soon! Staying on RNGHub.`);
      });
    }
    bindRandomGenerator();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
