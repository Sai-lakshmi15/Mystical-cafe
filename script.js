const IMG_W = 1727;
const IMG_H = 910;

const home = document.querySelector(".home");
const stage = document.querySelector(".stage");
const door = document.querySelector(".door");
const exitButton = document.querySelector(".exit-button");
const interiorStage = document.querySelector(".interior-stage");
const soundButton = document.querySelector(".sound-toggle");
const autumnAmbience = document.getElementById("autumn-ambience");
const interiorAmbience = document.getElementById("interior-ambience");
const doorbell = document.getElementById("doorbell");
const uiClick = document.getElementById("ui-click");
const INT_W = 2020;
const INT_H = 887;
let interiorTimer;
let soundsMuted = false;

autumnAmbience.volume = 0.35;
interiorAmbience.volume = 0.4;
doorbell.volume = 0.7;
uiClick.volume = 0.45;

function playAudio(audio, restart) {
  if (soundsMuted) return;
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

function updateSoundButton() {
  soundButton.setAttribute("aria-pressed", String(soundsMuted));
  soundButton.setAttribute("aria-label", soundsMuted ? "Unmute sounds" : "Mute sounds");
  soundButton.title = soundsMuted ? "Unmute sounds" : "Mute sounds";
}

soundButton.addEventListener("click", () => {
  soundsMuted = !soundsMuted;
  [autumnAmbience, interiorAmbience, doorbell, uiClick].forEach((audio) => {
    audio.muted = soundsMuted;
  });
  updateSoundButton();

  if (!soundsMuted) {
    playAudio(home.classList.contains("entered-interior") ? interiorAmbience : autumnAmbience);
  }
});

autumnAmbience.addEventListener("error", () => console.error("Could not load autumn ambience"));
interiorAmbience.addEventListener("error", () => console.error("Could not load interior ambience"));
doorbell.addEventListener("error", () => console.error("Could not load cafe doorbell"));
uiClick.addEventListener("error", () => console.error("Could not load menu click sound"));

document.addEventListener(
  "click",
  (event) => {
    const button = event.target.closest(".menu-overlay button, .board-hotspot");
    if (button && !button.disabled) playAudio(uiClick, true);
  },
  true
);

playAudio(autumnAmbience);

// ---------- Cover the screen; the door always stays in view ----------
const DOOR = { left: 1122, right: 1308, focusX: 1150, focusY: 560 };

function layout() {
  const w = home.clientWidth;
  const h = home.clientHeight;
  const scale = Math.max(w / IMG_W, h / IMG_H);
  const width = IMG_W * scale;
  const height = IMG_H * scale;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  // centre on the sign and door, then nudge so the whole door fits on screen
  let left = w / 2 - DOOR.focusX * scale;
  const edge = Math.min(32, w * 0.06);
  if (DOOR.right * scale + left > w - edge) left = w - edge - DOOR.right * scale;
  if (DOOR.left * scale + left < edge) left = edge - DOOR.left * scale;
  left = clamp(left, w - width, 0);
  const top = clamp(h / 2 - DOOR.focusY * scale, h - height, 0);

  stage.style.width = width + "px";
  stage.style.height = height + "px";
  stage.style.left = left + "px";
  stage.style.top = top + "px";
  door.style.setProperty("--depth", 600 * scale + "px");

  // the interior picture covers the screen, centred (same as object-fit: cover)
  const iScale = Math.max(w / INT_W, h / INT_H);
  const iw = INT_W * iScale;
  const ih = INT_H * iScale;
  interiorStage.style.width = iw + "px";
  interiorStage.style.height = ih + "px";
  interiorStage.style.left = (w - iw) / 2 + "px";
  interiorStage.style.top = (h - ih) / 2 + "px";
}

window.addEventListener("resize", layout);
layout();

// ---------- Door: click it to open, click anywhere outside the doorway to close ----------
function setDoor(open) {
  if (door.classList.contains("open") === open) return;
  door.classList.toggle("open", open);
  home.classList.toggle("entered", open);
  door.setAttribute("aria-pressed", open);
  door.setAttribute("aria-label", open ? "Cafe door is open" : "Open the cafe door");

  clearTimeout(interiorTimer);
  if (open) {
    playAudio(autumnAmbience);
    playAudio(doorbell, true);
    interiorTimer = setTimeout(() => {
      home.classList.add("entered-interior");
      exitButton.hidden = false;
      autumnAmbience.pause();
      playAudio(interiorAmbience);
    }, 2000);
  } else {
    home.classList.remove("entered-interior");
    exitButton.hidden = true;
    interiorAmbience.pause();
    playAudio(autumnAmbience);
    startLeafAnimation();
  }
}

door.addEventListener("click", () => setDoor(true));
document.addEventListener("click", (e) => {
  if (
    home.classList.contains("entered-interior") ||
    e.target.closest(".exit-button, .sound-toggle")
  ) return;
  if (!door.contains(e.target) && !e.target.closest(".lantern, .tail")) setDoor(false);
});
exitButton.addEventListener("click", () => setDoor(false));

// ---------- Lantern swings for 10s on click; tail wags for 4s when touched ----------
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
lantern.addEventListener("animationend", () => lantern.classList.remove("swinging"));
tail.addEventListener("animationend", () => tail.classList.remove("wagging"));

lantern.addEventListener("click", () => play(lantern, "swinging", true));
tail.addEventListener("click", () => play(tail, "wagging", true));
tail.addEventListener("pointerenter", () => play(tail, "wagging", false));   // mouse hover / touch
document.addEventListener("keydown", (e) => {
  // while the menu is open, Escape is handled by menu.js (booklet first, then board)
  if (e.key === "Escape" && !document.querySelector(".menu-overlay.open")) setDoor(false);
});

// ---------- Autumn leaves falling from the top-left corner ----------
const canvas = document.getElementById("leaves");
const ctx = canvas.getContext("2d");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const sprites = [];
let cw, ch, ratio = 1;
const leaves = [];
const rand = (a, b) => a + Math.random() * (b - a);

for (let i = 1; i <= 12; i++) {
  const img = new Image();
  img.src = `images/leaves/leaf-${i}.png`;
  sprites.push(img);
}

function sizeCanvas() {
  ratio = window.devicePixelRatio || 1;
  cw = canvas.clientWidth;
  ch = canvas.clientHeight;
  canvas.width = cw * ratio;
  canvas.height = ch * ratio;
}

function spawn(anywhere) {
  const scale = Math.min(cw, ch) / 900;          // keeps leaves in proportion on any screen
  const size = rand(22, 95) * Math.max(scale, 0.5); // very different sizes
  // direction: anywhere from nearly sideways to nearly straight down
  const heading = rand(8, 85) * Math.PI / 180;
  const speed = rand(45, 150) * (0.5 + size / 95) * Math.max(scale, 0.6);
  // start in the top-left corner, along the top and the left edge
  let x, y;
  if (Math.random() < 0.6) { x = rand(-size, cw * 0.3); y = -size * 1.2; }
  else { x = -size * 1.2; y = rand(0, ch * 0.3); }
  const leaf = {
    img: sprites[Math.floor(rand(0, sprites.length))],
    x, y, size,
    vx: Math.cos(heading) * speed,
    vy: Math.sin(heading) * speed,
    angle: rand(0, 6.28),
    spin: rand(-1.6, 1.6),
    phase: rand(0, 6.28),
    flutter: rand(1.2, 3),
    sway: rand(10, 45),
    alpha: rand(0.75, 1),
  };
  if (anywhere) {                                 // a few already in flight at the start
    const t = rand(0, 1);
    leaf.x += leaf.vx * t * 9; leaf.y += leaf.vy * t * 9;
  }
  leaves.push(leaf);
}

function drawLeaf(l) {
  if (!l.img.complete || !l.img.naturalWidth) return;
  const w = l.size, h = l.size * l.img.naturalHeight / l.img.naturalWidth;
  const flip = 0.45 + 0.55 * Math.abs(Math.cos(l.phase));   // turning in the air
  ctx.save();
  ctx.globalAlpha = l.alpha;
  ctx.translate(l.x, l.y);
  ctx.rotate(l.angle);
  ctx.scale(flip, 1);
  ctx.shadowColor = "rgba(60, 25, 5, 0.35)";
  ctx.shadowBlur = 6;
  ctx.drawImage(l.img, -w / 2, -h / 2, w, h);
  ctx.restore();
}

let last, sinceSpawn = 0, leafAnimationRunning = false;
function frame(now) {
  const dt = Math.min((now - (last ?? now)) / 1000, 0.05);
  last = now;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, cw, ch);
  if (home.classList.contains("entered-interior")) {
    leafAnimationRunning = false;
    return;
  }

  sinceSpawn += dt;
  if (sinceSpawn > 1.4 && leaves.length < 12) { sinceSpawn = 0; spawn(false); }

  for (let i = leaves.length - 1; i >= 0; i--) {
    const l = leaves[i];
    l.phase += dt * l.flutter;
    l.angle += l.spin * dt;
    l.x += (l.vx + Math.sin(l.phase * 0.7) * l.sway) * dt;
    l.y += (l.vy + Math.cos(l.phase) * l.sway * 0.4) * dt;
    drawLeaf(l);
    if (l.x > cw + l.size || l.y > ch + l.size) leaves.splice(i, 1);
  }
  requestAnimationFrame(frame);
}

function startLeafAnimation() {
  if (reduceMotion.matches || leafAnimationRunning) return;
  leafAnimationRunning = true;
  requestAnimationFrame(frame);
}

sizeCanvas();
window.addEventListener("resize", sizeCanvas);
if (!reduceMotion.matches) {
  for (let i = 0; i < 4; i++) spawn(true);
  startLeafAnimation();
}