"use strict";
/* Réponses de l'assistant quand l'IA est fermée, et recherche tolérante aux fautes.
   Chaque fiche : m = débuts de mots (« mot:poids », 2 par défaut ; « a+b » exige les deux), q et r = [français, anglais], l = lien.
   Les prix, les requêtes et la FAQ restent lus dans la page (attributs data-mots). N'écrire ici que des faits vérifiés. */
const Reponses = (() => {
  const INSTALLEUR = window.DUSTFX_MAC?.PUCE || "https://github.com/Esteban72470/Dataky-FX-Downloads/releases/download/v2.3.4/DataKy-FX-Installer-Web.exe";
  const FICHES = [
    { id: "quoi", m: "app:1 ap:1 ser:1 appli:1 application:1 logiciel:1 software:1 program:1 tool:1 outil:1 dustfx:1 dust:1 dustx:1 dusfx:1 site:.8 website:.8 atelier:.8 workshop:.8 sert:1.6 servir:1.6 quoi:.7 koi:.7 what:.6 cest:.3 purpose:2 defini:2 expliqu:1.2 explain:1.2 presente:1.6 describe:1.2 about:.6",
      q: ["C’est quoi DustFX ?", "What is DustFX?"], l: "#fonctions",
      r: ["DustFX est une application Windows pour créer des effets visuels (VFX) pour Roblox : explosions, slashs, auras, sorts, cinématiques… Tu composes l’effet, tu règles son timing dans l’aperçu, puis tu l’exportes dans Roblox Studio.", "DustFX is a Windows app for making visual effects (VFX) for Roblox: explosions, slashes, auras, spells, cinematics… You build the effect, tune its timing in the preview, then export it to Roblox Studio."] },
    { id: "gratuit", m: "gratuit gratos free:2 fre:1.6 essai essayer trial demo test:1.2 tester:1.2 try:1.4 payant:1.6",
      q: ["C’est gratuit ?", "Is it free?"], l: "#tarifs",
      r: ["Oui, il y a une formule gratuite, sans carte, sans clé et sans limite de durée : 50 requêtes par semaine, soit environ 12 effets courants. Elle donne accès au même atelier que Pro.", "Yes, there is a free plan with no card, no key and no time limit: 50 requests per week, about 12 everyday effects. It has the same workshop as Pro."] },
    { id: "choisir", m: "choisir choix conseil:1.6 recommand recommend choose which:1.2 meilleur:.9 best:1.2 best+plan:1 meilleur+formule:1 differen vaut:1.4 worth should:.6 debut:1 beginner:1 plan:1 formule:1 abonnement:.8",
      q: ["Quelle formule choisir ?", "Which plan should I choose?"], l: "#tarifs",
      r: ["Commence par la formule gratuite pour vérifier que tout marche sur ton PC. Prends Pro si tu crées souvent, si tu produis beaucoup ou avec une IA. La formule À vie donne la même chose que Pro, payée une seule fois : c’est environ le prix de trois mois de Pro.", "Start with Free to check that everything works on your PC. Take Pro if you make effects often, at high volume or with an AI. Lifetime gives the same as Pro, paid once: it costs about the same as three months of Pro."] },
    { id: "paiement", m: "paiement payment paypal carte:1.4 card:1.4 stripe visa mastercard robux virement bancaire crypto moyen:1.2 method:1.2 securis:1.4 secure:1.4",
      q: ["Comment se passe le paiement ?", "How does payment work?"], l: "#tarifs",
      r: ["Tu paies sur ce site, en dollars US. La page de paiement affiche les moyens acceptés avant que tu confirmes. La carte passe par Stripe et nous ne la voyons jamais. On ne peut pas payer en Robux.", "You pay on this site, in US dollars. The checkout page shows the accepted payment methods before you confirm. Cards go through Stripe and we never see them. You cannot pay with Robux."] },
    { id: "rembourse", m: "rembours:3 refund:3 retract:3 withdraw:3 argent:1 money:1 recuperer:.8",
      q: ["Je peux être remboursé ?", "Can I get a refund?"], l: "conditions.html",
      r: ["Oui, dans les 14 jours après ton premier abonnement ou l’achat de la formule À vie : écris à datakyfx.sales@gmail.com et ce paiement est remboursé en entier. Ensuite, un mois commencé ou une formule À vie ne sont pas remboursés, sauf si le logiciel ne marche pas sur ton PC et qu’on ne peut pas le réparer.", "Yes, within 14 days of first subscribing or buying Lifetime: write to datakyfx.sales@gmail.com and that payment is refunded in full. After that, a month that has started or a Lifetime license is not refunded, unless the software does not work on your PC and we cannot fix it."] },
    { id: "changer-plan", m: "changer+plan:3 changer+formule:3 changer+abonnement:3 change+plan:3 switch+plan:3 plus+pro:1.2 passer+plus+pro:3 passe+plus+pro:3 upgrade:1.6 downgrade:3 superieur:2",
      q: ["Je peux passer de Plus à Pro ?", "Can I switch between Plus and Pro?"], l: "#tarifs",
      r: ["Plus n’est plus proposé aux nouveaux clients. Si tu l’as déjà, tu le gardes au même prix, et tu peux passer à Pro : dans DustFX, ouvre Bibliothèque puis « Gérer mon abonnement ». Stripe affiche le montant avant que tu confirmes. Ta clé et tes projets ne changent pas.", "Plus is no longer offered to new customers. If you already have it, you keep it at the same price, and you can move to Pro: in DustFX, open Library, then “Manage my subscription”. Stripe shows the amount before you confirm. Your key and your projects do not change."] },
    { id: "cle-absente", m: "cle:1.2 clef:1.2 trouve+cle:1.4 trouve+clef:1.4 find+key:1.4 key:1.2 licen:1 code:.8 recu:1.8 recois:1.8 recevoir:1.4 receive:1.8 received:1.8 got:1 arrive:1.4 mail:1.6 email:1.6 spam:2 where+key:1.4 ou+cle:1.4 paid:1 paye:.8 livraison:2 delivery:2",
      q: ["Je n’ai pas reçu ma clé", "I did not get my key"],
      r: ["La clé arrive par e-mail quelques minutes après le paiement, à l’adresse saisie au paiement. Regarde d’abord dans tes spams. Si tu ne la trouves pas, écris à datakyfx.sales@gmail.com ou ouvre un ticket sur Discord, sans jamais y mettre ta clé.", "The key arrives by email a few minutes after payment, at the address you entered at checkout. Check your spam folder first. If it is not there, write to datakyfx.sales@gmail.com or open a Discord ticket, and never post your key."] },
    { id: "activer", m: "activer:2 activat:2 activate:2 active:1.4 entrer:1.4 saisir:1.4 enter:1.4 mettre:1 put:1 cle:1 clef:1 key:1 code:1 licen:1 invalid:1.6 valide:1.4",
      q: ["Comment j’active ma clé ?", "How do I activate my key?"],
      r: ["Ouvre DustFX sur ton PC et saisis la clé reçue par e-mail. Il faut une connexion Internet et un PC avec TPM. Si la clé est refusée, ouvre un ticket sur Discord : ne l’écris jamais en public.", "Open DustFX on your PC and enter the key you got by email. You need an internet connection and a PC with TPM. If the key is refused, open a Discord ticket, and never post the key in public."] },
    { id: "autre-pc", m: "hwid:3 reset:.8 deux:1.2 two:1.2 plusieurs:1.4 several:1.4 multiple:1.4 autre+pc:3 another+pc:3 nouveau+pc:3 new+pc:3 changer+pc:3 change+pc:3 autre+ordi:3 nouvel+ordi:3 nouveau+ordi:3 changer+ordi:3 change+ordi:3 new+computer:3 another+computer:3 pc:.8 ordi:.8 computer:.8 appareil:1.4 device:1.4 transfer:2",
      q: ["Je peux l’utiliser sur un autre PC ?", "Can I use it on another PC?"],
      r: ["Une licence active un seul PC Windows à la fois. Si tu changes de PC, utilise « Reset HWID » dans ton espace licence sur le Discord DustFX : il délie l’ancien PC et te donne une nouvelle clé. L’équipe peut aussi t’aider dans un ticket.", "One license activates one Windows PC at a time. If you change PC, use “Reset HWID” in your license space on the DustFX Discord: it unlinks the old PC and gives you a new key. The team can also help in a ticket."] },
    { id: "installer", m: "install telecharg download:2 dl:2 setup:2 exe:2 lien+telecharg:1 taille+install:1 size+install:1 comment+avoir:1.6 how+get:1.2 obtenir:1.8",
      q: ["Comment installer DustFX ?", "How do I install DustFX?"], l: INSTALLEUR, t: ["Télécharger pour Windows", "Download for Windows"],
      r: ["Télécharge l’installateur, lance-le, puis ouvre DustFX : la formule gratuite ne demande ni carte ni clé. Un installateur complet (448 Mo) est aussi proposé sous la formule gratuite.", "Download the installer, run it, then open DustFX: the free plan needs no card and no key. A full installer (448 MB) is also available under the free plan."] },
    { id: "debuter", m: "commenc:1.8 debut:1.6 debuter:2 start:1.8 begin:1.6 tuto:2.4 tutoriel:2.4 tutorial:2.4 apprendre:2.2 learn:2.2 guide:2 utilis:1.2 use:1 comment:.5 how:.5 comment+marche:1 marche:.4 work:.6 fonctionne:1 difficile:2 facile:2 easy:2 hard:1.8 simple:1.4 complique:2",
      q: ["Comment débuter ?", "How do I get started?"], l: "atelier.html", t: ["Essayer l’aperçu", "Try the preview"],
      r: ["Installe la formule gratuite, pars d’une brique ou d’une recette toute prête, règle les couleurs, les tailles et les durées dans l’aperçu, puis exporte vers Roblox Studio. Tu peux déjà essayer un aperçu de l’atelier dans ton navigateur.", "Install the free plan, start from a block or a ready-made recipe, tune colors, sizes and durations in the preview, then export to Roblox Studio. You can already try a preview of the workshop in your browser."] },
    { id: "coder", m: "coder:2.4 code:.9 coding:2.4 script:2 lua:2 luau:2 programm:1.6 developpeur:2 developer:1.6 scripting:2.4 savoir+coder:1 need+code:1.2 know+code:1.2",
      q: ["Il faut savoir coder ?", "Do I need to know how to code?"], l: "#fonctions",
      r: ["Non, tu composes l’effet visuellement. L’export .rbxmx contient déjà le script qui le joue dans Roblox Studio. Avec une IA compatible, tu peux même décrire la scène avec une phrase.", "No, you build the effect visually. The .rbxmx export already includes the script that plays it in Roblox Studio. With a compatible AI, you can even describe the scene in one sentence."] },
    { id: "export", m: "export:2.4 rbxmx:3 rbxm:3 import+studio:2 importer:1.4 studio:1.4 roblox:.7 jeu:1 game:1 integr:1.6 inserer:1.8 insert:1.8 mettre+jeu:2 put+game:2 plugin:2 pont:2 bridge:2 fichier+studio:1",
      q: ["Comment mettre mon effet dans Roblox ?", "How do I put my effect in Roblox?"], l: "#fonctions",
      r: ["Exporte ton effet en .rbxmx et glisse-le dans Roblox Studio : son lecteur est inclus, il est prêt à jouer. Le pont Roblox Studio peut aussi envoyer l’effet directement dans ta scène ouverte.", "Export your effect as .rbxmx and drop it into Roblox Studio: its player script is included, so it is ready to play. The Roblox Studio bridge can also send the effect straight into your open scene."] },
    { id: "effets", m: "effet:1.1 effect:1.1 vfx:1.1 explosion:2 slash:2 aura:2 magie:2 magic:2 sort:1 spell:2 feu:2 fire:2 eclair:2 lightning:2 particule:2 particle:2 beam:1.4 trail:2 anime:1.8 faire:.7 make:.7 creer:.9 create:.9 cree:.9 type:1 genre:.8 kind:1 exemple:2 example:2 possible:.8 shockwave:2 onde:1.6 fumee:2 smoke:2",
      q: ["Quels effets je peux créer ?", "What effects can I make?"], l: "#effets",
      r: ["Explosions, slashs, auras, sorts, ondes de choc, éclairs, cinématiques… Tu combines ParticleEmitter, Beam, Trail, lumières et meshes, avec des préréglages style anime. 17 effets faits avec l’atelier sont à voir sur cette page.", "Explosions, slashes, auras, spells, shockwaves, lightning, cinematics… You layer ParticleEmitters, Beams, Trails, lights and meshes, with anime-style presets. You can watch 17 effects made with the workshop on this page."] },
    { id: "fonctions", m: "fonction:1.6 feature:2 fonctionnalite:2.4 inclus:1.8 include:1.8 contient:1.8 capable:1.6 permet:1.6 faire+avec:1.4 can+do:1.6 peut+faire:1.6 peux+faire:1.6 avantage:2 pourquoi:1 why:1",
      q: ["Qu’est-ce que DustFX sait faire ?", "What can DustFX do?"], l: "#fonctions",
      r: ["Aperçu image par image, réglages fins, 13 603 textures, beams et meshes, 32 mouvements de personnages, sons libres de droits, maps Blender, tissus simulés, mouvements de caméra, 70 outils pour ton IA, et export vers Roblox Studio.", "Frame-by-frame preview, fine tuning, 13,603 textures, beams and meshes, 32 character moves, royalty-free sounds, Blender maps, simulated cloth, camera moves, 70 tools for your AI, and export to Roblox Studio."] },
    { id: "bibliotheque", m: "bibliotheque:2.4 library:2.4 texture:2 mesh:2 asset:2 flipbook:2 catalogue:2 catalog:2 element:.8 modele:1.2 model:1",
      q: ["Qu’y a-t-il dans la bibliothèque ?", "What is in the library?"], l: "#fonctions",
      r: ["13 603 textures, beams et meshes prêts à poser dans ton effet, avec les flipbooks animés. Tu peux aussi créer tes propres textures par calques et tes meshes VFX, comme des dômes, des tornades ou des ondes de choc.", "13,603 textures, beams and meshes ready to drop into your effect, with animated flipbooks. You can also build your own textures from layers and VFX meshes such as domes, tornadoes or shockwaves."] },
    { id: "recette", m: "recette:.9 recipe:.9 quoi+recette:1.5 what+recipe:1.5 json:2.4 modifiable:1.6 editable:1.6",
      q: ["C’est quoi une recette ?", "What is a recipe?"], l: "#fonctions",
      r: ["La recette, c’est ton effet sous forme modifiable : particules, faisceaux, traînées et lumières au même endroit. Tu peux la rouvrir et la retoucher quand tu veux, elle est enregistrée sur ton PC.", "The recipe is your effect in editable form: particles, beams, trails and lights in one place. You can reopen and change it anytime, and it is saved on your PC."] },
    { id: "ia", m: "mcp:3 ia:2.4 ai:2.4 claude:2.4 chatgpt:2.4 gpt:2.4 cursor:2 gemini:2 codex:2 intelligence:2 artificiel:2 artificial:2 llm:2.4 agent:1.4",
      q: ["Je peux l’utiliser avec une IA ?", "Can I use it with an AI?"], l: "#fonctions",
      r: ["Oui. DustFX a un chat : tu décris l’effet, ton IA le construit à côté et tu le retouches. Il marche avec Claude Code, ChatGPT (Codex) ou Antigravity, installé sur ton PC, avec ton propre compte. Pour une autre IA compatible MCP, un bouton copie la commande à lui donner. C’est inclus dans toutes les formules, même la gratuite.", "Yes. DustFX has a chat: you describe the effect, your AI builds it next to the chat and you retouch it. It works with Claude Code, ChatGPT (Codex) or Antigravity, installed on your PC, with your own account. For another MCP-compatible AI, a button copies the command to give it. It is included in every plan, even Free."] },
    { id: "personnage", m: "personnage:2.4 character:2.4 animation:2 animer:2 animate:2 r6:2.4 r15:2.4 rig:2 mouvement:1.8 move:.9 moves:1.6 avatar:2 mannequin:2 dummy:2",
      q: ["Il y a des personnages animés ?", "Are there animated characters?"], l: "#nouveautes",
      r: ["Oui, avec 32 mouvements prêts à l’emploi : courir, frapper, trancher, lancer un sort… Les pas sont calculés pour toi, sans Roblox Studio.", "Yes, with 32 ready-made moves: run, punch, slash, cast… Steps are worked out for you, without Roblox Studio."] },
    { id: "sons", m: "son:1.6 sons:2.4 sound:2.4 audio:2.4 musique:2.2 music:2.2 sfx:2.4 bruit:2 bruitage:2.4",
      q: ["Il y a des sons ?", "Are there sounds?"], l: "#nouveautes",
      r: ["Oui : 2 891 sons libres de droits à écouter dans l’atelier, et 58 997 sons Roblox à chercher par nom, audibles dans Studio.", "Yes: 2,891 royalty-free sounds you can play in the workshop, plus 58,997 Roblox sounds to search by name and hear in Studio."] },
    { id: "blender", m: "blender:3 map:2 maps:2 decor:2 arme:2 weapon:2 epee:2 sword:2 fbx:2 3d:1.4",
      q: ["Je peux importer depuis Blender ?", "Can I import from Blender?"], l: "#nouveautes",
      r: ["Oui, tu peux importer ta map ou ton arme depuis Blender et jouer ton effet dedans, directement dans l’aperçu.", "Yes, you can import your map or weapon from Blender and play your effect inside it, right in the preview."] },
    { id: "camera", m: "camera:2.4 cinemati:2.4 cutscene:2.4 bloom:2 flou:2 blur:2 brume:2 eclairage:2 lighting:2 lumiere:1.8 light:1.4 secousse:2 shake:2 film:1.4",
      q: ["Je peux faire des cinématiques ?", "Can I make cinematics?"], l: "#fonctions",
      r: ["Oui. Tu animes la caméra, l’éclairage, le bloom, la secousse, le flou de profondeur et la brume, avec des impact frames façon manga.", "Yes. You animate the camera, lighting, bloom, shake, depth of field and haze, with manga-style impact frames."] },
    { id: "tissu", m: "tissu:2.4 cloth:2.4 cape:2.4 echarpe:2 scarf:2 drapeau:2 flag:2 vent:.9 wind:.9",
      q: ["Je peux simuler des capes ?", "Can I simulate capes?"], l: "#nouveautes",
      r: ["Oui : capes, écharpes, drapeaux et voiles réagissent au vent et à la gravité. Le mouvement est enregistré dans l’effet.", "Yes: capes, scarves, flags and veils react to wind and gravity. The motion is baked into the effect."] },
    { id: "video", m: "video:2 reference:2 comparer:2.4 compare:2 comparaison:2.4 copier+effet:1.6 copy+effect:1.6 recreer:2 recreate:2",
      q: ["Je peux comparer avec une vidéo ?", "Can I compare with a video?"], l: "#nouveautes",
      r: ["Oui, tu places ton effet à côté d’une vidéo de référence, aux mêmes instants, pour voir ce qui manque.", "Yes, you put your effect next to a reference video, at the same moments, to see what is missing."] },
    { id: "droits", m: "commercial:2.6 vendre:2 sell:2 droit:1.8 rights:2 appartien:2.4 own:2 who+own:1 propriet:2 copyright:2.4 monetis:2.4 monetiz:2.4 credit:1.4 publier:1.4 publish:1.4 gagner:1.4 utiliser+jeu:1.4 use+game:1.2",
      q: ["Je peux vendre un jeu avec mes effets ?", "Can I use my effects commercially?"], l: "conditions.html",
      r: ["Oui. Les effets que tu crées et exportes t’appartiennent, et tu peux les utiliser dans tes jeux Roblox, même commerciaux. En revanche, la licence DustFX est personnelle : elle ne se revend pas et ne se partage pas.", "Yes. The effects you create and export belong to you, and you may use them in your Roblox games, including commercial ones. The DustFX license itself is personal: it may not be resold or shared."] },
    { id: "partage", m: "partag:2.2 share:2.2 sharing:2.2 ami:2 friend:2 pote:2 equipe:1.2 team:1.2 preter:2.4 revendre:2.6 resell:2.6 famille:2",
      q: ["Je peux partager ma licence ?", "Can I share my license?"], l: "conditions.html",
      r: ["Non, une licence est personnelle et marche sur un seul PC. Chacun peut par contre installer la formule gratuite, une par PC.", "No, a license is personal and works on one PC. Everyone can install the free plan though, one per PC."] },
    { id: "hors-ligne", m: "offline:3 hors+ligne:3 internet:2 connexion:1.8 connection:1.6 wifi:2.4 online:1.6 sans+internet:1.6",
      q: ["Ça marche sans Internet ?", "Does it work offline?"], l: "#faq",
      r: ["Non, il faut une connexion Internet pendant que tu utilises l’atelier. Tes projets et tes exports, eux, sont enregistrés sur ton PC.", "No, you need an internet connection while using the workshop. Your projects and exports are saved on your PC."] },
    { id: "securite", m: "virus:3 malware:3 antivirus:3 smartscreen:3 defender:3 danger:2.4 dangerous:2.4 sur:.3 safe:2.4 arnaque:3 scam:3 confiance:2.4 trust:2.4 legit:3 fiable:2.6 securite:1.6 securise:1.8 security:1.6 bloque:1.6 blocked:1.6",
      q: ["C’est fiable ?", "Is it safe?"],
      r: ["Télécharge DustFX seulement depuis ce site ou sa page GitHub. Le paiement passe par Stripe, tu peux tester gratuitement sans carte, et les avis des clients sont sur Discord. Si Windows ou ton antivirus affiche une alerte, montre-la à l’équipe dans un ticket avant de continuer.", "Only download DustFX from this site or its GitHub page. Payment goes through Stripe, you can try it free without a card, and customer reviews are on Discord. If Windows or your antivirus shows a warning, show it to the team in a ticket before going on."], a: 1 },
    { id: "ban", m: "ban:3 banni:3 banned:3 autorise:2 allowed:2 officiel:2.4 official:2.4 affili:2.4 tos:2.4 roblox:.5 regle:1.4 rules:1.4 legal:2 illegal:2",
      q: ["C’est un outil officiel Roblox ?", "Is it an official Roblox tool?"],
      r: ["Non, DustFX est un outil indépendant, ni affilié à Roblox Corporation ni approuvé par elle. Il exporte des instances Roblox standard que tu ajoutes toi-même dans Studio.", "No, DustFX is an independent tool, not affiliated with or endorsed by Roblox Corporation. It exports standard Roblox instances that you add in Studio yourself."] },
    { id: "maj", m: "mise+jour:2.6 mettre+jour:2.6 maj:2.6 update:2.4 updat:2.4 version:1.8 nouveaut:2 nouvelle:1 new:.8 whats+new:2.4 changelog:2.6 1:.2 ancienne+fenetre:2",
      q: ["Comment mettre à jour DustFX ?", "How do I update DustFX?"], l: "#nouveautes",
      r: ["Les mises à jour de la version actuelle sont comprises. Depuis la 1.7.1, ferme DustFX, rouvre-le et choisis Mettre à jour. Avant la 1.7.1, lance l’installateur 2.3.4 dans le même dossier.", "Updates for the current version are included. From 1.7.1, close DustFX, open it again and choose Update. Before 1.7.1, run the 2.3.4 installer in the same folder."] },
    { id: "report", m: "report:2 reporter:2.4 cumul:2.4 garder+requete:2.6 keep+request:2.6 carry:2.4 rollover:3 perdu:1.2 unused:2.4 inutilis:2.4",
      q: ["Les requêtes non utilisées sont gardées ?", "Do unused requests carry over?"], l: "#tarifs",
      r: ["Non, le compteur repart de zéro chaque lundi à 00 h UTC et les requêtes non utilisées ne sont pas reportées.", "No, the counter resets every Monday at 00:00 UTC and unused requests do not carry over."] },
    { id: "promo", m: "promo:3 reduction:2.6 remise:2.4 discount:3 coupon:3 solde:2 sale:1.4 etudiant:2.4 student:2.4 giveaway:2.4",
      q: ["Il y a des réductions ?", "Are there discounts?"], l: "#tarifs",
      r: ["Si tu as un code promo, saisis-le sur la page de paiement avec la carte, ou dans la fenêtre suivante avec PayPal ou crypto. Pour l’abonnement Pro, il réduit le premier mois ; pour À vie, il réduit tout le prix. Les codes sont annoncés sur le Discord.", "If you have a promo code, enter it on the checkout page with a card, or in the next window with PayPal or crypto. For the Pro subscription, it reduces the first month; for Lifetime, it reduces the whole price. Codes are announced on Discord."] },
    { id: "facture", m: "facture:3 invoice:3 recu+paiement:2 receipt:3 commande:1.4 order:1.4",
      q: ["J’ai une question sur ma commande", "I have a question about an order"],
      r: ["Pour une facture ou une question sur une commande, écris à datakyfx.sales@gmail.com. Je n’ai pas accès aux commandes. Ne mets jamais ta clé dans le message.", "For an invoice or a question about an order, write to datakyfx.sales@gmail.com. I cannot see orders. Never include your key in the message."] },
    { id: "donnees", m: "donnee:2.2 data:1.8 vie+privee:3 privacy:3 rgpd:3 gdpr:3 cookie:3 confidenti:2.4 collect:2 anonym:2",
      q: ["Quelles données sont gardées ?", "What data do you keep?"], l: "conditions.html",
      r: ["Le site compte les visites sans cookie. L’application enregistre les jours d’utilisation et les éléments de bibliothèque utilisés, sans le nom ni le contenu de tes effets. Tout est expliqué au point 10 des conditions.", "The site counts visits without cookies. The app records the days it is used and the library elements used, without the name or content of your effects. Section 10 of the terms explains everything."] },
    { id: "createur", m: "createur:2.4 creator:2.4 fondateur:2.4 founder:2.4 cree+qui:2.4 who+made:3 who+created:3 qui+fait:2 qui+derriere:2.4 who+behind:2.4 developpe:1.6 proprietaire:2 owner:2.4 entreprise:2 company:2.4",
      q: ["Qui fait DustFX ?", "Who makes DustFX?"], l: "conditions.html",
      r: ["DustFX est un outil indépendant, vendu par un particulier basé en France. Les informations sur le vendeur sont dans les conditions de vente, et l’équipe est joignable sur Discord.", "DustFX is an independent tool, sold by an individual based in France. Seller details are in the terms of sale, and you can reach the team on Discord."] },
    { id: "discord", m: "discord:2 serveur:1.6 server:1.6 communaute:2 community:2 rejoindre:2 join:2 avis:2.2 review:2.2 temoignage:2",
      q: ["Où est le Discord ?", "Where is the Discord?"],
      r: ["Le Discord DustFX sert à ouvrir un ticket privé avec l’équipe, montrer tes effets, proposer des idées et lire les avis des clients.", "The DustFX Discord is where you open a private ticket with the team, share your effects, suggest ideas and read customer reviews."], a: 1 },
    { id: "moteurs", m: "unity:3 unreal:3 godot:3 minecraft:2.4 fortnite:2.4 moteur:1.8 engine:1.8 after+effect:2",
      q: ["Ça marche avec Unity ou Unreal ?", "Does it work with Unity or Unreal?"], l: "#fonctions",
      r: ["DustFX est fait pour Roblox : ses effets s’exportent en .rbxmx pour Roblox Studio. Il n’y a pas d’export vers Unity, Unreal ou un autre moteur.", "DustFX is made for Roblox: effects export as .rbxmx for Roblox Studio. There is no export to Unity, Unreal or another engine."] },
    { id: "langue", m: "langue:2.4 language:2.4 francais:2.4 french:2.4 anglais:2.4 english:2.4 traduc:2 translat:2",
      q: ["Le site existe en français ?", "Is the site available in French?"],
      r: ["Oui, le site est en anglais et en français : utilise le bouton FR ou EN en haut de la page. Tu peux aussi m’écrire dans les deux langues.", "Yes, the site is in English and French: use the FR or EN button at the top of the page. You can write to me in both languages too."] },
    { id: "bonjour", m: "bonjour:1.5 salut:1.5 slt:1.5 bjr:1.5 cc:1.5 coucou:1.5 hello:1.5 hi:1.5 hey:1.5 yo:1.5 bonsoir:1.5 wesh:1.5 cava:1 ca+va:1.2 how+are:1.2", h: 1,
      r: ["Salut ! Pose-moi ta question sur DustFX : les formules, l’installation, l’export vers Roblox, l’IA…", "Hi! Ask me anything about DustFX: plans, install, export to Roblox, AI…"] },
    { id: "merci", m: "merci:1.5 mrc:1.5 thanks:1.5 thank:1.5 thx:1.5 ty:1.5 super:.8 parfait:1.2 cool:1.2 nice:1 perfect:1.2 bye:1.5 revoir:1.5", h: 1,
      r: ["Avec plaisir ! Bons effets.", "You’re welcome! Have fun with your effects."] },
    { id: "robot", m: "robot:2 bot:2 humain:2.4 human:2.4 toi:.8 appelles:2 your+name:2.4 who+you:2 qui+tu:2 es+tu:1.2 mascotte:2.4 mascot:2.4 ton+nom:2.4", h: 2,
      r: ["Je suis l’assistant automatique de DustFX, avec la tête de la mascotte. Pour parler à une vraie personne, ouvre un ticket sur Discord ou écris à l’équipe.", "I am DustFX’s automatic assistant, wearing the mascot’s face. To talk to a real person, open a Discord ticket or write to the team."], a: 1 }
  ];
  window.DUSTFX_MAC?.fiches(FICHES);

  const plat = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/œ/g, "oe").replace(/[’'`´-]/g, " ");
  /* Mots trop courants pour être pris pour une faute de frappe d'un mot-clé. */
  const COURANTS = new Set(("je tu il elle on nous vous ils les des une un le la de du au aux et ou est es suis sont ai as avons avez ont que qui quoi dont pour par avec sans dans sur sous mon ton son mes tes ses ce cet cette ces ne pas plus moins tout tous toute bien tres trop aussi alors donc mais car comme quand comment combien pourquoi peux peut peuvent veux veut faut fait faire etre avoir sera quel quelle quels meme encore apres avant chez vers "
    + "the a an of to in on at for with and or but not is are was were be been do does did can could will would should have has had this that these those there here it its my your his her our their you we they me him them what when where which who why how from by if then than so just some any all more most very also want need like know make made get got give take come go goes life meaning weather today tomorrow football cook cooking pasta time love world aime aimes aimer temps blague joke president capitale capital").split(" "));
  /* Écriture phonétique : « kombien », « telefone », « abonement » retombent sur le même son. */
  const son = s => s.replace(/ph/g, "f").replace(/qu|ck|q/g, "k").replace(/c(?!h)/g, "k").replace(/(eau|au)/g, "o").replace(/y/g, "i").replace(/z/g, "s").replace(/(.)\1+/g, "$1");
  /* Nombre de fautes entre deux mots : lettre en trop, oubliée, changée ou deux lettres inversées. */
  function ecart(a, b) {
    const d = [Array.from({ length: b.length + 1 }, (_, j) => j)];
    for (let i = 1; i <= a.length; i++) {
      d[i] = [i];
      for (let j = 1; j <= b.length; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] !== b[j - 1]));
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
    return d[a.length][b.length];
  }
  const exact = (mot, cle) => mot === cle || (cle.length > 3 ? mot.startsWith(cle) : mot === cle + "s");
  function proche(mot, cle) {
    if (cle.length < 4 || mot.length < 4 || mot.length > cle.length + 6) return 0;
    if (son(mot).startsWith(son(cle)) && son(cle).length > 3) return .9;
    const permis = cle.length < 7 ? 1 : 2; let mieux = 9;
    for (let n = Math.max(3, cle.length - permis); n <= Math.min(mot.length, cle.length + permis); n++) if (n === mot.length || cle.length > 4) mieux = Math.min(mieux, ecart(mot.slice(0, n), cle));
    return mieux > permis ? 0 : cle.length < 5 ? (mot[0] === cle[0] ? .7 : 0) : mot[0] === cle[0] ? 1 - mieux * .15 : mieux === 1 && cle.length > 5 ? .7 : 0;
  }
  const lire = m => m.split(/\s+/).filter(Boolean).map(x => { const [mots, poids] = x.split(":"); return { cles: mots.split("+"), poids: poids ? +poids : 2 }; });

  /* Classe les fiches pour une question. */
  function chercher(question, fiches) {
    for (const f of fiches) f.cles ||= lire(f.m);
    /* « j’ai » n’est pas « AI ». */
    const mots = [...new Set(plat(question).replace(/\b(?:[jnly]|en) ai\b/g, " ").split(/[^a-z0-9]+/).filter(Boolean))].slice(0, 80);
    const connus = new Set(mots.filter(m => COURANTS.has(m) || fiches.some(f => f.cles.some(c => c.cles.some(k => exact(m, k))))));
    const memo = new Map(), force = (mot, cle) => {
      if (exact(mot, cle)) return 1; if (connus.has(mot)) return 0;
      const id = mot + " " + cle; if (!memo.has(id)) memo.set(id, proche(mot, cle)); return memo.get(id);
    };
    return fiches.map(f => {
      const parMot = new Map(); let bonus = 0;
      for (const { cles, poids } of f.cles) {
        const forces = cles.map(k => mots.reduce((v, m) => { const s = force(m, k); return s > v.s ? { s, m } : v; }, { s: 0 }));
        if (forces.some(v => !v.s)) continue;
        if (cles.length > 1) bonus = Math.max(bonus, poids * Math.min(...forces.map(v => v.s)));
        else parMot.set(forces[0].m, Math.max(parMot.get(forces[0].m) || 0, poids * forces[0].s));
      }
      let note = bonus; for (const v of parMot.values()) note += v; return { f, note };
    }).filter(x => x.note >= 1).sort((a, b) => b.note - a.note);
  }

  const FR = new Set("je tu il elle on nous vous le la les un une des du de mon ma mes ton ta tes est c cest ca sa quoi koi comment combien pour avec pas ou que qui quel quelle quels peux peut veux faut sert marche et au aux sur dans prix gratuit bonjour salut slt bjr coucou bonsoir merci mrc aide cle clef resilier rembourser remboursement telecharger installer abonnement formule logiciel appli jeu ordi ya jai jpeux moi toi explique carte paiement paiment vers usage application probleme plante activation inteligence artificielle etre suis dans".split(" "));
  const EN = new Set("the what is are how do does did can could i my you your it its to for with of when where who which why much many and there get work works price free hello hi hey thanks thank help key cancel refund download install subscription plan software game computer please need want have has in this safe update between without from methods payment paymant needed cloth warning student discount change language system requirements who make any way possible to will write guide".split(" "));
  /* Langue de la question ; celle du site quand on ne sait pas. */
  function langueDe(question, defaut) {
    const mots = plat(question).split(/[^a-z0-9]+/).filter(Boolean); let n = /[àâçéèêëîïôûùœ]/i.test(question) ? 2 : 0;
    for (const m of mots) n += FR.has(m) - EN.has(m);
    return n > 0 ? "fr" : n < 0 ? "en" : defaut;
  }
  return { FICHES, chercher, langueDe };
})();
