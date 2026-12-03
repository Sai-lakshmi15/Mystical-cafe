// Shared namespace + constants. Every other script hangs its public API off `window.Cafe`.
window.Cafe = window.Cafe || {};

Cafe.config = {
  // outdoor painting, in pixels
  scene: { w: 1727, h: 910 },
  // indoor painting, in pixels
  interior: { w: 2020, h: 887 },
  // door position inside the outdoor painting (the layout keeps it in view)
  door: { left: 1122, right: 1308, focusX: 1150, focusY: 560 },
};
