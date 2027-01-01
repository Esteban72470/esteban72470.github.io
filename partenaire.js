"use strict";
/* Page privée d'un partenaire. Le secret est après le # : le navigateur ne l'envoie jamais dans une adresse, seulement ici au serveur. */
const API = "https://dataky-fx-commercial.onrender.com";
const el = id => document.getElementById(id), dire = (fr, en) => langue === "fr" ? fr : en;
const argent = c => new Intl.NumberFormat(langue, { style: "currency", currency: "USD" }).format(c / 100);
const ETATS = { owed: ["À verser", "To be paid"], settled: ["Versé", "Paid"], revoked: ["Annulé", "Cancelled"], counted: ["Compté", "Counted"] };
let donnees = null, erreur = "", copie = false;
function afficher() {
  document.title = dire("Page partenaire", "Partner page") + " | DustFX";
  el("copier").textContent = copie ? dire("Copié", "Copied") : dire("Copier", "Copy");
  el("contenu-partenaire").hidden = !donnees;
  if (!donnees) {
    el("etat").textContent = erreur === "inconnu" ? dire("Cette adresse ne marche pas ou plus. Demande la nouvelle à DustFX.", "This address does not work, or no longer does. Ask DustFX for the new one.")
      : erreur ? dire("Les chiffres ne sont pas disponibles pour l’instant. Recharge la page dans une minute.", "The numbers are not available right now. Reload the page in a minute.")
      : dire("Chargement… La première fois, cela peut prendre une minute.", "Loading… The first time, this can take a minute.");
    return;
  }
  const d = donnees, n = d.payments;
  el("etat").textContent = d.active
    ? (n === 1 ? dire(`${d.name}, tu touches ${d.percent} % du premier paiement de chaque client venu par ton lien.`, `${d.name}, you get ${d.percent}% of the first payment of each customer who comes through your link.`)
      : dire(`${d.name}, tu touches ${d.percent} % des ${n} premiers paiements de chaque client venu par ton lien.`, `${d.name}, you get ${d.percent}% of the first ${n} payments of each customer who comes through your link.`))
    : dire("Ce lien est désactivé : les nouveaux achats ne sont plus comptés.", "This link is turned off: new purchases are no longer counted.");
  el("lien").value = d.url;
  ["owed", "settled"].forEach(k => { el(k).textContent = argent(d[k]); });
  ["visitors", "sales", "renewals"].forEach(k => { el(k).textContent = d[k].toLocaleString(langue); });
  const rangs = d.list.map(v => [new Date(v.created * 1000).toLocaleDateString(langue, { dateStyle: "medium" }), v.renewal ? dire("Renouvellement", "Renewal") : dire("Nouveau client", "New customer"),
    argent(v.amount), argent(v.share), (ETATS[v.state] || ["", ""])[langue === "fr" ? 0 : 1]]);
  el("ventes").replaceChildren(...(rangs.length ? rangs : [[dire("Aucune vente pour l’instant.", "No sales yet.")]]).map(r => {
    const tr = document.createElement("tr");
    r.forEach(x => { const td = document.createElement("td"); td.textContent = x; if (r.length === 1) td.colSpan = 5; tr.append(td); });
    return tr;
  }));
}
el("copier").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText(el("lien").value); copie = true; afficher(); setTimeout(() => { copie = false; afficher(); }, 2000); } catch { el("lien").select(); }
});
async function charger() {
  const jeton = location.hash.slice(1);
  donnees = null; erreur = /^[\w-]{43}$/.test(jeton) ? "" : "inconnu"; afficher();
  if (erreur) return;
  try {
    const r = await fetch(API + "/shop/partner", { method: "POST", credentials: "omit", headers: { "Content-Type": "text/plain" }, body: jeton, signal: AbortSignal.timeout(90000) });
    if (r.ok) donnees = await r.json(); else erreur = r.status === 404 ? "inconnu" : "panne";
  } catch { erreur = "panne"; }
  afficher();
}
addEventListener("hashchange", charger);
apresTraduction.push(afficher);
traduire();
charger();
