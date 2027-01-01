// Affichage et commandes du joueur. Les règles sont dans rules.js.
const $ = (id) => document.getElementById(id);
const VITESSE = window.VITESSE_TEST ?? 1;
const attendre = (ms) => new Promise((r) => setTimeout(r, ms * VITESSE));

let partie;
let numero = 0; // change à chaque nouvelle partie, pour stopper l'ancienne

const TYPES = { perso: "Personnage", arme: "Arme", armure: "Armure", main: "Seconde main" };

function jauge(v, max, classe) {
  return `<div class="jauge ${classe}"><b style="width:${(100 * v) / max}%"></b><span>${v} / ${max} PV</span></div>`;
}

// Effets en cours sur un joueur.
function badges(j) {
  const actifs = Object.keys(EFFETS).filter((e) => j.effets[e]);
  return actifs.length ? `<p class="badges">${actifs.map((e) => `<span title="${EFFETS[e].nom} : ${EFFETS[e].texte}">${EFFETS[e].icone} ${j.effets[e]}</span>`).join("")}</p>` : "";
}

// Les six numéros du dé et leurs dégâts, pour une arme ou un personnage.
function numeros(c) {
  const cases = [1, 2, 3, 4, 5, 6].map(
    (n) => `<div><i class="${c.coups[n] ? "bon" : ""}">${n}</i><b>${c.coups[n] || "·"}</b>${c.effet ? `<em>${c.sur.includes(n) ? EFFETS[c.effet].icone : ""}</em>` : ""}</div>`
  );
  return `<div class="nums">${cases.join("")}</div>`;
}

// Carte posée : dégâts réels de l'attaque pour chaque face du dé, bonus des objets compris.
function numerosReels(c, j) {
  const faces = [1, 2, 3, 4, 5, 6].map((n) => [n, modifierDe(j.main, n)]);
  const coups = Object.fromEntries(faces.map(([n, de]) => [n, calculerDegats(j, de, c.type)]));
  return numeros({ coups, effet: c.effet, sur: c.effet && faces.filter(([, de]) => c.sur.includes(de)).map(([n]) => n) });
}

// Avec j : la carte est posée devant ce joueur, on montre ses PV actuels.
function htmlCarte(c, j) {
  let infos;
  if (c.type === "arme") {
    infos = j ? numerosReels(c, j) : numeros(c);
    if (!c.pouvoir) infos += `<p class="pouvoir">${c.effet ? `${EFFETS[c.effet].nom} : ${EFFETS[c.effet].texte}` : "dé → dégâts"}</p>`;
    if (c.charge) infos += `<p class="badges"><span>Chargée : +${c.charge}</span></p>`;
  } else if (c.type === "armure") {
    infos = j ? jauge(j.pvArmure, c.pv, "metal") : `<p><strong>+${c.pv}</strong> PV</p>`;
  } else if (c.type === "main") {
    infos = c.forge ? numeros({ coups: c.forge }) : "";
  } else {
    infos = j ? jauge(j.pv, c.pv, "vie") + badges(j) : `<p><strong>${c.pv}</strong> PV max</p>`;
    infos += j ? numerosReels(c, j) : numeros(c);
  }
  if (c.pouvoir) infos += `<p class="pouvoir">${c.pouvoir}</p>`;
  return `<article class="carte ${c.type}"><small>${TYPES[c.type]}</small>${dessin(c.id)}<h3>${c.nom}</h3>${infos}</article>`;
}

const armureVide = `<article class="carte armure vide"><small>Armure</small>${dessin("vide")}<h3>Aucune armure</h3></article>`;

const armeVide = `<article class="carte arme vide"><small>Arme</small>${dessin("videArme")}<h3>Mains nues</h3></article>`;
const mainVide = `<article class="carte main vide"><small>Seconde main</small>${dessin("videMain")}<h3>Main libre</h3></article>`;

function afficher() {
  partie.joueurs.forEach((j, i) => {
    $("camp" + i).innerHTML =
      htmlCarte(j.perso, j) + (j.arme ? htmlCarte(j.arme, j) : armeVide) + (j.main ? htmlCarte(j.main, j) : mainVide) + (j.armure ? htmlCarte(j.armure, j) : armureVide);
  });
  $("reste").textContent = partie.pioche.length;
  $("jetees").textContent = partie.defausse.length;
}

function dire(texte) {
  $("message").textContent = texte;
  const li = document.createElement("li");
  li.textContent = texte;
  $("journal").prepend(li);
}

function montrerCartes(cartes) {
  $("piochee").innerHTML = cartes.map((c) => htmlCarte(c)).join("");
  $("centre").classList.toggle("multi", cartes.length > 1);
  $("reste").textContent = partie.pioche.length;
  $("jetees").textContent = partie.defausse.length;
}

// Rend des cartes cliquables et attend : renvoie la position de celle choisie.
function cliquer(cartes, verbe) {
  const clic = new Promise((ok) => {
    cartes.forEach((el, n) => {
      el.classList.add("cliquable");
      el.tabIndex = 0;
      el.setAttribute("role", "button");
      el.setAttribute("aria-label", `${verbe} ${el.querySelector("h3").textContent}`);
      el.onclick = () => ok(n);
      el.onkeydown = (e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        ok(n);
      };
    });
  });
  cartes[0].focus({ preventScroll: true });
  return clic;
}

// Attend un clic sur une des cartes piochées (sa position) ou sur le bouton de refus (-1).
function choisirCarte(refus) {
  const bouton = choix([[refus, -1, true]]);
  const clic = cliquer([...$("piochee").children], "Prendre");
  return Promise.race([clic, bouton]).finally(() => $("actions").replaceChildren());
}

// Affiche des boutons et attend le clic.
function choix(options) {
  return new Promise((ok) => {
    $("actions").replaceChildren(
      ...options.map(([texte, valeur, secondaire]) => {
        const b = document.createElement("button");
        b.textContent = texte;
        if (secondaire) b.className = "secondaire";
        b.onclick = () => {
          $("actions").replaceChildren();
          ok(valeur);
        };
        return b;
      })
    );
    $("actions").firstChild.focus({ preventScroll: true });
  });
}

function secouer(i, r) {
  const cible = $("camp" + i).children[r.surArmure ? 3 : 0];
  cible.classList.add("aie");
  const p = document.createElement("div");
  p.className = "degats";
  p.textContent = r.casse ? "CRAC !" : "-" + r.degats;
  cible.append(p);
}

function conseil(j, c) {
  if (c.type === "arme") return !j.arme ? `${c.nom} : ta première arme ?` : `${c.nom} : la prendre à la place de ${j.arme.nom} ?`;
  if (c.type === "main") return j.main ? `${c.nom} : le prendre à la place de ${j.main.nom} ?` : `${c.nom} : le prendre en seconde main ?`;
  if (c.type === "armure") return j.armure ? `${c.nom} : ${c.pv} PV, contre ${j.pvArmure} sur ton armure actuelle.` : `${c.nom} : l'enfiler ?`;
  return `${c.nom} : si tu changes, tu passes de ${j.pv} à ${pvApresChangement(j, c)} PV.`;
}

const pluriel = (n) => `${n} dégât${n > 1 ? "s" : ""}`;

// Ce que le moteur de règles appelle pendant un tour.
const commandes = {
  async debutTour(k) {
    document.body.dataset.tour = k;
    $("de").className = "attente";
    afficher();
  },
  async degatsEffet(k, r, texte) {
    dire(texte + (r.recollee ? " Clac ! L'Armure d'os se recolle." : ""));
    if (!r.casse) afficher();
    secouer(k, r);
    await attendre(1200);
    afficher();
  },
  async pretAPiocher(k) {
    $("message").textContent = k === 0 ? "À toi ! Pioche une carte." : "Le bot pioche…";
    if (k === 0) await choix([["Piocher", 1]]);
    else await attendre(900);
  },
  async choisir(k, cartes, { refus, titre, seuil }) {
    const j = partie.joueurs[k];
    montrerCartes(cartes);
    let c;
    if (k === 0) {
      const seule = cartes.length === 1;
      $("message").textContent = [titre, seule ? conseil(j, cartes[0]) + " Clique dessus !" : "Clique sur la carte que tu veux."].filter(Boolean).join(" ");
      c = await choisirCarte(refus);
    } else {
      await attendre(1300);
      c = choixBot(j, cartes, seuil);
    }
    montrerCartes([]);
    return c;
  },
  async voler(k) {
    const [j, adv] = [partie.joueurs[k], partie.joueurs[1 - k]];
    if (k === 1) return botVole(j, adv);
    $("message").textContent = j.arme ? `Échanger ${j.arme.nom} contre ${adv.arme.nom} ?` : `Voler ${adv.arme.nom} ?`;
    return choix([[j.arme ? "Échanger" : "Voler", true], ["Non", false, true]]);
  },
  // Le perso et l'arme touchent tous les deux : lequel frappe ?
  async choisirAttaque(k, de, bonus) {
    const [j, adv] = [partie.joueurs[k], partie.joueurs[1 - k]];
    if (k === 1) return botAttaque(j, adv, de, bonus);
    const cartes = [...$("camp0").children].slice(0, 2);
    const option = (s) => {
      const { effet, sur } = s === "arme" ? j.arme : {};
      return `${j[s].nom} (${pluriel(degatsContre(j, adv, de, s, bonus))}${sur?.includes(de) && !immunise(adv, effet) ? " " + EFFETS[effet].icone : ""})`;
    };
    colorerDe($("de"), "#a5e6a0");
    $("message").textContent = `${de} : les deux touchent ! ${option("perso")} ou ${option("arme")} ? Clique sur ta carte !`;
    const source = ["perso", "arme"][await cliquer(cartes, "Attaquer avec")];
    for (const el of cartes) {
      el.classList.remove("cliquable");
      el.onclick = el.onkeydown = null;
    }
    return source;
  },
  async pretPourLeDe(k) {
    if (k === 0) await choix([["Lancer le dé", 1]]);
    else await attendre(500);
  },
  async lancer(k) {
    $("de").className = "";
    const de = await lancerDePhysique($("de"), k === 0 ? 1 : -1, 1 / VITESSE);
    $("de").setAttribute("aria-label", "Dé : " + de);
    await attendre(450);
    return de;
  },
  async resultat(k, de, r) {
    colorerDe($("de"), r.touche ? "#a5e6a0" : "#ffb3b5");
    if (!r.touche) {
      dire(r.pare ? `${de} : coup annulé ! (${r.pare})` : `${de} : raté !`);
    } else {
      let t = `${de} : ${partie.joueurs[k][r.source].nom} touche ! ${pluriel(r.degats)} ${r.surArmure ? "sur l'armure" : k === 0 ? "sur le bot" : "sur toi"}.`;
      if (r.casse) t += " L'armure est détruite !";
      for (const x of r.retours) t += ` ${x.texte} ${k === 0 ? "ton camp" : "le bot"} : ${pluriel(x.degats)} !`;
      if (r.effet) t += ` ${EFFETS[r.effet].icone} ${k === 0 ? "Le bot est" : "Tu es"} ${EFFETS[r.effet].etat} !`;
      if (r.contact) t += ` ${EFFETS[r.contact].icone} ${k === 0 ? "Tu es" : "Le bot est"} ${EFFETS[r.contact].etat} !`;
      if (r.recollee) t += " Clac ! L'Armure d'os se recolle.";
      dire(t);
      if (![r, ...r.retours].some((x) => x.casse)) afficher();
      $("camp" + k).children[r.parArme ? 1 : 0].classList.add("choisie"); // celui qui a frappé
      secouer(1 - k, r);
      r.retours.forEach((x) => secouer(k, x));
    }
    await attendre(1400);
    afficher();
  },
  async dire(texte) {
    dire(texte);
    afficher();
    await attendre(800);
  },
};

const ARRET = Symbol("partie abandonnée");

// Même commandes, mais qui s'arrêtent net si une nouvelle partie a commencé.
function commandesPour(moi) {
  const verifier = () => {
    if (moi !== numero) throw ARRET;
  };
  return Object.fromEntries(
    Object.entries(commandes).map(([nom, f]) => [
      nom,
      async (...args) => {
        verifier();
        const v = await f(...args);
        verifier();
        return v;
      },
    ])
  );
}

function finir(i) {
  const [toi, bot] = partie.joueurs;
  $("finDessin").innerHTML = dessin(partie.joueurs[i].perso.id);
  $("finTitre").textContent = i === 0 ? "Victoire !" : "Perdu !";
  $("finTexte").textContent = i === 0 ? `${toi.perso.nom} : tu as écrasé le bot.` : `${bot.perso.nom} : le bot t'a aplati.`;
  $("fin").hidden = false;
  $("rejouer").focus();
}

async function jouer() {
  const moi = ++numero;
  const ctl = commandesPour(moi);
  partie = nouvellePartie();
  $("fin").hidden = true;
  $("journal").replaceChildren();
  $("actions").replaceChildren();
  poserDe($("de"));
  montrerCartes([]);
  afficher();
  let i = Math.random() < 0.5 ? 0 : 1;
  try {
    await ctl.dire(i === 0 ? "Tu commences." : "Le bot commence.");
    let gagnant;
    while ((gagnant = await jouerTour(partie, i, ctl)) === null) i = 1 - i;
    finir(gagnant);
  } catch (e) {
    if (e !== ARRET) throw e;
  }
}

// ---------- Index des cartes ----------

function remplirIndex() {
  const rayon = (titre, type, cartes) =>
    `<h2>${titre} <small>(${cartes.length})</small></h2><div class="rayon">${cartes
      .map((c) => `<div>${htmlCarte({ ...c, type })}<p class="copies">×${c.copies ?? 1} dans le jeu</p></div>`)
      .join("")}</div>`;
  const effets = Object.values(EFFETS).map((e) => `<li>${e.icone} <strong>${e.nom}</strong> : ${e.texte}</li>`).join("");
  $("cartes").innerHTML =
    `<h2>Effets</h2><ul class="effets">${effets}<li>Changer de personnage enlève tous les effets.</li></ul>` +
    rayon("Personnages", "perso", PERSOS) + rayon("Armes", "arme", ARMES) + rayon("Seconde main", "main", MAINS) + rayon("Armures", "armure", ARMURES);
}

$("ouvrirIndex").onclick = () => {
  if (!$("cartes").firstChild) remplirIndex();
  $("index").showModal();
};
$("fermerIndex").onclick = () => $("index").close();
$("index").onclick = (e) => {
  if (e.target === $("index")) $("index").close(); // clic à côté
};

// ---------- Code secret : taper « rtyh » donne l'Enclume ----------

const CODE = "rtyh";
let tape = "";

document.addEventListener("keydown", (e) => {
  if (e.repeat || e.key.length !== 1) return;
  tape = (tape + e.key.toLowerCase()).slice(-CODE.length);
  const j = partie.joueurs[0];
  if (tape !== CODE || j.main?.id === "enclume" || !$("fin").hidden) return;
  equiper(partie, j, { ...MAINS.find((c) => c.id === "enclume"), type: "main" });
  // Pendant le choix perso/arme, ces deux cartes attendent un clic : on ne redessine que la seconde main.
  if ($("camp0").querySelector(".cliquable")) $("camp0").children[2].outerHTML = htmlCarte(j.main, j);
  else afficher();
  dire("Code secret : l'Enclume tombe du ciel !");
});

$("rejouer").onclick = jouer;
$("nouvelle").onclick = jouer;
jouer();
