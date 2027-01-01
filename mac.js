"use strict";
/* Visiteur sur Mac : mêmes pages, avec les textes et les fichiers du Mac. Le Mac est reconnu tout seul ;
   le choix Windows ou Mac de la formule gratuite permet de changer (?mac=1 ou ?mac=0, gardé d'une page à l'autre). */
window.DUSTFX_MAC = (() => {
  const force = new URLSearchParams(location.search).get("mac");
  /* Un iPad se présente comme un Mac, mais il a un écran tactile. */
  const surMac = /^Mac/.test(navigator.platform || "") && !(navigator.maxTouchPoints > 1);
  const choisi = force === "1" || force === "0" ? force : "", mac = choisi ? choisi === "1" : surMac;
  window.DUSTFX_CHOIX = choisi && "&mac=" + choisi;
  if (choisi) document.querySelectorAll("form.souscrire").forEach(f => { const c = document.createElement("input"); c.type = "hidden"; c.name = "mac"; c.value = choisi; f.append(c); });
  const bas = document.querySelector("#essai .bas");
  if (bas) {
    const choix = document.createElement("div"); choix.className = "systeme"; choix.setAttribute("role", "group"); choix.dataset.ariaFr = "Ton ordinateur"; choix.dataset.ariaEn = "Your computer";
    [["Windows", "0", !mac], ["Mac", "1", mac]].forEach(([nom, valeur, actif]) => {
      const a = document.createElement("a"); a.textContent = nom; a.href = "?mac=" + valeur + "#essai"; if (actif) a.setAttribute("aria-current", "true");
      a.addEventListener("click", e => { e.preventDefault(); if (actif) return; const u = new URL(location.href); u.searchParams.set("mac", valeur); u.hash = "essai"; location.href = u; });
      choix.append(a);
    });
    bas.prepend(choix);
  }
  if (!mac) return null;
  const VERSION = "2.4.0", BASE = `https://github.com/Esteban72470/Dataky-FX-Downloads/releases/download/v${VERSION}/DustFX-Mac-`;
  const PUCE = `${BASE}Apple-Silicon-${VERSION}.dmg`, INTEL = `${BASE}Intel-${VERSION}.dmg`;
  const BESOIN = ["Un Mac avec macOS 14 ou plus récent, une connexion Internet pendant l’utilisation de l’atelier et Roblox Studio pour intégrer tes effets.", "A Mac with macOS 14 or later, an internet connection while using the app and Roblox Studio to integrate your effects."];
  const OUVRIR = ["Glisse DustFX dans Applications et ouvre-le. macOS affiche une alerte : ferme-la, va dans Réglages Système, Confidentialité et sécurité, descends, puis clique sur « Ouvrir quand même ». C’est à faire une seule fois.", "Drag DustFX into Applications and open it. macOS shows a warning: close it, go to System Settings, Privacy & Security, scroll down, then click “Open Anyway”. You only do this once."];
  const QUEL = ["Menu Pomme, puis « À propos de ce Mac ». Si tu lis « Puce Apple M1 » ou une autre puce M, prends Apple Silicon. Si tu lis « Processeur Intel », prends Intel.", "Apple menu, then “About This Mac”. If it says “Chip Apple M1” or another M chip, take Apple Silicon. If it says “Processor Intel”, take Intel."];
  const MOTS = [
    [/Un PC Windows avec TPM, une connexion Internet pendant.*effets\./, BESOIN[0]], [/A Windows PC with TPM, an internet connection while.*effects\./, BESOIN[1]],
    [/L’activation nécessite une connexion Internet et un PC avec TPM/, "L’activation nécessite une connexion Internet"], [/Activation requires an internet connection and a PC with TPM/, "Activation requires an internet connection"],
    [/Il faut une connexion Internet et un PC avec TPM/, "Il faut une connexion Internet"], [/You need an internet connection and a PC with TPM/, "You need an internet connection"],
    [/Pour Windows\./, "Pour Mac."], [/For Windows\./, "For Mac."], [/s’installe sur Windows/, "s’installe sur Mac"], [/installs on Windows/, "installs on Mac"], [/Télécharger pour Windows/, "Télécharger pour Mac (puce M)"], [/Download for Windows/, "Download for Mac (M chip)"], [/Télécharger la 2\.\d+\.\d+/, "Télécharger pour Mac (puce M)"], [/^Download 2\.\d+\.\d+/, "Download for Mac (M chip)"],
    [/application Windows/, "application Mac"], [/a Windows app/, "a Mac app"],
    [/Depuis la 1\.7\.1\s?[:,] ferme.*dossier\./, "Télécharge la dernière version et remplace DustFX dans Applications. Tes projets restent."], [/From 1\.7\.1[:,] close.*folder\./, "Download the latest version and replace DustFX in Applications. Your projects stay."],
    [/Si Windows ou ton antivirus affiche une alerte, montre-la/, "Au premier lancement, macOS affiche une alerte : c’est normal, l’app n’est pas passée par Apple. Pour toute autre alerte, montre-la"], [/If Windows or your antivirus shows (a warning|an alert), show it/, "On first launch macOS shows a warning: that is expected, the app did not go through Apple. For any other warning, show it"],
    [/PC Windows/g, "Mac"], [/Windows PC/g, "Mac"], [/\bPC\b/g, "Mac"]
  ];
  /* Tant que le Mac attend sa version, la page dit laquelle on télécharge. */
  const affiche = document.querySelector("#nouveautes .version"), actuelle = affiche?.textContent.replace("Version ", "");
  if (affiche && actuelle !== VERSION) Object.assign(affiche.dataset, { fr: `Version ${actuelle}, bientôt sur Mac (aujourd’hui : ${VERSION})`, en: `Version ${actuelle}, coming soon to Mac (today: ${VERSION})` });
  const dire = t => MOTS.reduce((s, [avant, apres]) => s.replace(avant, apres), t);
  document.documentElement.classList.add("mac");
  document.querySelectorAll("[data-fr][data-en]").forEach(n => { n.dataset.fr = dire(n.dataset.fr); n.dataset.en = dire(n.dataset.en); });
  document.querySelectorAll('a[href*="/DataKy-FX-Studio-Setup"]').forEach(a => { a.href = PUCE; });
  const poids = document.querySelector("#essai .poids");
  if (poids) { const a = document.createElement("a"); a.className = "lien"; a.href = INTEL; a.textContent = "Mac with an Intel processor"; Object.assign(a.dataset, { fr: "Mac avec processeur Intel", en: "Mac with an Intel processor" }); poids.replaceWith(a); }
  const faq = document.querySelector("#faq .faq");
  if (faq) [["Comment ouvrir DustFX sur mon Mac ?", "How do I open DustFX on my Mac?", OUVRIR, "alerte:2 bloque:2 warning:2 blocked:2 ouvrir+mac:3 open+mac:3 gatekeeper:3 verifie:1.6 verify:1.6"], ["Mon Mac est Apple Silicon ou Intel ?", "Is my Mac Apple Silicon or Intel?", QUEL, "intel:3 silicon:3 puce:3 chip:3 m1:3 m2:3 m3:3 m4:3"]].reverse().forEach(([fr, en, r, mots]) => {
    const d = faq.firstElementChild.cloneNode(true), q = d.querySelector("summary span"), p = d.querySelector("p");
    d.open = false; d.dataset.mots = mots; Object.assign(q.dataset, { fr, en }); Object.assign(p.dataset, { fr: r[0], en: r[1] }); faq.firstElementChild.after(d);
  });
  /* Les fiches de l'assistant : mêmes remplacements, sauf l'installation et l'alerte, propres au Mac. */
  const fiches = liste => liste.forEach(f => {
    if (f.id === "installer") { f.l = PUCE; f.r = [`Télécharge DustFX (choisis Intel si ton Mac n’a pas de puce Apple). ${OUVRIR[0]} La formule gratuite ne demande ni carte ni clé.`, `Download DustFX (choose Intel if your Mac has no Apple chip). ${OUVRIR[1]} The free plan needs no card and no key.`]; }
    for (const cle of ["q", "r", "t"]) if (f[cle]) f[cle] = f[cle].map(dire);
  });
  return { PUCE, INTEL, dire, fiches };
})();
