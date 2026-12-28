/**
 * RNGHub — Navigation Controller (Phase 1)
 * Handles mobile menu toggle and active nav link state.
 */
(function (window, document) {
  "use strict";

  function initNavigation() {
    const toggleBtn = document.getElementById("navToggleBtn");
    const navLinksWrap = document.getElementById("navLinks");
    const links = Array.from(document.querySelectorAll(".nav-link"));

    if (toggleBtn && navLinksWrap) {
      toggleBtn.addEventListener("click", () => {
        const isOpen = navLinksWrap.classList.toggle("is-open");
        toggleBtn.setAttribute("aria-expanded", String(isOpen));
        toggleBtn.textContent = isOpen ? "✕ CLOSE" : "☰ MENU";
      });
    }

    links.forEach((link) => {
      link.addEventListener("click", () => {
        links.forEach((l) => l.classList.remove("is-active"));
        link.classList.add("is-active");
        if (navLinksWrap && navLinksWrap.classList.contains("is-open")) {
          navLinksWrap.classList.remove("is-open");
          if (toggleBtn) {
            toggleBtn.setAttribute("aria-expanded", "false");
            toggleBtn.textContent = "☰ MENU";
          }
        }
      });
    });

    // Update active link on scroll using section offsets
    const sections = ["home", "collection", "about"]
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    window.addEventListener("scroll", () => {
      const scrollPos = window.scrollY + 120;
      let currentId = "home";
      sections.forEach((sec) => {
        if (sec.offsetTop <= scrollPos) {
          currentId = sec.id;
        }
      });
      links.forEach((link) => {
        link.classList.toggle("is-active", link.getAttribute("href") === `#${currentId}`);
      });
    }, { passive: true });
  }

  window.RNGHubNavigation = {
    init: initNavigation,
  };
})(window, document);
