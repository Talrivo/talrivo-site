// Keep every comparison contact route in sync with the native GET form.
const shortlistForm = document.querySelector("#sample-shortlist");
const contactRoutes = [...document.querySelectorAll('a[href*="inquiry=compare"], a[href^="https://wa.me/"], a[href^="mailto:"]')]
  .map(link => ({ link, original: link.getAttribute("href") }));

function syncShortlist() {
  const models = new FormData(shortlistForm).getAll("models");
  const names = models.join(", ").toUpperCase();
  for (const { link, original } of contactRoutes) {
    if (!models.length) {
      link.setAttribute("href", original);
      continue;
    }
    const url = new URL(original, document.baseURI);
    if (url.protocol === "mailto:") {
      link.href = "mailto:sales@talrivo.com?subject=" + encodeURIComponent("Wireless headset comparison: " + names);
    } else if (url.hostname === "wa.me") {
      url.searchParams.set("text", "Hello TALRIVO, I am comparing these wireless gaming headsets: " + names + ". Could you help me choose a sample?");
      link.href = url.href;
    } else {
      url.searchParams.set("reference", "model-shortlist");
      for (const model of models) url.searchParams.append("models", model);
      link.href = url.href;
    }
  }
}
shortlistForm.addEventListener("change", syncShortlist);
shortlistForm.addEventListener("reset", () => setTimeout(syncShortlist, 0));
window.addEventListener("pageshow", syncShortlist);
