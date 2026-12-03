// The recipe booklet beside the board: owns which drink is selected and which page is showing.
(() => {
  let overlay, booklet, page;
  let selectedItem = null;
  let selectedBtn = null;

  // what the booklet is showing; the about-sections read and update this
  const state = {
    view: "recipe",       // "recipe" | "about"
    aboutTab: "story",    // "story" | "bean" | "roast"
    beanSel: { kind: "species", idx: 0 },
    roastSel: 1,
  };

  // paper clip shows while the photo is visible and the page is not scrolled
  function syncClip() {
    booklet.classList.toggle("has-photo", Boolean(page.querySelector(".bk-photo")));
    booklet.classList.toggle("is-scrolled", page.scrollTop > 12);
  }

  function render(animate) {
    const data = Cafe.menu.data.get();
    const keep = page.scrollTop;
    const content =
      state.view === "recipe"
        ? Cafe.menu.recipeView(selectedItem, {
            onAbout: () => setView("about", "story"),
            onPhotoFailed: syncClip,
          })
        : Cafe.menu.aboutView(
            { data, item: selectedItem, state, rerender: () => render(false) },
            { onBack: () => setView("recipe") }
          );
    page.replaceChildren(content);
    page.scrollTop = animate ? 0 : keep;
    syncClip();
    if (animate) {
      page.classList.remove("turn");
      void page.offsetWidth;
      page.classList.add("turn");
    }
  }

  function setView(view, tab) {
    state.view = view;
    if (tab) state.aboutTab = tab;
    render(true);
  }

  function open(item, btn) {
    const data = Cafe.menu.data.get();
    if (selectedBtn) selectedBtn.setAttribute("aria-pressed", "false");
    selectedItem = item;
    selectedBtn = btn;
    btn.setAttribute("aria-pressed", "true");

    const bean = Cafe.menu.suggestBean(item, data);
    state.view = "recipe";
    state.aboutTab = "story";
    state.beanSel = { kind: "species", idx: Math.max(0, data.bean_varieties.species.findIndex((s) => s.name === bean.species)) };
    state.roastSel = 1;

    render(true);
    overlay.classList.add("book-open");
  }

  function close() {
    overlay.classList.remove("book-open");
    if (selectedBtn) selectedBtn.setAttribute("aria-pressed", "false");
    const back = selectedBtn;
    selectedItem = null;
    selectedBtn = null;
    if (back && overlay.classList.contains("open")) back.focus({ preventScroll: true });
  }

  // the board rebuilds its buttons on resize; these keep the selection pointing at the right one
  const isSelected = (item) => item === selectedItem;
  const attachButton = (btn) => (selectedBtn = btn);
  const isOpen = () => overlay.classList.contains("book-open");

  function init(overlayEl) {
    overlay = overlayEl;
    booklet = overlay.querySelector(".booklet");
    page = overlay.querySelector(".booklet-page");
    page.addEventListener("scroll", syncClip, { passive: true });
    overlay.querySelector(".booklet-close").addEventListener("click", close);
  }

  Cafe.menu.booklet = { init, open, close, isOpen, isSelected, attachButton };
})();
