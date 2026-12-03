// Menu data: loads coffee.json once and shares it with the other menu modules.
(() => {
  let data = null;
  let loading = null;

  function load() {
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

  Cafe.menu = Cafe.menu || {};
  Cafe.menu.data = { load, get: () => data };

  // menu categories shown as tabs on the board, in order
  Cafe.menu.CATEGORIES = [
    { key: "hot_coffees", label: "Hot Coffees" },
    { key: "cold_coffees", label: "Cold Coffees" },
    { key: "flavoured_coffees", label: "Flavoured Coffees" },
    { key: "tea_lattes", label: "Tea Lattes" },
    { key: "iced_teas", label: "Iced Teas" },
    { key: "dessert_coffees", label: "Dessert Coffees" },
  ];
})();
