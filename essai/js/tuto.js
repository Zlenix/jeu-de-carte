// Tutoriel : des pages illustrées, puis des astuces pendant la partie (chacune une seule fois).
const carteDe = (liste, id, type) => htmlCarte({ ...liste.find((c) => c.id === id), type });

const PAGES = [
  {
    titre: "Jeu de carte : essai",
    html: () => `<div class="vitrine">${dessin("barbare")}${dessin("bombe")}${dessin("mage")}</div>
      <p>La version simplifiée : ton personnage attaque, ton arme le renforce. Plus d'argent, plus de secondes mains !</p>`,
  },
  {
    titre: "Le but",
    html: () => `<div class="vitrine">${carteDe(PERSOS, "chevalier", "perso")}</div>
      <p>Tu as un <strong>personnage</strong> avec des points de vie (PV). Le bot aussi.</p>
      <p>Fais tomber les PV du bot à <strong>0</strong> avant qu'il fasse pareil avec les tiens !</p>`,
  },
  {
    titre: "Ton tour, en 3 étapes",
    html: () => `<ol class="etapes">
      <li><strong>Pioche</strong> 2 cartes.</li>
      <li><strong>Gardes-en une</strong> en cliquant dessus. Elle remplace ta carte du même genre.</li>
      <li><strong>Lance le dé</strong> pour attaquer, ou <strong>défends-toi</strong>.</li></ol>
      <p>Ensuite, c'est au bot. Il joue tout seul.</p>`,
  },
  {
    titre: "Le dé décide si tu touches",
    html: () => `<div class="vitrine">${carteDe(PERSOS, "chevalier", "perso")}</div>
      <p>Numéro <strong class="vert">vert</strong> : tu touches. Le chiffre en dessous, ce sont les dégâts.</p>
      <p>Essaie ! Imagine que le dé fait :</p>
      <div class="essai">${[1, 2, 3, 4, 5, 6].map((n) => `<button class="secondaire" data-de="${n}">${n}</button>`).join("")}</div>
      <p id="essai" aria-live="polite">Clique sur un numéro.</p>`,
    pret() {
      const { nom, coups } = PERSOS.find((c) => c.id === "chevalier");
      const cases = $("page").querySelectorAll(".nums > div");
      $("page").querySelectorAll("[data-de]").forEach((b) => {
        b.onclick = () => {
          const n = +b.dataset.de;
          cases.forEach((c, x) => c.classList.toggle("vise", x === n - 1 && !!coups[n]));
          $("essai").innerHTML = coups[n] ? `<strong>${n} : touché !</strong> Le ${nom} fait ${pluriel(coups[n])}.` : `<strong>${n} : raté !</strong> Pas de dégâts ce coup-ci.`;
        };
      });
    },
  },
  {
    titre: "Raté ? Ça sert quand même !",
    html: () => `<p class="codeAmi">🎯</p>
      <p>Chaque raté te donne <strong>1 jeton de concentration</strong> (${JETONS_MAX} maximum).</p>
      <p>Avec <strong>${PRIX_DE} jetons</strong>, tu déplaces le dé de 1 : un 3 devient un 2 ou un 4.</p>
      <p>À toi de choisir : les dépenser tout de suite, ou les garder pour un gros coup.</p>`,
  },
  {
    titre: "Les types d'attaques",
    html: () => `<div class="vitrine">${carteDe(PERSOS, "nain", "perso")}</div>
      <p>Sous chaque numéro, un dessin montre le <strong>type</strong> de l'attaque.</p>
      <p>${Object.values(TYPES_DEGATS).map((d) => `<span class="type" style="background:${d.couleur}">${d.icone} ${d.nom}</span>`).join(" ")}</p>
      <p>Le Nain a des attaques contondantes 🔨, une tranchante 🗡️ et une de feu 🔥.</p>`,
  },
  {
    titre: "Ton arme améliore tes attaques",
    html: (nain = PERSOS.find((c) => c.id === "nain").coups[2], hache = ARMES.find((c) => c.id === "hache").bonus.contondant) => `<div class="vitrine">${carteDe(PERSOS, "nain", "perso")}${carteDe(ARMES, "hache", "arme")}</div>
      <p>C'est toujours ton personnage qui attaque. Ton arme <strong>ajoute des dégâts</strong> aux attaques de ses types.</p>
      <p>La Hache améliore 🔨 et 🗡️ : avec un 2, le Nain fait ${nain} + ${hache} = <strong>${nain + hache} dégâts</strong> ! Mais elle ne change rien à son attaque de feu.</p>
      <p>Pendant la partie, tout est déjà additionné sur ton personnage. En <strong>orange</strong> : les attaques améliorées.</p>`,
  },
  {
    titre: "Les autres cartes",
    html: () => `<div class="vitrine">${carteDe(ARMURES, "cuir", "armure")}${carteDe(OBJETS, "tarte", "objet")}</div>
      <p><strong>Armure</strong> : elle prend les coups à la place de ton personnage.</p>
      <p><strong>Objet</strong> : il va dans ton sac et sert une seule fois.</p>
      <p>👋 Toutes les ${VISITES.tous} manches, <strong>un visiteur</strong> passe et chacun choisit un cadeau.</p>
      <p>Chaque carte explique ce qu'elle fait. Pendant ta partie, je t'aiderai à chaque nouveauté !</p>`,
  },
];

let page = 0;
let guide = false; // astuces pendant la partie
const astucesVues = new Set();
let commencee = false;

function montrerPage(n) {
  page = n;
  const derniere = n === PAGES.length - 1;
  $("titreTuto").textContent = PAGES[n].titre;
  $("page").innerHTML = PAGES[n].html();
  PAGES[n].pret?.();
  const bouton = (texte, action, secondaire) => {
    const b = document.createElement("button");
    b.textContent = texte;
    if (secondaire) b.className = "secondaire";
    b.onclick = action;
    return b;
  };
  const fermer = () => $("tuto").close();
  const boutons =
    n === 0
      ? [bouton("Apprendre à jouer", () => commencerTuto()), bouton("1 contre 1", fermer, true), bouton("2 contre 2", () => (contreLeBot(4), fermer()), true), bouton("Jouer en ligne", () => ouvrirLigne(), true)]
      : [bouton("Retour", () => montrerPage(n - 1), true), bouton(derniere ? (commencee ? "Reprendre la partie" : "C'est parti !") : "Suivant", derniere ? fermer : () => montrerPage(n + 1))];
  $("navTuto").replaceChildren(...boutons);
  $("points").textContent = n === 0 ? "" : `${n} / ${PAGES.length - 1}`;
  $("tuto").scrollTop = 0;
  boutons[n === 0 ? 0 : 1].focus({ preventScroll: true });
}

function commencerTuto() {
  guide = true;
  astucesVues.clear();
  montrerPage(1);
}

// Met la bulle à droite de l'élément s'il y a la place, sinon au-dessus ou en dessous, pour ne pas le cacher.
function placerBulle(cible) {
  const bulle = $("bulleAstuce");
  const [l, h] = [bulle.offsetWidth, bulle.offsetHeight];
  const r = cible.getBoundingClientRect();
  let x = r.left + r.width / 2 - l / 2;
  let y = innerHeight - r.bottom > r.top ? r.bottom + 18 : r.top - h - 18;
  if (r.right + l + 32 < innerWidth) [x, y] = [r.right + 22, r.top + r.height / 2 - h / 2];
  bulle.style.left = Math.max(8, Math.min(document.documentElement.clientWidth - l - 8, x)) + "px";
  bulle.style.top = Math.max(8, Math.min(innerHeight - h - 8, y)) + "px";
}

// Explique une nouveauté en éclairant l'élément concerné, et attend « Compris ! ».
async function astuce(id, texte, cible) {
  if (!guide || astucesVues.has(id)) return;
  astucesVues.add(id);
  cible.scrollIntoView({ block: "center" });
  cible.classList.add("montre");
  $("texteAstuce").innerHTML = nommer(texte);
  $("astuce").hidden = false;
  placerBulle(cible);
  const suivi = setInterval(() => placerBulle(cible), 100); // la page peut bouger (animations, défilement)
  $("compris").focus({ preventScroll: true });
  await new Promise((ok) => ($("compris").onclick = ok));
  clearInterval(suivi);
  $("astuce").hidden = true;
  cible.classList.remove("montre");
}

const ASTUCES_CARTES = {
  arme: "<strong>Une arme !</strong> Elle ajoute des dégâts aux attaques de ses types. L'étiquette jaune te dit combien de tes attaques elle améliore. Clique sur la carte pour la prendre.",
  armure: "<strong>Une armure !</strong> Elle a ses propres PV et prend les coups à ta place. En avoir une est presque toujours mieux que rien.",
  objet: "<strong>Un objet !</strong> Si tu le gardes, il va dans ton sac (3 places). Tu pourras l'utiliser une seule fois, avant de lancer le dé.",
  perso: "<strong>Un nouveau personnage !</strong> Si tu le prends, il remplace le tien. Tu gardes la même proportion de vie, mais ses numéros sont différents.",
};

$("tuto").onclose = () => {
  if (commencee) return;
  commencee = true;
  jouer();
};
$("ouvrirTuto").onclick = () => {
  commencerTuto();
  $("tuto").showModal();
};

// Au chargement : une table derrière l'écran d'accueil.
partie = Object.assign(nouvellePartie(), { siege: 0 });
document.body.dataset.tour = 0;
poserDe($("de"));
afficher();
montrerPage(0);
$("tuto").showModal();
