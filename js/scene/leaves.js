// Autumn leaves falling from the top-left corner onto a canvas.
(() => {
  const home = document.querySelector(".home");
  const canvas = document.getElementById("leaves");
  const ctx = canvas.getContext("2d");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const { rand } = Cafe;

  const SPRITE_COUNT = 12;
  const MAX_LEAVES = 12;
  const sprites = [];
  const leaves = [];
  let cw, ch, ratio = 1;
  let last, sinceSpawn = 0, running = false;

  function loadSprites() {
    for (let i = 1; i <= SPRITE_COUNT; i++) {
      const img = new Image();
      img.src = `images/leaves/leaf-${i}.png`;
      sprites.push(img);
    }
  }

  function sizeCanvas() {
    ratio = window.devicePixelRatio || 1;
    cw = canvas.clientWidth;
    ch = canvas.clientHeight;
    canvas.width = cw * ratio;
    canvas.height = ch * ratio;
  }

  function spawn(anywhere) {
    const scale = Math.min(cw, ch) / 900;               // keeps leaves in proportion on any screen
    const size = rand(22, 95) * Math.max(scale, 0.5);   // very different sizes
    // direction: anywhere from nearly sideways to nearly straight down
    const heading = (rand(8, 85) * Math.PI) / 180;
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
    if (anywhere) {                                      // a few already in flight at the start
      const t = rand(0, 1);
      leaf.x += leaf.vx * t * 9;
      leaf.y += leaf.vy * t * 9;
    }
    leaves.push(leaf);
  }

  function drawLeaf(l) {
    if (!l.img.complete || !l.img.naturalWidth) return;
    const w = l.size;
    const h = (l.size * l.img.naturalHeight) / l.img.naturalWidth;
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

  function frame(now) {
    const dt = Math.min((now - (last ?? now)) / 1000, 0.05);
    last = now;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, cw, ch);
    if (home.classList.contains("entered-interior")) {
      running = false;
      return;
    }

    sinceSpawn += dt;
    if (sinceSpawn > 1.4 && leaves.length < MAX_LEAVES) { sinceSpawn = 0; spawn(false); }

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

  function start() {
    if (reduceMotion.matches || running) return;
    running = true;
    requestAnimationFrame(frame);
  }

  function init() {
    loadSprites();
    sizeCanvas();
    window.addEventListener("resize", sizeCanvas);
    if (!reduceMotion.matches) {
      for (let i = 0; i < 4; i++) spawn(true);
      start();
    }
  }

  Cafe.leaves = { init, start };
})();
