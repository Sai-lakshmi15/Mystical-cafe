// Sound: ambience loops, interactions, menu click, and the mute button.
(() => {
  const home = document.querySelector(".home");
  const soundButton = document.querySelector(".sound-toggle");

  const sounds = {
    autumn: document.getElementById("autumn-ambience"),
    interior: document.getElementById("interior-ambience"),
    doorbell: document.getElementById("doorbell"),
    click: document.getElementById("ui-click"),
    lantern: document.getElementById("lantern-swing"),
    cat: document.getElementById("cat-purr"),
  };
  const volumes = { autumn: 0.35, interior: 0.4, doorbell: 0.7, click: 0.45, lantern: 0.7, cat: 0.6 };
  const loadErrors = {
    autumn: "Could not load autumn ambience",
    interior: "Could not load interior ambience",
    doorbell: "Could not load cafe doorbell",
    click: "Could not load menu click sound",
    lantern: "Could not load lantern swing sound",
    cat: "Could not load cat purr sound",
  };

  let muted = false;

  function play(name, restart) {
    if (muted) return;
    const audio = sounds[name];
    if (restart) audio.currentTime = 0;
    const playback = audio.play();
    if (playback) {
      playback.catch((error) => {
        if (error.name !== "NotAllowedError" && error.name !== "AbortError") {
          console.error(`Could not play ${audio.id}`, error);
        }
      });
    }
  }

  function pause(name) {
    sounds[name].pause();
  }

  function updateSoundButton() {
    soundButton.setAttribute("aria-pressed", String(muted));
    soundButton.setAttribute("aria-label", muted ? "Unmute sounds" : "Mute sounds");
    soundButton.title = muted ? "Unmute sounds" : "Mute sounds";
  }

  function toggleMute() {
    muted = !muted;
    Object.values(sounds).forEach((audio) => (audio.muted = muted));
    updateSoundButton();
    if (!muted) play(home.classList.contains("entered-interior") ? "interior" : "autumn");
  }

  function init() {
    Object.entries(sounds).forEach(([name, audio]) => {
      audio.volume = volumes[name];
      audio.addEventListener("error", () => console.error(loadErrors[name]));
    });

    soundButton.addEventListener("click", toggleMute);

    // every button inside the menu (and the chalkboard itself) gets a click sound
    document.addEventListener(
      "click",
      (event) => {
        const button = event.target.closest(".menu-overlay button, .board-hotspot");
        if (button && !button.disabled) play("click", true);
      },
      true
    );

    play("autumn");
  }

  Cafe.audio = { init, play, pause };
})();
