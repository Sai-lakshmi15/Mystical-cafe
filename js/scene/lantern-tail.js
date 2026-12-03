// Playful details outside: the lantern swings for 10s on click; the cat's tail wags for 4s when touched.
(() => {
  const lantern = document.querySelector(".lantern");
  const tail = document.querySelector(".tail");

  function play(el, cls, restart) {
    if (el.classList.contains(cls)) {
      if (!restart) return;
      el.classList.remove(cls);
      void el.offsetWidth;            // restart the animation from the beginning
    }
    el.classList.add(cls);
  }

  function init() {
    lantern.addEventListener("animationend", () => lantern.classList.remove("swinging"));
    tail.addEventListener("animationend", () => tail.classList.remove("wagging"));

    lantern.addEventListener("click", () => {
      play(lantern, "swinging", true);
      Cafe.audio.play("lantern", true);
    });
    tail.addEventListener("click", () => {
      play(tail, "wagging", true);
      Cafe.audio.play("cat", true);
    });
    tail.addEventListener("pointerenter", () => {
      if (!tail.classList.contains("wagging")) {
        play(tail, "wagging", false);
        Cafe.audio.play("cat", true);
      }
    });   // mouse hover / touch
  }

  Cafe.lanternTail = { init };
})();
