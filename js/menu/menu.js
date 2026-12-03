// Menu overlay: opens from the chalkboard in the cafe, closes with ×, backdrop, Esc or leaving the cafe.
// Wires together the board (list of drinks) and the booklet (recipe for the chosen drink).
(() => {
  function init() {
    const home = document.querySelector(".home");
    const interior = document.querySelector(".interior");
    const hotspot = document.querySelector(".board-hotspot");
    const overlay = document.getElementById("menu-overlay");
    const backdrop = overlay.querySelector(".menu-backdrop");
    const closeBtn = overlay.querySelector(".board-close");
    const { board, booklet, data } = Cafe.menu;

    data.load();
    booklet.init(overlay);
    board.init(overlay, {
      onSelect: booklet.open,
      selection: { isSelected: booklet.isSelected, attachButton: booklet.attachButton },
    });

    async function openMenu() {
      if (overlay.classList.contains("open")) return;
      await board.prepare();
      overlay.classList.add("open");
      overlay.setAttribute("aria-hidden", "false");
      closeBtn.focus({ preventScroll: true });
    }

    function closeMenu() {
      if (!overlay.classList.contains("open")) return;
      booklet.close();
      overlay.classList.remove("open");
      overlay.setAttribute("aria-hidden", "true");
      if (home.classList.contains("entered-interior")) hotspot.focus({ preventScroll: true });
    }

    hotspot.addEventListener("click", openMenu);
    closeBtn.addEventListener("click", closeMenu);
    backdrop.addEventListener("click", closeMenu);
    document.querySelector(".exit-button").addEventListener("click", closeMenu);

    document.addEventListener("keydown", (e) => {
      if (!overlay.classList.contains("open")) return;
      if (e.key === "Escape") {
        if (booklet.isOpen()) booklet.close();
        else closeMenu();
      } else if (e.key === "ArrowLeft" && !e.target.closest(".booklet")) board.previous();
      else if (e.key === "ArrowRight" && !e.target.closest(".booklet")) board.next();
    });

    // keep the interior out of the accessibility tree until you are inside
    new MutationObserver(() => {
      const inside = home.classList.contains("entered-interior");
      interior.setAttribute("aria-hidden", String(!inside));
      hotspot.tabIndex = inside ? 0 : -1;
      if (!inside && overlay.classList.contains("open")) closeMenu();
    }).observe(home, { attributes: true, attributeFilter: ["class"] });
  }

  Cafe.menu.init = init;
})();
