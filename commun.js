"use strict";/* Langue : anglais par défaut, ?lang=fr ou le bouton FR pour le français. Rien n'est enregistré, comme promis dans les conditions. */
const demande = new URLSearchParams(location.search).get("lang");
let langue = demande === "fr" ? "fr" : "en";
/* Lien partagé (?ref=…) : il suit la visite dans l'adresse, jusqu'au paiement. */
const REF = (r => /^[a-z0-9][a-z0-9-]{1,29}$/.test(r) ? r : "")((new URLSearchParams(location.search).get("ref") || "").toLowerCase());
const SUITE = (REF ? "&ref=" + REF : "") + (window.DUSTFX_CHOIX || "");
const ACCUEIL = location.protocol === "file:" ? "index.html" : "./";
const boutonLangue = document.getElementById("locale");
const apresTraduction = [];
function traduire() {
  document.documentElement.lang = langue;
  document.querySelectorAll("[data-fr][data-en]").forEach(n => { n.textContent = n.dataset[langue]; });
  document.querySelectorAll("[data-aria-fr]").forEach(n => { n.setAttribute("aria-label", langue === "fr" ? n.dataset.ariaFr : n.dataset.ariaEn); });
  document.querySelectorAll("[data-conditions]").forEach(a => { a.href = "conditions.html?lang=" + langue + SUITE; });
  document.querySelectorAll('a[href^="atelier.html"]').forEach(a => { a.href = "atelier.html?lang=" + langue + SUITE; });
  document.querySelectorAll("[data-retour]").forEach(a => { a.href = ACCUEIL + "?lang=" + langue + SUITE + a.dataset.retour; });
  boutonLangue.textContent = langue === "en" ? "FR" : "EN";
  boutonLangue.setAttribute("aria-label", langue === "en" ? "Lire en français" : "Read in English");
  apresTraduction.forEach(f => f());
}
boutonLangue.hidden = false;
if (REF) document.querySelectorAll("form.souscrire, #secours").forEach(f => { const c = document.createElement("input"); c.type = "hidden"; c.name = "ref"; c.value = REF; f.append(c); });
{ const lien = (window.DATAKY_SHOP || {}).discord || ""; if (/^https:\/\/discord\.gg\/[A-Za-z0-9-]+$/.test(lien)) document.querySelectorAll("[data-discord]").forEach(a => { a.href = lien; }); }
boutonLangue.addEventListener("click", () => {
  langue = langue === "fr" ? "en" : "fr";
  try { const u = new URL(location.href); u.searchParams.set("lang", langue); history.replaceState(null, "", u); } catch {}
  traduire();
});
const menu = document.querySelector(".menu");
document.addEventListener("click", e => { if (menu.open && (!menu.contains(e.target) || e.target.closest(".menu nav a"))) menu.open = false; });
document.addEventListener("keydown", e => { if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); } });
const calme = matchMedia("(prefers-reduced-motion: reduce)");
const tete = document.querySelector(".tete"), coller = () => tete.classList.toggle("colle", scrollY > 24);
addEventListener("scroll", coller, { passive: true }); coller();

