"use strict";
// Effects gallery: category tabs pick a list, a list item plays in the single player.
// Without JavaScript the items stay plain links to the clips.
(() => {
  const video = document.getElementById("fx-video");
  const player = document.getElementById("fx-player");
  if (!video || !player) return;
  const tabs = [...document.querySelectorAll(".fx-tab")];
  const items = [...document.querySelectorAll(".fx-item")];
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Copy both languages so the FR/EN button keeps translating the caption.
  function copyText(from, to) {
    to.dataset.fr = from.dataset.fr;
    to.dataset.en = from.dataset.en;
    to.textContent = from.dataset[document.documentElement.lang === "fr" ? "fr" : "en"];
  }

  function show(item) {
    if (item.getAttribute("aria-current") === "true") return;
    items.forEach(other => other.removeAttribute("aria-current"));
    item.setAttribute("aria-current", "true");
    const [name, description] = item.querySelector(".fx-text").children;
    copyText(name, document.getElementById("fx-name"));
    copyText(description, document.getElementById("fx-desc"));
    player.style.setProperty("--accent", item.style.getPropertyValue("--accent"));
    video.poster = item.querySelector("img").getAttribute("src");
    video.src = item.getAttribute("href");
    if (!reduce) video.play().catch(() => {});
  }

  function open(tab) {
    tabs.forEach(other => {
      const selected = other === tab;
      other.setAttribute("aria-selected", String(selected));
      other.tabIndex = selected ? 0 : -1;
      document.getElementById(other.getAttribute("aria-controls")).hidden = !selected;
    });
    const list = document.getElementById(tab.getAttribute("aria-controls"));
    list.querySelectorAll("img").forEach(image => { image.loading = "eager"; });
    show(list.querySelector(".fx-item"));
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => open(tab));
    tab.addEventListener("keydown", event => {
      const step = {ArrowRight: 1, ArrowLeft: -1}[event.key];
      if (!step) return;
      event.preventDefault();
      const next = tabs[(index + step + tabs.length) % tabs.length];
      next.focus();
      open(next);
    });
  });
  items.forEach(item => item.addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    show(item);
    // On a phone the player sits above the list: bring it back into view.
    if (player.getBoundingClientRect().top < 0) player.scrollIntoView({block: "center", behavior: reduce ? "auto" : "smooth"});
  }));
})();
