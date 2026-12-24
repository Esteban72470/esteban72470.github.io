"use strict";
const config = window.DATAKY_SHOP || {};
const API = "https://dataky-fx-commercial.onrender.com";
const BASE_PRICE = 1990;
const locale = document.getElementById("locale");
const languageField = document.getElementById("checkout-language");
const trial = document.getElementById("trial-code-block");
const code = document.getElementById("trial-code");
const trialStatus = document.getElementById("trial-status");
const buy = document.getElementById("buy");
const checkoutStatus = document.getElementById("checkout-status");
const checkoutForm = document.getElementById("checkout");
const promoBlock = document.getElementById("promo-block");
const promoInput = document.getElementById("promo-code");
const promoApply = document.getElementById("promo-apply");
const promoStatus = document.getElementById("promo-status");
const priceAmount = document.getElementById("price-amount");
const messages = {
  fr: {copied:"Code copié.",select:"Le code est sélectionné. Copie-le avec ton clavier.",ready:"Paiement sécurisé via Stripe.", cancelled:"Paiement annulé. Tu peux reprendre quand tu veux.", pending:"Merci. Ta clé sera envoyée par e-mail dès confirmation du paiement.", unavailable:"Le paiement est temporairement indisponible.", sandbox:"Paiement de test. Aucune somme réelle ne sera débitée.", promoChecking:"Vérification du code…", promoApplied:(code, label, price) => `Code ${code} appliqué (${label}) : tu paies ${price}.`, promoOffline:"Impossible de vérifier le code pour le moment. Réessaie.",
    promo_unknown:"Ce code promo n’existe pas. Vérifie l’orthographe.", promo_disabled:"Ce code promo n’est plus actif.", promo_expired:"Ce code promo a expiré.", promo_used_up:"Ce code promo a atteint son nombre maximum d’utilisations.", promo_unavailable:"Ce code promo ne s’applique pas au prix actuel.", promo_rate_limited:"Trop d’essais. Réessaie dans quelques minutes."},
  en: {copied:"Code copied.",select:"Code selected. Use your keyboard to copy it.",ready:"Secure payment via Stripe.", cancelled:"Checkout cancelled. You can try again at any time.", pending:"Thanks. We will email your key when the payment is confirmed.", unavailable:"Checkout is temporarily unavailable.", sandbox:"Test checkout. No real money will be charged.", promoChecking:"Checking the code…", promoApplied:(code, label, price) => `Code ${code} applied (${label}): you pay ${price}.`, promoOffline:"The code cannot be checked right now. Try again.",
    promo_unknown:"This promo code does not exist. Check the spelling.", promo_disabled:"This promo code is no longer active.", promo_expired:"This promo code has expired.", promo_used_up:"This promo code has reached its maximum number of uses.", promo_unavailable:"This promo code does not apply to the current price.", promo_rate_limited:"Too many attempts. Try again in a few minutes."}
};
let language = new URLSearchParams(location.search).get("lang") === "fr" ? "fr" : "en";
let paymentMode = "";
const checkoutResult = new URLSearchParams(location.search).get("checkout");
const resultKeys = {cancelled:"cancelled",pending:"pending",unavailable:"unavailable"};
const promoErrors = ["promo_unknown","promo_disabled","promo_expired","promo_used_up","promo_unavailable","promo_rate_limited"];
const promoResult = new URLSearchParams(location.search).get("promo_error");
// The server checks the code again at checkout; this preview only shows the buyer the price they will pay.
let promo = {code: "", quote: null, error: ""};
const dollars = cents => `$${(cents / 100).toFixed(2)}`;
function showPromo() {
  const quote = promo.quote;
  priceAmount.textContent = "";
  if (quote) {
    const was = document.createElement("s");
    was.className = "was";
    was.textContent = dollars(quote.original);
    priceAmount.append(was, dollars(quote.amount));
  } else {
    priceAmount.textContent = dollars(BASE_PRICE);
  }
  promoInput.setAttribute("aria-invalid", promo.error ? "true" : "false");
  promoStatus.className = "fine promo-status" + (quote ? " ok" : promo.error ? " error" : "");
  if (quote) promoStatus.textContent = messages[language].promoApplied(quote.code, quote.label, dollars(quote.amount));
  else if (promo.error) promoStatus.textContent = messages[language][promo.error] || messages[language].promoOffline;
  else promoStatus.textContent = promo.checking ? messages[language].promoChecking : "";
}
async function applyPromo() {
  const code = promoInput.value.trim().toUpperCase();
  promo = {code, quote: null, error: "", checking: !!code};
  showPromo();
  if (!code) return null;
  try {
    const query = new URLSearchParams({code, lang: language});
    const reply = await fetch(`${API}/shop/quote?${query}`, {credentials:"omit", cache:"no-store"});
    const data = await reply.json();
    if (promoInput.value.trim().toUpperCase() !== code) return null;
    promo = data.valid && data.currency === "usd" && data.original === BASE_PRICE
      ? {code, quote: data, error: ""}
      : {code, quote: null, error: promoErrors.includes(data.error_code) ? data.error_code : "promoOffline"};
  } catch {
    promo = {code, quote: null, error: "promoOffline"};
  }
  showPromo();
  return promo.quote;
}
function translate() {
  document.documentElement.lang = language;
  languageField.value = language;
  document.querySelectorAll("[data-fr][data-en]").forEach(node => { node.textContent = node.dataset[language]; });
  locale.textContent = language === "en" ? "FR" : "EN";
  locale.setAttribute("aria-label", language === "en" ? "Lire en français" : "Read in English");
  if (code.value) trialStatus.textContent = "";
  const result = resultKeys[checkoutResult];
  if (result) checkoutStatus.textContent = messages[language][result];
  else if (paymentMode) checkoutStatus.textContent = messages[language][paymentMode === "test" ? "sandbox" : "ready"];
  if (paymentMode === "test") buy.textContent = language === "fr" ? "Tester le paiement" : "Test checkout";
  if (checkoutResult === "promo") checkoutStatus.textContent = messages[language][promoErrors.includes(promoResult) ? promoResult : "unavailable"];
  showPromo();
}
locale.hidden = false;
locale.addEventListener("click", () => { language = language === "fr" ? "en" : "fr"; translate(); });
if (/^DKFX-[A-Za-z0-9_-]{43}$/.test(config.trialCode || "")) {
  code.value = config.trialCode;
  trial.hidden = false;
}
document.getElementById("copy-code").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(code.value);
    trialStatus.textContent = messages[language].copied;
  } catch {
    code.select();
    trialStatus.textContent = messages[language].select;
  }
});
promoApply.addEventListener("click", () => { applyPromo(); });
promoInput.addEventListener("keydown", event => {
  if (event.key === "Enter") { event.preventDefault(); applyPromo(); }
});
promoInput.addEventListener("input", () => {
  if (promo.code && promoInput.value.trim().toUpperCase() !== promo.code) { promo = {code: "", quote: null, error: ""}; showPromo(); }
});
checkoutForm.addEventListener("submit", async event => {
  const code = promoInput.value.trim().toUpperCase();
  promoInput.value = code;
  if (code && !(promo.code === code && promo.quote)) {
    // A code typed without "Apply": check it first so the buyer never pays more than they expect.
    event.preventDefault();
    buy.disabled = true;
    const quote = await applyPromo();
    buy.disabled = !paymentMode;
    if (quote) { buy.disabled = true; checkoutForm.submit(); }
    return;
  }
  buy.disabled = true;
});
window.addEventListener("pageshow", () => { buy.disabled = !paymentMode; });
fetch(`${API}/shop/status`, {credentials:"omit", cache:"no-store"})
  .then(response => response.ok ? response.json() : null)
  .then(status => {
    if (status && (status.mode === "test" || status.mode === "live") && status.amount === 1990 && status.currency === "usd") {
      if (/^[0-9]{17,20}$/.test(status.vouch)) {
        const reviews = document.querySelector("#vouch");
        reviews.href = "https://discord.com/channels/1585522822514614324/" + status.vouch;
        reviews.hidden = false;
      }
      paymentMode = status.mode;
      buy.disabled = false;
      promoBlock.hidden = false;
      translate();
    }
  }).catch(() => {});
translate();

document.querySelector("#join-paid").hidden = checkoutResult !== "pending";
const ticket = document.querySelector("#ticket");
ticket.addEventListener("submit", async event => {
  event.preventDefault();
  const button = ticket.querySelector("button");
  const output = ticket.querySelector("output");
  const say = (fr, en) => { output.textContent = language === "fr" ? fr : en; };
  if (button.disabled) return;
  button.disabled = true;
  say("Envoi en cours…", "Sending…");
  try {
    const result = await fetch(ticket.action, {
      method:"POST", body:new URLSearchParams(new FormData(ticket)), credentials:"omit",
      signal:AbortSignal.timeout(90000)
    });
    if (result.status === 429) return say("Trop de demandes. Réessaie plus tard.", "Too many requests. Try later.");
    if (result.status === 400) return say("Vérifie ton e-mail et ton message. Retire toute clé.", "Check your email and message. Remove any key.");
    if (!result.ok) throw Error();
    const {reference} = await result.json();
    if (!reference) throw Error();
    ticket.reset();
    say("Ticket envoyé. Référence #" + reference, "Ticket sent. Reference #" + reference);
  } catch {
    say("Envoi non confirmé. Contacte datakyfx.sales@gmail.com ou rejoins le Discord.",
        "Delivery unconfirmed. Email datakyfx.sales@gmail.com or join Discord.");
  } finally { button.disabled = false; }
});
