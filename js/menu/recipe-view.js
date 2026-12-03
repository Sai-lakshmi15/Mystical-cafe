// Booklet page 1: the recipe (photo, description, quick facts, ingredients, method, tasting notes).
(() => {
  const { el } = Cafe;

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

  function photoBlock(item, onPhotoFailed) {
    const photo = el("div", "bk-photo");
    const img = document.createElement("img");
    img.alt = item.name;
    img.referrerPolicy = "no-referrer";
    img.loading = "lazy";
    img.addEventListener("error", () => {
      photo.remove();
      onPhotoFailed();
    });
    img.src = item.image;
    photo.append(img);
    return photo;
  }

  function factsBlock(item) {
    const facts = el("div", "bk-facts");
    facts.append(
      fact("Served", item.served),
      fact("Serving", `${item.typical_serving_ml} ml`),
      fact("Caffeine", `${item.caffeine_mg_approx} mg`),
      fact("Strength", strengthDots(item.strength_1_10_illustrative))
    );
    return facts;
  }

  function tagsBlock(item) {
    const tags = el("div", "bk-tags");
    tags.append(el("span", null, item.contains_milk ? "Contains milk" : "No milk"));
    if (item.contains_alcohol) tags.append(el("span", "warn", "Contains alcohol"));
    return tags;
  }

  function footer(item, onAbout) {
    const foot = el("div", "bk-foot");
    const ask = el("button", "ask");
    ask.type = "button";
    ask.setAttribute("aria-label", `Learn about the drink, origin and history of ${item.name}`);
    ask.append(el("span", "q", "?"), document.createTextNode("Drink, origin & more"));
    ask.addEventListener("click", onAbout);
    foot.append(ask);
    return foot;
  }

  // callbacks: { onAbout(), onPhotoFailed() }
  function recipeView(item, callbacks) {
    const root = el("div", "bk");

    if (item.image) root.append(photoBlock(item, callbacks.onPhotoFailed));

    root.append(el("h3", null, item.name), el("p", "bk-origin", item.origin), el("p", "bk-desc", item.description));
    root.append(factsBlock(item));

    root.append(el("h4", null, "Ingredients"));
    const ul = el("ul");
    item.ingredients.forEach((i) => ul.append(el("li", null, i)));
    root.append(ul);

    root.append(el("h4", null, "Method"), el("p", null, item.preparation + "."));
    root.append(el("h4", null, "Tasting notes"), el("p", null, item.flavour_profile + "."));

    root.append(tagsBlock(item), footer(item, callbacks.onAbout));
    return root;
  }

  Cafe.menu.recipeView = recipeView;
})();
