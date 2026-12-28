/**
 * RNGHub — Main Entry Point (Phase 1)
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

  function init() {
    if (window.RNGHubNavigation) {
      window.RNGHubNavigation.init();
    }
    if (window.RNGHubCollection) {
      window.RNGHubCollection.init((gen) => {
        showToast(`${gen.name} is coming soon! Staying on RNGHub.`);
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window, document);
