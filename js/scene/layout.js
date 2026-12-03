// Sizes and positions the two paintings so they cover the screen on any device.
(() => {
  const home = document.querySelector(".home");
  const stage = document.querySelector(".stage");
  const door = document.querySelector(".door");
  const interiorStage = document.querySelector(".interior-stage");

  function layout() {
    const { scene, interior, door: doorPos } = Cafe.config;
    const w = home.clientWidth;
    const h = home.clientHeight;

    // outdoor: cover the screen, centred on the sign and door, with the whole door kept in view
    const scale = Math.max(w / scene.w, h / scene.h);
    const width = scene.w * scale;
    const height = scene.h * scale;

    let left = w / 2 - doorPos.focusX * scale;
    const edge = Math.min(32, w * 0.06);
    if (doorPos.right * scale + left > w - edge) left = w - edge - doorPos.right * scale;
    if (doorPos.left * scale + left < edge) left = edge - doorPos.left * scale;
    left = Cafe.clamp(left, w - width, 0);
    const top = Cafe.clamp(h / 2 - doorPos.focusY * scale, h - height, 0);

    stage.style.width = width + "px";
    stage.style.height = height + "px";
    stage.style.left = left + "px";
    stage.style.top = top + "px";
    door.style.setProperty("--depth", 600 * scale + "px");

    // indoor: covers the screen, centred (same as object-fit: cover)
    const iScale = Math.max(w / interior.w, h / interior.h);
    const iw = interior.w * iScale;
    const ih = interior.h * iScale;
    interiorStage.style.width = iw + "px";
    interiorStage.style.height = ih + "px";
    interiorStage.style.left = (w - iw) / 2 + "px";
    interiorStage.style.top = (h - ih) / 2 + "px";
  }

  function init() {
    window.addEventListener("resize", layout);
    layout();
  }

  Cafe.layout = { init, update: layout };
})();
