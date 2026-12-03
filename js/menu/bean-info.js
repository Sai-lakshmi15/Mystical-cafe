// Which bean is this drink usually made from? (best-known tradition, not a guarantee)
// Returns { species, note }; species is null for tea / non-coffee drinks.
(() => {
  function suggestBean(item, data) {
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

  Cafe.menu.suggestBean = suggestBean;
})();
