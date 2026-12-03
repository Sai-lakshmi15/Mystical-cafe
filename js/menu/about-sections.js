// The three tabs of booklet page 2: Story, Bean (or Tea), Roast.
// Each takes a `ctx`: { data, item, state: { aboutTab, beanSel, roastSel }, rerender() }
(() => {
  const { el } = Cafe;

  function kvList(rows) {
    const dl = el("dl");
    rows.forEach(([k, v]) => {
      if (v == null || v === "") return;
      dl.append(el("dt", null, k), el("dd", null, Array.isArray(v) ? v.join(", ") : v));
    });
    return dl;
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

  // ---------- Story ----------
  function storySection(ctx, isTeaDrink) {
    const { item } = ctx;
    const frag = document.createDocumentFragment();
    frag.append(
      kvList([
        ["Origin", item.origin],
        ["Climate of origin", item.origin_region_climate],
      ]),
      el("h4", null, "History"),
      el("p", "serif", item.history),
      el(
        "p",
        "note",
        isTeaDrink
          ? "This is the climate of the place the drink came from. Tea and ingredient details are under the Tea tab."
          : "This is the climate of the place the drink came from. Where the beans grow is under the Bean tab."
      )
    );
    return frag;
  }

  // ---------- Bean / Tea ----------
  function teaSection(item, note) {
    const frag = document.createDocumentFragment();
    frag.append(
      el("p", "note", note),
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

  function speciesDetails(s) {
    const g = s.growing_climate;
    return [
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
      el("p", "serif", s.history),
    ];
  }

  function cultivarDetails(c) {
    return [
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
      el("p", "serif", c.history),
    ];
  }

  function beanSection(ctx) {
    const { data, item, state, rerender } = ctx;
    const sug = Cafe.menu.suggestBean(item, data);
    if (!sug.species) return teaSection(item, sug.note);

    const frag = document.createDocumentFragment();
    const { species, arabica_cultivars: cultivars } = data.bean_varieties;
    const sugIdx = species.findIndex((s) => s.name === sug.species);
    const bean = state.beanSel;

    frag.append(el("p", "note", `Usually made with ${sug.species}. ${sug.note}`));
    frag.append(el("p", "chips-label", "Species (★ typical for this drink)"));
    frag.append(
      chipRow(
        species.map((s) => s.name),
        bean.kind === "species" ? bean.idx : species.findIndex((s) => s.name === "Arabica"),
        (i) => {
          state.beanSel = { kind: "species", idx: i };
          rerender();
        },
        sugIdx
      )
    );

    const onArabica = bean.kind === "cultivar" || species[bean.idx].name === "Arabica";
    if (onArabica) {
      frag.append(el("p", "chips-label", "Arabica varieties"));
      frag.append(
        chipRow(
          cultivars.map((c) => c.name),
          bean.kind === "cultivar" ? bean.idx : -1,
          (i) => {
            state.beanSel = { kind: "cultivar", idx: i };
            rerender();
          }
        )
      );
    }

    frag.append(...(bean.kind === "species" ? speciesDetails(species[bean.idx]) : cultivarDetails(cultivars[bean.idx])));
    return frag;
  }

  // ---------- Roast ----------
  function roastSection(ctx) {
    const { data, item, state, rerender } = ctx;
    const frag = document.createDocumentFragment();
    if (!Cafe.menu.suggestBean(item, data).species) {
      frag.append(
        el("p", "note", `${item.name} does not use coffee beans or a coffee roast.`),
        el("h4", null, "Tea or base"),
        el("p", "serif", item.bean),
        el("h4", null, "Preparation"),
        el("p", "serif", item.preparation),
        el("h4", null, "Serving"),
        el("p", "serif", `${item.served}; typical serving ${item.typical_serving_ml} ml.`)
      );
      return frag;
    }

    const roasts = data.roast_levels;
    const r = roasts[state.roastSel];
    frag.append(el("p", "chips-label", "Roast level"));
    frag.append(
      chipRow(
        roasts.map((x) => x.name),
        state.roastSel,
        (i) => {
          state.roastSel = i;
          rerender();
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

  Cafe.menu.aboutSections = { storySection, beanSection, roastSection };
})();
