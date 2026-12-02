const filters = {
  all: { label: "All Products", kinds: ["wireless", "wired", "bluetooth", "tws"] },
  headsets: { label: "Headsets", kinds: ["wireless", "wired", "bluetooth"] },
  wireless: { label: "Wireless Gaming Headsets", kinds: ["wireless"] },
  wired: { label: "Wired Gaming Headsets", kinds: ["wired"] },
  bluetooth: { label: "Bluetooth Headphones", kinds: ["bluetooth"] },
  tws: { label: "TWS Earbuds", kinds: ["tws"] }
};
const cards = [...document.querySelectorAll(".range-item")];
const links = [...document.querySelectorAll("[data-filter]")];
function updateProducts() {
  const filter = filters[location.hash.slice(1)] || filters.all;
  let count = 0;
  for (const card of cards) {
    const visible = filter.kinds.includes(card.dataset.kind);
    card.hidden = !visible;
    if (visible) count++;
  }
  document.querySelector("#range-heading").textContent = filter.label;
  document.querySelector("#range-count").textContent = count + " products";
  for (const link of links) {
    if (filters[link.dataset.filter] === filter) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("hashchange", updateProducts);
updateProducts();
