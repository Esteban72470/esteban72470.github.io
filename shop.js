"use strict";
const config = window.DATAKY_SHOP || {};
const locale = document.getElementById("locale");
const languageField = document.getElementById("checkout-language");
const trial = document.getElementById("trial-code-block");
const code = document.getElementById("trial-code");
const trialStatus = document.getElementById("trial-status");
const buy = document.getElementById("buy");
const checkoutStatus = document.getElementById("checkout-status");
const messages = {
  fr: {copied:"Code copié.",select:"Le code est sélectionné. Copie-le avec ton clavier.",ready:"Paiement sécurisé via Stripe.", cancelled:"Paiement annulé. Tu peux reprendre quand tu veux.", pending:"Merci. Ta clé sera envoyée par e-mail dès confirmation du paiement.", unavailable:"Le paiement est temporairement indisponible.", sandbox:"Paiement de test. Aucune somme réelle ne sera débitée."},
  en: {copied:"Code copied.",select:"Code selected. Use your keyboard to copy it.",ready:"Secure payment via Stripe.", cancelled:"Checkout cancelled. You can try again at any time.", pending:"Thanks. We will email your key when the payment is confirmed.", unavailable:"Checkout is temporarily unavailable.", sandbox:"Test checkout. No real money will be charged."}
};
let language = new URLSearchParams(location.search).get("lang") === "fr" ? "fr" : "en";
let paymentMode = "";
const checkoutResult = new URLSearchParams(location.search).get("checkout");
const resultKeys = {cancelled:"cancelled",pending:"pending",unavailable:"unavailable"};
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
document.getElementById("checkout").addEventListener("submit", () => { buy.disabled = true; });
window.addEventListener("pageshow", () => { buy.disabled = !paymentMode; });
fetch("https://dataky-fx-commercial.onrender.com/shop/status", {credentials:"omit", cache:"no-store"})
  .then(response => response.ok ? response.json() : null)
  .then(status => {
    if (status && (status.mode === "test" || status.mode === "live") && status.amount === 1990 && status.currency === "usd") {
      paymentMode = status.mode;
      buy.disabled = false;
      translate();
    }
  }).catch(() => {});
translate();
