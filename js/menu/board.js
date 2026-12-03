// The chalkboard: category tabs, paged list of drinks, prev/next, swipe, responsive paging.
(() => {
  const { el } = Cafe;

  let tabsEl, viewport, track, prevBtn, nextBtn, catLabel, dotsEl;
  let onSelect;                  // (item, button) => void, called when a drink is clicked
  let selection;                 // { isSelected(item), attachButton(btn) } so a rebuild keeps the highlight

  let pages = [];                // { cat, catIndex, pageIndex, pageCount, el }
  let current = 0;
  let perPage = 0;
  let columnsPerPage = 3;

  // ---------- layout rules ----------
  function boardColumnCount() {
    return window.matchMedia("(max-width: 620px) and (orientation: portrait)").matches ? 1 : 2;
  }

  function pageSize() {
    if (boardColumnCount() === 1) {
      if (window.innerHeight < 480) return 1;
      return window.innerHeight < 600 ? 2 : 4;
    }
    if (window.innerHeight < 480) return 2;
    if (window.innerHeight < 650) return 4;
    if (window.innerWidth <= 1180) return 8;
    return window.innerHeight < 720 ? 8 : 12;
  }

  function chunk(list, size, columnCount) {
    if (columnCount === 1) {
      const n = Math.max(1, Math.ceil(list.length / size));
      const each = Math.ceil(list.length / n);
      const out = [];
      for (let i = 0; i < list.length; i += each) out.push(list.slice(i, i + each));
      return out;
    }
    const capacity = size - (size % columnCount);
    const out = [];
    for (let i = 0; i < list.length; i += capacity) out.push(list.slice(i, i + capacity));
    if (!out.length) out.push([]);
    return out;
  }

  // ---------- building ----------
  function itemButton(it) {
    const b = el("button", "item");
    b.type = "button";
    b.setAttribute("aria-pressed", String(selection.isSelected(it)));
    b.append(el("span", "item-name", it.name), el("span", "item-sub", `${it.served.toLowerCase()} · ${it.typical_serving_ml} ml`));
    b.addEventListener("click", () => onSelect(it, b));
    if (selection.isSelected(it)) selection.attachButton(b);
    return b;
  }

  function buildPage(cat, group, pageIndex, pageCount) {
    const page = el("div", "board-page");
    page.setAttribute("role", "group");
    page.setAttribute("aria-label", `${cat.label}, page ${pageIndex + 1} of ${pageCount}`);
    const pageColumns = Math.min(columnsPerPage, Math.max(1, group.length));
    page.dataset.columns = String(pageColumns);
    page.style.setProperty("--page-columns", String(pageColumns));
    page.style.setProperty("--page-rows", String(Math.ceil(group.length / pageColumns)));
    group.forEach((it) => page.append(itemButton(it)));
    return page;
  }

  function buildTab(label, catIndex) {
    const tab = el("button", null, label);
    tab.type = "button";
    tab.addEventListener("click", () => {
      const first = pages.findIndex((p) => p.catIndex === catIndex);
      if (first >= 0) goTo(first);
    });
    return tab;
  }

  function showLoadError() {
    const p = el("div", "board-page");
    p.append(
      el(
        "p",
        "board-msg",
        "The menu could not be loaded. Please open this page through a web server (for example: python3 -m http.server) so coffee.json can be read."
      )
    );
    track.append(p);
    dotsEl.replaceChildren();
    catLabel.textContent = "";
  }

  function build() {
    const data = Cafe.menu.data.get();
    track.replaceChildren();
    tabsEl.replaceChildren();
    pages = [];
    columnsPerPage = boardColumnCount();
    if (!data) return showLoadError();

    perPage = pageSize();
    Cafe.menu.CATEGORIES.forEach((cat, catIndex) => {
      const groups = chunk(data[cat.key] || [], perPage, columnsPerPage);
      groups.forEach((group, pageIndex) => {
        const page = buildPage(cat, group, pageIndex, groups.length);
        track.append(page);
        pages.push({ cat, catIndex, pageIndex, pageCount: groups.length, el: page });
      });
      tabsEl.append(buildTab(cat.label, catIndex));
    });
  }

  // ---------- navigation ----------
  function goTo(i) {
    if (!pages.length) return;
    current = (i + pages.length) % pages.length;
    track.style.transform = `translateX(${-current * 100}%)`;
    const pg = pages[current];
    pages.forEach((p, idx) => {
      p.el.inert = idx !== current;
      p.el.setAttribute("aria-hidden", String(idx !== current));
    });
    [...tabsEl.children].forEach((t, idx) => t.setAttribute("aria-pressed", String(idx === pg.catIndex)));
    catLabel.textContent = pg.pageCount > 1 ? `${pg.cat.label} · ${pg.pageIndex + 1} / ${pg.pageCount}` : pg.cat.label;
    dotsEl.hidden = pg.pageCount <= 1;
    dotsEl.replaceChildren(
      ...(pg.pageCount > 1
        ? pages.filter((p) => p.catIndex === pg.catIndex).map((p) => el("i", p === pg ? "on" : ""))
        : [])
    );
  }

  // make sure pages exist (loading the data first if needed), then show the current one
  async function prepare() {
    if (!Cafe.menu.data.get()) {
      await Cafe.menu.data.load();
      build();
    } else if (!pages.length) {
      build();
    }
    if (pages.length) goTo(current);
  }

  // ---------- wiring ----------
  function bindSwipe() {
    let swipeX = null;
    viewport.addEventListener("pointerdown", (e) => (swipeX = e.clientX));
    viewport.addEventListener("pointerup", (e) => {
      if (swipeX == null) return;
      const dx = e.clientX - swipeX;
      swipeX = null;
      if (Math.abs(dx) > 55) goTo(current + (dx < 0 ? 1 : -1));
    });
    viewport.addEventListener("pointercancel", () => (swipeX = null));
  }

  function bindResize() {
    let timer;
    window.addEventListener("resize", () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (!Cafe.menu.data.get() || (pageSize() === perPage && boardColumnCount() === columnsPerPage)) return;
        const catIndex = pages[current] ? pages[current].catIndex : 0;
        build();
        goTo(Math.max(0, pages.findIndex((p) => p.catIndex === catIndex)));
      }, 150);
    });
  }

  function init(overlay, options) {
    onSelect = options.onSelect;
    selection = options.selection;
    tabsEl = overlay.querySelector(".board-tabs");
    viewport = overlay.querySelector(".board-viewport");
    track = overlay.querySelector(".board-track");
    prevBtn = overlay.querySelector(".nav-btn.prev");
    nextBtn = overlay.querySelector(".nav-btn.next");
    catLabel = overlay.querySelector(".board-cat");
    dotsEl = overlay.querySelector(".board-dots");

    prevBtn.addEventListener("click", () => goTo(current - 1));
    nextBtn.addEventListener("click", () => goTo(current + 1));
    bindSwipe();
    bindResize();
  }

  Cafe.menu.board = {
    init,
    prepare,
    previous: () => goTo(current - 1),
    next: () => goTo(current + 1),
  };
})();
