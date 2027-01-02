"use strict";
/* Assistant du site. Il demande une réponse au serveur ; si l'IA est fermée ou injoignable, il répond avec la FAQ de la page.
   La conversation reste dans cet onglet : rien n'est enregistré. */
{
  const ROUTE = "https://dataky-fx-commercial.onrender.com/chat", MAX = 600, CLE = /dkfx[\W_]*[a-z0-9_-]{24,}/i;
  const discord = (window.DATAKY_SHOP || {}).discord || "https://discord.gg/jjjh46dxhR";
  const T = {
    fr: { ouvrir: "Une question ?", titre: "Assistant DustFX", fermer: "Fermer l’assistant", champ: "Écris ta question", envoyer: "Envoyer",
      note: "Assistant automatique, il peut se tromper. Ne partage jamais ta clé.", bonjour: "Salut ! Je peux t’aider à choisir une formule, à installer DustFX ou à trouver de l’aide.",
      ia: "Réponse par IA", faq: "Réponse de la FAQ", attente: "Je réfléchis", reveil: "Le serveur se réveille, encore quelques secondes",
      cle: "On dirait une clé de licence. Je ne l’ai pas envoyée : garde-la pour toi.", hors: "Je peux seulement t’aider sur DustFX et tes effets Roblox.",
      voir: "Voir sur la page", aussi: "Voir aussi", essaie: "Tu peux aussi me demander",
      rien: "Je n’ai pas la réponse à cette question. Essaie avec d’autres mots, ou demande à l’équipe.", trop: "Tu vas vite ! Attends quelques minutes avant ta prochaine question.",
      discord: "Ouvrir Discord", contact: "Écrire à l’équipe" },
    en: { ouvrir: "Got a question?", titre: "DustFX assistant", fermer: "Close the assistant", champ: "Type your question", envoyer: "Send",
      note: "Automatic assistant, it can be wrong. Never share your key.", bonjour: "Hi! I can help you pick a plan, install DustFX or find support.",
      ia: "AI answer", faq: "From the FAQ", attente: "Thinking", reveil: "The server is waking up, a few more seconds",
      cle: "That looks like a license key. I did not send it: keep it to yourself.", hors: "I can only help with DustFX and your Roblox effects.",
      voir: "See more", aussi: "See also", essaie: "You can also ask me",
      rien: "I do not have the answer to that one. Try other words, or ask the team.", trop: "That was quick! Wait a few minutes before your next question.",
      discord: "Open Discord", contact: "Contact the team" }
  };
  const t = (cle, l = langue) => T[l][cle], texte = (n, l) => n ? n.dataset[l] || n.textContent : "";
  /* « Une question ? » ne laisse jamais le signe seul à la ligne. */
  const colle = s => s.replace(/ ([?!:;»])/g, "\u00a0$1");

  /* Les fiches de reponses.js, puis la FAQ et les prix lus dans la page : une seule version de ces réponses. */
  const place = l => l === "fr" ? 0 : 1;
  const fiches = [...Reponses.FICHES.map(f => ({ m: f.m, id: f.id, humeur: f.h, question: l => f.q ? f.q[place(l)] : "", reponse: l => f.r[place(l)],
      liens: l => [...(f.l ? [[f.l, f.t ? f.t[place(l)] : t("voir", l)]] : []), ...(f.a ? aide(l) : [])] })),
    ...[...document.querySelectorAll("[data-mots]")].map(n => {
      const liens = l => n.dataset.lien ? [[n.dataset.lien, t("voir", l)]] : [];
      if (n.matches("details")) return { m: n.dataset.mots, id: "", liens, question: l => texte(n.querySelector("summary span"), l), reponse: l => texte(n.querySelector("p"), l) };
      if (n.matches(".offres")) return { m: n.dataset.mots, id: "prix", liens, question: l => l === "fr" ? n.dataset.questionFr : n.dataset.questionEn,
        reponse: l => [...n.querySelectorAll(".offre")].map(o => `${texte(o.querySelector("h3"), l)}${l === "fr" ? " : " : ": "}${texte(o.querySelector(".prix span"), l)} (${texte(o.querySelector(".faits span"), l)}).`).join("\n") };
      return { m: n.dataset.mots, id: "", liens, question: () => "", reponse: l => texte(n, l) };
    })];
  const parId = id => fiches.find(f => f.id === id);

  const boite = document.createElement("div"); boite.className = "aide";
  boite.innerHTML = `<button type="button" class="aide-bouton" aria-expanded="false" aria-controls="aide"><span class="aide-perso"></span><span class="aide-texte"></span></button>
<section class="aide-panneau" id="aide" role="dialog" aria-labelledby="aide-titre" inert>
<span class="aide-perso"></span>
<header><h2 id="aide-titre"></h2><button type="button" class="aide-fermer"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 5l10 10M15 5L5 15"/></svg></button></header>
<div class="aide-fil" role="log" aria-live="polite" tabindex="-1"></div>
<form><textarea rows="1" maxlength="${MAX}" enterkeyhint="send"></textarea><button type="submit"><svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 16V4M5 9l5-5 5 5"/></svg></button></form>
<p class="aide-note"></p></section>`;
  document.body.append(boite);
  const q = s => boite.querySelector(s), bouton = q(".aide-bouton"), panneau = q(".aide-panneau"), fil = q(".aide-fil"), form = q("form"), champ = q("textarea"), envoi = q("form button");
  new Mascotte(q(".aide-bouton .aide-perso")); const perso = new Mascotte(q(".aide-panneau > .aide-perso"));
  const echanges = []; let ia = true, occupe = false;

  /* Seules les adresses connues deviennent des liens. */
  const SUR = /(https:\/\/(?:dust-fx\.com|(?:dustfx|dataky-fx)\.onrender\.com|discord\.gg\/jjjh46dxhR|github\.com\/Esteban72470\/Dataky-FX-Downloads)(?![\w@-]|[.:][\w@])[^\s)]*|datakyfx\.sales@gmail\.com)/;
  function lien(adresse, libelle) {
    const a = document.createElement("a"); a.textContent = libelle; a.href = adresse.includes("@") ? "mailto:" + adresse : adresse;
    if (/^https:/.test(a.href) && a.origin !== location.origin) { a.target = "_blank"; a.rel = "noopener"; } return a;
  }
  function bulle(qui, contenu, source, liens = []) {
    const p = document.createElement("div"); p.className = "aide-bulle " + qui;
    colle(contenu.replace(/\*\*/g, "")).split(SUR).forEach((bout, i) => {
      if (!(i % 2)) return p.append(bout);
      const fin = bout.match(/[.,;:!?]+$/)?.[0] || "", net = fin ? bout.slice(0, -fin.length) : bout; p.append(lien(net, net.replace(/^https:\/\//, "").replace(/^(github\.com)\/.+\//, "$1/…/")), fin);
    });
    if (liens.length) { const d = document.createElement("span"); d.className = "aide-liens"; liens.forEach(([adresse, libelle]) => d.append(lien(adresse, libelle))); p.append(d); }
    if (source) { const s = document.createElement("small"); s.textContent = source; p.append(s); }
    fil.append(p); fil.scrollTop = qui === "moi" ? fil.scrollHeight : Math.min(fil.scrollHeight, p.offsetTop - 60); return p;
  }
  const aide = (l = langue) => [[discord, t("discord", l)], ["#support", t("contact", l)]];
  const effacerIdees = () => fil.querySelectorAll(".aide-idees").forEach(n => n.remove());
  function idees(liste, l, titre) {
    effacerIdees(); if (!liste.length) return; const d = document.createElement("div"); d.className = "aide-idees";
    if (titre) { const s = document.createElement("small"); s.textContent = titre; d.append(s); }
    liste.forEach(f => { const b = document.createElement("button"); b.type = "button"; b.textContent = colle(f.question(l)); b.addEventListener("click", () => { if (occupe) return; effacerIdees(); bulle("moi", f.question(l)); repondre(f, l); perso.un("parle", 1600); if (matchMedia("(pointer: fine)").matches) champ.focus({ preventScroll: true }); }); d.append(b); });
    fil.append(d);
  }
  const repondre = (f, l) => bulle("elle", f.reponse(l), f.humeur ? "" : t("faq", l), f.liens(l).map(([adresse, libelle]) => [/^\w+\.html$/.test(adresse) ? adresse + "?lang=" + l : adresse, libelle]));
  function depuisFaq(question, l) {
    const trouve = Reponses.chercher(question, fiches), tete = trouve[0];
    if (!tete) { bulle("elle", t("rien", l), "", aide(l)); idees(["quoi", "prix", "installer"].map(parId), l, t("essaie", l)); return false; }
    /* « Bonjour, combien ça coûte ? » : la vraie question passe avant la politesse. */
    const choix = tete.f.humeur === 1 && trouve.find(x => !x.f.humeur && x.note >= 1.2) || tete; repondre(choix.f, l);
    if (choix.f.humeur) idees(["quoi", "prix", "installer"].map(parId), l, t("essaie", l));
    else idees(trouve.filter(x => x !== choix && x.f.question(l) && x.note >= Math.max(1.4, choix.note * .55)).slice(0, 2).map(x => x.f), l, t("aussi", l));
    return true;
  }
  async function demander(question) {
    const r = await fetch(ROUTE, { method: "POST", credentials: "omit", headers: { "Content-Type": "text/plain" }, signal: AbortSignal.timeout(60000),
      body: JSON.stringify({ messages: [...echanges.slice(-10), { role: "user", content: question }] }) });
    if (r.status === 429) return { trop: true };
    if (!r.ok) throw Error(String(r.status));
    return r.json();
  }
  async function poser(question) {
    question = question.trim().slice(0, MAX); if (!question || occupe) return;
    const l = Reponses.langueDe(question, langue);
    if (CLE.test(question)) { bulle("elle", t("cle", l)); champ.value = ""; return; }
    occupe = envoi.disabled = true; effacerIdees(); bulle("moi", question); champ.value = ""; hauteur(); let ok = true;
    try { if (ia) {
      const attente = bulle("elle attente", t("attente", l)), lent = setTimeout(() => { attente.textContent = t("reveil", l); }, 7000); perso.etat("pense");
      try {
        const r = await demander(question); attente.remove();
        if (r.trop) { bulle("elle", t("trop", l)); ok = false; }
        else if (r.declined || !r.answer) bulle("elle", t("hors", l));
        else { bulle("elle", r.answer, t("ia", l)); echanges.push({ role: "user", content: question }, { role: "assistant", content: r.answer.slice(0, 4000) }); }
      } catch { ia = false; attente.remove(); ok = depuisFaq(question, l); }
      clearTimeout(lent);
    } else ok = depuisFaq(question, l); } finally { occupe = envoi.disabled = false; }
    perso.un(ok ? "parle" : "repos", 1600);
  }
  function accueil() {
    if (fil.querySelector(".moi")) return;
    fil.textContent = ""; bulle("elle", t("bonjour")); idees(["quoi", "prix", "installer", "ia"].map(parId), langue); fil.scrollTop = 0;
  }
  function ouvrir(oui) {
    boite.classList.toggle("ouverte", oui); panneau.inert = !oui; bouton.inert = oui; bouton.setAttribute("aria-expanded", String(oui));
    if (oui) { perso.saute(); perso.un("heureux", 1100); (matchMedia("(pointer: fine)").matches ? champ : fil).focus({ preventScroll: true }); } else bouton.focus({ preventScroll: true });
  }
  const hauteur = () => { champ.style.height = "auto"; champ.style.height = Math.min(champ.scrollHeight, 120) + "px"; };
  bouton.addEventListener("click", () => ouvrir(true)); q(".aide-fermer").addEventListener("click", () => ouvrir(false));
  boite.addEventListener("keydown", e => { if (e.key === "Escape" && !panneau.inert) { e.stopPropagation(); ouvrir(false); } });
  fil.addEventListener("click", e => { if (e.target.closest('a[href^="#"]') && innerWidth < 700) ouvrir(false); });
  form.addEventListener("submit", e => { e.preventDefault(); poser(champ.value); });
  champ.addEventListener("input", hauteur);
  champ.addEventListener("keydown", e => { if (e.key === "Enter" && !e.shiftKey && !e.isComposing) { e.preventDefault(); poser(champ.value); } });
  const traduireAide = () => { q(".aide-texte").textContent = t("ouvrir"); q("#aide-titre").textContent = t("titre"); q(".aide-fermer").setAttribute("aria-label", t("fermer")); champ.placeholder = t("champ"); champ.setAttribute("aria-label", t("champ")); envoi.setAttribute("aria-label", t("envoyer")); q(".aide-note").textContent = t("note"); accueil(); };
  apresTraduction.push(traduireAide); traduireAide();
}
