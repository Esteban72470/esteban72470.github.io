"use strict";
/* Paiement sur le site. Carte : formulaire Stripe à nos couleurs, abonnement mensuel. PayPal et crypto : passe de 30 jours par SellAuth.
   Lien privé (?offer=…) : prix et formule choisis par le vendeur, payés une seule fois.
   Si le formulaire ne peut pas s'afficher, le bouton mène à la page hébergée par Stripe : on peut toujours payer. */
const $ = id => document.getElementById(id);
const API = "https://dataky-fx-commercial.onrender.com";
const STRIPE_JS = "https://js.stripe.com/endive/stripe.js"; /* même version que billing.PAGE_VERSION */
const SELLAUTH_JS = "https://static.sellauth.com/embed/v3.min.js";
const INSTALLEUR = window.DUSTFX_MAC?.PUCE || "https://github.com/Esteban72470/Dataky-FX-Downloads/releases/download/v2.1.0/DataKy-FX-Installer-Web.exe";
const FORMULES = { plus: { prix: 990, requetes: 7500, effets: 250 }, pro: { prix: 1990 }, lifetime: { prix: 5990, unique: true } }; /* sans « requetes » : illimité */
const VENDUES = ["pro", "lifetime"]; /* Plus n’est plus vendu : sa fiche sert aux liens privés */
const demandes = new URLSearchParams(location.search);
const dit = (fr, en) => langue === "fr" ? fr : en;
const nombre = n => n.toLocaleString(langue === "fr" ? "fr-FR" : "en-US");
const argent = cents => langue === "fr" ? (cents / 100).toLocaleString("fr-FR", { minimumFractionDigits: 2 }) + " $" : "$" + (cents / 100).toFixed(2);
const quota = f => f?.requetes ? dit(`${nombre(f.requetes)} requêtes par semaine`, `${nombre(f.requetes)} requests per week`) : dit("Requêtes illimitées", "Unlimited requests");
const detail = f => f.effets ? dit(`Environ ${f.effets} gros effets`, `About ${f.effets} large effects`) : dit("Jusqu’à 1\u202f000 textures, beams et meshes jamais utilisés par jour", "Up to 1,000 never-used textures, beams and meshes per day");
const radios = nom => [...document.querySelectorAll(`input[name=${nom}]`)];
const choix = nom => radios(nom).find(r => r.checked).value;

const LIEN = demandes.get("offer"); /* lien de paiement privé */
let offre = null;          /* réponse de /shop/offer */
let boutique = null;       /* réponse de /shop/status */
let etat = "attente";      /* attente, pret, secours, ferme */
let rapide = false;        /* bouton Google Pay ou Apple Pay affiché */
let promo = null;          /* code accepté : { promo, amount, original, session } */
let promoDit = null, promoOccupe = false;
let actions = null, total = "", tour = 0, occupe = false, erreur = null, bilan = null;


if (VENDUES.includes(demandes.get("plan"))) radios("plan").find(r => r.value === demandes.get("plan")).checked = true;

function script(src) {
  return new Promise((oui, non) => { const s = document.createElement("script"); s.src = src; s.onload = oui; s.onerror = () => { s.remove(); non(Error("script")); }; document.head.append(s); });
}
function dire(fr, en) { erreur = fr ? [fr, en] : null; textes(); if (erreur) $("erreur").scrollIntoView({ block: "nearest" }); }

/* Le récapitulatif d'un lien privé. */
function textesOffre() {
  const f = FORMULES[offre.plan], jours = offre.days;
  $("recap-nom").textContent = "DustFX " + (f ? (offre.plan === "pro" ? "Pro" : "Plus") : dit("Illimité", "Unlimited"));
  $("recap-prix").textContent = argent(offre.amount);
  $("recap-periode").textContent = dit("USD, une seule fois", "USD, one time");
  $("recap-quota").textContent = quota(f);
  if (f) $("recap-effets").textContent = detail(f);
  $("ligne-effets").hidden = !f;
  $("recap-fin").textContent = jours ? dit(`${jours} jour${jours > 1 ? "s" : ""} dès l’activation, sans renouvellement`, `${jours} day${jours > 1 ? "s" : ""} from activation, no renewal`) : dit("À vie, sans abonnement", "Lifetime, no subscription");
}
function textes() {
  /* PayPal et crypto seulement pour les formules qui ont leur produit SellAuth. */
  const parPasse = !!boutique?.passes?.variants[choix("plan")];
  $("moyens").hidden = !parPasse; if (boutique && !parPasse) radios("moyen")[0].checked = true;
  const plan = choix("plan"), f = offre?.amount ? { ...FORMULES.plus, prix: offre.amount } : FORMULES[plan], passe = choix("moyen") === "passe", reduit = !passe && promo, prix = reduit ? promo.amount : f.prix, jours = boutique?.passes?.days || 30;
  document.title = dit("Paiement", "Checkout") + " | DustFX";
  $("courriel").placeholder = dit("toi@exemple.com", "you@example.com");
  $("recap-nom").textContent = "DustFX " + (f.unique ? dit("Pro à vie", "Pro lifetime") : "Pro");
  $("recap-prix").textContent = argent(prix);
  if (reduit) { const avant = document.createElement("s"); avant.textContent = argent(f.prix); $("recap-prix").prepend(avant); }
  $("recap-periode").textContent = f.unique ? dit("USD, une seule fois", "USD, one time") : passe ? dit(`USD pour ${jours} jours`, `USD for ${jours} days`) : reduit ? dit("USD le premier mois", "USD for the first month") : dit("USD par mois", "USD per month");
  $("recap-quota").textContent = quota(f);
  $("recap-effets").textContent = detail(f);
  $("recap-fin").textContent = f.unique ? dit("Sans date de fin et sans abonnement", "No end date, no subscription") : passe ? dit("Aucun renouvellement automatique", "No automatic renewal") : reduit ? dit(`Ensuite ${argent(f.prix)} par mois, résiliable quand tu veux`, `Then ${argent(f.prix)} per month, cancel anytime`) : dit("Renouvelé chaque mois, résiliable quand tu veux", "Renews every month, cancel anytime");
  if (offre?.amount) textesOffre();
  $("moyen-carte").textContent = f.unique ? dit("Une seule fois", "One time") : dit("Chaque mois", "Every month");
  $("moyen-passe").textContent = f.unique ? dit("Une seule fois", "One time") : dit(`${jours} jours, une seule fois`, `${jours} days, one time`);
  $("carte-zone").hidden = passe || etat === "secours" || etat === "ferme";
  $("rapide-zone").hidden = passe || etat !== "pret" || !rapide;
  $("rapide").inert = !$("accord").checked || occupe;
  $("passe-info").hidden = !passe && etat !== "secours";
  const codePasse = passe && boutique?.passes?.promo ? dit(" Tu as un code promo ? Saisis-le dans cette fenêtre.", " Have a promo code? Enter it in that window.") : "";
  $("passe-info").textContent = passe
    ? dit(`Tu choisis PayPal, Litecoin ou Bitcoin dans la fenêtre suivante. Ta clé s’affiche dès que le paiement est confirmé${f.unique ? ", et elle n’a pas de date de fin." : ` et marche ${jours} jours à partir de son activation.`}${codePasse}`,
          `Pick PayPal, Litecoin or Bitcoin in the next window. Your key shows as soon as the payment is confirmed${f.unique ? ", and it has no end date." : ` and works for ${jours} days from its activation.`}${codePasse}`)
    : dit("Tu termines sur la page sécurisée de Stripe.", "You finish on Stripe’s secure page.");
  const cartePrete = !passe && !offre && etat === "pret";
  $("promo-zone").hidden = !cartePrete; $("promo-info").hidden = !cartePrete || !promo && !promoDit;
  $("promo").readOnly = !!promo; $("promo-bouton").disabled = promoOccupe || occupe;
  $("promo-bouton").textContent = promo ? dit("Retirer", "Remove") : dit("Appliquer", "Apply");
  $("promo-info").classList.toggle("bon", !!promo);
  $("promo-info").textContent = promo ? (f.unique ? dit(`Code ${promo.promo} appliqué.`, `Code ${promo.promo} applied.`) : dit(`Code ${promo.promo} appliqué au premier mois. Ensuite, ${argent(f.prix)} par mois.`, `Code ${promo.promo} applied to the first month. Then ${argent(f.prix)} per month.`)) : promoDit ? dit(...promoDit) : "";
  const montant = passe ? argent(f.prix) : (total && langue === "en" ? total : argent(prix));
  $("valider").textContent = occupe ? dit("Un instant…", "One moment…") : etat === "attente" && !passe ? dit("Connexion à la boutique…", "Connecting to the store…")
    : passe || etat === "secours" ? dit(`Continuer · ${montant}`, `Continue · ${montant}`) : offre || f.unique || reduit ? dit(`Payer ${montant}`, `Pay ${montant}`) : dit(`Payer ${montant} par mois`, `Pay ${montant} per month`);
  $("valider").disabled = occupe || etat === "ferme" || etat === "attente" && !passe;
  $("securite").textContent = passe ? dit("Paiement géré par SellAuth.", "Payment handled by SellAuth.") : dit("Paiement sécurisé par Stripe. Nous ne voyons jamais ta carte.", "Secure payment by Stripe. We never see your card.");
  $("erreur").hidden = !erreur; $("erreur").textContent = erreur ? dit(...erreur) : "";
  $("secours").elements.language.value = langue; $("secours").elements.plan.value = plan;
  if (offre) { const s = $("secours"); s.action = API + "/shop/offer"; s.elements.plan.disabled = true; s.elements.offer.disabled = false; s.elements.offer.value = LIEN; }
  if (bilan) montrer();
}

/* ---------- Carte ---------- */
const APPARENCE = { theme: "night", labels: "above", variables: {
  colorPrimary: "#A896FF", colorBackground: "#26262B", colorText: "#FFFFFF", colorTextSecondary: "#B4B4BC", colorTextPlaceholder: "#8B8B95",
  colorDanger: "#FFB4A8", fontFamily: "system-ui, sans-serif", fontSizeBase: "16px", borderRadius: "14px", spacingUnit: "5px" },
  rules: { ".Input": { border: "0", boxShadow: "none", padding: "15px 16px" }, ".Input:focus": { boxShadow: "0 0 0 2px #A896FF" }, ".Input--invalid": { boxShadow: "0 0 0 2px #FFB4A8" },
    ".Tab": { border: "0", boxShadow: "none" }, ".Tab--selected, .Tab--selected:hover, .Tab--selected:focus": { backgroundColor: "#26262B", color: "#FFFFFF", boxShadow: "0 0 0 2px #A896FF" }, ".TabIcon--selected, .TabIcon--selected:hover": { fill: "#FFFFFF" }, ".TabLabel--selected": { color: "#FFFFFF" }, ".Block": { border: "0", boxShadow: "none" }, ".AccordionItem": { border: "0", boxShadow: "none" }, ".Label": { fontWeight: "600" } } };
async function formulaireCarte() {
  const moi = ++tour, plan = choix("plan");
  const code = !offre && promo?.promo, avant = promo?.session || ancienne; ancienne = "";
  actions = null; total = ""; rapide = false; etat = "attente"; textes();
  try {
    if (!boutique.page) throw Error("page");
    const [reponse] = await Promise.all([
      fetch(API + "/shop/session", { method: "POST", credentials: "omit", body: new URLSearchParams({ ...(offre ? { offer: LIEN } : { plan }), language: langue, ...(code ? { promo: code } : {}), ...(avant ? { previous: avant } : {}), ...(REF && !offre ? { ref: REF } : {}) }), signal: AbortSignal.timeout(60000) }),
      window.Stripe || script(STRIPE_JS)]);
    if (offre && reponse.status === 409) { const { error } = await reponse.json(); return conclure(error === "paid" ? "utilise" : "annule"); }
    if (reponse.status === 422) {
      const { message } = await reponse.json();
      if (moi !== tour) return;
      promo = null; promoDit = [message, message];
      return formulaireCarte();
    }
    if (!reponse.ok) throw Error("session");
    const { client_secret, key, ...reste } = await reponse.json();
    if (moi !== tour) { if (reste.session) ancienne = reste.session; return; }
    promo = code ? reste : null;
    const paiement = window.Stripe(key, { locale: langue }).initCheckoutElementsSdk({ clientSecret: client_secret, elementsOptions: { appearance: APPARENCE } });
    const charge = await paiement.loadActions();
    if (moi !== tour) return;
    if (charge.type !== "success") throw Error("actions");
    /* Le montant du bouton vient de Stripe : c'est celui qui sera débité. */
    const session = charge.actions.getSession();
    if (session.total.total.minorUnitsAmount !== (offre ? offre.amount : promo ? promo.amount : FORMULES[plan].prix) || session.currency !== "usd") throw Error("prix");
    total = session.total.total.amount;
    $("carte").replaceChildren();
    const element = paiement.createPaymentElement({ layout: "tabs" });
    element.on("loaderror", () => { if (moi === tour) { etat = "secours"; textes(); } });
    element.mount("#carte");
    actions = charge.actions; etat = "pret"; textes();
    boutonRapide(paiement, moi);
  } catch {
    if (moi !== tour) return;
    /* Un code qui bloque ne doit jamais empêcher de payer : on revient au prix normal, et on le dit. */
    if (code) { ancienne = promo?.session || ""; promo = null; promoDit = ["Ce code n’a pas pu être appliqué. Réessaie dans une minute.", "This code could not be applied. Try again in a minute."]; return formulaireCarte(); }
    etat = "secours"; textes();
  }
}
let ancienne = ""; /* paiement ouvert avec un code, à fermer avant le suivant */
/* Le code est vérifié avant de recharger la carte : un code refusé n'efface pas ce qui est déjà saisi. */
async function appliquerCode() {
  if (promoOccupe || occupe) return;
  if (promo) { ancienne = promo.session; promo = null; promoDit = null; $("promo").value = ""; return formulaireCarte(); }
  const code = $("promo").value.trim();
  if (!code) { $("promo").focus(); return; }
  promoOccupe = true; promoDit = null; textes();
  try {
    const r = await fetch(API + "/shop/quote?" + new URLSearchParams({ code, plan: choix("plan"), lang: langue }), { credentials: "omit", cache: "no-store", signal: AbortSignal.timeout(20000) }), q = await r.json();
    if (q.valid) promo = { promo: q.code, amount: q.amount, original: q.original }; else promoDit = [q.error, q.error];
  } catch { promoDit = ["La boutique ne répond pas. Réessaie dans une minute.", "The store is not answering. Try again in a minute."]; }
  promoOccupe = false; textes();
  if (promo) await formulaireCarte();
}
$("promo-bouton").addEventListener("click", appliquerCode);
$("promo").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); if (!promo) appliquerCode(); } });
/* Google Pay reste visible même sans être connecté à Google : le client se connecte en cliquant. L'e-mail de la clé vient de son compte. */
function boutonRapide(paiement, moi) {
  try {
    const bouton = paiement.createExpressCheckoutElement({ buttonHeight: 52, buttonType: { googlePay: "pay" }, layout: { maxColumns: 1, overflow: "never" },
      paymentMethods: { googlePay: "always", applePay: "auto", amazonPay: "never", link: "never", klarna: "never", paypal: "never" } });
    const voir = moyens => { if (moi === tour) { rapide = Object.values(moyens || {}).some(Boolean); textes(); } };
    bouton.on("ready", e => voir(e.availablePaymentMethods));
    bouton.on("loaderror", () => voir());
    bouton.on("confirm", async e => {
      if (moi !== tour || occupe) return;
      erreur = null; occupe = true; textes();
      try { const r = await actions.confirm({ expressCheckoutConfirmEvent: e }); if (r.type === "error") dire(r.error.message, r.error.message); }
      catch { dire("Le paiement n’a pas pu aboutir. Réessaie ou paie par carte.", "The payment could not be completed. Try again or pay by card."); }
      occupe = false; textes();
    });
    $("rapide").replaceChildren(); bouton.mount("#rapide");
  } catch { /* le formulaire de carte suffit */ }
}
async function payerCarte(email) {
  const resultat = await actions.confirm({ email });
  if (resultat.type === "error") dire(resultat.error.message, resultat.error.message);
}

/* ---------- PayPal et crypto ---------- */
async function payerPasse(email) {
  const o = boutique.passes, plan = choix("plan"), [productId, variantId] = o.variants[plan];
  const lien = o.url + "/checkout-link?" + new URLSearchParams({ "cart[0][productId]": productId, "cart[0][variantId]": variantId, "cart[0][quantity]": 1, currency: "USD", email });
  /* SellAuth ne nous rend pas le lien partagé avec la commande : on le note avant. */
  if (REF) try { await fetch(API + "/shop/referral", { method: "POST", credentials: "omit", body: new URLSearchParams({ email, ref: REF }), signal: AbortSignal.timeout(4000) }); } catch {}
  try {
    /* Pas de cookie de suivi : le site n'en pose aucun. */
    window.sellAuthConfig = { attributionCapture: false, affiliateCapture: false };
    if (!window.sellAuth) await script(SELLAUTH_JS);
    window.sellAuth.open({ shopId: o.shop, shopUrl: o.url, cart: [{ productId, variantId, quantity: 1 }], theme: "dark", skipCart: true, currency: "USD", email, locale: langue });
  } catch { location.href = lien; }
}

$("payer").addEventListener("submit", async e => {
  e.preventDefault();
  if (occupe || $("valider").disabled) return;
  const champ = $("courriel"), email = champ.value.trim(), passe = choix("moyen") === "passe", bon = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  champ.setAttribute("aria-invalid", String(!bon)); $("courriel-aide").hidden = bon;
  $("courriel-aide").textContent = dit("Écris une adresse e-mail valide : ta clé y sera envoyée.", "Enter a valid email address: your key will be sent there.");
  if (!bon) { champ.focus(); return; }
  if (!$("accord").checked) { dire("Coche la case des conditions de vente pour continuer.", "Tick the terms of sale box to continue."); $("accord").focus(); return; }
  erreur = null; occupe = true; textes();
  try {
    if (passe) await payerPasse(email);
    else if (etat === "secours") { $("secours").submit(); return; }
    else await payerCarte(email);
  } catch { dire("Le paiement n’a pas pu démarrer. Rien n’a été débité. Réessaie.", "The payment could not start. Nothing was charged. Try again."); }
  occupe = false; textes();
});
$("courriel").addEventListener("input", () => { if ($("courriel").getAttribute("aria-invalid") === "true") { $("courriel").setAttribute("aria-invalid", "false"); $("courriel-aide").hidden = true; } });
$("accord").addEventListener("change", () => dire());
$("rapide-clic").addEventListener("click", () => { if (!$("accord").checked) { dire("Coche la case des conditions de vente pour continuer.", "Tick the terms of sale box to continue."); $("accord").focus(); } });
radios("plan").forEach(r => r.addEventListener("change", () => {
  promoDit = null; if (promo) { ancienne = promo.session || ""; promo = { promo: promo.promo, amount: FORMULES[r.value].prix, original: FORMULES[r.value].prix }; }
  const u = new URL(location.href); u.searchParams.set("plan", r.value); try { history.replaceState(null, "", u); } catch {}
  dire(); if (boutique && etat !== "ferme") formulaireCarte();
}));
radios("moyen").forEach(r => r.addEventListener("change", () => dire()));
addEventListener("pageshow", e => { if (e.persisted) { occupe = false; textes(); } });

/* ---------- Retour après le paiement ---------- */
function montrer() {
  const T = {
    paye: ["Paiement reçu. Merci !", "Payment received. Thank you!", "Ta clé arrive par e-mail d’ici quelques minutes. Regarde aussi tes spams. En attendant, installe DustFX.", "Your key arrives by email within a few minutes. Check your spam folder too. Meanwhile, install DustFX."],
    encours: ["Paiement en cours", "Payment in progress", "Ta banque n’a pas encore confirmé. Ta clé partira par e-mail dès que ce sera fait. Ne paie pas une deuxième fois.", "Your bank has not confirmed yet. Your key will be emailed as soon as it does. Do not pay a second time."],
    rate: ["Paiement non terminé", "Payment not completed", "Rien n’a été débité. Tu peux réessayer ou choisir un autre moyen de paiement.", "Nothing was charged. You can try again or pick another payment method."],
    inconnu: ["On vérifie ton paiement", "Checking your payment", "Si ton paiement est passé, ta clé arrivera par e-mail. Sans nouvelle dans 15 minutes, écris-nous sur Discord avant de repayer.", "If your payment went through, your key will arrive by email. If you hear nothing within 15 minutes, message us on Discord before paying again."],
    utilise: ["Ce lien a déjà servi", "This link was already used", "Son paiement est passé ou en cours. La clé arrive par e-mail : regarde aussi tes spams. Un souci ? Écris-nous sur Discord.", "Its payment went through or is in progress. The key arrives by email: check your spam folder too. A problem? Message us on Discord."],
    annule: ["Ce lien n’est plus valable", "This link is no longer valid", "Demande un nouveau lien à la personne qui te l’a envoyé.", "Ask the person who sent it to you for a new one."]
  }[bilan], b = $("resultat-action");
  $("resultat-titre").textContent = dit(T[0], T[1]); $("resultat-texte").textContent = dit(T[2], T[3]);
  b.hidden = bilan === "annule";
  b.href = bilan === "rate" ? `checkout.html?${LIEN ? new URLSearchParams({ offer: LIEN }) : "plan=" + choix("plan")}&lang=${langue}${SUITE}` : INSTALLEUR;
  b.textContent = bilan === "rate" ? dit("Réessayer", "Try again") : window.DUSTFX_MAC ? dit("Télécharger pour Mac (puce M)", "Download for Mac (M chip)") : dit("Télécharger pour Windows", "Download for Windows");
}
function conclure(r) { bilan = r; $("caisse").hidden = $("titre-caisse").hidden = true; $("resultat").hidden = false; montrer(); $("resultat-titre").focus({ preventScroll: true }); }

async function demarrer() {
  const paye = demandes.get("paid");
  if (paye) {
    try {
      const r = await fetch(API + "/shop/session?" + new URLSearchParams({ id: paye }), { credentials: "omit", cache: "no-store", signal: AbortSignal.timeout(60000) });
      if (!r.ok) throw 0;
      const s = await r.json();
      return conclure(s.paid ? "paye" : s.complete ? "encours" : "rate");
    } catch { return conclure("inconnu"); }
  }
  if (LIEN) {
    try {
      const r = await fetch(API + "/shop/offer?" + new URLSearchParams({ id: LIEN }), { credentials: "omit", cache: "no-store", signal: AbortSignal.timeout(90000) });
      if (!r.ok) throw 0;
      const o = await r.json();
      if (o.state !== "open") return conclure(o.state === "paid" ? "utilise" : "annule");
      if (o.currency !== "usd" || !(o.amount > 0)) throw 0;
      offre = o; boutique = { page: true, passes: null };
      $("formules").hidden = true; $("recap-nom").classList.remove("invisible"); $("caisse").classList.remove("en-attente");
      return formulaireCarte();
    } catch { etat = "ferme"; return dire("La boutique ne répond pas. Réessaie dans une minute.", "The store is not answering. Try again in a minute."); }
  }
  try {
    const r = await fetch(API + "/shop/status", { credentials: "omit", cache: "no-store", signal: AbortSignal.timeout(90000) }), s = r.ok ? await r.json() : null;
    /* Les prix affichés doivent être ceux que le serveur vend. */
    if (!s || s.currency !== "usd" || !s.plans || VENDUES.some(f => s.plans[f] !== FORMULES[f].prix)) throw 0;
    const p = s.passes, valide = p && /^https:\/\/[a-z0-9-]+\.mysellauth\.com$/.test(p.url) && Array.isArray(p.variants?.pro);
    boutique = { page: s.page === true, passes: valide ? p : null };
    if (boutique.passes?.variants[choix("plan")] && demandes.get("pay") === "pass") radios("moyen")[1].checked = true;
    await formulaireCarte();
  } catch { etat = "ferme"; dire("La boutique ne répond pas. Réessaie dans une minute.", "The store is not answering. Try again in a minute."); }
}
apresTraduction.push(textes);
/* Jamais le prix des formules publiques, même un instant, sur un lien privé. */
if (LIEN) $("caisse").classList.add("en-attente");
traduire();
demarrer();
