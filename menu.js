// Mystical Cafe: menu board + recipe booklet (data comes from coffee.json)
(() => {
  const home = document.querySelector(".home");
  const interior = document.querySelector(".interior");
  const hotspot = document.querySelector(".board-hotspot");
  const overlay = document.getElementById("menu-overlay");
  const backdrop = overlay.querySelector(".menu-backdrop");
  const closeBtn = overlay.querySelector(".board-close");
  const tabsEl = overlay.querySelector(".board-tabs");
  const viewport = overlay.querySelector(".board-viewport");
  const track = overlay.querySelector(".board-track");
  const prevBtn = overlay.querySelector(".nav-btn.prev");
  const nextBtn = overlay.querySelector(".nav-btn.next");
  const catLabel = overlay.querySelector(".board-cat");
  const dotsEl = overlay.querySelector(".board-dots");
  const booklet = overlay.querySelector(".booklet");
  const bookletPage = overlay.querySelector(".booklet-page");
  const bookletClose = overlay.querySelector(".booklet-close");

  const CATS = [
    { key: "hot_coffees", label: "Hot Coffees" },
    { key: "cold_coffees", label: "Cold Coffees" },
    { key: "flavoured_coffees", label: "Flavoured Coffees" },
    { key: "tea_lattes", label: "Tea Lattes" },
    { key: "iced_teas", label: "Iced Teas" },
    { key: "dessert_coffees", label: "Dessert Coffees" },
  ];

  let data = null;
  let pages = []; // { cat, catIndex, pageIndex, pageCount, el }
  let current = 0;
  let perPage = 0;
  let columnsPerPage = 3;
  let selectedItem = null;
  let selectedBtn = null;
  let view = "recipe"; // "recipe" | "about"
  let aboutTab = "story"; // "story" | "bean" | "roast"
  let beanSel = { kind: "species", idx: 0 };
  let roastSel = 1;

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };

  // ---------- data ----------
  let loading = null;
  function loadData() {
    if (!loading) {
      loading = fetch("coffee.json")
        .then((r) => {
          if (!r.ok) throw new Error("HTTP " + r.status);
          return r.json();
        })
        .then((j) => (data = j))
        .catch((err) => {
          // opened straight from a file (no web server): use the embedded copy of coffee.json
          if (window.COFFEE_DATA) return (data = window.COFFEE_DATA);
          console.error("Could not load coffee.json", err);
          loading = null;
          return null;
        });
    }
    return loading;
  }
  loadData();

  // ---------- board ----------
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

  function boardColumnCount() {
    return window.matchMedia("(max-width: 620px) and (orientation: portrait)").matches ? 1 : 2;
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

  function buildBoard() {
    track.replaceChildren();
    tabsEl.replaceChildren();
    pages = [];
    columnsPerPage = boardColumnCount();
    if (!data) {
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
      return;
    }
    perPage = pageSize();
    CATS.forEach((cat, catIndex) => {
      const items = data[cat.key] || [];
      const groups = chunk(items, perPage, columnsPerPage);
      groups.forEach((group, pageIndex) => {
        const page = el("div", "board-page");
        page.setAttribute("role", "group");
        page.setAttribute("aria-label", `${cat.label}, page ${pageIndex + 1} of ${groups.length}`);
        const pageColumns = Math.min(columnsPerPage, Math.max(1, group.length));
        const rowCount = Math.ceil(group.length / pageColumns);
        page.dataset.columns = String(pageColumns);
        page.style.setProperty("--page-columns", String(pageColumns));
        page.style.setProperty("--page-rows", String(rowCount));
        group.forEach((it) => {
          const b = el("button", "item");
          b.type = "button";
          b.setAttribute("aria-pressed", String(it === selectedItem));
          b.append(el("span", "item-name", it.name), el("span", "item-sub", `${it.served.toLowerCase()} · ${it.typical_serving_ml} ml`));
          b.addEventListener("click", () => openBooklet(it, b));
          if (it === selectedItem) selectedBtn = b;
          page.append(b);
        });
        track.append(page);
        pages.push({ cat, catIndex, pageIndex, pageCount: groups.length, el: page });
      });

      const tab = el("button", null, cat.label);
      tab.type = "button";
      tab.addEventListener("click", () => {
        const first = pages.findIndex((p) => p.catIndex === catIndex);
        if (first >= 0) goTo(first);
      });
      tabsEl.append(tab);
    });
  }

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
        ? pages
            .filter((p) => p.catIndex === pg.catIndex)
            .map((p) => el("i", p === pg ? "on" : ""))
        : [])
    );
  }

  prevBtn.addEventListener("click", () => goTo(current - 1));
  nextBtn.addEventListener("click", () => goTo(current + 1));

  // swipe
  let swipeX = null;
  viewport.addEventListener("pointerdown", (e) => (swipeX = e.clientX));
  viewport.addEventListener("pointerup", (e) => {
    if (swipeX == null) return;
    const dx = e.clientX - swipeX;
    swipeX = null;
    if (Math.abs(dx) > 55) goTo(current + (dx < 0 ? 1 : -1));
  });
  viewport.addEventListener("pointercancel", () => (swipeX = null));

  let resizeTimer;
  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!data || (pageSize() === perPage && boardColumnCount() === columnsPerPage)) return;
      const catIndex = pages[current] ? pages[current].catIndex : 0;
      buildBoard();
      goTo(Math.max(0, pages.findIndex((p) => p.catIndex === catIndex)));
    }, 150);
  });

  // ---------- open / close ----------
  async function openMenu() {
    if (overlay.classList.contains("open")) return;
    if (!data) {
      await loadData();
      buildBoard();
    } else if (!pages.length) {
      buildBoard();
    }
    if (pages.length) goTo(current);
    overlay.classList.add("open");
    overlay.setAttribute("aria-hidden", "false");
    closeBtn.focus({ preventScroll: true });
  }

  function closeMenu() {
    if (!overlay.classList.contains("open")) return;
    closeBooklet();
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
      if (overlay.classList.contains("book-open")) closeBooklet();
      else closeMenu();
    } else if (e.key === "ArrowLeft" && !e.target.closest(".booklet")) goTo(current - 1);
    else if (e.key === "ArrowRight" && !e.target.closest(".booklet")) goTo(current + 1);
  });

  // keep the interior out of the accessibility tree until you are inside
  new MutationObserver(() => {
    const inside = home.classList.contains("entered-interior");
    interior.setAttribute("aria-hidden", String(!inside));
    hotspot.tabIndex = inside ? 0 : -1;
    if (!inside && overlay.classList.contains("open")) closeMenu();
  }).observe(home, { attributes: true, attributeFilter: ["class"] });

  // ---------- booklet ----------
  function openBooklet(item, btn) {
    if (selectedBtn) selectedBtn.setAttribute("aria-pressed", "false");
    selectedItem = item;
    selectedBtn = btn;
    btn.setAttribute("aria-pressed", "true");
    view = "recipe";
    aboutTab = "story";
    const bean = suggestBean(item);
    beanSel = { kind: "species", idx: Math.max(0, data.bean_varieties.species.findIndex((s) => s.name === bean.species)) };
    roastSel = 1;
    renderBooklet(true);
    overlay.classList.add("book-open");
  }

  function closeBooklet() {
    overlay.classList.remove("book-open");
    if (selectedBtn) selectedBtn.setAttribute("aria-pressed", "false");
    const back = selectedBtn;
    selectedItem = null;
    selectedBtn = null;
    if (back && overlay.classList.contains("open")) back.focus({ preventScroll: true });
  }
  bookletClose.addEventListener("click", closeBooklet);

  // Which bean is this drink usually made from? (best-known tradition, not a guarantee)
  function suggestBean(item) {
    if (
      (data.tea_lattes && data.tea_lattes.includes(item)) ||
      (data.iced_teas && data.iced_teas.includes(item))
    )
      return { species: null, note: `${item.name} is a tea or herbal infusion, not a coffee drink made from coffee beans.` };
    const text = `${item.name} ${item.ingredients.join(" ")} ${item.preparation}`.toLowerCase();
    if (item.bean && /^Not applicable/i.test(item.bean))
      return { species: null, note: `${item.name} is a tea or spiced milk drink, not a coffee beverage made from coffee beans.` };
    if (/matcha|green tea|tea latte/.test(text))
      return { species: null, note: "Matcha is a Japanese powdered green tea, not a coffee bean." };
    if (/vietnam/.test(text))
      return { species: "Robusta", note: "Vietnamese coffee is traditionally made with strong, dark-roast Robusta, which suits the sweet condensed milk." };
    if (/instant/.test(text))
      return { species: "Robusta", note: "Instant coffee is often made from Robusta, which helps the drink build a thick foam." };
    if (/degree/.test(text))
      return { species: "Arabica", note: "South Indian filter coffee is commonly made from Arabica, often blended with some Robusta and chicory for body." };
    return {
      species: "Arabica",
      note: "Most café coffee is Arabica. Many espresso blends add some Robusta for body and a thicker crema.",
    };
  }

  function syncBookletClip() {
    booklet.classList.toggle("has-photo", Boolean(bookletPage.querySelector(".bk-photo")));
    booklet.classList.toggle("is-scrolled", bookletPage.scrollTop > 12);
  }
  bookletPage.addEventListener("scroll", syncBookletClip, { passive: true });

  function renderBooklet(animate) {
    const keep = bookletPage.scrollTop;
    bookletPage.replaceChildren(view === "recipe" ? recipeView(selectedItem) : aboutView(selectedItem));
    bookletPage.scrollTop = animate ? 0 : keep;
    syncBookletClip();
    if (animate) {
      bookletPage.classList.remove("turn");
      void bookletPage.offsetWidth;
      bookletPage.classList.add("turn");
    }
  }

  function setView(v, tab) {
    view = v;
    if (tab) aboutTab = tab;
    renderBooklet(true);
  }

  function fact(label, value) {
    const f = el("div", "bk-fact");
    f.append(el("b", null, label));
    if (value instanceof Node) f.append(value);
    else f.append(el("span", null, value));
    return f;
  }

  function strengthDots(n) {
    const wrap = el("span", "bk-dots");
    wrap.setAttribute("role", "img");
    wrap.setAttribute("aria-label", `${n} out of 10`);
    for (let i = 1; i <= 10; i++) wrap.append(el("i", i <= n ? "on" : ""));
    return wrap;
  }

  function recipeView(item) {
    const root = el("div", "bk");

    if (item.image) {
      const photo = el("div", "bk-photo");
      const img = document.createElement("img");
      img.alt = item.name;
      img.referrerPolicy = "no-referrer";
      img.loading = "lazy";
      img.addEventListener("error", () => {
        photo.remove();
        syncBookletClip();
      });
      img.src = item.image;
      photo.append(img);
      root.append(photo);
    }

    root.append(el("h3", null, item.name), el("p", "bk-origin", item.origin), el("p", "bk-desc", item.description));

    const facts = el("div", "bk-facts");
    facts.append(
      fact("Served", item.served),
      fact("Serving", `${item.typical_serving_ml} ml`),
      fact("Caffeine", `${item.caffeine_mg_approx} mg`),
      fact("Strength", strengthDots(item.strength_1_10_illustrative))
    );
    root.append(facts);

    root.append(el("h4", null, "Ingredients"));
    const ul = el("ul");
    item.ingredients.forEach((i) => ul.append(el("li", null, i)));
    root.append(ul);

    root.append(el("h4", null, "Method"), el("p", null, item.preparation + "."));
    root.append(el("h4", null, "Tasting notes"), el("p", null, item.flavour_profile + "."));

    const tags = el("div", "bk-tags");
    tags.append(el("span", null, item.contains_milk ? "Contains milk" : "No milk"));
    if (item.contains_alcohol) tags.append(el("span", "warn", "Contains alcohol"));
    root.append(tags);

    const foot = el("div", "bk-foot");
    const ask = el("button", "ask");
    ask.type = "button";
    ask.setAttribute("aria-label", `Learn about the drink, origin and history of ${item.name}`);
    ask.append(el("span", "q", "?"), document.createTextNode("Drink, origin & more"));
    ask.addEventListener("click", () => setView("about", "story"));
    foot.append(ask);
    root.append(foot);
    return root;
  }

  function kvList(rows) {
    const dl = el("dl");
    rows.forEach(([k, v]) => {
      if (v == null || v === "") return;
      dl.append(el("dt", null, k), el("dd", null, Array.isArray(v) ? v.join(", ") : v));
    });
    return dl;
  }

  function aboutView(item) {
    const root = el("div", "bk");
    const isTeaDrink = !suggestBean(item).species;
    root.append(el("h3", null, item.name), el("p", "bk-origin", isTeaDrink ? "Tea, origin & story" : "Bean, origin & story"));

    const seg = el("div", "seg");
    const tabs = [
      ["story", "Story"],
      ["bean", isTeaDrink ? "Tea" : "Bean"],
    ];
    if (!isTeaDrink) tabs.push(["roast", "Roast"]);
    tabs.forEach(([key, label]) => {
      const b = el("button", null, label);
      b.type = "button";
      b.setAttribute("aria-pressed", String(aboutTab === key));
      b.addEventListener("click", () => {
        aboutTab = key;
        renderBooklet(false);
      });
      seg.append(b);
    });
    root.append(seg);

    if (aboutTab === "story") {
      root.append(
        kvList([
          ["Origin", item.origin],
          ["Climate of origin", item.origin_region_climate],
        ]),
        el("h4", null, "History"),
        el("p", "serif", item.history),
        el("p", "note", isTeaDrink
          ? "This is the climate of the place the drink came from. Tea and ingredient details are under the Tea tab."
          : "This is the climate of the place the drink came from. Where the beans grow is under the Bean tab.")
      );
    } else if (aboutTab === "bean") {
      root.append(beanSection(item));
    } else {
      root.append(roastSection());
    }

    const foot = el("div", "bk-foot");
    const back = el("button", "ask back", "Back to recipe");
    back.type = "button";
    back.addEventListener("click", () => setView("recipe"));
    foot.append(back);
    root.append(foot);
    return root;
  }

  function chipRow(labels, selectedIdx, onPick, typicalIdx) {
    const row = el("div", "chips");
    labels.forEach((label, i) => {
      const b = el("button", i === typicalIdx ? "typical" : "", label);
      b.type = "button";
      b.setAttribute("aria-pressed", String(i === selectedIdx));
      b.addEventListener("click", () => onPick(i));
      row.append(b);
    });
    return row;
  }

  function beanSection(item) {
    const frag = document.createDocumentFragment();
    const sug = suggestBean(item);
    if (!sug.species) {
      frag.append(
        el("p", "note", sug.note),
        el("h4", null, "Drink type"),
        el("p", "serif", item.name),
        el("h4", null, "Origin"),
        el("p", "serif", item.origin),
        el("h4", null, "Preparation"),
        el("p", "serif", item.preparation),
        el("h4", null, "Flavour"),
        el("p", "serif", item.flavour_profile),
        el("h4", null, "Caffeine"),
        el("p", "serif", `${item.caffeine_mg_approx}${/\bmg\b/i.test(String(item.caffeine_mg_approx)) ? "" : " mg"} per serving, approximately.`)
      );
      return frag;
    }
    const { species, arabica_cultivars: cultivars } = data.bean_varieties;
    const sugIdx = species.findIndex((s) => s.name === sug.species);

    frag.append(el("p", "note", `Usually made with ${sug.species}. ${sug.note}`));
    frag.append(el("p", "chips-label", "Species (★ typical for this drink)"));
    frag.append(
      chipRow(
        species.map((s) => s.name),
        beanSel.kind === "species" ? beanSel.idx : species.findIndex((s) => s.name === "Arabica"),
        (i) => {
          beanSel = { kind: "species", idx: i };
          renderBooklet(false);
        },
        sugIdx
      )
    );

    const onArabica = beanSel.kind === "cultivar" || species[beanSel.idx].name === "Arabica";
    if (onArabica) {
      frag.append(el("p", "chips-label", "Arabica varieties"));
      frag.append(
        chipRow(
          cultivars.map((c) => c.name),
          beanSel.kind === "cultivar" ? beanSel.idx : -1,
          (i) => {
            beanSel = { kind: "cultivar", idx: i };
            renderBooklet(false);
          }
        )
      );
    }

    if (beanSel.kind === "species") {
      const s = species[beanSel.idx];
      const g = s.growing_climate;
      frag.append(
        el("h4", null, s.name),
        el("p", "serif", s.description),
        kvList([
          ["Scientific name", s.scientific_name],
          ["Native to", s.origin],
          ["Share of world coffee", s.share_of_world_production],
          ["Where it grows", g.climate_type],
          ["Altitude (m)", g.altitude_m],
          ["Temperature (°C)", g.temperature_c],
          ["Rainfall (mm a year)", g.annual_rainfall_mm],
          ["Frost", g.frost_tolerance],
          ["Growing notes", g.notes],
          ["Caffeine (% of bean)", s.caffeine_percent],
          ["The plant", s.plant],
          ["Taste", s.flavour_profile],
          ["Disease resistance", s.disease_resistance],
          ["Main growers", s.main_producing_countries],
        ]),
        el("h4", null, "Its story"),
        el("p", "serif", s.history)
      );
    } else {
      const c = cultivars[beanSel.idx];
      frag.append(
        el("h4", null, c.name),
        kvList([
          ["Species", c.species],
          ["Origin", c.origin],
          ["Type", c.type],
          ["Parentage", c.parentage],
          ["Altitude (m)", c.altitude_m],
          ["Yield", c.yield_level],
          ["Rust resistance", c.rust_resistance],
          ["The plant", c.plant],
          ["Taste", c.flavour_profile],
          ["Main regions", c.main_regions],
          ["Climate", c.growing_climate],
        ]),
        el("h4", null, "Its story"),
        el("p", "serif", c.history)
      );
    }
    return frag;
  }

  function roastSection() {
    const frag = document.createDocumentFragment();
    if (!suggestBean(selectedItem).species) {
      frag.append(
        el("p", "note", `${selectedItem.name} does not use coffee beans or a coffee roast.`),
        el("h4", null, "Tea or base"),
        el("p", "serif", selectedItem.bean),
        el("h4", null, "Preparation"),
        el("p", "serif", selectedItem.preparation),
        el("h4", null, "Serving"),
        el("p", "serif", `${selectedItem.served}; typical serving ${selectedItem.typical_serving_ml} ml.`)
      );
      return frag;
    }
    const roasts = data.roast_levels;
    const r = roasts[roastSel];
    frag.append(el("p", "chips-label", "Roast level"));
    frag.append(
      chipRow(
        roasts.map((x) => x.name),
        roastSel,
        (i) => {
          roastSel = i;
          renderBooklet(false);
        }
      )
    );
    frag.append(
      el("p", "serif", r.description),
      kvList([
        ["Roast temperature (°C)", r.roast_temp_c],
        ["Acidity", r.acidity],
        ["Body", r.body],
        ["Caffeine", r.caffeine_note],
        ["Surface oil", r.surface_oil],
        ["Bean flavour", r.origin_flavour_shown],
      ]),
      el("h4", null, "Its story"),
      el("p", "serif", r.history)
    );
    return frag;
  }
})();