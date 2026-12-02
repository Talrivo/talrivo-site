const filters = {
  all: { label: "All Products", kinds: ["wireless", "wired", "bluetooth", "tws"] },
  headsets: { label: "Headsets", kinds: ["wireless", "wired", "bluetooth"] },
  wireless: { label: "Wireless Gaming Headsets", kinds: ["wireless"] },
  wired: { label: "Wired Gaming Headsets", kinds: ["wired"] },
  bluetooth: { label: "Bluetooth Headphones", kinds: ["bluetooth"] },
  tws: { label: "TWS Earbuds", kinds: ["tws"] },
  "tws-anc": { label: "Noise Cancelling Earbuds", kinds: ["tws"], feature: "anc" },
  "tws-basic": { label: "Standard Wireless Earbuds", kinds: ["tws"], feature: "standard" },
  "tws-confirm": { label: "ANC to Confirm", kinds: ["tws"], feature: "confirm" },
  bone: { label: "Bone Conduction", kinds: ["tws"], feature: "bone" }
};
const cards = [...document.querySelectorAll(".range-item")];
const links = [...document.querySelectorAll("[data-filter]")];
function updateProducts() {
  const filter = filters[location.hash.slice(1)] || filters.all;
  let count = 0;
  for (const card of cards) {
    const visible = filter.kinds.includes(card.dataset.kind) && (!filter.feature || (card.dataset.features || "").split(" ").includes(filter.feature));
    card.hidden = !visible;
    if (visible) count++;
  }
  document.querySelector("#range-heading").textContent = filter.label;
  document.querySelector("#range-count").textContent = count + (count === 1 ? " product" : " products");
  document.querySelector(".catalogue-intro").textContent = filter.feature === "anc" ? "ANC is listed for these earbuds. Confirm the version when requesting a sample." : filter.feature === "standard" ? "Explore standard wireless earbuds for everyday listening. ANC availability varies or is unconfirmed for some models; please check the version before ordering." : filter.feature === "confirm" ? "Ask us to confirm whether these earbuds have active noise cancellation." : "Choose a product type and compare the photos. Ask us to confirm the version and sample details.";
  for (const link of links) {
    if (filters[link.dataset.filter] === filter) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}
window.addEventListener("hashchange", updateProducts);
updateProducts();
