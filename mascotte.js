"use strict";
/* Mascotte animée. Les images .perso et .curieux restent en place si ce script ne tourne pas.
   new Mascotte(element) la construit dans un élément ; .etat("repos" | "heureux" | "pense" | "parle" | "dort"), .saute(). */
const Mascotte = (() => {
  const calme = matchMedia("(prefers-reduced-motion: reduce)"), vivantes = new Set();
  const CALQUES = "assets/mascotte/";
  let souris = null, boucle = 0, dernierSigne = performance.now();

  /* Le regard suit le pointeur. La boucle s'arrête dès que tout le monde regarde au bon endroit. */
  function image() {
    let bouge = false;
    for (const m of vivantes) if (m.visible) bouge = m.regarder() || bouge;
    boucle = bouge ? requestAnimationFrame(image) : 0;
  }
  const lancer = () => { if (!boucle && !calme.matches) boucle = requestAnimationFrame(image); };
  const signe = () => { dernierSigne = performance.now(); for (const m of vivantes) if (m.nom === "dort") { m.etat("repos"); m.saute(); } };

  addEventListener("pointermove", e => { souris = e.pointerType === "touch" ? null : [e.clientX, e.clientY]; signe(); lancer(); }, { passive: true });
  document.documentElement.addEventListener("pointerleave", () => { souris = null; lancer(); });
  for (const type of ["keydown", "scroll", "pointerdown"]) addEventListener(type, () => { signe(); lancer(); }, { passive: true });
  setInterval(() => { if (!document.hidden && performance.now() - dernierSigne > 40000) for (const m of vivantes) if (m.nom === "repos" && m.visible) m.etat("dort"); }, 5000);

  return class {
    constructor(boite) {
      this.boite = boite; this.nom = "repos"; this.visible = false; this.x = this.y = 0; this.fixe = null;
      boite.classList.add("mascotte"); boite.setAttribute("aria-hidden", "true"); boite.dataset.etat = "repos";
      boite.innerHTML = `<span class="m-cadre"><span class="m-corps"><span class="m-tete"><img src="${CALQUES}tete.webp" alt="" draggable="false"><span class="m-yeux"><i class="m-oeil"><b></b></i><i class="m-oeil"><b></b></i></span></span></span></span>`
        + `<img class="m-main g" src="${CALQUES}main-g.webp" alt="" draggable="false"><img class="m-main d" src="${CALQUES}main-d.webp" alt="" draggable="false">`;
      this.tete = boite.querySelector(".m-tete"); this.yeux = boite.querySelector(".m-yeux");
      this.tete.addEventListener("click", () => { this.saute(); this.un("heureux", 1400); });
      new IntersectionObserver(l => { this.visible = l[l.length - 1].isIntersecting; boite.classList.toggle("arret", !this.visible); if (this.visible) lancer(); }).observe(boite);
      vivantes.add(this); this.cligner();
    }
    etat(nom) {
      clearTimeout(this.retour); this.nom = this.boite.dataset.etat = nom;
      this.fixe = nom === "pense" ? [.75, -.9] : nom === "dort" || nom === "heureux" ? [0, 0] : null; lancer();
    }
    /* Un état passager, puis retour au repos. */
    un(nom, duree) { this.etat(nom); this.retour = setTimeout(() => this.etat("repos"), duree); }
    saute() {
      if (calme.matches) return;
      this.saut?.cancel();
      this.saut = this.boite.querySelector(".m-corps").animate([
        { transform: "none", easing: "cubic-bezier(.25,1,.5,1)" }, { transform: "translateY(5%) scale(1.03,.95)", offset: .18, easing: "cubic-bezier(.22,1,.36,1)" },
        { transform: "translateY(-13%) scale(.98,1.03)", offset: .5, easing: "cubic-bezier(.645,.045,.355,1)" }, { transform: "translateY(2%) scale(1.015,.98)", offset: .8 }, { transform: "none" }], { duration: 620 });
    }
    cligner() {
      setTimeout(() => {
        if (this.visible && !document.hidden && !calme.matches && this.nom !== "dort") {
          this.boite.classList.add("cligne"); setTimeout(() => this.boite.classList.remove("cligne"), 110);
          if (Math.random() < .2) setTimeout(() => { this.boite.classList.add("cligne"); setTimeout(() => this.boite.classList.remove("cligne"), 110); }, 240);
        }
        this.cligner();
      }, 2200 + Math.random() * 3600);
    }
    regarder() {
      let vx = 0, vy = 0;
      if (this.fixe) [vx, vy] = this.fixe;
      else if (souris) {
        const r = this.boite.getBoundingClientRect(), dx = souris[0] - (r.left + r.width / 2), dy = souris[1] - (r.top + r.height * .45), d = Math.hypot(dx, dy) || 1, f = Math.min(1, d / 260);
        vx = dx / d * f; vy = dy / d * f;
      }
      this.x += (vx - this.x) * .14; this.y += (vy - this.y) * .14;
      const fini = Math.abs(vx - this.x) + Math.abs(vy - this.y) < .004; if (fini) { this.x = vx; this.y = vy; }
      this.yeux.style.transform = `translate(${(this.x * 5).toFixed(2)}%,${(this.y * 5).toFixed(2)}%)`;
      this.tete.style.transform = `translate(${(this.x * 1.1).toFixed(2)}%,${(this.y * .9).toFixed(2)}%) rotate(${(this.x * 1.8).toFixed(2)}deg)`;
      return !fini;
    }
  };
})();

{
  /* Les calques sont chargés avant l'échange : la page ne clignote pas. */
  const tete = new Image(); tete.src = "assets/mascotte/tete.webp";
  tete.decode().then(() => document.querySelectorAll("img.perso, img.curieux").forEach(img => {
    const boite = document.createElement("span"); boite.className = img.className; img.replaceWith(boite);
    const m = new Mascotte(boite), carte = boite.closest(".offre");
    if (carte) { const b = carte.querySelector("button"); for (const [quoi, nom] of [["pointerenter", "heureux"], ["focus", "heureux"], ["pointerleave", "repos"], ["blur", "repos"]]) b.addEventListener(quoi, () => { m.etat(nom); if (nom === "heureux") m.saute(); }); }
  })).catch(() => {});
}
