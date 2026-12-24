"use strict";
const $ = id => document.getElementById(id);

/* ---------- Galerie : les 17 effets ---------- */
const MEDIA = "assets/";
const CATS = [["Slashs", "Slashes"], ["Cinématiques", "Cinematics"], ["Explosions", "Explosions"], ["Pouvoirs et gameplay", "Powers and gameplay"]];
const EFFETS = [
  [0, "limbo-slash", "Limbo Slash", "Limbo Slash", "Enchaînement de trois coups verts et noirs, d’après un VFX de L1mboVFX", "Three-hit green and black combo, after a VFX by L1mboVFX"],
  [0, "sakura-slash", "Sakura Slash", "Sakura Slash", "Coup d’épée et pétales de cerisier", "Sword slash with cherry petals"],
  [0, "crimson-slash", "Crimson Slash", "Crimson Slash", "Croissant d’énergie et impact sur le mannequin", "Energy crescent and hit on the dummy"],
  [1, "enuma-elish", "Enuma Elish", "Enuma Elish", "Cinématique de 28 s : 399 objets, coupes de caméra, impact frames", "28-second cinematic: 399 objects, camera cuts, impact frames"],
  [1, "lanza-del-relampago", "Lanza del Relámpago", "Lanza del Relámpago", "Effet de 14 s : lancer, colonne de foudre et déflagration, d’après un VFX de VoxyDev", "14-second effect: throw, lightning pillar and final blast, after a VFX by VoxyDev"],
  [1, "sillage-vortex", "Sillage", "Sillage", "Effet de 20 s : orbes, flash et vortex bleu", "20-second effect: orbs, flash and a blue vortex"],
  [1, "astra-divina", "Astra Divina", "Astra Divina", "Invocation divine, faite avec l’atelier", "Divine summon, built with the workshop"],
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
let effet = EFFETS.findIndex(e => e.video.includes("astra-divina")), visible = false, enPause = calme.matches, charge = -1;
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

/* ---------- Barre : onglet de la section visible ---------- */
{
  const onglets = [...document.querySelectorAll(".liens a")], reperes = { haut: 0, demo: 1, atelier: 2, fonctions: 2, bibliotheque: 2, nouveautes: 3, tarifs: 4, faq: 5, support: 5 }, zones = Object.keys(reperes).map($);
  const suivre = () => { let k = 0; for (const z of zones) if (z.getBoundingClientRect().top < innerHeight * .4) k = reperes[z.id]; onglets.forEach((a, i) => i === k ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current")); };
  addEventListener("scroll", suivre, { passive: true }); suivre();
}
$("mur").innerHTML = ["assets/ui/62e96f5608.webp","assets/ui/fef1f6f1ff.webp","assets/ui/41dbaa3e04.webp","assets/ui/9e63c1c3f4.webp","assets/ui/18ca9683eb.webp","assets/ui/edb8d0369f.webp","assets/ui/4064bcb5a5.webp","assets/ui/4cf953d241.webp","assets/ui/0052663d35.webp","assets/ui/2153f56b71.webp","assets/ui/cfe6437e0d.webp","assets/ui/7818823108.webp","assets/ui/2d4324bd13.webp","assets/ui/1a7317c4ff.webp","assets/ui/ef68affa26.webp","assets/ui/ed213591d5.webp","assets/ui/586a47f623.webp","assets/ui/6b666c94de.webp"].map(s => `<img src="${s}" width="160" height="160" alt="" loading="lazy">`).join("");

/* ---------- Onde sonore ---------- */
$("onde").innerHTML = Array.from({ length: 34 }, (_, i) => { const h = Math.abs(Math.sin(i * .9) * .55 + Math.sin(i * .37 + 1) * .45) * (1 - Math.abs(i - 15) / 26); return `<i class="${i < 14 ? "lu" : ""}" style="height:${Math.round(8 + h * 92)}%"></i>`; }).join("");

/* ---------- Démo : une onde de choc à régler ---------- */
{
  const toile = $("labo-toile"), c = toile.getContext("2d"), perso = new Image();
  const R = { taille: 1, duree: 1.2, grains: 110, erosion: .45, teinte: 0 };
  const TEINTES = [["Violet", "Violet", [139, 108, 255], [77, 163, 255]], ["Bleu", "Blue", [60, 140, 255], [120, 230, 255]], ["Vert", "Green", [46, 230, 140], [190, 255, 90]], ["Orange", "Orange", [255, 110, 40], [255, 205, 70]], ["Rose", "Pink", [255, 80, 160], [255, 170, 215]]];
  const alea = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
  const GRAINS = Array.from({ length: 220 }, (_, i) => ({ a: alea(i) * 6.283, v: .35 + alea(i + 500) * .9, h: .25 + alea(i + 900) * 1.15, d: alea(i + 1300) * .22, s: .6 + alea(i + 1700) * 1.8, m: alea(i + 2100) }));
  const JETS = Array.from({ length: 46 }, (_, i) => ({ a: (i + alea(i + 60) * .8) / 46 * 6.283, h: .3 + alea(i + 30) * .8, d: alea(i + 90) * .16, l: 1 + alea(i + 120) * 3 }));
  let t = 0, joue = !calme.matches, vu = false, raf = 0, avant = 0, repos = 0;
  const rgb = (k, a) => `rgba(${k[0]},${k[1]},${k[2]},${a})`, mix = (a, b, f) => a.map((x, i) => Math.round(x + (b[i] - x) * f));
  const sortie = x => 1 - Math.pow(1 - x, 3), borne = x => x < 0 ? 0 : x > 1 ? 1 : x;
  function anneau(cx, cy, r, ep, k, al, dessous, ero, graine) {
    const n = 72, de = dessous ? Math.PI : 0; c.lineCap = "butt";
    for (let i = 0; i < n; i++) {
      const a = de + i / n * Math.PI, usure = alea(Math.floor(i / 2) + graine + (dessous ? 40 : 0)); if (usure < ero) continue;
      const f = Math.min(1, (usure - ero) * 5);
      c.beginPath(); c.ellipse(cx, cy, r, r * .34, 0, a, a + Math.PI / n + .012); c.strokeStyle = rgb(k, al * f * .28); c.lineWidth = ep * 3.4; c.stroke();
      c.strokeStyle = rgb(mix(k, [255, 255, 255], .6), al * f); c.lineWidth = ep; c.stroke();
    }
  }
  function dessiner() {
    const W = toile.clientWidth, H = toile.clientHeight, dpr = Math.min(2, devicePixelRatio || 1); if (!W) return;
    if (toile.width !== Math.round(W * dpr) || toile.height !== Math.round(H * dpr)) { toile.width = Math.round(W * dpr); toile.height = Math.round(H * dpr); }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.globalCompositeOperation = "source-over"; c.fillStyle = "#08080A"; c.fillRect(0, 0, W, H);
    const [, , k1, k2] = TEINTES[R.teinte], u = Math.min(W, H * 1.15), cx = W / 2, cy = H * .70, S = u * .40 * R.taille, vie = 1 - t;
    /* sol */
    c.strokeStyle = "rgba(255,255,255,.07)"; c.lineWidth = 1; const hor = H * .44;
    for (let i = -14; i <= 14; i++) { c.beginPath(); c.moveTo(cx + i * W * .035, hor); c.lineTo(cx + i * W * .19, H); c.stroke(); }
    for (let i = 0; i < 9; i++) { const y = hor + (H - hor) * Math.pow(i / 8, 1.9); c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.globalCompositeOperation = "lighter";
    const sol = Math.pow(vie, 1.4) * (t < .06 ? t / .06 : 1), hg = c.createRadialGradient(cx, cy, 0, cx, cy, S * 1.5); hg.addColorStop(0, rgb(k1, .55 * sol)); hg.addColorStop(1, rgb(k1, 0));
    c.save(); c.translate(0, cy * .62); c.scale(1, .38); c.fillStyle = hg; c.fillRect(0, -H * 3, W, H * 8); c.restore();
    const e1 = sortie(borne(t / .85)), e2 = sortie(borne((t - .10) / .8)), e3 = sortie(borne((t - .05) / .55));
    const ero = f => borne((t - .28) / .72) * R.erosion * f + (t > .9 ? (t - .9) * 10 : 0);
    const anneaux = d => { anneau(cx, cy, S * (.15 + e1), 1.5 + 9 * vie * vie, k1, vie, d, ero(1.1), 7); if (t > .1) anneau(cx, cy, S * (.1 + e2 * .68), 1 + 6 * vie, k2, vie * .9, d, ero(1.25), 23); };
    const jets = d => JETS.forEach(j => { const haut = Math.sin(j.a) < 0; if (haut !== d) return; const p = borne((t - .04 - j.d) / .5); if (p <= 0 || p >= 1) return;
      const r = S * (.22 + e3 * .5), x = cx + Math.cos(j.a) * r, y = cy + Math.sin(j.a) * r * .34, h = S * j.h * Math.sin(p * Math.PI) * 1.1; if (alea(j.a * 9) < ero(.7)) return;
      const g = c.createLinearGradient(x, y, x, y - h); g.addColorStop(0, rgb(mix(k1, [255, 255, 255], .5), .85 * (1 - p))); g.addColorStop(1, rgb(k2, 0)); c.strokeStyle = g; c.lineWidth = j.l * 2.2; c.lineCap = "round"; c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(j.a) * h * .16, y - h); c.stroke(); });
    const grains = d => { c.lineCap = "round"; for (let i = 0; i < R.grains; i++) { const g = GRAINS[i]; if ((Math.sin(g.a) < 0) !== d) continue; const p = borne((t - g.d * .5) / (.75 + g.m * .25)); if (p <= 0 || p >= 1) continue;
      const pos = q => { const r = S * (.18 + sortie(q) * g.v * 1.05); return [cx + Math.cos(g.a) * r, cy + Math.sin(g.a) * r * .34 - S * g.h * 2.4 * q * (1 - q * .82)]; };
      const [x, y] = pos(p), [x0, y0] = pos(Math.max(0, p - .045)), al = Math.pow(1 - p, .8); c.strokeStyle = rgb(mix(mix(k1, k2, g.m), [255, 255, 255], .45 * (1 - p)), al); c.lineWidth = g.s * (1.4 - p * .6); c.beginPath(); c.moveTo(x0, y0); c.lineTo(x, y); c.stroke(); } };
    anneaux(true); jets(true); grains(true);
    /* mannequin */
    if (perso.complete && perso.naturalWidth) {
      c.globalCompositeOperation = "source-over"; const h = u * .46, w = h * perso.naturalWidth / perso.naturalHeight;
      c.fillStyle = "rgba(0,0,0,.45)"; c.beginPath(); c.ellipse(cx, cy + h * .02, w * .34, w * .09, 0, 0, 7); c.fill();
      c.drawImage(perso, cx - w * .47, cy - h * .97, w, h); c.globalCompositeOperation = "lighter";
    }
    anneaux(false); jets(false); grains(false);
    const fl = t < .22 ? Math.pow(1 - t / .22, 2) * Math.min(1, t / .02) : 0;
    if (fl > 0) { const g = c.createRadialGradient(cx, cy - S * .12, 0, cx, cy - S * .12, S * .95); g.addColorStop(0, `rgba(255,255,255,${.95 * fl})`); g.addColorStop(.35, rgb(mix(k1, [255, 255, 255], .4), .55 * fl)); g.addColorStop(1, rgb(k1, 0)); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    const pc = (2 + t * 96) + "%"; $("labo-fait").style.width = pc; $("labo-tete").style.left = pc; $("labo-t").value = t; $("labo-sec").textContent = nombre(t * R.duree, 2) + " s";
  }
  const nombre = (n, d) => n.toLocaleString(langue === "fr" ? "fr-FR" : "en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  const valeurs = () => { $("v-taille").textContent = nombre(R.taille * 100, 0) + " %"; $("v-duree").textContent = nombre(R.duree, 2) + " s"; $("v-grains").textContent = nombre(R.grains, 0); $("v-erosion").textContent = nombre(R.erosion * 100, 0) + " %";
    $("labo-teintes").querySelectorAll("button").forEach((b, i) => { b.setAttribute("aria-label", TEINTES[i][langue === "fr" ? 0 : 1]); b.setAttribute("aria-pressed", String(i === R.teinte)); }); };
  const icone = () => $("labo-lire").querySelector("path").setAttribute("d", joue ? "M3 2h3v12H3zM10 2h3v12h-3z" : "M4 2l9 6-9 6z");
  function image(now) {
    if (!joue || !vu) { raf = 0; return; }
    const dt = avant ? Math.min(.05, (now - avant) / 1000) : 0; avant = now;
    if (t >= 1) { repos += dt; if (repos > .5) { t = 0; repos = 0; } } else t = Math.min(1, t + dt / R.duree);
    dessiner(); raf = requestAnimationFrame(image);
  }
  const relancer = () => { icone(); avant = 0; if (joue && vu && !raf) raf = requestAnimationFrame(image); };
  $("labo-teintes").insertAdjacentHTML("beforeend", TEINTES.map((x, i) => `<button type="button" data-i="${i}"><b style="background:rgb(${x[2]})"></b></button>`).join(""));
  $("labo-teintes").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { R.teinte = +b.dataset.i; valeurs(); if (t >= 1) t = 0; dessiner(); } });
  for (const [id, cle] of [["p-taille", "taille"], ["p-duree", "duree"], ["p-grains", "grains"], ["p-erosion", "erosion"]]) $(id).addEventListener("input", e => { R[cle] = +e.target.value; valeurs(); if (!joue && (t <= 0 || t >= 1)) t = .35; dessiner(); });
  $("labo-lire").addEventListener("click", () => { joue = !joue; if (joue && t >= 1) t = 0; relancer(); });
  $("labo-t").addEventListener("input", e => { joue = false; t = +e.target.value; icone(); dessiner(); });
  new IntersectionObserver(l => { vu = l[l.length - 1].isIntersecting; relancer(); }).observe(toile);
  new ResizeObserver(dessiner).observe(toile);
  perso.onload = dessiner; perso.src = "assets/ui/4cff01169a.webp";
  if (!joue) t = .35; icone(); apresTraduction.push(() => { valeurs(); dessiner(); });
}

/* ---------- Boutique : essai, code promo, paiement, ticket ---------- */
document.addEventListener("DOMContentLoaded", () => {
  const API = "https://dataky-fx-commercial.onrender.com", BASE = 1990;
  const autres = $("buy-more");
  const M = {
    fr: { copied: "Code copié.", select: "Le code est sélectionné. Copie-le avec ton clavier.", codeOff: "Le code d’essai ne s’affiche pas. Demande-le sur le Discord.", wait: "Connexion à la boutique…", local: "Le paiement s’active quand la page est en ligne.", get ready() { return autres.hidden ? "Paiement sécurisé via Stripe." : "Carte via Stripe. PayPal et le reste via SellAuth."; }, cancelled: "Paiement annulé. Tu peux reprendre quand tu veux.", pending: "Merci. Ta clé sera envoyée par e-⁠mail dès confirmation du paiement.", unavailable: "Le paiement est temporairement indisponible. Réessaie dans quelques minutes.", sandbox: "Paiement de test. Aucune somme réelle ne sera débitée.", promoChecking: "Vérification du code…", promoApplied: (c, l, p) => `Code ${c} appliqué (${l}) : tu paies ${p}.`, promoOffline: "Impossible de vérifier le code pour le moment. Réessaie.", promo_unknown: "Ce code promo n’existe pas. Vérifie l’orthographe.", promo_disabled: "Ce code promo n’est plus actif.", promo_expired: "Ce code promo a expiré.", promo_used_up: "Ce code promo a atteint son nombre maximum d’utilisations.", promo_unavailable: "Ce code promo ne s’applique pas au prix actuel.", promo_rate_limited: "Trop d’essais. Réessaie dans quelques minutes." },
    en: { copied: "Code copied.", select: "Code selected. Use your keyboard to copy it.", codeOff: "The trial code is not showing. Ask for it on Discord.", wait: "Connecting to the store…", local: "Checkout turns on once the page is online.", get ready() { return autres.hidden ? "Secure payment via Stripe." : "Card via Stripe. PayPal and the rest via SellAuth."; }, cancelled: "Checkout cancelled. You can try again at any time.", pending: "Thanks. We will email your key when the payment is confirmed.", unavailable: "Checkout is temporarily unavailable. Try again in a few minutes.", sandbox: "Test checkout. No real money will be charged.", promoChecking: "Checking the code…", promoApplied: (c, l, p) => `Code ${c} applied (${l}): you pay ${p}.`, promoOffline: "The code cannot be checked right now. Try again.", promo_unknown: "This promo code does not exist. Check the spelling.", promo_disabled: "This promo code is no longer active.", promo_expired: "This promo code has expired.", promo_used_up: "This promo code has reached its maximum number of uses.", promo_unavailable: "This promo code does not apply to the current price.", promo_rate_limited: "Too many attempts. Try again in a few minutes." }
  };
  const params = new URLSearchParams(location.search), resultat = params.get("checkout"), erreurPromo = params.get("promo_error");
  const ERREURS = ["promo_unknown", "promo_disabled", "promo_expired", "promo_used_up", "promo_unavailable", "promo_rate_limited"];
  const code = $("trial-code"), etat = $("trial-status"), acheter = $("buy"), form = $("checkout"), champ = $("promo-code");
  let mode = "", boutique = "wait", etatCode = "", promo = { code: "", quote: null, error: "" };
  const prix = cts => langue === "fr" ? (cts / 100).toFixed(2).replace(".", ",") + " $" : "$" + (cts / 100).toFixed(2);

  function afficherPromo() {
    const q = promo.quote, bloc = $("price-amount"), msg = $("promo-status"); bloc.textContent = "";
    if (q) { const s = document.createElement("s"); s.textContent = prix(q.original); bloc.append(s, prix(q.amount)); } else bloc.textContent = prix(BASE);
    champ.setAttribute("aria-invalid", promo.error ? "true" : "false"); msg.classList.toggle("erreur", !!promo.error);
    msg.textContent = q ? M[langue].promoApplied(q.code, q.label, prix(q.amount)) : promo.error ? M[langue][promo.error] || M[langue].promoOffline : promo.checking ? M[langue].promoChecking : "";
  }
  /* Le serveur revérifie le code au paiement : ici on montre seulement le prix à payer. */
  async function verifierPromo() {
    const c = champ.value.trim().toUpperCase(); promo = { code: c, quote: null, error: "", checking: !!c }; afficherPromo(); if (!c) return null;
    try {
      const r = await fetch(`${API}/shop/quote?${new URLSearchParams({ code: c, lang: langue })}`, { credentials: "omit", cache: "no-store" }), d = await r.json();
      if (champ.value.trim().toUpperCase() !== c) return null;
      promo = d.valid && d.currency === "usd" && d.original === BASE ? { code: c, quote: d, error: "" } : { code: c, quote: null, error: ERREURS.includes(d.error_code) ? d.error_code : "promoOffline" };
    } catch { promo = { code: c, quote: null, error: "promoOffline" }; }
    afficherPromo(); return promo.quote;
  }
  function textes() {
    $("checkout-language").value = langue; etat.textContent = etatCode ? M[langue][etatCode] : "";
    const cle = { cancelled: "cancelled", pending: "pending", unavailable: "unavailable" }[resultat] || (resultat === "promo" ? ERREURS.includes(erreurPromo) ? erreurPromo : "unavailable" : mode === "test" ? "sandbox" : mode ? "ready" : boutique);
    $("checkout-status").textContent = M[langue][cle];
    if (mode === "test") acheter.textContent = langue === "fr" ? "Tester le paiement" : "Test checkout";
    afficherPromo();
  }
  const publie = (window.DATAKY_SHOP || {}).trialCode || "";
  if (/^DKFX-[A-Za-z0-9_-]{43}$/.test(publie)) { code.value = publie; $("trial-code-block").hidden = false; } else etatCode = "codeOff";
  $("copy-code").addEventListener("click", async () => { try { await navigator.clipboard.writeText(code.value); etatCode = "copied"; } catch { code.select(); etatCode = "select"; } textes(); });
  $("promo-apply").addEventListener("click", verifierPromo);
  champ.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); verifierPromo(); } });
  champ.addEventListener("input", () => { if (promo.code && champ.value.trim().toUpperCase() !== promo.code) { promo = { code: "", quote: null, error: "" }; afficherPromo(); } });
  form.addEventListener("submit", async e => {
    /* SellAuth a sa propre page de paiement, avec son propre champ de code promo. */
    if (e.submitter === autres) return;
    const c = champ.value.trim().toUpperCase(); champ.value = c; acheter.disabled = true;
    if (c && !(promo.code === c && promo.quote)) { e.preventDefault(); const q = await verifierPromo(); acheter.disabled = !mode; if (q) { acheter.disabled = true; form.submit(); } }
  });
  addEventListener("pageshow", () => { acheter.disabled = !mode; });
  $("join-paid").hidden = resultat !== "pending";
  fetch(`${API}/shop/status`, { credentials: "omit", cache: "no-store" }).then(r => r.ok ? r.json() : null).then(s => {
    if (!s || !["test", "live"].includes(s.mode) || s.amount !== BASE || s.currency !== "usd") throw 0;
    if (/^[0-9]{17,20}$/.test(s.vouch)) $("vouch").href = `https://discord.com/channels/${/^[0-9]{17,20}$/.test(s.guild) ? s.guild : "1585522822514614324"}/${s.vouch}`;
    mode = s.mode; autres.hidden = s.sellauth !== true; acheter.disabled = false; $("promo-block").hidden = false; textes();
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
