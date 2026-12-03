// The cafe door: click to step inside, click outside the doorway / Esc / exit button to leave.
(() => {
  const home = document.querySelector(".home");
  const door = document.querySelector(".door");
  const exitButton = document.querySelector(".exit-button");

  const INTERIOR_DELAY_MS = 2000;   // door swing + fade before the interior takes over
  let interiorTimer;

  function setDoor(open) {
    if (door.classList.contains("open") === open) return;
    door.classList.toggle("open", open);
    home.classList.toggle("entered", open);
    door.setAttribute("aria-pressed", open);
    door.setAttribute("aria-label", open ? "Cafe door is open" : "Open the cafe door");

    clearTimeout(interiorTimer);
    if (open) {
      Cafe.audio.play("autumn");
      Cafe.audio.play("doorbell", true);
      interiorTimer = setTimeout(() => {
        home.classList.add("entered-interior");
        exitButton.hidden = false;
        Cafe.audio.pause("autumn");
        Cafe.audio.play("interior");
      }, INTERIOR_DELAY_MS);
    } else {
      home.classList.remove("entered-interior");
      exitButton.hidden = true;
      Cafe.audio.pause("interior");
      Cafe.audio.play("autumn");
      Cafe.leaves.start();
    }
  }

  function init() {
    door.addEventListener("click", () => setDoor(true));

    // click anywhere outside the doorway to close it (not while inside, not on the lantern/tail/buttons)
    document.addEventListener("click", (e) => {
      if (
        home.classList.contains("entered-interior") ||
        e.target.closest(".exit-button, .sound-toggle")
      ) return;
      if (!door.contains(e.target) && !e.target.closest(".lantern, .tail")) setDoor(false);
    });

    exitButton.addEventListener("click", () => setDoor(false));

    document.addEventListener("keydown", (e) => {
      // while the menu is open, Escape is handled by the menu (booklet first, then board)
      if (e.key === "Escape" && !document.querySelector(".menu-overlay.open")) setDoor(false);
    });
  }

  Cafe.door = { init, set: setDoor };
})();
