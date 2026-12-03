// Small helpers shared by several modules.
Cafe.el = (tag, cls, text) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text != null) e.textContent = text;
  return e;
};

Cafe.clamp = (v, min, max) => Math.min(max, Math.max(min, v));
Cafe.rand = (a, b) => a + Math.random() * (b - a);
