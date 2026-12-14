"use strict";
// Cookieless audience count: one small beacon per page and per important click.
// Nothing is stored in the browser; Do Not Track and Global Privacy Control are honoured.
(() => {
  if (navigator.doNotTrack === "1" || navigator.globalPrivacyControl) return;
  const endpoint = "https://dataky-fx-commercial.onrender.com/hit";
  const params = new URLSearchParams(location.search);
  let referrer = "";
  try { referrer = document.referrer ? new URL(document.referrer).hostname : ""; } catch {}
  const tag = (params.get("ref") || params.get("utm_source") || "").toLowerCase().slice(0, 40);
  function send(event) {
    const body = JSON.stringify({e: event, p: location.pathname, r: referrer, s: tag, l: document.documentElement.lang});
    try {
      if (navigator.sendBeacon && navigator.sendBeacon(endpoint, new Blob([body], {type: "text/plain"}))) return;
      fetch(endpoint, {method: "POST", body, keepalive: true, mode: "cors", credentials: "omit",
                       headers: {"Content-Type": "text/plain"}}).catch(() => {});
    } catch {}
  }
  send("view");
  document.addEventListener("click", e => {
    const link = e.target.closest("a, button");
    if (!link) return;
    const href = link.getAttribute("href") || "";
    if (href.includes("Installer-Web.exe") || href.includes("/releases/")) send("download");
    else if (href.includes("discord.gg")) send("discord");
    else if (link.id === "copy-code") send("trial_copy");
  }, {capture: true});
  const checkout = document.getElementById("checkout");
  if (checkout) checkout.addEventListener("submit", () => send("buy"));
})();
