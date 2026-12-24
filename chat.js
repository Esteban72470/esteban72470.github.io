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
      rien: "Je n’ai pas la réponse à cette question. L’équipe peut t’aider dans un ticket sur Discord ou avec le formulaire de contact.", trop: "Tu vas vite ! Attends quelques minutes avant ta prochaine question.",
      discord: "Ouvrir Discord", contact: "Écrire à l’équipe" },
    en: { ouvrir: "Got a question?", titre: "DustFX assistant", fermer: "Close the assistant", champ: "Type your question", envoyer: "Send",
      note: "Automatic assistant, it can be wrong. Never share your key.", bonjour: "Hi! I can help you pick a plan, install DustFX or find support.",
      ia: "AI answer", faq: "From the FAQ", attente: "Thinking", reveil: "The server is waking up, a few more seconds",
      cle: "That looks like a license key. I did not send it: keep it to yourself.", hors: "I can only help with DustFX and your Roblox effects.",
      rien: "I do not have the answer to that one. The team can help in a Discord ticket or through the contact form.", trop: "That was quick! Wait a few minutes before your next question.",
      discord: "Open Discord", contact: "Contact the team" }
  };
  const t = cle => T[langue][cle], texte = n => n ? n.dataset[langue] || n.textContent : "";
  /* « Une question ? » ne laisse jamais le signe seul à la ligne. */
  const colle = s => s.replace(/ ([?!:;»])/g, "\u00a0$1");
  const plat = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’']/g, " ");

  /* La FAQ est lue dans la page : une seule version des réponses. data-mots contient des débuts de mots. */
  const fiches = [...document.querySelectorAll("[data-mots]")].map(n => n.matches("details")
    ? { mots: n.dataset.mots.split(" "), question: () => texte(n.querySelector("summary span")), reponse: () => texte(n.querySelector("p")), lien: n.dataset.lien }
    : { mots: n.dataset.mots.split(" "), question: () => langue === "fr" ? n.dataset.questionFr : n.dataset.questionEn, lien: n.dataset.lien,
        reponse: () => n.matches(".offres") ? [...n.querySelectorAll(".offre")].map(o => `${texte(o.querySelector("h3"))} : ${texte(o.querySelector(".prix span"))} (${texte(o.querySelector(".faits span"))}).`).join("\n").replace(/ : /g, langue === "fr" ? " : " : ": ") : texte(n) });
  function chercher(question) {
    const mots = plat(question).split(/[^a-z0-9]+/).filter(Boolean); let mieux = null, note = 0;
    for (const f of fiches) { const n = f.mots.filter(d => mots.some(m => m.startsWith(d))).length; if (n > note) { note = n; mieux = f; } }
    return mieux;
  }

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
  const SUR = /(https:\/\/(?:dataky-fx\.onrender\.com|discord\.gg\/jjjh46dxhR|github\.com\/Esteban72470\/Dataky-FX-Downloads)[^\s)]*|datakyfx\.sales@gmail\.com)/;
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
  const aide = () => [[discord, t("discord")], ["#support", t("contact")]];
  function depuisFaq(question) {
    const f = chercher(question);
    if (f) bulle("elle", f.reponse(), t("faq"), f.lien ? [[f.lien, langue === "fr" ? "Voir sur la page" : "See on the page"]] : []); else bulle("elle", t("rien"), "", aide());
    return Boolean(f);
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
    if (CLE.test(question)) { bulle("elle", t("cle")); champ.value = ""; return; }
    occupe = envoi.disabled = true; q(".aide-idees")?.remove(); bulle("moi", question); champ.value = ""; hauteur(); let ok = true;
    if (ia) {
      const attente = bulle("elle attente", t("attente")), lent = setTimeout(() => { attente.textContent = t("reveil"); }, 7000); perso.etat("pense");
      try {
        const r = await demander(question); attente.remove();
        if (r.trop) { bulle("elle", t("trop")); ok = false; }
        else if (r.declined || !r.answer) bulle("elle", t("hors"));
        else { bulle("elle", r.answer, t("ia")); echanges.push({ role: "user", content: question }, { role: "assistant", content: r.answer.slice(0, 4000) }); }
      } catch { ia = false; attente.remove(); ok = depuisFaq(question); }
      clearTimeout(lent);
    } else ok = depuisFaq(question);
    perso.un(ok ? "parle" : "repos", 1600); occupe = envoi.disabled = false;
  }
  function accueil() {
    if (fil.querySelector(".moi")) return;
    fil.textContent = ""; bulle("elle", t("bonjour")); const d = document.createElement("div"); d.className = "aide-idees";
    fiches.filter(f => f.question()).slice(0, 4).forEach(f => { const b = document.createElement("button"); b.type = "button"; b.textContent = colle(f.question()); b.addEventListener("click", () => { d.remove(); bulle("moi", f.question()); bulle("elle", f.reponse(), t("faq")); perso.un("parle", 1600); champ.focus({ preventScroll: true }); }); d.append(b); });
    fil.append(d); fil.scrollTop = 0;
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
