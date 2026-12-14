const filters = {
  all: { label: "All Products", kinds: ["wireless", "wired", "bluetooth", "tws"] },
  headsets: { label: "Headsets", kinds: ["wireless", "wired", "bluetooth"] },
  wireless: { intro: "Compare USB receivers, Bluetooth options, microphones and charging docks.", label: "Wireless Gaming Headsets", kinds: ["wireless"] },
  wired: { intro: "Compare rotating and detachable microphones. Check which plug carries audio before ordering.", label: "Wired Gaming Headsets", kinds: ["wired"] },
  bluetooth: { intro: "Compare rotating earcups, active noise cancellation and Bluetooth versions.", label: "Bluetooth Headphones", kinds: ["bluetooth"] },
  tws: { intro: "Compare in-ear and open-ear designs. Battery figures marked “case” refer to the charging case.", label: "TWS Earbuds", kinds: ["tws"] }
};
const cards = [...document.querySelectorAll(".range-item")];
const links = [...document.querySelectorAll("[data-filter]")];
function updateProducts() {
  const requested = location.hash.slice(1);
  const oldTwsFilters = ["tws-anc", "tws-basic", "tws-confirm", "bone"];
  const filter = oldTwsFilters.includes(requested) ? filters.tws : (Object.hasOwn(filters, requested) ? filters[requested] : filters.all);
  let count = 0;
  for (const card of cards) {
    const visible = filter.kinds.includes(card.dataset.kind) && (!filter.feature || (card.dataset.features || "").split(" ").includes(filter.feature));
    card.hidden = !visible;
    if (visible) count++;
  }
  document.querySelector("#range-heading").textContent = filter.label;
  document.querySelector("#range-count").textContent = count + (count === 1 ? " product" : " products");
  document.querySelector(".catalogue-intro").textContent = filter.intro || "Choose a product type to compare features and request a sample.";
  for (const link of links) {
    if (filters[link.dataset.filter] === filter) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("hashchange", updateProducts);
updateProducts();
