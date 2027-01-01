// Données des cartes + règles du jeu (aucun affichage ici).
// Pour équilibrer le jeu, modifie surtout les tableaux ci-dessous.

// coups : l'attaque du perso { numéro du dé: dégâts }. Le dé décide qui attaque, du perso ou de l'arme ; si les deux touchent, on choisit.
const PERSOS = [
  { id: "mage", nom: "Mage", pv: 14, coups: { 1: 6, 6: 7 } },
  { id: "necromancien", nom: "Nécromancien", pv: 16, coups: { 3: 5, 4: 5 } },
  { id: "alchimiste", nom: "Alchimiste", pv: 16, coups: { 2: 6, 5: 6 } },
  { id: "marchande", nom: "Marchande", pv: 16, coups: { 3: 5, 6: 5 } },
  { id: "voleur", nom: "Voleur", pv: 15, coups: { 2: 5, 4: 5, 6: 5 } },
  { id: "chevalier", nom: "Chevalier", pv: 14, coups: { 3: 5, 4: 5, 5: 5 } },
  { id: "paysan", nom: "Paysan", pv: 15, coups: { 4: 6, 6: 7 } },
  { id: "bouffon", nom: "Bouffon", pv: 14, coups: { 1: 7, 4: 5 } },
  { id: "barbare", nom: "Barbare", pv: 14, coups: { 5: 6, 6: 8 } },
  { id: "nain", nom: "Nain", pv: 15, coups: { 1: 4, 2: 5, 3: 5 } },
  { id: "barde", nom: "Barde", pv: 15, coups: { 1: 3, 2: 3, 3: 3, 4: 3, 5: 4, 6: 4 } },
];

// Effets élémentaires. tours : durée. valeur : estimation en dégâts, pour le bot.
const EFFETS = {
  poison: { icone: "🧪", nom: "Poison", etat: "empoisonné", tours: 3, valeur: 1.8, texte: "1 dégât par tour pendant 3 tours, à travers l'armure." },
  feu: { icone: "🔥", nom: "Feu", etat: "en feu", tours: 2, valeur: 2.2, texte: "2 dégâts par tour pendant 2 tours, l'armure prend d'abord." },
  choc: { icone: "⚡", nom: "Choc", etat: "choqué", tours: 1, valeur: 1.2, texte: "Ne pioche pas à son prochain tour." },
  gel: { icone: "❄️", nom: "Gel", etat: "gelé", tours: 1, valeur: 0.8, texte: "Son prochain dé perd 1 (minimum 1)." },
};

// coups : { numéro du dé: dégâts }. Un numéro absent = raté.
// effet : l'élément de l'arme, sur : les numéros qui le déclenchent.
const ARMES = [
  { id: "dague", nom: "Dague", coups: { 2: 3, 3: 3, 4: 3, 5: 3, 6: 4 }, copies: 2 },
  { id: "epee", nom: "Épée", coups: { 3: 3, 4: 3, 5: 4, 6: 5 }, copies: 2 },
  { id: "fronde", nom: "Fronde", coups: { 1: 2, 2: 2, 3: 3, 4: 3, 5: 3, 6: 3 }, copies: 2 },
  { id: "lance", nom: "Lance", coups: { 2: 4, 4: 5, 6: 6 }, copies: 2 },
  { id: "masse", nom: "Masse", coups: { 1: 5, 4: 4, 5: 6 }, copies: 2 },
  { id: "fourche", nom: "Fourche", coups: { 2: 3, 3: 4, 4: 4, 5: 5 }, copies: 2 },
  { id: "fleau", nom: "Fléau", coups: { 1: 6, 6: 7 }, copies: 2 },
  { id: "arc", nom: "Arc", coups: { 4: 4, 5: 5, 6: 6 }, copies: 2 },
  { id: "faux", nom: "Faux", coups: { 1: 6, 2: 5, 3: 4 }, copies: 2 },
  { id: "trident", nom: "Trident", coups: { 1: 5, 3: 5, 5: 6 }, copies: 2 },
  { id: "hache", nom: "Hache", coups: { 5: 6, 6: 7 }, copies: 2 },
  { id: "arbalete", nom: "Arbalète", coups: { 6: 15 }, copies: 1 },
  { id: "catapulte", nom: "Catapulte", coups: { 2: 6, 5: 8 }, copies: 1 },
  { id: "daguePoison", nom: "Dague empoisonnée", coups: { 1: 1, 2: 2, 3: 2, 4: 4 }, effet: "poison", sur: [2, 3, 4], copies: 1 },
  { id: "sarbacane", nom: "Sarbacane", coups: { 1: 1, 3: 2, 5: 2, 6: 3 }, effet: "poison", sur: [1, 3, 5, 6], copies: 1 },
  { id: "epeeFeu", nom: "Épée de feu", coups: { 2: 2, 3: 3, 6: 4 }, effet: "feu", sur: [3, 6], copies: 1 },
  { id: "arcFeu", nom: "Arc enflammé", coups: { 4: 3, 6: 4 }, effet: "feu", sur: [4, 6], copies: 1 },
  { id: "marteauFoudre", nom: "Marteau de foudre", coups: { 1: 4, 5: 4 }, effet: "choc", sur: [1, 5], copies: 1 },
  { id: "hacheGlace", nom: "Hache de glace", coups: { 3: 7, 4: 7 }, effet: "gel", sur: [3, 4], copies: 1 },
  // Armes à passif. valeur : ce que le passif rapporte par touche en dégâts, pour le bot.
  { id: "vampire", nom: "Épée vampire", coups: { 1: 3, 4: 4, 6: 5 }, copies: 1, valeur: 1.5, pouvoir: "Chaque touche te rend 2 PV." },
  { id: "belier", nom: "Bélier", coups: { 3: 4, 4: 4, 5: 5 }, copies: 1, valeur: 1.5, pouvoir: "Dégâts doublés contre une armure." },
  { id: "spectral", nom: "Arc spectral", coups: { 1: 7 }, copies: 1, valeur: 1, pouvoir: "Traverse l'armure et touche directement les PV." },
  { id: "jumelles", nom: "Dagues jumelles", coups: { 2: 3, 3: 3, 5: 4 }, copies: 1, valeur: 1.5, pouvoir: "Quand elles touchent, tu relances le dé pour frapper encore avec elles." },
  { id: "maudite", nom: "Épée maudite", coups: { 1: 4, 2: 4, 3: 5, 4: 5, 5: 6 }, copies: 1, valeur: -1.5, pouvoir: "Chaque touche te coûte 2 PV (sans pouvoir en mourir)." },
  { id: "desespoir", nom: "Hache du désespoir", coups: { 2: 5, 6: 5 }, copies: 1, valeur: 0.5, pouvoir: "+1 dégât tous les 4 PV qu'il te manque." },
  { id: "forgeron", nom: "Marteau du forgeron", coups: { 1: 2, 3: 2, 4: 3, 6: 4 }, copies: 1, valeur: 0.5, pouvoir: "Te défendre le chauffe : +4 dégâts à sa prochaine touche." },
  { id: "baliste", nom: "Baliste", coups: { 4: 10 }, copies: 1, valeur: 3, pouvoir: "Chaque attaque où elle ne tire pas la charge : +3 dégâts au prochain tir." },
  { id: "grappin", nom: "Grappin", coups: { 2: 4, 4: 4, 5: 6 }, copies: 1, valeur: 1, pouvoir: "S'il touche, il vole la seconde main adverse." },
];

// valeur : estimation du passif, en PV, utilisée seulement par le bot.
const ARMURES = [
  { id: "cuir", nom: "Armure de cuir", pv: 7, copies: 2, valeur: 2, pouvoir: "Esquive tous les coups faits avec un 1." },
  { id: "mailles", nom: "Cotte de mailles", pv: 9, copies: 2, valeur: 4, pouvoir: "Bloque les coups de 3 dégâts ou moins." },
  { id: "plaques", nom: "Armure de plaques", pv: 12, copies: 2, valeur: 2, pouvoir: "Quand tu te défends, ajoute 2 à ton dé de défense." },
  { id: "epines", nom: "Armure à épines", pv: 8, copies: 2, valeur: 3, pouvoir: "Celui qui te touche prend 2 dégâts, ou 4 si tu te défends (sans pouvoir en mourir)." },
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
  { id: "pieces", nom: "Armure de pièces", pv: 8, copies: 1, valeur: 2, pouvoir: "Te défendre te rapporte 30 pièces 💰." },
  { id: "benie", nom: "Armure bénie", pv: 9, copies: 1, valeur: 2, pouvoir: "Aucun effet ne peut t'atteindre (poison, feu, choc, gel)." },
];

// Objets de seconde main : ils réagissent à certains jets de dé.
const MAINS = [
  { id: "trefle", nom: "Trèfle", copies: 2, pouvoir: "Si tu rates avec un 1 ou un 2, tu relances le dé." },
  { id: "pipe", nom: "Dé pipé", copies: 1, pouvoir: "Tes 1 deviennent des 6." },
  { id: "gantelet", nom: "Gantelet", copies: 1, pouvoir: "Ajoute 1 à ton dé (un 6 reste un 6)." },
  { id: "torche", nom: "Torche", copies: 2, pouvoir: "+2 dégâts si tu touches avec un chiffre impair." },
  { id: "bouclier", nom: "Bouclier", copies: 2, valeur: 3, pouvoir: "Bloque les coups adverses faits avec un 5. En défense, si ton dé tombe sur 5, tu es immunisé." },
  { id: "miroir", nom: "Miroir", copies: 1, valeur: 2, pouvoir: "Touché par un 6 : l'attaquant prend 3 dégâts. En défense, si ton dé tombe sur 6, il se reprend toute son attaque (sans pouvoir en mourir)." },
  { id: "potion", nom: "Potion", copies: 1, valeur: 3, pouvoir: "Quand tu fais un 1, tu récupères 3 PV." },
  { id: "grimoire", nom: "Grimoire", copies: 1, valeur: 2, pouvoir: "Quand tu fais un 2, tu pioches une carte après l'attaque." },
  { id: "enclume", nom: "Enclume", copies: 1, valeur: 4, pouvoir: "À chaque touche, forge +2 dégâts répartis au hasard sur tes numéros." },
  { id: "sablier", nom: "Sablier", copies: 1, valeur: 2, pouvoir: "Quand tu fais un 5, tu attaques une deuxième fois." },
  { id: "orbe", nom: "Orbe de feu", copies: 1, valeur: 2, effet: "feu", sur: [4], pouvoir: "Quand tu fais un 4, l'adversaire prend feu 🔥, même si tu rates." },
  { id: "fiole", nom: "Fiole toxique", copies: 1, valeur: 2, effet: "poison", sur: [3], pouvoir: "Quand tu fais un 3, l'adversaire est empoisonné 🧪, même si tu rates." },
  { id: "cloche", nom: "Cloche", copies: 1, valeur: 1, effet: "choc", sur: [6], pouvoir: "Quand tu fais un 6, l'adversaire est choqué ⚡ : il ne pioche pas." },
  { id: "casserole", nom: "Casserole", copies: 1, valeur: 3, pouvoir: "Bloque tous les coups adverses faits avec un 2." },
  { id: "trompette", nom: "Trompette", copies: 1, valeur: 2, pouvoir: "Quand l'adversaire rate, il prend 1 dégât de honte (sans pouvoir en mourir)." },
  { id: "pelle", nom: "Pelle", copies: 1, valeur: 1, pouvoir: "Quand tu fais un 1, tu peux déterrer la dernière carte de la défausse." },
];

// Objets à usage unique, gardés dans le sac et utilisés avant de lancer le dé.
// court : résumé affiché dans le sac. valeur : estimation en PV, pour le bot.
const TAILLE_SAC = 3;

// Concentration : chaque raté donne 1 jeton, et 2 jetons déplacent le dé de 1.
const JETONS_MAX = 6;
const PRIX_DE = 2;
// Se défendre au lieu d'attaquer, mais jamais deux tours de suite : les dégâts reçus sont divisés par deux (arrondis).
// On lance aussi le dé : à partir de parer, on ne prend aucun dégât des coups.
const GARDE = { parer: 6, jetons: 2 };
// Ce que avantLeDe peut répondre, à part la position d'un objet du sac.
const LANCER = -1, DEFENDRE = -2, ECHANGER = -3, ACHETER = -4;
const VENDRE = -10; // VENDRE - 0 : la première place de vente, VENDRE - 1 : la deuxième…
// L'or : ce que rapporte une carte jetée ou vendue, et le prix d'une pioche en plus (une fois par tour).
const DONNER = -100; // à quatre, DONNER - place : donner cette carte à son allié
const DONNER_OR = -200; // DONNER_OR - 1 : donner 10 pièces, DONNER_OR - 2 : 20…
// L'or va toujours de 10 en 10 : une pièce dessinée en vaut 10.
const OR = { jetee: 10, vente: 20, pioche: 60, armure: 30 };
// Ce qu'un joueur peut vendre, place par place : arme, seconde main, armure, réserve, puis le sac.
const enVente = (j) => [j.arme, j.main, j.armure, j.reserve, ...j.sac];
// Toutes les 3 manches (une manche = tout le monde a joué), un visiteur passe voir tous les joueurs en même temps.
const VISITES = { tous: 3, cartes: 3, carte: { objet: 30, main: 40, arme: 40, armure: 50 }, rachat: 40, reparer: 30, aiguiser: 40, occasion: 40, jetons: 30, bulle: 40 };
const LAME_MAX = 2; // une arme s'aiguise deux fois au plus
const REPAS = [
  { dessin: "pomme", nom: "Pomme", pv: 2, prix: 10 },
  { dessin: "soupe", nom: "Soupe", pv: 4, prix: 30 },
  { dessin: "gigot", nom: "Gros gigot", pv: 7, prix: 50 },
];
const VISITEURS = {
  marchand: { icone: "🏪", nom: "Le marchand", court: "Marchand", mot: "Approchez, c'est presque pas volé !", role: "vend des cartes" },
  forgeron: { icone: "🔨", nom: "Le forgeron", court: "Forgeron", mot: "Qui a encore cabossé son armure ?", role: "répare l'armure, aiguise l'arme, vend une armure d'occasion" },
  brocanteur: { icone: "🎒", nom: "Le brocanteur", court: "Brocanteur", mot: "Je rachète tout, même moisi !", role: `rachète une carte ${VISITES.rachat} pièces au lieu de ${OR.vente}` },
  epiciere: { icone: "🥕", nom: "L'épicière", court: "Épicière", mot: "Mange, tu es tout pâle !", role: "vend à manger pour regagner des PV" },
  voyante: { icone: "🔮", nom: "La voyante", court: "Voyante", mot: "Je vois… je vois… ton porte-monnaie !", role: "vend des jetons de concentration et une bulle qui bloque un coup" },
};
const reservable = (c) => c.type === "arme" || c.type === "main";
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
  const joueur = (perso) => ({ perso, pv: perso.pv, arme: null, main: null, armure: null, pvArmure: 0, effets: {}, sac: [], reserve: null, jetons: 0, or: 0, garde: false, parade: false, bulle: false, boost: {} });
  const joueurs = Array.from({ length: nombre }, () => joueur(persos.pop()));
  const pioche = [...persos];
  for (const [type, liste] of [["arme", ARMES], ["armure", ARMURES], ["main", MAINS], ["objet", OBJETS]])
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

// Prend dans la pioche jusqu'à n cartes de genres différents (sans personnage), parmi ces genres.
function prendreCartes(partie, n, genres = Object.keys(VISITES.carte), cartes = []) {
  for (let x = partie.pioche.length - 1; x >= 0 && cartes.length < n; x--) {
    const { type } = partie.pioche[x];
    if (genres.includes(type) && !cartes.some((c) => c.type === type)) cartes.push(neuve(partie.pioche.splice(x, 1)[0]));
  }
  if (cartes.length === n || !partie.defausse.length) return cartes;
  // Pioche presque finie : la défausse mélangée passe dessous, et on cherche encore.
  partie.pioche.unshift(...melanger(partie.defausse));
  partie.defausse = [];
  return prendreCartes(partie, n, genres, cartes);
}

// Ce que le visiteur propose à un joueur. gain : ce que ça vaut pour lui, à peu près en PV (pour les bots).
// Une offre avec une carte à vendre a une place (voir enVente) et un prix négatif.
function preparerOffres(partie, id, j) {
  const offre = (o) => ({ ...o, possible: o.prix <= j.or && o.utile !== false });
  const carte = (c, prix) => offre({ carte: c, prix, gain: interet(j, c) });
  if (id === "marchand") return prendreCartes(partie, VISITES.cartes).map((c) => carte(c, VISITES.carte[c.type]));
  if (id === "brocanteur") {
    const sans = (place) => [{ arme: null }, { main: null }, { armure: null, pvArmure: 0 }][place];
    return enVente(j).map((c, place) => c && offre({ place, vendue: c, prix: -VISITES.rachat, gain: place < 3 ? -interet({ ...j, ...sans(place) }, c) : place > 3 ? -c.valeur : -1 })).filter(Boolean);
  }
  if (id === "epiciere") {
    const manque = j.perso.pv - j.pv;
    return REPAS.map((r) => offre({ ...r, texte: `+${r.pv} PV`, soin: r.pv, utile: manque > 0, gain: Math.min(manque, r.pv) }));
  }
  if (id === "voyante") {
    const place = JETONS_MAX - j.jetons;
    return [
      offre({ dessin: "mire", nom: "Troisième œil", texte: "+2 jetons 🎯", jetons: 2, prix: VISITES.jetons, utile: place > 0, gain: Math.min(2, place) * 1.1 }),
      offre({ dessin: "bulle", nom: "Bulle magique", texte: "Bloque le prochain coup", bulle: true, prix: VISITES.bulle, utile: !j.bulle, gain: 4 }),
    ];
  }
  const casse = j.armure ? j.armure.pv - j.pvArmure : 0;
  const mieux = j.arme ? (moyenne({ ...j, arme: { ...j.arme, lame: (j.arme.lame ?? 0) + 1 } }) - moyenne(j)) * 7 : 0;
  return [
    offre({ dessin: "forgeron", nom: "Réparation", texte: "Armure +6 PV", reparer: 6, prix: VISITES.reparer, utile: casse > 0, gain: Math.min(6, casse) }),
    offre({ dessin: "meule", nom: "Aiguisage", texte: "+1 dégât à ton arme, tant que tu la gardes", aiguiser: 1, prix: VISITES.aiguiser, utile: !!j.arme && (j.arme.lame ?? 0) < LAME_MAX, gain: mieux }),
    ...prendreCartes(partie, 1, ["armure"]).map((c) => carte(c, VISITES.occasion)),
  ];
}

// Le joueur k prend cette offre. Renvoie la phrase à afficher.
function conclure(partie, k, o) {
  const j = partie.joueurs[k];
  const t = (tu, bot) => (k === 0 ? tu : avecNom(bot, j.nom));
  j.or -= o.prix;
  if (o.vendue) {
    retirerCarte(partie, j, o.place);
    return `${t("Tu vends", "Le bot vend")} : ${o.vendue.nom} (+${-o.prix} 💰).`;
  }
  if (o.carte) equiper(partie, j, o.carte);
  if (o.soin) j.pv = Math.min(j.perso.pv, j.pv + o.soin);
  if (o.jetons) j.jetons = Math.min(JETONS_MAX, j.jetons + o.jetons);
  if (o.bulle) j.bulle = true;
  if (o.reparer) j.pvArmure = Math.min(j.armure.pv, j.pvArmure + o.reparer);
  if (o.aiguiser) j.arme.lame = (j.arme.lame ?? 0) + 1;
  return `${t("Tu prends", "Le bot prend")} : ${o.carte?.nom ?? o.nom} (-${o.prix} 💰).`;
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
  if (!j[type]) return type;
  return type !== "armure" && !j.reserve ? "reserve" : null;
}

// L'allié du joueur k, s'il peut recevoir un cadeau. Sinon -1.
const allie = (partie, k) => (partie.joueurs.length > 2 && enVie(partie.joueurs[(k + 2) % 4]) ? (k + 2) % 4 : -1);

// Comprend un choix « donner » : { or } ou { carte, place, vers }, ou null s'il est impossible.
function lireDon(partie, k, v) {
  const a = allie(partie, k);
  if (a < 0 || !Number.isInteger(v) || v > DONNER) return null;
  const j = partie.joueurs[k];
  if (v <= DONNER_OR) {
    const or = (DONNER_OR - v) * 10;
    return or > 0 && or <= j.or ? { or } : null;
  }
  const place = DONNER - v;
  const carte = enVente(j)[place];
  const vers = carte && placeLibre(partie.joueurs[a], carte);
  return vers ? { carte, place, vers } : null;
}

// La carte passe telle quelle : aiguisage, charge et usure compris.
function donner(partie, k, don) {
  const j = partie.joueurs[k];
  const a = partie.joueurs[allie(partie, k)];
  if (don.or) {
    j.or -= don.or;
    a.or += don.or;
    return;
  }
  const pv = j.pvArmure;
  retirerCarte(partie, j, don.place);
  partie.defausse.pop(); // elle ne va pas à la défausse
  if (don.vers === "sac") a.sac.push(don.carte);
  else a[don.vers] = don.carte;
  if (don.vers === "armure") a.pvArmure = pv;
  if (don.vers === "armure") for (const e in a.effets) if (immunise(a, e)) a.effets[e] = 0;
}

// Enlève une carte vendue, d'après sa place dans enVente.
function retirerCarte(partie, j, place) {
  const carte = enVente(j)[place];
  if (place > 3) j.sac.splice(place - 4, 1);
  else j[["arme", "main", "armure", "reserve"][place]] = null;
  if (place === 2) j.pvArmure = 0;
  defausser(partie, carte);
  return carte;
}

// Changer de personnage garde le même pourcentage de vie : ce n'est pas un soin gratuit.
const pvApresChangement = (j, perso) => Math.max(1, Math.round((j.pv / j.perso.pv) * perso.pv));

const immunise = (j, effet) => j.armure?.id === "benie" || (j.armure?.id === "dragon" && effet === "feu");

// Une carte qui vient de la pioche ou de la défausse a perdu sa charge et sa forge.
function neuve(carte) {
  if (carte.type === "arme") carte.charge = carte.lame = 0;
  if (carte.id === "enclume") carte.forge = {}; // { numéro: dégâts ajoutés }
  return carte;
}

function equiper(partie, j, carte) {
  neuve(carte);
  if (carte.type === "arme") {
    defausser(partie, j.arme);
    j.arme = carte;
  } else if (carte.type === "main") {
    defausser(partie, j.main);
    j.main = carte;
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
function blesser(partie, j, degats, pvMin = 0, traverse = false) {
  if (!j.armure || traverse) {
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

// Objets qui changent le résultat du dé.
function modifierDe(main, de) {
  if (main?.id === "pipe" && de === 1) return 6;
  if (main?.id === "gantelet") return Math.min(6, de + 1);
  return de;
}

const doitRelancer = (j, de, sources) => j.main?.id === "trefle" && de <= 2 && !sources.some((s) => j[s]?.coups[de]);

// Dégâts en plus grâce au passif de l'arme.
function bonusArme(att) {
  const lame = att.arme?.lame ?? 0; // aiguisée par le forgeron
  if (att.arme?.id === "desespoir") return lame + Math.floor((att.perso.pv - att.pv) / 4);
  return lame + (att.arme?.charge ?? 0); // baliste, marteau du forgeron
}

// Dégâts d'une attaque ("perso" ou "arme") pour un résultat de dé final (0 = raté), avant les protections adverses.
function calculerDegats(j, de, source) {
  const base = (j[source].coups[de] ?? 0) + (j.main?.forge?.[de] ?? 0);
  if (!base) return 0;
  let bonus = source === "arme" ? bonusArme(j) : 0;
  if (j.main?.id === "torche" && de % 2 === 1) bonus += 2;
  if (j.armure?.id === "doree") bonus += 1;
  return base + bonus;
}

const BULLE = { nom: "Bulle de savon" };
const PARADE = { nom: "Parade" };

// Ce qui annule tout coup fait avec ce numéro chez le défenseur, s'il y a quelque chose.
function protection(def, de) {
  if (def.parade) return PARADE;
  if ((def.armure?.id === "cape" && de === 6) || (def.armure?.id === "cuir" && de === 1)) return def.armure;
  if ((def.main?.id === "bouclier" && de === 5) || (def.main?.id === "casserole" && de === 2)) return def.main;
  return def.bulle ? BULLE : null;
}

function appliquerEffet(def, effet) {
  if (immunise(def, effet)) return false;
  def.effets[effet] = EFFETS[effet].tours;
  return true;
}

// Dégâts vraiment infligés, protections comprises (0 = raté ou bloqué).
function degatsContre(att, def, de, source, bonus = 0) {
  const base = calculerDegats(att, de, source);
  if (!base || protection(def, de)) return 0;
  const arme = source === "arme" ? att.arme.id : null;
  let degats = base + bonus;
  if (arme === "belier" && def.armure) degats *= 2;
  if (def.armure?.id === "dragon") degats = Math.max(1, degats - 1);
  if (def.garde) degats = Math.max(1, Math.round(degats / 2));
  if (arme === "spectral") return degats;
  if (def.armure?.id === "mailles" && degats <= 3) return 0;
  return degats;
}

// Frapper avec l'arme changerait-il autre chose que les dégâts, avec ce numéro ?
function armeSpeciale(att, def, de) {
  const { id, effet, sur } = att.arme;
  if (effet && sur.includes(de) && !immunise(def, effet)) return true;
  if (id === "spectral") return !!def.armure; // sans armure, rien à traverser
  if (id === "grappin") return !!def.main;
  return ["vampire", "maudite", "jumelles", "baliste", "forgeron"].includes(id);
}

function attaquer(partie, att, def, de, source, bonus = 0) {
  if (!calculerDegats(att, de, source)) return { touche: false };
  const degats = degatsContre(att, def, de, source, bonus);
  if (!degats) {
    const garde = protection(def, de) ?? def.armure;
    if (garde === BULLE) def.bulle = false;
    const renvoi = garde === PARADE && def.main?.id === "miroir"; // avec le Miroir, une parade est forcément un 6
    const renvoye = calculerDegats(att, de, source) + bonus;
    return { touche: false, source, pare: garde.nom, retours: renvoi ? [{ texte: "Le miroir renvoie l'attaque sur", ...blesser(partie, att, renvoye, 1) }] : [] };
  }
  const parArme = source === "arme";
  const traverse = parArme && att.arme.id === "spectral";
  const { contact } = def.armure ?? {};
  const { effet, sur } = parArme ? att.arme : {};
  const protege = immunise(def, effet);
  const epines = def.armure?.id === "epines";
  const r = { touche: true, parArme, source, ...blesser(partie, def, degats, 0, traverse), retours: [] };
  if (epines) r.retours.push({ texte: "Les épines piquent", ...blesser(partie, att, def.garde ? 4 : 2, 1) });
  if (def.main?.id === "miroir" && de === 6) r.retours.push({ texte: "Le miroir frappe", ...blesser(partie, att, 3, 1) });
  if (effet && sur.includes(de) && !r.mort && !protege) {
    def.effets[effet] = EFFETS[effet].tours;
    r.effet = effet;
  }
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
//   choisirAttaque(k, de, bonus) -> "perso" ou "arme", demandé seulement si les deux touchent et que l'arme a un effet en plus
//   choisir(k, cartes, options) -> position de la carte prise (+ nombre de cartes pour la réserve), ou -1
//   avantLeDe(k, { defendre, echanger, acheter, vendre }) -> position de l'objet du sac à utiliser,
//     ou LANCER, DEFENDRE, ECHANGER, ACHETER, ou VENDRE - place
//     À quatre, aussi DONNER - place ou DONNER_OR - dizaines de pièces. donne(k, allié, don) : montre le cadeau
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
    for (const c of enVente(j)) defausser(partie, c); // ses cartes retournent dans le jeu
    Object.assign(j, { arme: null, main: null, armure: null, pvArmure: 0, reserve: null, sac: [], effets: {}, boost: {}, garde: false, parade: false, bulle: false });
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
  for (const p of partie.joueurs) p.boost = {};

  const prendre = async (k, carte) => {
    equiper(partie, partie.joueurs[k], carte);
    await ctl.dire(`${t(k, "Tu prends", "Le bot prend")} : ${carte.nom}.`);
  };

  const jeter = async (k, cartes) => {
    const p = partie.joueurs[k];
    for (const carte of cartes) defausser(partie, carte);
    p.or += cartes.length * OR.jetee;
    await ctl.dire(`${t(k, "Tu jettes", "Le bot jette")} : ${cartes.map((c) => c.nom).join(", ")} (+${cartes.length * OR.jetee} 💰)`);
  };

  // Pioche n cartes, en garde une au maximum, posée ou en réserve.
  const piocherEtChoisir = async (k, n, options = {}) => {
    const cartes = Array.from({ length: n }, () => piocher(partie)).filter(Boolean);
    if (!cartes.length) return;
    const c = await ctl.choisir(k, cartes, { refus: cartes.length > 1 ? "Tout jeter" : "Jeter", reserve: true, ...options });
    const enReserve = c >= cartes.length; // position + nombre de cartes : mettre en réserve
    const gardee = cartes[enReserve ? c - cartes.length : c];
    const jetees = cartes.filter((carte) => carte !== gardee);
    if (jetees.length) await jeter(k, jetees);
    if (enReserve) {
      const p = partie.joueurs[k];
      defausser(partie, p.reserve);
      p.reserve = neuve(gardee);
      await ctl.dire(`${t(k, "Tu mets", "Le bot met")} en réserve : ${gardee.nom}.`);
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
  let aEchange = false;
  let aAchete = false;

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

  // 3. Attaque (deux fois avec les Dagues jumelles ou le Sablier)
  let dernierDe;
  let armeATouche;
  let gagnant = await uneAttaque(false, !gardeAvant);
  if (j.garde) return gagnant; // il s'est défendu au lieu d'attaquer
  const jumelles = j.arme?.id === "jumelles" && armeATouche;
  const encore = jumelles ? j.arme.nom : j.main?.id === "sablier" && dernierDe === 5 ? j.main.nom : null;
  if (gagnant === null && encore) {
    await ctl.dire(`${encore} : deuxième attaque !`);
    gagnant = await uneAttaque(jumelles);
  }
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
    if (de >= GARDE.parer || (de === 5 && j.main?.id === "bouclier")) {
      j.parade = true;
      await ctl.dire(`${de} : ${t(i, "tu es immunisé", "le bot est immunisé")} ! Aucun coup ne ${t(i, "te", "lui")} fera de dégâts.${j.main?.id === "miroir" ? " Et le Miroir les renverra !" : ""}`);
    } else await ctl.dire(`${de} : dégâts divisés par deux.`);
    if (j.armure?.id === "pieces") {
      j.or += OR.armure;
      await ctl.dire(`Cling ! L'Armure de pièces ${t(i, "te", "lui")} rapporte ${OR.armure} 💰.`);
    }
    if (j.arme?.id === "forgeron") {
      j.arme.charge += 4;
      await ctl.dire(`Le Marteau du forgeron chauffe : +${j.arme.charge} à sa prochaine touche !`);
    }
  }

  // À quatre, demande qui viser. carte : l'objet à lancer, ou rien pour une attaque.
  async function choisirAdversaire(places, carte) {
    if (ennemis(partie, i).length < 2) return;
    viser(places.length > 1 ? await ctl.choisirCible(i, places, carte) : places[0]);
    await ctl.dire(a === 0 ? `⚔️ ${t(i, "", "Le bot")} te vise !` : `⚔️ ${t(i, "Tu vises", "Le bot vise")} ${t(a, "", "le bot")} !`);
  }

  async function vendreCarte(place) {
    const carte = retirerCarte(partie, j, place);
    j.or += OR.vente;
    await ctl.dire(`${t(i, "Tu vends", "Le bot vend")} : ${carte.nom} (+${OR.vente} 💰)`);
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

  // Lance le dé et renvoie le résultat final, objets et gel compris.
  async function tirer(sources) {
    let brut = await ctl.lancer(i);
    if (doitRelancer(j, brut, sources)) {
      await ctl.dire(`${brut} raté… mais le Trèfle fait relancer le dé !`);
      brut = await ctl.lancer(i);
    }
    let de = modifierDe(j.main, brut);
    if (de !== brut) await ctl.dire(`${j.main.nom} : le ${brut} devient un ${de} !`);
    if (j.effets.gel) {
      j.effets.gel = 0;
      if (de > 1) await ctl.dire(`❄️ Dé gelé : le ${de} devient un ${--de} !`);
    }
    return de;
  }

  // Dépenser des jetons pour déplacer le dé vers un numéro qui touche.
  async function concentrer(de, sources) {
    const choix = [];
    for (let n = 1; n <= 6; n++) {
      const prix = Math.abs(n - de) * PRIX_DE;
      if (prix && prix <= j.jetons && sources.some((s) => degatsContre(j, adv, n, s, bonus))) choix.push({ de: n, prix });
    }
    if (!choix.length) return de;
    const c = await ctl.ajusterDe(i, de, choix, { sources, bonus });
    if (c < 0) return de;
    j.jetons -= choix[c].prix;
    await ctl.dire(`🎯 Concentration : le ${de} devient un ${choix[c].de} !`);
    return choix[c].de;
  }

  async function uneAttaque(memeArme = false, peutDefendre = false) {
    // Le deuxième coup des Dagues jumelles se fait forcément avec elles.
    let sources = memeArme ? ["arme"] : j.arme ? ["perso", "arme"] : ["perso"];
    for (;;) {
      const n = await ctl.avantLeDe(i, { defendre: peutDefendre, echanger: !!j.reserve && !memeArme && !aEchange, acheter: !memeArme && !aAchete && j.or >= OR.pioche, vendre: !memeArme, donner: !memeArme && allie(partie, i) >= 0 });
      if (n === LANCER) break;
      if (n === DEFENDRE) {
        await defendre();
        return null;
      }
      const don = lireDon(partie, i, n);
      if (don) {
        const k = allie(partie, i);
        const quoi = don.or ? `${don.or} 💰` : don.carte.nom;
        donner(partie, i, don);
        await ctl.donne(i, k, don);
        await ctl.dire(`🎁 ${k === 0 ? `${t(i, "", "Le bot")} te donne` : `${t(i, "Tu donnes", "Le bot donne")} à ${t(k, "", "le bot")}`} : ${quoi} !`);
      } else if (n <= VENDRE) await vendreCarte(VENDRE - n);
      else if (n === ACHETER) {
        j.or -= OR.pioche;
        aAchete = true;
        await ctl.dire(`${t(i, "Tu achètes", "Le bot achète")} une pioche en plus ! (-${OR.pioche} 💰)`);
        await piocherEtChoisir(i, 2);
      } else if (n === ECHANGER) {
        const { type, nom } = j.reserve;
        [j[type], j.reserve] = [j.reserve, j[type]];
        aEchange = true;
        await ctl.dire(`${t(i, "Tu sors", "Le bot sort")} de la réserve : ${nom} !`);
      } else if (await utiliser(n)) return i;
    }
    // Les attaques en plus du même tour gardent la même cible.
    if (cibleAttaque === null) await choisirAdversaire(ennemis(partie, i));
    else viser(cibleAttaque);
    cibleAttaque = a;
    if (!memeArme) sources = j.arme ? ["perso", "arme"] : ["perso"]; // l'arme a pu changer
    let de = await tirer(sources);
    if (j.boost.patte && !sources.some((s) => calculerDegats(j, de, s))) {
      j.boost.patte = 0;
      await ctl.dire(`${de} raté… mais la Patte de lapin fait relancer le dé !`);
      de = await tirer(sources);
    }
    de = await concentrer(de, sources);
    dernierDe = de;
    // Le dé décide qui attaque ; on ne choisit que si le perso et l'arme touchent tous les deux.
    const possibles = sources.filter((s) => degatsContre(j, adv, de, s, bonus));
    // Si seuls les dégâts changent, le plus fort frappe tout seul.
    if (possibles.length > 1 && !armeSpeciale(j, adv, de)) {
      const [perso, arme] = possibles.map((s) => degatsContre(j, adv, de, s, bonus));
      possibles.splice(arme >= perso ? 0 : 1, 1);
    }
    const source =
      possibles.length > 1 ? await ctl.choisirAttaque(i, de, bonus) : possibles[0] ?? sources.find((s) => calculerDegats(j, de, s)) ?? sources[0];
    const r = attaquer(partie, j, adv, de, source, bonus);
    armeATouche = r.parArme;
    if (!r.touche) j.jetons = Math.min(JETONS_MAX, j.jetons + 1);
    await ctl.resultat(i, de, r);
    if (r.mort) return i;

    // Effets après l'attaque : d'abord le passif de l'arme
    if (j.arme?.id === "vampire" && r.parArme && j.pv < j.perso.pv) {
      j.pv = Math.min(j.perso.pv, j.pv + 2);
      await ctl.dire(`Slurp ! L'Épée vampire ${t(i, "te", "lui")} rend des PV.`);
    }
    if (j.arme?.id === "maudite" && r.parArme && j.pv > 1) {
      j.pv = Math.max(1, j.pv - 2);
      await ctl.dire(`L'Épée maudite ${t(i, "te", "lui")} croque des PV !`);
    }
    if (j.arme?.id === "baliste") {
      j.arme.charge = r.parArme ? 0 : j.arme.charge + 3;
      if (!r.parArme) await ctl.dire(`La Baliste se charge : +${j.arme.charge} au prochain coup !`);
    }
    if (j.arme?.id === "forgeron" && r.parArme) j.arme.charge = 0;
    if (j.arme?.id === "grappin" && r.parArme && adv.main) {
      defausser(partie, j.main);
      j.main = adv.main;
      adv.main = null;
      await ctl.dire(`Le Grappin attrape : ${j.main.nom} !`);
    }
    if (r.casse) await apresCasse(a, r.casse);
    for (const retour of r.retours ?? []) if (retour.casse) await apresCasse(i, retour.casse);
    if (j.main?.id === "enclume" && r.touche) {
      const { forge } = j.main;
      const numeros = [1, 2].map(() => 1 + Math.floor(hasard() * 6)).sort();
      for (const n of numeros) forge[n] = (forge[n] ?? 0) + 1;
      const [a, b] = numeros;
      await ctl.dire(`Cling clang ! L'Enclume forge : ${a === b ? `+2 dégâts sur le ${a}` : `+1 dégât sur le ${a} et sur le ${b}`}.`);
    }
    if (j.main?.effet && j.main.sur.includes(de) && appliquerEffet(adv, j.main.effet)) {
      const e = EFFETS[j.main.effet];
      await ctl.dire(`${j.main.nom} : ${e.icone} ${t(a, "tu es", "le bot est")} ${e.etat} !`);
    }
    if (!r.touche && adv.main?.id === "trompette") {
      const honte = blesser(partie, j, 1, 1);
      await ctl.degatsEffet(i, honte, `Pouet ! La Trompette ${t(i, "te", "lui")} fait 1 dégât de honte.`);
      if (honte.casse) await apresCasse(i, honte.casse);
    }
    if (j.main?.id === "pelle" && de === 1 && partie.defausse.length) {
      const trouvaille = partie.defausse.at(-1);
      if ((await ctl.choisir(i, [trouvaille], { refus: "Laisser", titre: "La Pelle déterre une carte !" })) >= 0) {
        partie.defausse.pop();
        await prendre(i, trouvaille);
      }
    }
    if (j.main?.id === "potion" && de === 1 && j.pv < j.perso.pv) {
      j.pv = Math.min(j.perso.pv, j.pv + 3);
      await ctl.dire(`Glou glou ! La Potion ${t(i, "te", "lui")} rend des PV.`);
    }
    if (j.main?.id === "grimoire" && de === 2) {
      await ctl.dire(`Un 2 ! Le Grimoire ${t(i, "te", "lui")} fait piocher une carte.`);
      await piocherEtChoisir(i, 1);
    }
    return null;
  }
}

// ---------- Cerveau du bot ----------

const FACES_DE = [1, 2, 3, 4, 5, 6];

// Ce que rapporte un numéro avec le perso ou l'arme, en dégâts. Avec adv, tient compte de ses protections.
function gainAttaque(j, de, source, adv, bonus = 0) {
  const degats = adv ? degatsContre(j, adv, de, source, bonus) : calculerDegats(j, de, source);
  if (!degats || source === "perso") return degats;
  const { effet, sur, valeur = 0 } = j.arme;
  return Math.max(0.1, degats + valeur + (sur?.includes(de) && !(adv && immunise(adv, effet)) ? EFFETS[effet].valeur : 0));
}

// Force d'attaque globale : pour chaque face du dé, la meilleure des deux attaques.
function moyenne(j) {
  const sources = j.arme ? ["perso", "arme"] : ["perso"];
  const simple = FACES_DE.reduce((s, n) => s + Math.max(...sources.map((x) => gainAttaque(j, modifierDe(j.main, n), x))), 0) / 6;
  const relances = FACES_DE.filter((n) => doitRelancer(j, n, sources)).length;
  return simple + (relances / 6) * simple;
}

// Les deux touchent : le bot prend le coup qui achève, sinon celui qui rapporte le plus.
function botAttaque(j, adv, de, bonus) {
  const note = (s) => {
    const traverse = s === "arme" && j.arme.id === "spectral";
    const acheve = degatsContre(j, adv, de, s, bonus) >= adv.pv && (traverse || !adv.armure);
    return gainAttaque(j, de, s, adv, bonus) + (acheve ? 100 : 0);
  };
  return note("arme") >= note("perso") ? "arme" : "perso";
}

// Dégâts moyens d'une attaque contre cet adversaire précis, protections comprises.
function moyenneContre(j, adv) {
  const sources = j.arme ? ["perso", "arme"] : ["perso"];
  return FACES_DE.reduce((s, n) => s + Math.max(...sources.map((x) => gainAttaque(j, modifierDe(j.main, n), x, adv))), 0) / 6;
}

// Les jetons : dépenser si le nouveau numéro rapporte plus que ce que valent les jetons. -1 = garder le dé.
function botAjuste(j, adv, de, choix, { sources, bonus }) {
  const gain = (n) =>
    Math.max(...sources.map((s) => gainAttaque(j, n, s, adv, bonus) + (degatsContre(j, adv, n, s, bonus) >= adv.pv && (!adv.armure || (s === "arme" && j.arme.id === "spectral")) ? 100 : 0)));
  const notes = choix.map((c) => gain(c.de) - gain(de) - c.prix * 0.9);
  const max = Math.max(...notes);
  return max > 0 ? notes.indexOf(max) : -1;
}

// Ce que rapporte une défense : les dégâts évités, tous si le dé fait une parade.
const MARGE = 1.1; // le bot aime attaquer : sinon les parties traînent
function gainDefense(j, adv) {
  const dur = j.armure?.id === "plaques" ? 2 : 0;
  const parer = (7 - GARDE.parer + dur + (j.main?.id === "bouclier" ? 1 : 0)) / 6; // chances de parade
  const recu = moyenneContre(adv, j);
  const moitie = moyenneContre(adv, { ...j, garde: true });
  let gain = recu - moitie + parer * moitie + Math.min(GARDE.jetons, JETONS_MAX - j.jetons) * MARGE;
  if (j.main?.id === "miroir") gain += parer * recu * 0.8;
  if (j.armure?.id === "epines") gain += 1;
  if (j.armure?.id === "pieces") gain += 1.8;
  if (j.arme?.id === "forgeron") gain += 2;
  return gain;
}

// Ce que le bot fait avant le dé : un objet, un échange avec la réserve, se défendre, ou lancer.
function botAvantLeDe(j, adv, { defendre, echanger, acheter, vendre }, ami) {
  // Son allié n'a rien en main : il lui passe sa réserve.
  if (ami && j.reserve && !ami[j.reserve.type]) return DONNER - 3;
  if (acheter) return ACHETER;
  // Vendre une arme de réserve bien moins bonne que la sienne, si ça paie une pioche.
  if (vendre && j.or < OR.pioche && j.or + OR.vente >= OR.pioche && j.arme && j.reserve?.type === "arme" && moyenne({ ...j, arme: j.reserve }) + 0.8 < moyenne(j)) return VENDRE - 3;
  if (echanger && moyenneContre({ ...j, [j.reserve.type]: j.reserve }, adv) > moyenneContre(j, adv) + 0.3) return ECHANGER;
  const objet = botObjet(j, adv);
  if (objet >= 0 || !defendre || Object.values(j.boost).some(Boolean)) return objet;
  return gainDefense(j, adv) > moyenneContre(j, adv) + 0.4 + MARGE ? DEFENDRE : LANCER; // un raté donne quand même un jeton
}

// Combien la carte améliore la situation de j, à peu près en PV.
function interet(j, c) {
  if (c.type === "arme") return (moyenne({ ...j, arme: c }) - moyenne(j)) * 5;
  if (c.type === "objet") return c.valeur - (j.sac.length === TAILLE_SAC ? j.sac[0].valeur : 0);
  if (c.type === "main") return (moyenne({ ...j, main: c }) - moyenne(j)) * 5 + (c.valeur ?? 0) - (j.main?.valeur ?? 0);
  if (c.type === "armure") return c.pv + (c.valeur ?? 0) - (j.armure ? j.pvArmure + (j.armure.valeur ?? 0) : 0);
  return pvApresChangement(j, c) - j.pv + (moyenne({ ...j, perso: c, pv: pvApresChangement(j, c) }) - moyenne(j)) * 5 + (j.effets.poison ?? 0) + 2 * (j.effets.feu ?? 0); // changer guérit les effets
}

function choixBot(j, cartes, { reserve = false } = {}) {
  const notes = cartes.map((c) => interet(j, c));
  const max = Math.max(...notes);
  if (max > 0) return notes.indexOf(max);
  if (!reserve) return -1;
  // Rien à poser : une bonne arme d'avance peut servir, si elle touche d'autres numéros ou si on perd la sienne.
  const force = (c) => (c ? moyenne({ ...j, arme: c }) : 0);
  const armes = cartes.map((c) => (c.type === "arme" ? force(c) : 0));
  const mieux = Math.max(...armes);
  return mieux > (j.reserve?.type === "arme" ? force(j.reserve) : 0) + 0.2 ? armes.indexOf(mieux) + cartes.length : -1;
}

// Devant un visiteur : l'offre qui rapporte le plus pour son prix, ou -1.
function botVisite(offres) {
  const notes = offres.map((o) => (o.possible ? o.gain - o.prix * 0.06 : -1));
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

if (typeof module !== "undefined") module.exports = { gainDefense, moyenneContre, botCible, suivant, allie, lireDon, botVisite, VISITES, VISITEURS, armeSpeciale, semer, enVente, botAvantLeDe, botAjuste, reservable, OBJETS, botObjet, peutUtiliser, degatsContre, PERSOS, ARMES, ARMURES, MAINS, EFFETS, botAttaque, nouvellePartie, jouerTour, choixBot, attaquer };
