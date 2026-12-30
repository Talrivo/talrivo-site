(() => {
  const gallery = document.querySelector(".audio-gallery");
  if (!gallery) return;
  const photo = gallery.querySelector(".audio-photo img");
  const views = Array.from(gallery.querySelectorAll(".audio-views a"));
  const firstSet = photo.srcset;
  views.forEach((view, index) => {
    view.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey || event.button !== 0) return;
      event.preventDefault();
      if (view.getAttribute("aria-current") === "true") return;
      views.forEach(item => item.removeAttribute("aria-current"));
      view.setAttribute("aria-current", "true");
      photo.srcset = index === 0 ? firstSet : "";
      photo.src = view.href;
      photo.alt = view.getAttribute("aria-label");
      gallery.querySelector("[data-view]").textContent = view.title;
      gallery.querySelector("[data-count]").textContent = (index + 1) + " / " + views.length;
    });
  });
})();
