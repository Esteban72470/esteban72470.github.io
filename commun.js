"use strict";/* Langue : anglais par défaut, ?lang=fr ou le bouton FR pour le français. Rien n'est enregistré sans accord, comme promis dans les conditions. */
const demande = new URLSearchParams(location.search).get("lang");
let langue = demande === "fr" ? "fr" : "en";
/* Lien partagé (?ref=…) : il suit la visite dans l'adresse, jusqu'au paiement. Il n'est gardé 30 jours dans le navigateur
   que si la personne dit oui : voir proposerMemoire plus bas et la partie Vie privée des conditions. */
const MEMOIRE = "dustfx-lien", codeLien = r => /^[a-z0-9][a-z0-9-]{1,29}$/.test(r) ? r : "";
const LIEN_ADRESSE = codeLien((new URLSearchParams(location.search).get("ref") || "").toLowerCase());
const LIEN_GARDE = (() => {
  try {
    const m = JSON.parse(localStorage.getItem(MEMOIRE));
    if (m && m.fin > Date.now() && m.fin < Date.now() + 31 * 864e5) return codeLien(String(m.code));
    localStorage.removeItem(MEMOIRE);
  } catch {}
  return "";
})();
const REF = LIEN_ADRESSE || LIEN_GARDE;
const SUITE = (LIEN_ADRESSE ? "&ref=" + LIEN_ADRESSE : "") + (window.DUSTFX_CHOIX || "");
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
/* Demandé une fois, à l'arrivée sur le site par le lien : pas en passant d'une page à l'autre, ni si le navigateur refuse le suivi. */
(function proposerMemoire() {
  let interne = false;
  try { interne = new URL(document.referrer).host === location.host; } catch {}
  if (!LIEN_ADRESSE || LIEN_ADRESSE === LIEN_GARDE || interne || navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;
  const boite = document.createElement("section"), texte = document.createElement("p"), choix = document.createElement("div");
  boite.className = "memoire"; boite.dataset.ariaFr = "Lien partagé"; boite.dataset.ariaEn = "Shared link";
  texte.dataset.fr = "Tu viens d’un lien partagé. Le retenir 30 jours sur cet appareil, pour que la personne touche sa part si tu achètes plus tard ?";
  texte.dataset.en = "You came through a shared link. Remember it for 30 days on this device, so the person gets their share if you buy later?";
  [["Retenir le lien", "Remember it", true], ["Non merci", "No thanks", false]].forEach(([fr, en, oui]) => {
    const b = document.createElement("button"); b.type = "button"; b.className = "bouton gris petit"; b.dataset.fr = fr; b.dataset.en = en;
    b.addEventListener("click", () => {
      if (oui) try { localStorage.setItem(MEMOIRE, JSON.stringify({ code: LIEN_ADRESSE, fin: Date.now() + 30 * 864e5 })); } catch {}
      boite.remove();
    });
    choix.append(b);
  });
  boite.append(texte, choix); document.body.append(boite);
})();
const menu = document.querySelector(".menu");
document.addEventListener("click", e => { if (menu.open && (!menu.contains(e.target) || e.target.closest(".menu nav a"))) menu.open = false; });
document.addEventListener("keydown", e => { if (e.key === "Escape" && menu.open) { menu.open = false; menu.querySelector("summary").focus(); } });
const calme = matchMedia("(prefers-reduced-motion: reduce)");
const tete = document.querySelector(".tete"), coller = () => tete.classList.toggle("colle", scrollY > 24);
addEventListener("scroll", coller, { passive: true }); coller();

