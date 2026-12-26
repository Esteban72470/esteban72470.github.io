"use strict";
const $ = id => document.getElementById(id);

/* ---------- Galerie : les 25 effets ---------- */
const MEDIA = "assets/";
const CATS = [["Slashs", "Slashes"], ["Cinématiques", "Cinematics"], ["Explosions", "Explosions"], ["Pouvoirs et gameplay", "Powers and gameplay"]];
const EFFETS = [
  [0, "showcase/shanks-slashes", "Shanks Slashes", "Shanks Slashes", "Coups de sabre rouges et noirs", "Red and black saber strikes"],
  [0, "limbo-slash", "Limbo Slash", "Limbo Slash", "Enchaînement de trois coups verts et noirs, d’après un VFX de L1mboVFX", "Three-hit green and black combo, after a VFX by L1mboVFX"],
  [0, "sakura-slash", "Sakura Slash", "Sakura Slash", "Coup d’épée et pétales de cerisier", "Sword slash with cherry petals"],
  [0, "crimson-slash", "Crimson Slash", "Crimson Slash", "Croissant d’énergie et impact sur le mannequin", "Energy crescent and hit on the dummy"],
  [1, "showcase/lune-de-cristal", "Lune de cristal", "Crystal Moon", "Cinématique de 13 s : la lune descend, se fissure et éclate en cristaux géants", "13-second cinematic: the moon comes down, cracks and bursts into giant crystals"],
  [1, "showcase/nova-carmine", "Nova Carmine", "Nova Carmine", "Cinématique de 8 s : tir, impact frames et portail, 385 objets", "8-second cinematic: shot, impact frames and portal, 385 objects"],
  [1, "showcase/dernier-soleil", "Dernier Soleil", "Last Sun", "Un soleil naît, s’effondre en trou noir, puis explose", "A sun is born, collapses into a black hole, then explodes"],
  [1, "showcase/haymaker", "Haymaker", "Haymaker", "Coup chargé vu sous trois angles, d’après un VFX de fadewhizz", "Charged punch from three angles, after a VFX by fadewhizz"],
  [1, "showcase/croc-orage", "Croc d’Orage", "Storm Fang", "Saut, foudre verte et pics de pierre", "Leap, green lightning and stone spikes"],
  [1, "enuma-elish", "Enuma Elish", "Enuma Elish", "Cinématique de 28 s : 399 objets, coupes de caméra, impact frames", "28-second cinematic: 399 objects, camera cuts, impact frames"],
  [1, "lanza-del-relampago", "Lanza del Relámpago", "Lanza del Relámpago", "Effet de 14 s : lancer, colonne de foudre et déflagration, d’après un VFX de VoxyDev", "14-second effect: throw, lightning pillar and final blast, after a VFX by VoxyDev"],
  [1, "sillage-vortex", "Sillage", "Sillage", "Effet de 20 s : orbes, flash et vortex bleu", "20-second effect: orbs, flash and a blue vortex"],
  [1, "astra-divina", "Astra Divina", "Astra Divina", "Invocation divine, faite avec l’atelier", "Divine summon, built with the workshop"],
  [2, "showcase/meteore-volcanique", "Météore volcanique", "Volcanic Meteor", "Une boule de magma s’écrase et explose, avec les surfaces animées", "A magma ball crashes and explodes, made with animated surfaces"],
  [2, "showcase/coup-de-marteau", "Coup de marteau", "Hammer Slam", "Un marteau géant casse le sol", "A giant hammer shatters the ground"],
  [2, "explosion-v2", "Explosion", "Explosion", "Style anime, faite entièrement dans l’atelier", "Anime style, built entirely in the workshop"],
  [2, "crimson-slam", "Slam cramoisi", "Crimson slam", "Impacts en chaîne, fissures et rayons", "Chained impacts, ground cracks and beams"],
  [3, "collection/ion", "Ion", "Ion", "Aura électrique", "Electric aura"],
  [3, "collection/impulse", "Impulse", "Impulse", "Projectile et impact", "Projectile and impact"],
  [3, "collection/givre", "Givre", "Givre", "Cristaux de glace", "Ice crystals"],
  [3, "collection/fulgur", "Fulgur", "Fulgur", "Foudre ramifiée", "Forked lightning"],
  [3, "collection/impact", "Impact", "Impact", "Impact de coup", "Hit impact"],
  [3, "collection/sillage", "Sillage", "Sillage", "Dash et traînées", "Dash and trails"],
  [3, "collection/essor", "Essor", "Essor", "Soin", "Heal"],
  [3, "collection/prime", "Prime", "Prime", "Collecte de pièce", "Coin pickup"]
].map(([cat, f, nfr, nen, dfr, den]) => ({ cat, video: MEDIA + f + ".mp4", image: MEDIA + f + ".jpg", nom: { fr: nfr, en: nen }, desc: { fr: dfr, en: den } }));
const video = $("fx-video"), liste = $("fx-liste");
let effet = EFFETS.findIndex(e => e.video.includes("shanks-slashes")), visible = false, enPause = calme.matches, charge = -1;
liste.innerHTML = EFFETS.map((e, i) => `<li data-cat="${e.cat}"><a href="${e.video}" data-i="${i}"><img src="${e.image}" width="320" height="180" alt="" loading="lazy"><span><strong></strong><span></span></span></a></li>`).join("");
$("fx-tabs").innerHTML = CATS.map((c, i) => `<button type="button" data-cat="${i}"></button>`).join("");
function lancer() {
  if (charge !== effet) { charge = effet; video.src = EFFETS[effet].video; }
  if (visible && !enPause) video.play().catch(() => {}); else video.pause();
  $("fx-pause").querySelector("path").setAttribute("d", enPause ? "M6 4l10 6-10 6z" : "M5 4h3.500v12H5zM11.500 4H15v12h-3.500z");
}
function legender() {
  const e = EFFETS[effet];
  $("fx-name").textContent = e.nom[langue]; $("fx-desc").textContent = e.desc[langue];
  liste.querySelectorAll("a").forEach((a, i) => { const [n, d] = a.lastElementChild.children; n.textContent = EFFETS[i].nom[langue]; d.textContent = EFFETS[i].desc[langue]; i === effet ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current"); a.parentElement.hidden = EFFETS[i].cat !== e.cat; });
  $("fx-tabs").querySelectorAll("button").forEach((b, i) => { b.textContent = CATS[i][langue === "fr" ? 0 : 1]; b.setAttribute("aria-pressed", String(e.cat === i)); });
}
function choisir(i) {
  effet = (i + EFFETS.length) % EFFETS.length; const e = EFFETS[effet];
  video.poster = e.image; $("fx-fond").src = e.image; $("fx-avance").style.transform = "scaleX(0)"; if (!calme.matches) enPause = false;
  legender(); lancer();
  const li = liste.children[effet], h = li.offsetTop - liste.offsetTop; if (h < liste.scrollTop || h + li.offsetHeight > liste.scrollTop + liste.clientHeight) liste.scrollTop = h;
}
liste.addEventListener("click", ev => {
  const a = ev.target.closest("a"); if (!a || ev.ctrlKey || ev.metaKey || ev.shiftKey) return;
  ev.preventDefault(); choisir(+a.dataset.i);
  if ($("fx-player").getBoundingClientRect().top < 0) $("fx-player").scrollIntoView({ block: "center" });
});
$("fx-tabs").addEventListener("click", ev => { const b = ev.target.closest("button"); if (b) choisir(EFFETS.findIndex(x => x.cat === +b.dataset.cat)); });
$("fx-avant").addEventListener("click", () => choisir(effet - 1));
$("fx-apres").addEventListener("click", () => choisir(effet + 1));
$("fx-pause").addEventListener("click", () => { enPause = !enPause; lancer(); });
video.poster = EFFETS[effet].image; $("fx-fond").src = EFFETS[effet].image;
const avancer = () => { if (video.duration) $("fx-avance").style.transform = `scaleX(${video.currentTime / video.duration})`; if (!video.paused) requestAnimationFrame(avancer); };
video.addEventListener("play", avancer);
new IntersectionObserver(l => { visible = l[l.length - 1].isIntersecting; if (visible || charge >= 0) lancer(); }, { rootMargin: "120px" }).observe($("fx-player"));
apresTraduction.push(legender);
if (calme.matches) { $("vedette").removeAttribute("autoplay"); $("vedette").pause(); }

/* ---------- Barre : onglet de la section visible ---------- */
{
  const onglets = [...document.querySelectorAll(".liens a")], reperes = { haut: 0, demo: 1, atelier: 2, fonctions: 2, bibliotheque: 2, nouveautes: 3, tarifs: 4, faq: 5, support: 5 }, zones = Object.keys(reperes).map($);
  const suivre = () => { let k = 0; for (const z of zones) if (z.getBoundingClientRect().top < innerHeight * .4) k = reperes[z.id]; onglets.forEach((a, i) => i === k ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); };
  addEventListener("scroll", suivre, { passive: true }); suivre();
}
$("mur").innerHTML = ["assets/ui/62e96f5608.webp","assets/ui/fef1f6f1ff.webp","assets/ui/41dbaa3e04.webp","assets/ui/9e63c1c3f4.webp","assets/ui/18ca9683eb.webp","assets/ui/edb8d0369f.webp","assets/ui/4064bcb5a5.webp","assets/ui/4cf953d241.webp","assets/ui/0052663d35.webp","assets/ui/2153f56b71.webp","assets/ui/cfe6437e0d.webp","assets/ui/7818823108.webp","assets/ui/2d4324bd13.webp","assets/ui/1a7317c4ff.webp","assets/ui/ef68affa26.webp","assets/ui/ed213591d5.webp","assets/ui/586a47f623.webp","assets/ui/6b666c94de.webp"].map(s => `<img src="${s}" width="160" height="160" alt="" loading="lazy">`).join("");

/* ---------- Onde sonore ---------- */
$("onde").innerHTML = Array.from({ length: 34 }, (_, i) => { const h = Math.abs(Math.sin(i * .9) * .55 + Math.sin(i * .37 + 1) * .45) * (1 - Math.abs(i - 15) / 26); return `<i class="${i < 14 ? "lu" : ""}" style="height:${Math.round(8 + h * 92)}%"></i>`; }).join("");

/* ---------- Boutique : abonnements, ticket ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const API = "https://dataky-fx-commercial.onrender.com", FORMULES = { pro: 1990, lifetime: 5990 };
  const M = {
    fr: { wait: "Connexion à la boutique…", local: "Le paiement s’active quand la page est en ligne.", ready: "Paiement sécurisé par carte.", passes: "Par carte, PayPal ou crypto. Avec PayPal ou crypto, Pro est payé pour 30 jours.", cancelled: "Paiement annulé. Tu peux reprendre quand tu veux.", pending: "Merci. Ta clé sera envoyée par e-⁠mail dès confirmation du paiement.", unavailable: "Le paiement est temporairement indisponible. Réessaie dans quelques minutes.", sandbox: "Paiement de test. Aucune somme réelle ne sera débitée." },
    en: { wait: "Connecting to the store…", local: "Checkout turns on once the page is online.", ready: "Secure card payment.", passes: "By card, PayPal or crypto. With PayPal or crypto, Pro is paid for 30 days.", cancelled: "Checkout cancelled. You can try again at any time.", pending: "Thanks. We will email your key when the payment is confirmed.", unavailable: "Checkout is temporarily unavailable. Try again in a few minutes.", sandbox: "Test checkout. No real money will be charged." }
  };
  const resultat = new URLSearchParams(location.search).get("checkout"), formulaires = document.querySelectorAll(".souscrire");
  let mode = "", boutique = "wait";
  function textes() {
    formulaires.forEach(f => { f.elements.lang.value = langue; });
    $("checkout-status").textContent = M[langue][["cancelled", "pending", "unavailable"].includes(resultat) ? resultat : mode === "test" ? "sandbox" : mode ? "ready" : boutique];
  }
  $("join-paid").hidden = resultat !== "pending";
  const portail = (window.DATAKY_SHOP || {}).portail || "";
  if (/^https:\/\/billing\.stripe\.com\/p\/login\/[A-Za-z0-9]+$/.test(portail)) { $("portail").href = portail; $("portail").hidden = false; }
  fetch(`${API}/shop/status`, { credentials: "omit", cache: "no-store" }).then(r => r.ok ? r.json() : null).then(s => {
    if (s && /^[0-9]{17,20}$/.test(s.vouch)) $("vouch").href = `https://discord.com/channels/${/^[0-9]{17,20}$/.test(s.guild) ? s.guild : "1585522822514614324"}/${s.vouch}`;
    /* Les prix affichés doivent être ceux que le serveur vend. */
    if (!s || !["test", "live"].includes(s.mode) || s.currency !== "usd" || !s.plans || Object.keys(FORMULES).some(f => s.plans[f] !== FORMULES[f])) throw 0;
    mode = s.mode; if (s.passes) for (const l of ["fr", "en"]) M[l].ready = M[l].passes; textes();
  }).catch(() => { boutique = location.protocol === "file:" ? "local" : "unavailable"; textes(); });
  apresTraduction.push(textes); textes();

  const ticket = $("ticket");
  ticket.addEventListener("submit", async e => {
    e.preventDefault(); const b = ticket.querySelector("button"), o = ticket.querySelector("output"), dire = (fr, en) => { o.textContent = langue === "fr" ? fr : en; };
    if (b.disabled) return; b.disabled = true; dire("Envoi en cours…", "Sending…");
    try {
      const r = await fetch(ticket.action, { method: "POST", body: new URLSearchParams(new FormData(ticket)), credentials: "omit", signal: AbortSignal.timeout(90000) });
      if (r.status === 429) return dire("Trop de demandes. Réessaie plus tard.", "Too many requests. Try later.");
      if (r.status === 400) return dire("Vérifie ton e-⁠mail et ton message. Retire toute clé.", "Check your email and message. Remove any key.");
      if (!r.ok) throw Error(); const { reference } = await r.json(); if (!reference) throw Error();
      ticket.reset(); dire("Ticket envoyé. Référence #" + reference, "Ticket sent. Reference #" + reference);
    } catch { dire("Envoi non confirmé. Écris à datakyfx.sales@gmail.com ou rejoins le Discord.", "Delivery unconfirmed. Email datakyfx.sales@gmail.com or join Discord."); }
    finally { b.disabled = false; }
  });
});
traduire();
