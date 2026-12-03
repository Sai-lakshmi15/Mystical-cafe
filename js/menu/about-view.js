// Booklet page 2: "Drink, origin & more", with Story / Bean (or Tea) / Roast tabs.
(() => {
  const { el } = Cafe;

  // ctx: { data, item, state, rerender() }   callbacks: { onBack() }
  function aboutView(ctx, callbacks) {
    const { data, item, state, rerender } = ctx;
    const root = el("div", "bk");
    const isTeaDrink = !Cafe.menu.suggestBean(item, data).species;
    root.append(el("h3", null, item.name), el("p", "bk-origin", isTeaDrink ? "Tea, origin & story" : "Bean, origin & story"));

    // segmented tab control
    const seg = el("div", "seg");
    const tabs = [
      ["story", "Story"],
      ["bean", isTeaDrink ? "Tea" : "Bean"],
    ];
    if (!isTeaDrink) tabs.push(["roast", "Roast"]);
    tabs.forEach(([key, label]) => {
      const b = el("button", null, label);
      b.type = "button";
      b.setAttribute("aria-pressed", String(state.aboutTab === key));
      b.addEventListener("click", () => {
        state.aboutTab = key;
        rerender();
      });
      seg.append(b);
    });
    root.append(seg);

    const sections = Cafe.menu.aboutSections;
    if (state.aboutTab === "story") root.append(sections.storySection(ctx, isTeaDrink));
    else if (state.aboutTab === "bean") root.append(sections.beanSection(ctx));
    else root.append(sections.roastSection(ctx));

    const foot = el("div", "bk-foot");
    const back = el("button", "ask back", "Back to recipe");
    back.type = "button";
    back.addEventListener("click", callbacks.onBack);
    foot.append(back);
    root.append(foot);
    return root;
  }

  Cafe.menu.aboutView = aboutView;
})();
