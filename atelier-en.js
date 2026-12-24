"use strict";
/* Aperçu de l'atelier en anglais. La page est écrite en français et ses textes servent aussi d'identifiants :
   on traduit donc seulement ce qui s'affiche. Anglais par défaut, ?lang=fr pour le français. */
const EN = new URLSearchParams(location.search).get("lang") !== "fr";
const dit = (() => {
  const MOTS = {
    "DustFX, mode édition": "DustFX, edit mode", "Entre ton code": "Enter your code", "Dans cet aperçu, n'importe quel code marche.": "In this preview, any code works.",
    "Entre un code pour continuer.": "Enter a code to continue.", "Activer ce PC": "Activate this PC", "Ce PC est activé": "This PC is activated", "Range ton code, tu n'en as plus besoin.": "Put your code away, you no longer need it.",
    "Ouvrir l'atelier": "Open the workshop", "Relier mon IA (MCP)": "Connect my AI (MCP)", "Recherche de mises à jour": "Checking for updates", "Utiliser un autre code": "Use another code",
    "Accueil": "Home", "Atelier": "Workshop", "Bibliothèque": "Library", "Connexions": "Connections", "Qu'est-ce qu'on crée ?": "What are we making?", "Pars d'une base, ou reprends ton dernier effet.": "Start from a base, or pick up your last effect.",
    "Effet vide": "Empty effect", "Une scène et une timeline.": "A scene and a timeline.", "Depuis une vidéo": "From a video", "Ta référence reste à côté de l'aperçu.": "Your reference stays next to the preview.",
    "Depuis une recette": "From a recipe", "Ouvre un effet enregistré en JSON.": "Opens an effect saved as JSON.", "Avec ton IA": "With your AI", "Copie la commande MCP.": "Copies the MCP command.", "Reprendre": "Resume", "Tous les projets": "All projects",
    "Aurore polaire · R6": "Northern lights · R6", "Aurore polaire": "Northern lights", "Aurore · R6": "Aurora · R6", "61 pistes, 70 objets.": "61 tracks, 70 objects.", "Déconnecté, aperçu intégré": "Disconnected, built-in preview", "Connecté": "Connected",
    "Connecter": "Connect", "Couper": "Disconnect", "Ton IA": "Your AI", "Commande MCP prête": "MCP command ready", "Copier": "Copy", "Tu n'as plus besoin de ton code": "You no longer need your code", "Changer": "Change",
    "13 603 textures, beams et meshes": "13,603 textures, beams and meshes", "Ouvrir la bibliothèque": "Open the library", "Exporter": "Export", "Enregistrer": "Save", "Enregistré": "Saved", "Scène": "Scene", "Émettre": "Emit", "Vider": "Clear", "Boucle": "Loop",
    "Teinte": "Tint", "Ajouter à l'effet": "Add to the effect", "Voir dans l'atelier": "See in the workshop",
    "Code d'activation": "Activation code", "Ton code": "Your code", "La mascotte de DustFX s'accroche au bord de la fenêtre": "The DustFX mascot holding on to the edge of the window", "Principale": "Main", "Rechercher": "Search", "Réglages": "Settings", "Les réglages": "Settings",
    "Commencer un effet": "Start an effect", "La mascotte de DustFX, un petit personnage blanc tout en cubes, s'accroche au bord du panneau": "The DustFX mascot, a small white blocky character, holding on to the edge of the panel", "La liste des projets": "The project list",
    "Ouvrir Aurore polaire · R6 dans l'atelier": "Open Northern lights · R6 in the workshop", "Rendu de l'effet Aurore polaire : aurore verte au-dessus d'un lac, personnage R6 de dos": "Render of the Northern lights effect: green aurora over a lake, R6 character seen from behind",
    "Rendu de l'effet Aurore polaire, personnage R6 de dos face à un lac": "Render of the Northern lights effect, R6 character seen from behind facing a lake", "Vue": "View", "Annuler": "Undo", "Rétablir": "Redo", "L'export": "Export", "Outils": "Tools", "Tiroir": "Drawer",
    "Lecture": "Play", "Revenir au début": "Back to the start", "Tête de lecture": "Playhead", "Chercher dans la bibliothèque": "Search the library", "Chercher parmi 13 603": "Search 13,603 items", "Page précédente": "Previous page", "Page suivante": "Next page", "Aperçu de l'élément": "Item preview",
    "Anneau tech": "Tech ring", "Orbe électrique": "Electric orb", "Anneau de fumée": "Smoke ring", "Éclat prisme": "Prism burst", "Triple spirale": "Triple spiral", "Soleil à pointes": "Spiked sun", "Cercle alchimique": "Alchemy circle", "Anneau prisme": "Prism ring", "Double anneau": "Double ring",
    "Cible": "Target", "Sceau foudre": "Lightning seal", "Reflet prisme": "Prism flare", "Nuage doux": "Soft cloud", "Anneau de poussière": "Dust ring", "Étincelle spirale": "Spiral spark", "Anneau de vent": "Wind ring", "Orbite": "Orbit", "Cadre sci-fi": "Sci-fi frame",
    "Sphère": "Sphere", "Tore": "Torus", "Cône": "Cone", "Cylindre": "Cylinder", "Croissant": "Crescent", "Blanc": "White", "Bleu": "Blue", "Vert": "Green", "Caméra": "Camera", "Tête": "Head", "Torse": "Torso", "Bras droit": "Right arm", "Bras gauche": "Left arm",
    "Aperçu": "Preview", "Disposition": "Layout", "Références": "References", "Recette": "Recipe", "Mannequin": "Dummy", "Sol": "Ground", "Intensité": "Intensity", "Taille": "Size", "Poser une clé ici": "Set a key here", "Supprimer": "Delete",
    "Scène vide": "Empty scene", "Ouvre les textures à gauche et cliques-en une.": "Open the textures on the left and click one.", "Studio est connecté": "Studio is connected", "Studio n'est pas connecté": "Studio is not connected",
    "Dans l'app, l'effet joue ici directement dans ton jeu.": "In the app, the effect plays here, right in your game.", "Connecte Roblox Studio pour voir l'effet dans ton jeu.": "Connect Roblox Studio to see the effect in your game.", "Revenir à l'aperçu": "Back to the preview",
    "Clique pour ajouter à l'effet.": "Click to add it to the effect.", "Ajoute une vidéo : elle reste ouverte à côté de l'aperçu pendant que tu animes.": "Add a video: it stays open next to the preview while you animate.", "Changer de vidéo": "Change video", "Ajouter une vidéo": "Add a video",
    "Note l'intention de l'effet pour la garder sous les yeux.": "Write down what the effect should convey, to keep it in sight.", "Les éléments que tu ajoutes s'écrivent ici.": "The items you add are written here.", "Copier le JSON": "Copy the JSON", "Aucun objet pour l'instant.": "No objects yet.",
    "Dans l'app, ce bouton copie ta commande MCP.": "In the app, this button copies your MCP command.", "Aucun élément ajouté à retirer.": "No added items to remove.", "Éléments retirés. Annuler les remet.": "Items removed. Undo brings them back.",
    "Dans l'app, l'image du rendu est enregistrée ici.": "In the app, the rendered image is saved from here.", "JSON copié.": "JSON copied.", "La copie est bloquée ici. Sélectionne le texte à la main.": "Copying is blocked here. Select the text by hand.",
    "Studio connecté, pour de faux : cet aperçu ne touche pas à ton jeu.": "Studio connected, just for show: this preview does not touch your game."
  };
  /* Phrases à trous. Ce que le visiteur a tapé (recherche) n'est jamais traduit. */
  const PHRASES = [
    [/^Arrêté à (.+) s sur (.+)\.$/, (a, b) => `Stopped at ${a} s of ${b}.`], [/^sur (.+) s$/, a => `of ${a} s`], [/^(\d+) objets? sur 400$/, n => `${n} object${n === "1" ? "" : "s"} of 400`],
    [/^Page (\d+) sur (\d+)$/, (a, b) => `Page ${a} of ${b}`], [/^(\d+) résultats?$/, n => `${n} result${n === "1" ? "" : "s"}`], [/^Rien ne s'appelle « ([^]*) »\. Essaie « anneau » ou « prisme »\.$/, q => `Nothing is called “${q}”. Try “ring” or “prism”.`],
    [/^(.+) : pas encore dans cet aperçu\.$/, a => `${dit(a)}: not in this preview yet.`], [/^Clé posée sur (.+) à (.+) s\.$/, (a, b) => `Key set on ${dit(a)} at ${b} s.`], [/^(.+), à déplacer avec la souris ou les flèches$/, a => `${dit(a)}, move it with the mouse or arrow keys`],
    [/^Ajouté à (.+)$/, a => `Added to ${dit(a)}`], [/^Ajouter (.+)$/, a => `Add ${dit(a)}`]
  ];
  return s => {
    if (!EN) return s;
    const net = s.trim().replace(/\u00a0/g, " "); if (!net) return s;
    let t = Object.hasOwn(MOTS, net) ? MOTS[net] : null;
    if (t === null) for (const [re, f] of PHRASES) { const m = net.match(re); if (m) { t = f(...m.slice(1)); break; } }
    return t === null ? s : s.replace(s.trim(), () => t);
  };
})();
{
  const ATTRIBUTS = ["aria-label", "title", "placeholder", "alt"];
  const texte = n => { if (n.parentElement?.closest("textarea,pre,script,style")) return; const t = dit(n.data); if (t !== n.data) n.data = t; };
  const attribut = (n, a) => { const v = n.getAttribute(a); if (v) { const t = dit(v); if (t !== v) n.setAttribute(a, t); } };
  const tout = n => {
    if (n.nodeType === 3) return texte(n); if (n.nodeType !== 1) return;
    for (const e of [n, ...n.querySelectorAll("[aria-label],[title],[placeholder],[alt]")]) ATTRIBUTS.forEach(a => attribut(e, a));
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT); while (w.nextNode()) texte(w.currentNode);
  };
  if (EN) {
    document.documentElement.lang = "en"; document.title = dit(document.title); tout(document.body);
    /* L'observateur passe avant l'affichage : le français n'apparaît jamais à l'écran. */
    new MutationObserver(l => { for (const m of l) if (m.type === "attributes") attribut(m.target, m.attributeName); else if (m.type === "characterData") texte(m.target); else m.addedNodes.forEach(tout); })
      .observe(document.body, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ATTRIBUTS });
  }
  document.querySelectorAll("[data-autre-langue]").forEach(b => {
    b.textContent = b.dataset.autreLangue === "long" ? (EN ? "Français" : "English") : EN ? "FR" : "EN"; b.setAttribute("aria-label", EN ? "Lire en français" : "Read in English");
    b.addEventListener("click", () => { const u = new URL(location.href); u.searchParams.set("lang", EN ? "fr" : "en"); location.assign(u); });
  });
}
