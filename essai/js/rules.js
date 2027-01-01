// VERSION D'ESSAI : le personnage attaque, l'arme améliore certains types d'attaques. Ni seconde main, ni or, ni réserve.
// Données des cartes + règles du jeu (aucun affichage ici).
// Pour équilibrer le jeu, modifie surtout les tableaux ci-dessous.

// Les types de dégâts : chaque attaque d'un personnage en a un, et les armes améliorent certains types.
const TYPES_DEGATS = {
  tranchant: { icone: "🗡️", nom: "Tranchant", couleur: "#a9cdf0" },
  contondant: { icone: "🔨", nom: "Contondant", couleur: "#d9a679" },
  distance: { icone: "🏹", nom: "Distance", couleur: "#9ad68a" },
  magie: { icone: "🪄", nom: "Magie", couleur: "#cfa8f5" },
  feu: { icone: "🔥", nom: "Feu", couleur: "#ffab5c" },
  poison: { icone: "🧪", nom: "Poison", couleur: "#dff06a" },
};

// Les attaques d'un personnage : { numéro du dé: [dégâts, type] }. Un numéro absent = raté.
const perso = (id, nom, pv, attaques) => ({
  id, nom, pv,
  coups: Object.fromEntries(Object.entries(attaques).map(([n, [degats]]) => [n, degats])),
  types: Object.fromEntries(Object.entries(attaques).map(([n, [, type]]) => [n, type])),
});
const PERSOS = [
  perso("mage", "Mage", 15, { 1: [5, "magie"], 3: [4, "feu"], 5: [4, "magie"], 6: [6, "feu"] }),
  perso("necromancien", "Nécromancien", 16, { 2: [4, "poison"], 3: [5, "magie"], 4: [5, "magie"], 6: [4, "poison"] }),
  perso("alchimiste", "Alchimiste", 15, { 2: [5, "poison"], 3: [4, "feu"], 5: [5, "poison"], 6: [4, "feu"] }),
  perso("marchande", "Marchande", 16, { 3: [4, "distance"], 4: [4, "contondant"], 5: [4, "distance"], 6: [5, "distance"] }),
  perso("voleur", "Voleur", 16, { 2: [4, "tranchant"], 4: [4, "distance"], 5: [4, "poison"], 6: [5, "tranchant"] }),
  perso("chevalier", "Chevalier", 16, { 1: [3, "contondant"], 3: [5, "tranchant"], 4: [5, "tranchant"], 5: [4, "contondant"] }),
  perso("paysan", "Paysan", 16, { 1: [4, "contondant"], 4: [5, "contondant"], 5: [4, "tranchant"], 6: [4, "distance"] }),
  perso("bouffon", "Bouffon", 15, { 1: [6, "feu"], 2: [3, "distance"], 4: [5, "feu"], 6: [3, "contondant"] }),
  perso("barbare", "Barbare", 17, { 3: [3, "contondant"], 4: [3, "tranchant"], 5: [5, "tranchant"], 6: [7, "contondant"] }),
  perso("nain", "Nain", 17, { 1: [4, "contondant"], 2: [5, "contondant"], 3: [4, "tranchant"], 5: [4, "feu"] }),
  perso("barde", "Barde", 15, { 1: [3, "magie"], 2: [2, "distance"], 3: [3, "magie"], 4: [2, "contondant"], 5: [3, "magie"], 6: [3, "distance"] }),
];

// Effets élémentaires. tours : durée. valeur : estimation en dégâts, pour le bot.
const EFFETS = {
  poison: { icone: "🧪", nom: "Poison", etat: "empoisonné", tours: 3, valeur: 1.8, texte: "1 dégât par tour pendant 3 tours, à travers l'armure." },
  feu: { icone: "🔥", nom: "Feu", etat: "en feu", tours: 2, valeur: 2.2, texte: "2 dégâts par tour pendant 2 tours, l'armure prend d'abord." },
  choc: { icone: "⚡", nom: "Choc", etat: "choqué", tours: 1, valeur: 1.2, texte: "Ne pioche pas à son prochain tour." },
  gel: { icone: "❄️", nom: "Gel", etat: "gelé", tours: 1, valeur: 0.8, texte: "Son prochain dé perd 1 (minimum 1)." },
};

// bonus : { type de dégâts: dégâts ajoutés } aux attaques de ce type de celui qui la porte.
// effet, pouvoir : ils servent seulement quand l'arme améliore l'attaque. valeur : ce que le pouvoir rapporte par touche, pour le bot.
const ARMES = [
  { id: "epee", nom: "Épée", bonus: { tranchant: 7 }, copies: 2 },
  { id: "masse", nom: "Masse", bonus: { contondant: 7 }, copies: 2 },
  { id: "arc", nom: "Arc", bonus: { distance: 7 }, copies: 2 },
  { id: "hache", nom: "Hache", bonus: { tranchant: 5, contondant: 5 }, copies: 2 },
  { id: "lance", nom: "Lance", bonus: { tranchant: 5, distance: 5 }, copies: 2 },
  { id: "arbalete", nom: "Arbalète", bonus: { distance: 5, contondant: 5 }, copies: 2 },
  { id: "catapulte", nom: "Catapulte", bonus: { contondant: 4, distance: 4, feu: 4 }, copies: 2 },
  { id: "epeeFeu", nom: "Épée de feu", bonus: { feu: 3, tranchant: 2 }, effet: "feu", copies: 2 },
  { id: "arcFeu", nom: "Arc enflammé", bonus: { feu: 3, distance: 2 }, effet: "feu", copies: 2 },
  { id: "daguePoison", nom: "Dague empoisonnée", bonus: { poison: 4, tranchant: 2 }, effet: "poison", copies: 2 },
  { id: "sarbacane", nom: "Sarbacane", bonus: { poison: 4, distance: 2 }, effet: "poison", copies: 2 },
  { id: "hacheGlace", nom: "Hache de glace", bonus: { magie: 6, tranchant: 4 }, effet: "gel", copies: 2 },
  { id: "marteauFoudre", nom: "Marteau de foudre", bonus: { magie: 2, contondant: 2 }, effet: "choc", copies: 2 },
  { id: "vampire", nom: "Épée vampire", bonus: { magie: 3, poison: 3, tranchant: 3 }, copies: 2, valeur: 1.5, pouvoir: "Chaque attaque améliorée te rend 2 PV." },
];
// Le cadeau du code secret : elle n'est pas dans la pioche.
const ENCLUME = { id: "enclume", nom: "Enclume", type: "arme", bonus: { tranchant: 3, contondant: 3, distance: 3, magie: 3, feu: 3, poison: 3 }, pouvoir: "Tombée du ciel." };

// valeur : estimation du passif, en PV, utilisée seulement par le bot.
const ARMURES = [
  { id: "cuir", nom: "Armure de cuir", pv: 7, copies: 1, valeur: 2, pouvoir: "Esquive tous les coups faits avec un 1." },
  { id: "mailles", nom: "Cotte de mailles", pv: 9, copies: 1, valeur: 4, pouvoir: "Bloque les coups de 4 dégâts ou moins." },
  { id: "plaques", nom: "Armure de plaques", pv: 12, copies: 1, valeur: 2, pouvoir: "Quand tu te défends, ajoute 2 à ton dé de défense." },
  { id: "epines", nom: "Armure à épines", pv: 8, copies: 1, valeur: 3, pouvoir: "Celui qui te touche prend 2 dégâts, ou 4 si tu te défends (sans pouvoir en mourir)." },
  { id: "dragon", nom: "Écailles de dragon", pv: 9, copies: 1, valeur: 4, pouvoir: "Coups reçus : -1 dégât (minimum 1). Le feu ne te fait rien." },
  { id: "cape", nom: "Cape d'ombre", pv: 7, copies: 1, valeur: 3, pouvoir: "Esquive tous les coups faits avec un 6." },
  { id: "robe", nom: "Robe enchantée", pv: 8, copies: 1, valeur: 5, pouvoir: "Se répare de 2 PV au début de ton tour." },
  { id: "tonneau", nom: "Tonneau", pv: 10, copies: 1, valeur: 2, pouvoir: "Quand il casse, tu pioches une carte." },
  { id: "doree", nom: "Armure dorée", pv: 7, copies: 1, valeur: 3, pouvoir: "Tes coups font +1 dégât." },
  { id: "givre", nom: "Armure de givre", pv: 8, copies: 1, valeur: 2, contact: { effet: "gel", sur: [1, 2, 3, 4, 5, 6] }, pouvoir: "Celui qui te touche est gelé ❄️ : son prochain dé perd 1." },
  { id: "braise", nom: "Armure de braise", pv: 7, copies: 1, valeur: 4, contact: { effet: "feu", sur: [2, 4, 6] }, pouvoir: "Celui qui te touche avec un chiffre pair prend feu 🔥." },
  { id: "orage", nom: "Armure d'orage", pv: 8, copies: 1, valeur: 2, contact: { effet: "choc", sur: [5, 6] }, pouvoir: "Celui qui te touche avec un 5 ou un 6 est choqué ⚡." },
  { id: "champignon", nom: "Armure champignon", pv: 9, copies: 1, valeur: 2, pouvoir: "Quand elle casse, l'adversaire est empoisonné 🧪." },
  { id: "os", nom: "Armure d'os", pv: 7, copies: 1, valeur: 4, pouvoir: "La première fois qu'elle casse, elle se recolle avec 4 PV." },
  { id: "pyjama", nom: "Pyjama", pv: 7, copies: 1, valeur: 4, pouvoir: "Tellement confortable : te rend 1 PV au début de ton tour." },
  { id: "bouclier", nom: "Grand bouclier", pv: 8, copies: 1, valeur: 4, pouvoir: "Bloque les coups faits avec un 5. En défense, tu es immunisé avec un 5 ou un 6." },
  { id: "benie", nom: "Armure bénie", pv: 9, copies: 1, valeur: 2, pouvoir: "Aucun effet ne peut t'atteindre (poison, feu, choc, gel)." },
];

// Objets à usage unique, gardés dans le sac et utilisés avant de lancer le dé.
// court : résumé affiché dans le sac. valeur : estimation en PV, pour le bot.
const TAILLE_SAC = 3;
const MAILLES = 4; // la Cotte de mailles bloque jusqu'à ce nombre de dégâts

// Concentration : chaque raté donne 1 jeton, et 2 jetons déplacent le dé de 1.
const JETONS_MAX = 6;
const PRIX_DE = 2;
const DEUXIEME = 2; // les jetons de départ de celui qui joue en deuxième
// Se défendre au lieu d'attaquer, mais jamais deux tours de suite : les dégâts reçus sont divisés par deux (arrondis).
// On lance aussi le dé : à partir de parer, on ne prend aucun dégât des coups.
const GARDE = { parer: 6, jetons: 2 };
// Ce que avantLeDe peut répondre, à part la position d'un objet du sac.
const LANCER = -1, DEFENDRE = -2;
const DONNER = -100; // à quatre, DONNER - place : donner cette carte à son allié
// Les cartes qu'un joueur porte, place par place : arme, armure, puis le sac.
const cartesDe = (j) => [j.arme, j.armure, ...j.sac];
// Toutes les 2 manches (une manche = tout le monde a joué), un visiteur passe et offre un cadeau à chacun, tous en même temps.
const VISITES = { tous: 2, reparer: 6, jetons: 4 };
const LAME_MAX = 2; // une arme s'aiguise deux fois au plus
const REPAS = [
  { dessin: "gigot", nom: "Gros gigot", texte: "+5 PV", soin: 5 },
  { dessin: "soupe", nom: "Soupe", texte: "+3 PV et enlève tes effets", soin: 3, propre: true },
  { dessin: "pomme", nom: "Pomme", texte: "+2 PV et +2 jetons 🎯", soin: 2, jetons: 2 },
];
const VISITEURS = {
  marchand: { icone: "🏪", nom: "Le marchand", court: "Marchand", mot: "Échantillon gratuit, servez-vous !", role: "offre une arme, une armure ou un objet" },
  forgeron: { icone: "🔨", nom: "Le forgeron", court: "Forgeron", mot: "Qui a encore cabossé son armure ?", role: "répare l'armure, aiguise l'arme, ou offre une arme" },
  brocanteur: { icone: "🎒", nom: "Le brocanteur", court: "Brocanteur", mot: "Ton vieux machin contre un autre !", role: "échange ton arme contre une qui va à ton personnage, ton armure contre une autre, ou ton personnage contre un autre" },
  epiciere: { icone: "🥕", nom: "L'épicière", court: "Épicière", mot: "Mange, tu es tout pâle !", role: "offre à manger pour regagner des PV" },
  voyante: { icone: "🔮", nom: "La voyante", court: "Voyante", mot: "Je vois… je vois… un gros 6 !", role: "offre des jetons de concentration, ou une bulle qui bloque un coup" },
};
const OBJETS = [
  { id: "tarte", nom: "Tarte aux pommes", copies: 2, valeur: 5, court: "+5 PV", pouvoir: "Te rend 5 PV." },
  { id: "colle", nom: "Pot de colle", copies: 1, valeur: 4, court: "Armure +6", pouvoir: "Répare ton armure de 6 PV." },
  { id: "bombe", nom: "Bombe", copies: 2, valeur: 4, court: "4 dégâts", pouvoir: "Boum ! 4 dégâts à l'adversaire, sans lancer le dé." },
  { id: "piment", nom: "Piment", copies: 1, valeur: 3, court: "+3 dégâts", pouvoir: "Tes coups font +3 dégâts ce tour-ci." },
  { id: "patte", nom: "Patte de lapin", copies: 1, valeur: 3, court: "Raté ? Relance", pouvoir: "Ce tour-ci, si tu rates, tu relances le dé une fois." },
  { id: "cafe", nom: "Café", copies: 1, valeur: 5, court: "2 attaques", pouvoir: "Tu attaques une fois de plus ce tour-ci." },
  { id: "bulle", nom: "Bulle de savon", copies: 1, valeur: 5, court: "Bloque 1 coup", pouvoir: "Bloque entièrement le prochain coup que tu reçois." },
  { id: "savon", nom: "Savon", copies: 1, valeur: 2, court: "Enlève les effets", pouvoir: "Enlève tous tes effets (poison, feu, gel) et te rend 2 PV." },
  { id: "neige", nom: "Boule de neige", copies: 1, valeur: 2, court: "Gèle ❄️", pouvoir: "L'adversaire est gelé ❄️ : son prochain dé perd 1." },
  { id: "oeuf", nom: "Œuf pourri", copies: 1, valeur: 3, court: "Empoisonne 🧪", pouvoir: "L'adversaire est empoisonné 🧪." },
  { id: "parchemin", nom: "Parchemin", copies: 1, valeur: 3, court: "Pioche 3", pouvoir: "Pioche 3 cartes et garde celle que tu veux." },
  { id: "banane", nom: "Peau de banane", copies: 1, valeur: 4, court: "Désarme", pouvoir: "L'adversaire glisse : son arme part à la défausse." },
];

// Le hasard du moteur. En ligne, les deux écrans partent de la même graine pour tirer les mêmes cartes.
let hasard = Math.random;
function semer(graine) {
  if (graine === undefined) return void (hasard = Math.random);
  let a = graine | 0;
  hasard = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function melanger(t) {
  for (let i = t.length - 1; i > 0; i--) {
    const j = Math.floor(hasard() * (i + 1));
    [t[i], t[j]] = [t[j], t[i]];
  }
  return t;
}

// À quatre, les places paires (0 et 2) jouent contre les places impaires (1 et 3).
const memeEquipe = (a, b) => a % 2 === b % 2;
const enVie = (j) => j.pv > 0;
// Dans l'ordre des tours à partir de k : pareil sur tous les écrans.
function ennemis(partie, k) {
  const n = partie.joueurs.length;
  return partie.joueurs.map((_, x) => (k + x) % n).filter((x) => !memeEquipe(x, k) && enVie(partie.joueurs[x]));
}
function suivant(partie, i) {
  do i = (i + 1) % partie.joueurs.length;
  while (!enVie(partie.joueurs[i]));
  return i;
}


// Les textes parlent du « bot » : on met le vrai nom du joueur quand il en a un (à quatre).
const avecNom = (texte, nom) =>
  nom ? texte.replace(/\bdu bot\b/g, "de " + nom).replace(/\ble bot\b/g, nom).replace(/\bLe bot\b/g, nom[0].toUpperCase() + nom.slice(1)) : texte;

function auHasardVisiteur(sauf) {
  const noms = Object.keys(VISITEURS).filter((id) => id !== sauf);
  return noms[Math.floor(hasard() * noms.length)];
}

function nouvellePartie(nombre = 2) {
  const persos = melanger(PERSOS.map((c) => ({ ...c, type: "perso" })));
  const joueur = (perso) => ({ perso, pv: perso.pv, arme: null, armure: null, pvArmure: 0, effets: {}, sac: [], jetons: 0, garde: false, parade: false, bulle: false, boost: {} });
  const joueurs = Array.from({ length: nombre }, () => joueur(persos.pop()));
  const pioche = [...persos];
  for (const [type, liste] of [["arme", ARMES], ["armure", ARMURES], ["objet", OBJETS]])
    for (const c of liste) for (let i = 0; i < c.copies; i++) pioche.push({ ...c, type });
  const partie = { joueurs, pioche: melanger(pioche), defausse: [], tour: 0, manche: 0, joues: [], prochain: null, cible: 1 };
  partie.prochain = auHasardVisiteur();
  // Chacun commence avec un personnage et une armure pris au hasard.
  for (const j of joueurs) equiper(partie, j, partie.pioche.splice(partie.pioche.findIndex((c) => c.type === "armure"), 1)[0]);
  return partie;
}

function piocher(partie) {
  if (!partie.pioche.length) {
    partie.pioche = melanger(partie.defausse);
    partie.defausse = [];
  }
  return partie.pioche.pop();
}

// Prend dans la pioche une carte de chacun de ces genres, parmi celles que bonne(carte) accepte.
function prendreCartes(partie, genres, bonne = () => true, cartes = []) {
  for (let x = partie.pioche.length - 1; x >= 0 && cartes.length < genres.length; x--) {
    const { type } = partie.pioche[x];
    if (genres.includes(type) && bonne(partie.pioche[x]) && !cartes.some((c) => c.type === type)) cartes.push(neuve(partie.pioche.splice(x, 1)[0]));
  }
  if (cartes.length === genres.length || !partie.defausse.length) return cartes;
  // Pioche presque finie : la défausse mélangée passe dessous, et on cherche encore.
  partie.pioche.unshift(...melanger(partie.defausse));
  partie.defausse = [];
  return prendreCartes(partie, genres, bonne, cartes);
}

// Les cadeaux que le visiteur propose à un joueur. gain : ce que ça vaut pour lui, à peu près en PV (pour les bots).
function preparerOffres(partie, id, j) {
  const offre = (o) => ({ ...o, possible: o.utile !== false });
  const carte = (c, contre) => offre({ carte: c, contre, gain: interet(j, c) });
  const reste = JETONS_MAX - j.jetons;
  if (id === "marchand") return prendreCartes(partie, ["arme", "armure", "objet"]).map((c) => carte(c));
  if (id === "brocanteur") {
    const genres = ["perso", "arme", "armure"].filter((g) => j[g]);
    const bonne = (c) => (c.type === "arme" ? ameliorees(j.perso, c).length > 0 : c.type === "armure" ? c.copies === 1 : true);
    return prendreCartes(partie, genres, bonne).map((c) => carte(c, j[c.type].nom));
  }
  if (id === "epiciere") {
    const manque = j.perso.pv - j.pv;
    const malade = Object.values(j.effets).some(Boolean);
    return REPAS.map((r) => offre({ ...r, utile: manque > 0 || (!!r.propre && malade) || (!!r.jetons && reste > 0), gain: Math.min(manque, r.soin) + (r.propre && malade ? 2.5 : 0) + Math.min(reste, r.jetons ?? 0) * 1.1 }));
  }
  if (id === "voyante") {
    return [
      offre({ dessin: "mire", nom: "Troisième œil", texte: `+${VISITES.jetons} jetons 🎯`, jetons: VISITES.jetons, utile: reste > 0, gain: Math.min(VISITES.jetons, reste) * 1.1 }),
      offre({ dessin: "bulle", nom: "Bulle magique", texte: "Bloque le prochain coup", bulle: true, utile: !j.bulle, gain: 4 }),
    ];
  }
  const casse = j.armure ? j.armure.pv - j.pvArmure : 0;
  const mieux = j.arme ? (moyenne({ ...j, arme: { ...j.arme, lame: (j.arme.lame ?? 0) + 1 } }) - moyenne(j)) * 7 : 0;
  return [
    offre({ dessin: "forgeron", nom: "Réparation", texte: `Armure +${VISITES.reparer} PV`, reparer: VISITES.reparer, utile: casse > 0, gain: Math.min(VISITES.reparer, casse) }),
    offre({ dessin: "meule", nom: "Aiguisage", texte: "+1 à chaque bonus de ton arme", aiguiser: 1, utile: !!j.arme && (j.arme.lame ?? 0) < LAME_MAX, gain: mieux }),
    ...prendreCartes(partie, ["arme"]).map((c) => carte(c)),
  ];
}

// Le joueur k prend ce cadeau. Renvoie la phrase à afficher.
function conclure(partie, k, o) {
  const j = partie.joueurs[k];
  const t = (tu, bot) => (k === 0 ? tu : avecNom(bot, j.nom));
  if (o.carte) equiper(partie, j, o.carte);
  if (o.soin) j.pv = Math.min(j.perso.pv, j.pv + o.soin);
  if (o.propre) j.effets = {};
  if (o.jetons) j.jetons = Math.min(JETONS_MAX, j.jetons + o.jetons);
  if (o.bulle) j.bulle = true;
  if (o.reparer) j.pvArmure = Math.min(j.armure.pv, j.pvArmure + o.reparer);
  if (o.aiguiser) j.arme.lame = (j.arme.lame ?? 0) + 1;
  return o.contre ? `${t("Tu échanges", "Le bot échange")} ${o.contre} contre ${o.carte.nom}.` : `${t("Tu prends", "Le bot prend")} : ${o.carte?.nom ?? o.nom}.`;
}

// Après le tour du joueur i. Quand tout le monde a joué, la manche est finie, et un visiteur passe peut-être.
async function finDeTour(partie, i, ctl) {
  partie.joues.push(partie.joueurs[i]);
  if (partie.joueurs.some((j) => enVie(j) && !partie.joues.includes(j))) return;
  partie.joues = [];
  partie.manche++;
  if (partie.manche % VISITES.tous) return;
  const id = partie.prochain;
  partie.prochain = auHasardVisiteur(id);
  const { icone, nom } = VISITEURS[id];
  const n = partie.joueurs.length;
  const ordre = partie.joueurs.map((_, x) => (i + x) % n); // le même ordre sur tous les écrans
  const offres = partie.joueurs.map(() => []);
  for (const k of ordre) if (enVie(partie.joueurs[k])) offres[k] = preparerOffres(partie, id, partie.joueurs[k]);
  const utile = offres.some((liste) => liste.some((o) => o.possible));
  const choix = utile ? await ctl.visite(id, offres) : [];
  const phrases = [];
  for (const k of ordre) {
    const pris = offres[k][choix[k]];
    if (pris?.possible) phrases.push(conclure(partie, k, pris));
    partie.defausse.unshift(...offres[k].filter((o) => o.carte && o !== pris).map((o) => o.carte)); // sous la défausse
  }
  await ctl.dire(`${icone} ${phrases.join(" ") || (utile ? `${nom} repart sans rien.` : `${nom} passe, mais ne peut rien pour vous.`)}`);
}

function defausser(partie, carte) {
  if (carte) partie.defausse.push(carte);
}

// Où une carte donnée irait chez ce joueur : seulement dans une place libre. null : il n'a pas la place.
function placeLibre(j, { type }) {
  if (type === "objet") return j.sac.length < TAILLE_SAC ? "sac" : null;
  return j[type] ? null : type;
}

// L'allié du joueur k, s'il peut recevoir un cadeau. Sinon -1.
const allie = (partie, k) => (partie.joueurs.length > 2 && enVie(partie.joueurs[(k + 2) % 4]) ? (k + 2) % 4 : -1);

// Comprend un choix « donner » : { carte, place, vers }, ou null s'il est impossible.
function lireDon(partie, k, v) {
  const a = allie(partie, k);
  if (a < 0 || !Number.isInteger(v) || v > DONNER) return null;
  const place = DONNER - v;
  const carte = cartesDe(partie.joueurs[k])[place];
  const vers = carte && placeLibre(partie.joueurs[a], carte);
  return vers ? { carte, place, vers } : null;
}

// La carte passe telle quelle : aiguisage et usure compris.
function donner(partie, k, don) {
  const j = partie.joueurs[k];
  const a = partie.joueurs[allie(partie, k)];
  const pv = j.pvArmure;
  if (don.place > 1) j.sac.splice(don.place - 2, 1);
  else j[don.carte.type] = null;
  if (don.vers === "sac") a.sac.push(don.carte);
  else a[don.vers] = don.carte;
  if (don.vers !== "armure") return;
  j.pvArmure = 0;
  a.pvArmure = pv;
  for (const e in a.effets) if (immunise(a, e)) a.effets[e] = 0;
}

// Changer de personnage garde le même pourcentage de vie : ce n'est pas un soin gratuit.
const pvApresChangement = (j, perso) => Math.max(1, Math.round((j.pv / j.perso.pv) * perso.pv));

const immunise = (j, effet) => j.armure?.id === "benie" || (j.armure?.id === "dragon" && effet === "feu");

// Une carte qui vient de la pioche ou de la défausse n'est plus aiguisée.
function neuve(carte) {
  if (carte.type === "arme") carte.lame = 0;
  return carte;
}

function equiper(partie, j, carte) {
  neuve(carte);
  if (carte.type === "arme") {
    defausser(partie, j.arme);
    j.arme = carte;
  } else if (carte.type === "objet") {
    j.sac.push(carte);
    if (j.sac.length > TAILLE_SAC) defausser(partie, j.sac.shift()); // sac plein : le plus vieux objet tombe
  } else if (carte.type === "armure") {
    defausser(partie, j.armure);
    j.armure = carte;
    j.pvArmure = carte.pv;
    carte.recollee = false;
    for (const e in j.effets) if (immunise(j, e)) j.effets[e] = 0;
  } else {
    defausser(partie, j.perso);
    j.pv = pvApresChangement(j, carte);
    j.perso = carte;
    j.effets = {}; // le nouveau personnage arrive en pleine forme
  }
}

// L'armure absorbe tout le coup : le surplus est perdu. Renvoie ce qui s'est passé.
function blesser(partie, j, degats, pvMin = 0) {
  if (!j.armure) {
    j.pv = Math.max(pvMin, j.pv - degats);
    return { degats, surArmure: false, casse: null, mort: j.pv === 0 };
  }
  j.pvArmure = Math.max(0, j.pvArmure - degats);
  if (j.pvArmure === 0 && j.armure.id === "os" && !j.armure.recollee) {
    j.armure.recollee = true;
    j.pvArmure = 4;
    return { degats, surArmure: true, casse: null, recollee: true, mort: false };
  }
  const casse = j.pvArmure === 0 ? j.armure : null;
  if (casse) {
    defausser(partie, casse);
    j.armure = null;
  }
  return { degats, surArmure: true, casse, mort: false };
}

// Ce que l'arme ajoute à l'attaque de ce numéro, aiguisage compris.
function bonusArme({ perso, arme }, de) {
  const bonus = arme?.bonus[perso.types[de]];
  return bonus ? bonus + (arme.lame ?? 0) : 0;
}

// Les numéros de ce personnage que cette arme améliore.
const ameliorees = (perso, arme) => Object.keys(perso.types).filter((n) => arme?.bonus[perso.types[n]]);

// Dégâts d'une attaque pour un résultat de dé (0 = raté), avant les protections adverses.
function calculerDegats(j, de) {
  const base = j.perso.coups[de];
  return base ? base + bonusArme(j, de) + (j.armure?.id === "doree" ? 1 : 0) : 0;
}

const BULLE = { nom: "Bulle de savon" };
const PARADE = { nom: "Parade" };

// Ce qui annule tout coup fait avec ce numéro chez le défenseur, s'il y a quelque chose.
function protection(def, de) {
  if (def.parade) return PARADE;
  if ((def.armure?.id === "cape" && de === 6) || (def.armure?.id === "cuir" && de === 1) || (def.armure?.id === "bouclier" && de === 5)) return def.armure;
  return def.bulle ? BULLE : null;
}

function appliquerEffet(def, effet) {
  if (immunise(def, effet)) return false;
  def.effets[effet] = EFFETS[effet].tours;
  return true;
}

// Dégâts vraiment infligés, protections comprises (0 = raté ou bloqué).
function degatsContre(att, def, de, bonus = 0) {
  const base = calculerDegats(att, de);
  if (!base || protection(def, de)) return 0;
  let degats = base + bonus;
  if (def.armure?.id === "dragon") degats = Math.max(1, degats - 1);
  if (def.garde) degats = Math.max(1, Math.round(degats / 2));
  if (def.armure?.id === "mailles" && degats <= MAILLES) return 0;
  return degats;
}

function attaquer(partie, att, def, de, bonus = 0) {
  if (!calculerDegats(att, de)) return { touche: false };
  const parArme = bonusArme(att, de) > 0;
  const degats = degatsContre(att, def, de, bonus);
  if (!degats) {
    const garde = protection(def, de) ?? def.armure;
    if (garde === BULLE) def.bulle = false;
    return { touche: false, parArme, pare: garde.nom };
  }
  const { contact } = def.armure ?? {};
  const effet = parArme && att.arme.effet;
  const epines = def.armure?.id === "epines";
  const r = { touche: true, parArme, ...blesser(partie, def, degats), retours: [] };
  if (epines) r.retours.push({ texte: "Les épines piquent", ...blesser(partie, att, def.garde ? 4 : 2, 1) });
  if (effet && !r.mort && appliquerEffet(def, effet)) r.effet = effet;
  if (contact?.sur.includes(de) && !r.mort && appliquerEffet(att, contact.effet)) r.contact = contact.effet;
  return r;
}

// Un objet qui ne servirait à rien ne peut pas être gaspillé.
function peutUtiliser(j, adv, { id }) {
  if (id === "tarte") return j.pv < j.perso.pv;
  if (id === "colle") return !!j.armure && j.pvArmure < j.armure.pv;
  if (id === "savon") return Object.values(j.effets).some(Boolean);
  if (id === "neige") return !adv.effets.gel && !immunise(adv, "gel");
  if (id === "oeuf") return !adv.effets.poison && !immunise(adv, "poison");
  if (id === "banane") return !!adv.arme;
  if (id === "bulle") return !j.bulle;
  return !j.boost[id]; // patte et café : une fois par tour
}

// Les objets qu'on lance sur quelqu'un, et sur qui celui-ci servirait à quelque chose.
const SUR_ADVERSAIRE = ["bombe", "neige", "oeuf", "banane"];
const ciblesObjet = (partie, k, carte) => ennemis(partie, k).filter((n) => peutUtiliser(partie.joueurs[k], partie.joueurs[n], carte));

// Déroule un tour complet. ctl s'occupe des décisions et de l'affichage :
//   choisir(k, cartes, options) -> position de la carte prise (+ nombre de cartes : la donner à son allié), ou -1
//   avantLeDe(k, { defendre, donner }) -> position de l'objet du sac à utiliser, LANCER, DEFENDRE,
//     ou DONNER - place à quatre. donne(k, allié, don) : montre le cadeau
//   ajusterDe(k, de, choix, infos) -> position du choix { de, prix } payé en jetons, ou -1. utilise(k, carte) : montre l'objet
//   choisirCible(k, places, carte) -> la place du joueur à attaquer, ou sur qui lancer la carte (à quatre seulement)
//   visite(id, offres) -> pour chaque place, la position de l'offre choisie dans offres[place], ou -1
//   lancer(k) -> 1 à 6
//   debutTour(k), pretAPiocher(k), resultat(k, de, r), degatsEffet(k, r, texte), dire(texte)
// Renvoie la position d'un gagnant, ou null si la partie continue.
async function jouerTour(partie, i, ctl) {
  const fin = await deroulerTour(partie, i, ctl);
  if (partie.joueurs.length === 2) {
    if (fin === null) await finDeTour(partie, i, ctl);
    return fin;
  }
  for (const [k, j] of partie.joueurs.entries()) {
    if (enVie(j) || j.ko) continue;
    j.ko = true;
    for (const c of cartesDe(j)) defausser(partie, c); // ses cartes retournent dans le jeu
    Object.assign(j, { arme: null, armure: null, pvArmure: 0, sac: [], effets: {}, boost: {}, garde: false, parade: false, bulle: false });
    await ctl.dire(k === 0 ? "💀 Tu es KO ! Ton allié continue le combat." : avecNom("💀 Le bot est KO !", j.nom));
  }
  if (!ennemis(partie, 0).length || !ennemis(partie, 1).length) return partie.joueurs.findIndex(enVie);
  await finDeTour(partie, i, ctl);
  return null;
}

async function deroulerTour(partie, i, ctl) {
  const j = partie.joueurs[i];
  let a, adv; // l'adversaire visé
  const viser = (k) => {
    a = partie.cible = k;
    adv = partie.joueurs[k];
  };
  viser(ennemis(partie, i)[0]);
  const t = (k, tu, bot) => (k === 0 ? tu : avecNom(bot, partie.joueurs[k].nom));
  let bonus = 0;
  partie.tour++;
  if (partie.tour === 1) partie.joueurs[suivant(partie, i)].jetons = DEUXIEME; // pour compenser l'avantage de celui qui commence
  for (const p of partie.joueurs) p.boost = {};

  const prendre = async (k, carte) => {
    equiper(partie, partie.joueurs[k], carte);
    await ctl.dire(`${t(k, "Tu prends", "Le bot prend")} : ${carte.nom}.`);
  };

  const jeter = async (k, cartes) => {
    for (const carte of cartes) defausser(partie, carte);
    await ctl.dire(`${t(k, "Tu jettes", "Le bot jette")} : ${cartes.map((c) => c.nom).join(", ")}.`);
  };

  const annoncerDon = (k, a, carte) =>
    ctl.dire(`🎁 ${a === 0 ? `${t(k, "", "Le bot")} te donne` : `${t(k, "Tu donnes", "Le bot donne")} à ${t(a, "", "le bot")}`} : ${carte.nom} !`);

  // Pioche n cartes, en garde une au maximum, pour soi ou pour son allié.
  const piocherEtChoisir = async (k, n, options = {}) => {
    const cartes = Array.from({ length: n }, () => piocher(partie)).filter(Boolean);
    if (!cartes.length) return;
    const ami = allie(partie, k);
    const offrir = cartes.map((c) => ami >= 0 && c.type !== "perso" && !!placeLibre(partie.joueurs[ami], c));
    const c = await ctl.choisir(k, cartes, { refus: cartes.length > 1 ? "Tout jeter" : "Jeter", offrir, ...options });
    const cadeau = c >= cartes.length; // position + nombre de cartes : pour l'allié
    const gardee = cartes[cadeau ? c - cartes.length : c];
    const jetees = cartes.filter((carte) => carte !== gardee);
    if (jetees.length) await jeter(k, jetees);
    if (cadeau) {
      const vers = placeLibre(partie.joueurs[ami], gardee);
      equiper(partie, partie.joueurs[ami], gardee);
      await ctl.donne(k, ami, { carte: gardee, vers });
      await annoncerDon(k, ami, gardee);
    } else if (gardee) await prendre(k, gardee);
  };

  const apresCasse = async (k, casse) => {
    const enFace = k === i ? a : i;
    if (casse.id === "champignon" && appliquerEffet(partie.joueurs[enFace], "poison")) {
      await ctl.dire(`Pouf ! Un nuage de spores 🧪 empoisonne ${t(enFace, "ton personnage", "le bot")} !`);
    }
    if (casse.id === "tonneau") {
      await ctl.dire(`Le Tonneau éclate : ${t(k, "tu pioches", "le bot pioche")} une carte !`);
      await piocherEtChoisir(k, 1);
    }
  };

  const gardeAvant = j.garde;
  j.garde = j.parade = false;

  // 1. Début du tour : les effets subis, puis la robe
  await ctl.debutTour(i);
  const effets = j.effets;
  if (effets.feu) {
    effets.feu--;
    if (j.armure?.id === "dragon") effets.feu = 0;
    else {
      const r = blesser(partie, j, 2);
      await ctl.degatsEffet(i, r, `🔥 ${t(i, "Tu brûles", "Le bot brûle")} : 2 dégâts !${r.casse ? " L'armure est détruite !" : ""}`);
      if (r.mort) return a;
      if (r.casse) await apresCasse(i, r.casse);
    }
  }
  if (j.effets.poison) {
    j.effets.poison--;
    j.pv--;
    await ctl.degatsEffet(i, { degats: 1 }, `🧪 Le poison ${t(i, "te", "lui")} fait 1 dégât !`);
    if (j.pv === 0) return a;
  }
  if (j.armure?.id === "robe" && j.pvArmure < j.armure.pv) {
    j.pvArmure = Math.min(j.armure.pv, j.pvArmure + 2);
    await ctl.dire("La Robe enchantée se répare.");
  }
  if (j.armure?.id === "pyjama" && j.pv < j.perso.pv) {
    j.pv++;
    await ctl.dire(`Le Pyjama ${t(i, "te", "lui")} rend 1 PV. Trop confortable !`);
  }

  // 2. Pioche
  const choque = j.effets.choc > 0;
  j.effets.choc = 0;
  if (choque) await ctl.dire(`⚡ ${t(i, "Tu es choqué : tu ne pioches", "Le bot est choqué : il ne pioche")} pas !`);
  else await ctl.pretAPiocher(i);
  if (!choque) await piocherEtChoisir(i, 2);

  viser(botCible(partie, i, ennemis(partie, i))); // en attendant un vrai choix
  let cibleAttaque = null;

  // 3. Attaque
  let gagnant = await uneAttaque(!gardeAvant);
  if (j.garde) return gagnant; // il s'est défendu au lieu d'attaquer
  if (gagnant === null && j.boost.cafe) {
    await ctl.dire("Le Café fait effet : encore une attaque !");
    gagnant = await uneAttaque();
  }
  return gagnant;

  // Les dégâts reçus sont divisés par deux jusqu'à notre prochain tour, et le dé donne un bonus.
  async function defendre() {
    j.garde = true;
    const gagnes = Math.min(GARDE.jetons, JETONS_MAX - j.jetons);
    j.jetons += gagnes;
    await ctl.dire(`🛡️ ${t(i, "Tu te défends", "Le bot se défend")} : dégâts reçus divisés par deux${gagnes ? `, et +${gagnes} 🎯` : ""}. Avec un ${GARDE.parer}, aucun dégât !`);
    let de = await ctl.lancer(i);
    if (j.armure?.id === "plaques" && de < 6) {
      const avant = de;
      de = Math.min(6, de + 2);
      await ctl.dire(`Armure de plaques : le ${avant} devient un ${de} !`);
    }
    if (de >= GARDE.parer || (de === 5 && j.armure?.id === "bouclier")) {
      j.parade = true;
      await ctl.dire(`${de} : ${t(i, "tu es immunisé", "le bot est immunisé")} ! Aucun coup ne ${t(i, "te", "lui")} fera de dégâts.`);
    } else await ctl.dire(`${de} : dégâts divisés par deux.`);
  }

  // À quatre, demande qui viser. carte : l'objet à lancer, ou rien pour une attaque.
  async function choisirAdversaire(places, carte) {
    if (ennemis(partie, i).length < 2) return;
    viser(places.length > 1 ? await ctl.choisirCible(i, places, carte) : places[0]);
    await ctl.dire(a === 0 ? `⚔️ ${t(i, "", "Le bot")} te vise !` : `⚔️ ${t(i, "Tu vises", "Le bot vise")} ${t(a, "", "le bot")} !`);
  }

  // Applique un objet du sac. Renvoie true s'il achève l'adversaire.
  async function utiliser(n) {
    if (SUR_ADVERSAIRE.includes(j.sac[n].id)) await choisirAdversaire(ciblesObjet(partie, i, j.sac[n]), j.sac[n]);
    const [carte] = j.sac.splice(n, 1);
    defausser(partie, carte);
    await ctl.utilise(i, carte);
    const { id } = carte;
    const cible = t(a, "tu es", "le bot est");
    if (id === "bombe") {
      const r = blesser(partie, adv, 4);
      await ctl.degatsEffet(a, r, `BOUM ! La Bombe fait 4 dégâts ${t(a, "sur toi", "sur le bot")} !${r.casse ? " L'armure est détruite !" : ""}`);
      if (r.mort) return true;
      if (r.casse) await apresCasse(a, r.casse);
    } else if (id === "tarte") {
      j.pv = Math.min(j.perso.pv, j.pv + 5);
      await ctl.dire(`Miam ! La Tarte ${t(i, "te", "lui")} rend des PV.`);
    } else if (id === "colle") {
      j.pvArmure = Math.min(j.armure.pv, j.pvArmure + 6);
      await ctl.dire("Splotch ! La colle répare l'armure.");
    } else if (id === "savon") {
      j.effets = {};
      j.pv = Math.min(j.perso.pv, j.pv + 2);
      await ctl.dire("Ça mousse ! Tous les effets sont partis.");
    } else if (id === "piment") {
      bonus += 3;
      j.boost.piment = (j.boost.piment ?? 0) + 3;
      await ctl.dire("Ça pique ! +3 dégâts ce tour-ci.");
    } else if (id === "neige" || id === "oeuf") {
      const effet = id === "neige" ? "gel" : "poison";
      appliquerEffet(adv, effet);
      await ctl.dire(`Splatch ! ${EFFETS[effet].icone} ${cible[0].toUpperCase() + cible.slice(1)} ${EFFETS[effet].etat} !`);
    } else if (id === "banane") {
      const { nom } = adv.arme;
      defausser(partie, adv.arme);
      adv.arme = null;
      await ctl.dire(`Zioup ! ${t(a, "Tu glisses", "Le bot glisse")} : ${nom} part à la défausse !`);
    } else if (id === "bulle") {
      j.bulle = true;
      await ctl.dire("Blop ! La bulle bloquera le prochain coup.");
    } else if (id === "parchemin") {
      await piocherEtChoisir(i, 3);
    } else {
      j.boost[id] = 1; // patte, café
      await ctl.dire(id === "cafe" ? "Glouglou ! Une attaque de plus ce tour-ci." : "La Patte de lapin porte chance : un raté sera relancé.");
    }
    return false;
  }

  // Lance le dé et renvoie le résultat final, gel compris.
  async function tirer() {
    let de = await ctl.lancer(i);
    if (j.effets.gel) {
      j.effets.gel = 0;
      if (de > 1) await ctl.dire(`❄️ Dé gelé : le ${de} devient un ${--de} !`);
    }
    return de;
  }

  // Dépenser des jetons pour déplacer le dé vers un numéro qui touche.
  async function concentrer(de) {
    const choix = [];
    for (let n = 1; n <= 6; n++) {
      const prix = Math.abs(n - de) * PRIX_DE;
      if (prix && prix <= j.jetons && degatsContre(j, adv, n, bonus)) choix.push({ de: n, prix });
    }
    if (!choix.length) return de;
    const c = await ctl.ajusterDe(i, de, choix, { bonus });
    if (c < 0) return de;
    j.jetons -= choix[c].prix;
    await ctl.dire(`🎯 Concentration : le ${de} devient un ${choix[c].de} !`);
    return choix[c].de;
  }

  async function uneAttaque(peutDefendre = false) {
    for (;;) {
      const n = await ctl.avantLeDe(i, { defendre: peutDefendre, donner: allie(partie, i) >= 0 });
      if (n === LANCER) break;
      if (n === DEFENDRE) {
        await defendre();
        return null;
      }
      const don = lireDon(partie, i, n);
      if (don) {
        const k = allie(partie, i);
        donner(partie, i, don);
        await ctl.donne(i, k, don);
        await annoncerDon(i, k, don.carte);
      } else if (await utiliser(n)) return i;
    }
    // Les attaques en plus du même tour gardent la même cible.
    if (cibleAttaque === null) await choisirAdversaire(ennemis(partie, i));
    else viser(cibleAttaque);
    cibleAttaque = a;
    let de = await tirer();
    if (j.boost.patte && !calculerDegats(j, de)) {
      j.boost.patte = 0;
      await ctl.dire(`${de} raté… mais la Patte de lapin fait relancer le dé !`);
      de = await tirer();
    }
    de = await concentrer(de);
    const r = attaquer(partie, j, adv, de, bonus);
    if (!r.touche) j.jetons = Math.min(JETONS_MAX, j.jetons + 1);
    await ctl.resultat(i, de, r);
    if (r.mort) return i;

    if (j.arme?.id === "vampire" && r.touche && r.parArme && j.pv < j.perso.pv) {
      j.pv = Math.min(j.perso.pv, j.pv + 2);
      await ctl.dire(`Slurp ! L'Épée vampire ${t(i, "te", "lui")} rend des PV.`);
    }
    if (r.casse) await apresCasse(a, r.casse);
    for (const retour of r.retours ?? []) if (retour.casse) await apresCasse(i, retour.casse);
    return null;
  }
}

// ---------- Cerveau du bot ----------

const FACES_DE = [1, 2, 3, 4, 5, 6];

// Ce que rapporte un numéro, en dégâts. Avec adv, tient compte de ses protections.
function gainAttaque(j, de, adv, bonus = 0) {
  const degats = adv ? degatsContre(j, adv, de, bonus) : calculerDegats(j, de);
  if (!degats || !bonusArme(j, de)) return degats;
  const { effet, valeur = 0 } = j.arme;
  return degats + valeur + (effet && !(adv && immunise(adv, effet)) ? EFFETS[effet].valeur : 0);
}

// Dégâts moyens d'une attaque : en général, ou contre cet adversaire précis.
const moyenne = (j, adv) => FACES_DE.reduce((s, n) => s + gainAttaque(j, n, adv), 0) / 6;
const moyenneContre = moyenne;

// Les jetons : dépenser si le nouveau numéro rapporte plus que ce que valent les jetons. -1 = garder le dé.
function botAjuste(j, adv, de, choix, { bonus }) {
  const gain = (n) => gainAttaque(j, n, adv, bonus) + (!adv.armure && degatsContre(j, adv, n, bonus) >= adv.pv ? 100 : 0);
  const notes = choix.map((c) => gain(c.de) - gain(de) - c.prix * 0.9);
  const max = Math.max(...notes);
  return max > 0 ? notes.indexOf(max) : -1;
}

// Ce que rapporte une défense : les dégâts évités, tous si le dé fait une parade.
const MARGE = 1.1; // le bot aime attaquer : sinon les parties traînent
function gainDefense(j, adv) {
  const dur = j.armure?.id === "plaques" ? 2 : 0;
  const parer = (7 - GARDE.parer + dur + (j.armure?.id === "bouclier" ? 1 : 0)) / 6; // chances de parade
  const recu = moyenneContre(adv, j);
  const moitie = moyenneContre(adv, { ...j, garde: true });
  let gain = recu - moitie + parer * moitie + Math.min(GARDE.jetons, JETONS_MAX - j.jetons) * MARGE;
  if (j.armure?.id === "epines") gain += 1;
  return gain;
}

// Ce que le bot fait avant le dé : un cadeau, un objet, se défendre, ou lancer.
function botAvantLeDe(j, adv, { defendre }, ami) {
  // Son allié est mal en point et lui non : il lui passe sa tarte.
  const tarte = j.sac.findIndex((c) => c.id === "tarte");
  if (ami && tarte >= 0 && ami.sac.length < TAILLE_SAC && ami.perso.pv - ami.pv >= 5 && j.perso.pv - j.pv < 3) return DONNER - 2 - tarte;
  const objet = botObjet(j, adv);
  if (objet >= 0 || !defendre || Object.values(j.boost).some(Boolean)) return objet;
  return gainDefense(j, adv) > moyenneContre(j, adv) + 0.4 + MARGE ? DEFENDRE : LANCER; // un raté donne quand même un jeton
}

// Combien la carte améliore la situation de j, à peu près en PV.
function interet(j, c) {
  if (c.type === "arme") return (moyenne({ ...j, arme: c }) - moyenne(j)) * 5;
  if (c.type === "objet") return c.valeur - (j.sac.length === TAILLE_SAC ? j.sac[0].valeur : 0);
  if (c.type === "armure") return c.pv + (c.valeur ?? 0) - (j.armure ? j.pvArmure + (j.armure.valeur ?? 0) : 0);
  return pvApresChangement(j, c) - j.pv + (moyenne({ ...j, perso: c, pv: pvApresChangement(j, c) }) - moyenne(j)) * 5 + (j.effets.poison ?? 0) + 2 * (j.effets.feu ?? 0); // changer guérit les effets
}

// offrir : les cartes qui iraient dans une place libre de son allié. Le bot lui laisse ce qui ne lui sert pas.
function choixBot(j, cartes, { offrir = [] } = {}) {
  const notes = cartes.map((c) => interet(j, c));
  const max = Math.max(...notes);
  if (max > 0) return notes.indexOf(max);
  const don = offrir.indexOf(true);
  return don >= 0 ? don + cartes.length : -1;
}

// Devant un visiteur : le cadeau qui rapporte le plus, ou -1.
function botVisite(offres) {
  const notes = offres.map((o) => (o.possible ? o.gain : -1));
  const max = Math.max(0, ...notes);
  return max > 0 ? notes.indexOf(max) : -1;
}

// Le prochain objet que le bot veut utiliser (position dans le sac), ou -1.
function botObjet(j, adv) {
  const utile = ({ id }) => {
    if (id === "tarte") return j.perso.pv - j.pv >= 5;
    if (id === "colle") return j.armure.pv - j.pvArmure >= 5 || j.pvArmure <= 2;
    if (id === "savon") return j.effets.poison > 1 || j.effets.feu > 0;
    if (id === "bombe") return !adv.armure || adv.pvArmure >= 3 || j.sac.length === TAILLE_SAC; // ne pas la gâcher sur une armure presque cassée
    if (id === "piment" || id === "cafe") return !adv.bulle;
    return true;
  };
  return j.sac.findIndex((c) => peutUtiliser(j, adv, c) && utile(c));
}

// Qui attaquer : celui que nos coups rapprochent le plus du KO.
function botCible(partie, k, places) {
  const note = (n) => {
    const e = partie.joueurs[n];
    return moyenneContre(partie.joueurs[k], e) / (e.pv + e.pvArmure);
  };
  return places.reduce((x, n) => (note(n) > note(x) ? n : x));
}

if (typeof module !== "undefined") module.exports = { gainDefense, moyenne, botCible, suivant, allie, lireDon, botVisite, VISITES, VISITEURS, semer, cartesDe, botAvantLeDe, botAjuste, OBJETS, botObjet, degatsContre, PERSOS, ARMES, ARMURES, EFFETS, ameliorees, nouvellePartie, jouerTour, choixBot, attaquer };
