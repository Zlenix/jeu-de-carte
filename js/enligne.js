// Jouer avec des gens sur d'autres écrans : à deux, ou en 2 contre 2 avec des bots pour compléter.
// Tous les écrans déroulent la même partie (même graine de hasard) et s'envoient seulement les choix et les dés.
const ADRESSE = location.protocol === "file:" ? "https://zlenix.com/jeu-de-carte/" : location.origin + location.pathname;

// Les deux joueurs doivent avoir les mêmes règles : on compare une empreinte des cartes et du moteur.
const VERSION = hacher(
  JSON.stringify([PV_MAX, MAILLES, DEUXIEME, POINGS, ARMES, ARMURES, MAINS, OBJETS, EFFETS, VISITES, VISITEURS, REPAS, OR, GARDE]) +
    [jouerTour, nouvellePartie, prendreCartes, preparerOffres, conclure, finDeTour, retirerCarte, placeLibre, lireDon, donner, auHasardVisiteur, bonusArme, deroulerTour, suivant, ennemis, botCible, ciblesObjet, melanger, piocher, neuve, equiper, blesser, attaquer, degatsContre, calculerDegats, protection, peutUtiliser, semer].join("").replace(/\r/g, "")
);

function hacher(texte) {
  let h = 5381;
  for (let n = 0; n < texte.length; n++) h = (Math.imul(h, 33) ^ texte.charCodeAt(n)) | 0;
  return (h >>> 0).toString(36);
}

// Résumé de la partie, pareil sur tous les écrans : les joueurs sont pris dans l'ordre des vraies places.
function empreinte() {
  const un = (j) => [j.pv, j.arme?.id, j.arme?.charge, j.arme?.lame, j.main?.id, j.armure?.id, j.pvArmure, j.sac.map((c) => c.id), Object.keys(EFFETS).map((e) => j.effets[e] || 0), j.bulle, j.reserve?.id, j.jetons, j.or, j.garde, j.parade];
  const joueurs = partie.joueurs.map((_, s) => un(partie.joueurs[placeVue(s)]));
  return hacher(JSON.stringify([joueurs, partie.pioche.length, partie.pioche.at(-1)?.id, partie.defausse.length, partie.tour, partie.manche, partie.prochain]));
}

// Un lancer de dé tient dans une liste de nombres entiers. Lancé par quelqu'un d'en face, on le tourne d'un demi-tour.
const emballerJet = ({ images }) => images.flatMap(({ pos, q }) => [...pos, ...q].map((v) => Math.round(v * 1000)));
function deballerJet(t, tourner) {
  if (!Array.isArray(t) || !t.length || t.length % 7 || t.length > 9000 || !t.every((v) => Number.isInteger(v) && Math.abs(v) < 20000)) throw new Error("Dé illisible");
  const images = [];
  for (let n = 0; n < t.length; n += 7) {
    const [x, y, z, a, b, c, d] = t.slice(n, n + 7).map((v) => v / 1000);
    images.push(tourner ? { pos: [-x, -y, z], q: [-d, -c, b, a] } : { pos: [x, y, z], q: [a, b, c, d] });
  }
  return { images, valeur: faceDessus(images.at(-1).q).v };
}

function pageLigne(titre, html, boutons) {
  $("titreLigne").textContent = titre;
  $("pageLigne").innerHTML = html;
  $("navLigne").replaceChildren(
    ...boutons.map(([texte, action, secondaire]) => {
      const b = document.createElement("button");
      b.textContent = texte;
      if (secondaire) b.className = "secondaire";
      b.onclick = () => action(b);
      return b;
    })
  );
}
const annuler = ["Annuler", () => $("ligne").close(), true];
const infoLigne = (texte) => $("infoLigne") && ($("infoLigne").textContent = texte);

// ---------- L'accueil et les parties publiques ----------

// Un petit nom rigolo tiré du code : personne n'écrit son vrai nom.
const SURNOMS = [["Barnabé", "Gontran", "Cunégonde", "Philibert", "Hildegarde", "Gaspard", "Mélusine", "Enguerrand", "Pétronille", "Childéric"], ["le Mou", "Sans-Peur", "Gros-Orteil", "la Tempête", "Mange-Tarte", "Casse-Noix", "du Marais", "Petit-Pied", "Barbe-Bleue", "l'Affamé"]];
function surnom(code) {
  const h = parseInt(hacher("nom" + code), 36);
  return `${SURNOMS[0][h % 10]} ${SURNOMS[1][Math.floor(h / 10) % 10]}`;
}

const PLACARD = window.PLACARD_TEST ?? "jdc1/annonces"; // le sujet où s'affichent les parties publiques
const codeValide = (c) => typeof c === "string" && /^[A-Z2-9]{4}$/.test(c);

// Affiche notre partie dans la liste, tant qu'on ne ferme pas. libres() : nombre de places qui restent.
function annoncer(code, nombre, libres) {
  const liens = RELAIS.map((url) => ouvrirRelais(url, PLACARD + "/rien", () => {}));
  const dire = (m) => liens.forEach((l) => l.publier(PLACARD, JSON.stringify({ code, version: VERSION, nombre, ...m })));
  const rythme = setInterval(() => dire({ libres: libres() }), 2000);
  return () => {
    clearInterval(rythme);
    dire({ fin: 1 });
    liens.forEach((l) => l.fermer());
  };
}

let fermerListe = () => {};
function ecouterListe(surListe) {
  fermerListe();
  const parties = new Map();
  const lire = (texte) => {
    let m;
    try {
      m = JSON.parse(texte);
    } catch {
      return;
    }
    if (!m || !codeValide(m.code) || m.version !== VERSION) return;
    if (m.fin || !(m.libres > 0)) parties.delete(m.code);
    else if (parties.has(m.code) || parties.size < 30) parties.set(m.code, { code: m.code, nombre: m.nombre === 4 ? 4 : 2, libres: Math.min(3, Math.floor(m.libres) || 1), vu: Date.now() });
  };
  const liens = RELAIS.map((url) => ouvrirRelais(url, PLACARD, lire));
  const debut = Date.now();
  const rythme = setInterval(() => {
    for (const p of parties.values()) if (Date.now() - p.vu > 15000) parties.delete(p.code);
    surListe([...parties.values()], liens.some((l) => l.pret()), Date.now() - debut > 3500);
  }, 500);
  fermerListe = () => {
    clearInterval(rythme);
    liens.forEach((l) => l.fermer());
    fermerListe = () => {};
  };
}

function accueilLigne() {
  quitterLigne();
  pageLigne(
    "Jouer en ligne",
    `<h2>Parties publiques</h2><div id="liste" aria-live="polite"><p>On cherche…</p></div>
     <form id="formCode"><label for="code">Tu as reçu un code ?</label>
     <div><input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="AB23"><button>Rejoindre</button></div></form>
     <p id="infoLigne" aria-live="polite"></p>`,
    [["Créer une partie", () => reglerPartie()], annuler]
  );
  let avant = "";
  ecouterListe((parties, relie, attendu) => {
    const cle = JSON.stringify([parties.map(({ vu, ...p }) => p), relie, attendu]);
    if (cle === avant || !$("liste")) return;
    avant = cle;
    if (!parties.length) return void ($("liste").innerHTML = `<p>${!relie && attendu ? INFOS.horsLigne : attendu ? "Aucune partie ouverte pour l'instant. Crée la tienne !" : "On cherche…"}</p>`);
    $("liste").replaceChildren(
      ...parties.map(({ code, nombre, libres }) => {
        const b = document.createElement("button");
        b.className = "secondaire";
        b.textContent = `${surnom(code)} · ${nombre === 4 ? `2 contre 2 (${libres} place${libres > 1 ? "s" : ""})` : "1 contre 1"}`;
        b.onclick = () => rejoindre(code);
        return b;
      })
    );
  });
  $("formCode").onsubmit = (e) => {
    e.preventDefault();
    const code = $("code").value.trim().toUpperCase();
    if (codeValide(code)) rejoindre(code);
    else infoLigne("Un code fait 4 lettres ou chiffres.");
  };
}

// Choisir le mode avant de créer la partie.
function reglerPartie() {
  fermerListe();
  pageLigne(
    "Créer une partie",
    `<div class="reglages">
     <label><input type="radio" name="nombre" value="2" checked> <span><strong>1 contre 1</strong></span></label>
     <label><input type="radio" name="nombre" value="4"> <span><strong>2 contre 2</strong><br>De 2 à 4 personnes. Des bots prennent les places vides.</span></label>
     <label><input type="checkbox" id="publique" checked> <span><strong>Partie publique</strong><br>Tout le monde peut la voir et la rejoindre. Décoche pour jouer seulement avec ceux qui ont le code.</span></label></div>`,
    [["Créer", () => creer(+$("pageLigne").querySelector("[name=nombre]:checked").value, $("publique").checked)], ["Retour", () => accueilLigne(), true]]
  );
}

// Le mode d'une partie contre les bots.
function choisirMode() {
  pageLigne("Nouvelle partie", `<p>À 2 contre 2, un bot est dans ton équipe.</p>`, [
    ["1 contre 1", () => ($("ligne").close(), contreLeBot(2))],
    ["2 contre 2", () => ($("ligne").close(), contreLeBot(4))],
    annuler,
  ]);
  if (!$("ligne").open) $("ligne").showModal();
}

const INFOS = {
  attente: "On attend quelqu'un…",
  personne: "Personne pour l'instant. Vérifie le code, et que la partie est encore ouverte.",
  horsLigne: "Impossible de se connecter. Vérifie ton Internet, on continue d'essayer…",
  complet: "Cette partie est déjà complète.",
  version: "Vous n'avez pas la même version du jeu : rechargez la page tous les deux.",
  parti: "La partie a été fermée.",
};

let salle = null; // ce qui est ouvert en ce moment : { quitter, adieu }
let enJeu = false; // false : pas en ligne, ou on attend encore

const codeDePlace = (code, n) => (n ? `${code}-${n}` : code); // à quatre, chaque invité a sa propre liaison

function commencerEnLigne() {
  enJeu = commencee = true;
  guide = false;
  for (const id of ["ligne", "tuto", "zoom", "index"]) $(id).close();
}

function erreurLigne(s, e) {
  if (salle !== s) return;
  console.error(e);
  bandeau("Les écrans ne sont plus d'accord : la partie en ligne s'arrête.");
  s.quitter();
}

const clicRejouer = () => new Promise((ok) => ($("rejouer").onclick = ok));

// ---------- Celui qui crée la partie : il relie tout le monde et fait jouer les bots ----------

function creer(nombre = 2, publique = false) {
  quitterLigne();
  const code = hasardTexte(4);
  const equipes = nombre === 4;
  // Le premier arrivé est notre allié, les suivants jouent en face.
  const invites = (equipes ? [2, 1, 3] : [1]).map((siege, n) => ({ siege, n, la: false, liaison: null }));
  const s = { quitter: () => (arreter(), invites.forEach((x) => x.liaison?.quitter())), adieu: () => (arreter(), invites.forEach((x) => x.liaison?.adieu())) };
  salle = s;
  let arreter = publique ? annoncer(code, nombre, () => invites.filter((x) => !x.la).length) : () => {};

  const ouvrir = (x) => {
    x.la = false;
    x.depart = new Promise((ok) => (x.partir = () => ok(null)));
    const liaison = (x.liaison = ouvrirLiaison({
      code: codeDePlace(code, x.n),
      hote: true,
      version: VERSION,
      surEtat(etat) {
        if (salle !== s || x.liaison !== liaison) return;
        if (enJeu) return enPartie(x, etat);
        if (x.la && (etat === "parti" || etat === "silence")) {
          liaison.quitter(); // il n'attend plus : on rouvre sa place
          ouvrir(x);
        } else if (etat === "relie") x.la = true;
        afficherSalle(etat);
        if (invites.every((y) => y.la)) lancer();
      },
    }));
  };

  const afficherSalle = (etat = "attente") => {
    if (!equipes) return infoLigne(INFOS[etat] ?? "");
    infoLigne(etat === "horsLigne" || etat === "version" ? INFOS[etat] : "");
    invites.forEach((x) => ($("place" + x.siege).textContent = x.la ? "✅ Arrivé !" : "On attend… (sinon un bot)"));
  };

  const enPartie = (x, etat) => {
    clearTimeout(x.chrono);
    if (!equipes) return bandeau({ silence: "L'autre joueur ne répond plus… on attend son retour.", horsLigne: "Connexion perdue… on réessaie.", parti: "L'autre joueur a quitté la partie." }[etat]);
    const nom = partie.joueurs[placeVue(x.siege)].nom;
    const remplacer = () => {
      if (salle !== s || !x.liaison) return;
      x.liaison.quitter();
      x.liaison = null;
      x.partir();
      bandeau(`${nom} est parti : un bot prend sa place.`, false);
      setTimeout(() => salle === s && bandeau(), 5000);
    };
    if (etat === "parti") return remplacer();
    bandeau({ silence: `${nom} ne répond plus… on l'attend un peu.`, horsLigne: "Connexion perdue… on réessaie." }[etat], false);
    if (etat === "silence") x.chrono = setTimeout(remplacer, 25000);
  };

  const lancer = () => {
    if (enJeu || salle !== s) return;
    arreter();
    for (const x of invites) {
      if (x.la) continue;
      x.liaison.quitter();
      x.liaison = null;
    }
    commencerEnLigne();
    manches().catch((e) => erreurLigne(s, e));
  };

  const presents = (sauf) => invites.filter((x) => x.liaison && x.siege !== sauf);
  const reseauHote = {
    hote: true,
    equipes,
    estBot: (k) => !presents().some((x) => x.siege === vraiePlace(k)),
    estRetourne: (k) => k % 2 === 1,
    envoyer: (nom, v, etat) => presents().forEach((x) => x.liaison.envoyer(nom, v, etat)),
    relayer: (nom, v, etat, k) => presents(vraiePlace(k)).forEach((x) => x.liaison.envoyer(nom, v, etat)),
    recevoir(nom, k) {
      const x = presents().find((y) => y.siege === vraiePlace(k));
      return Promise.race([x.liaison.recevoir(nom), x.depart]); // null s'il est parti pour de bon
    },
  };

  async function manches() {
    for (;;) {
      const humains = Array.from({ length: nombre }, (_, siege) => !siege || presents().some((x) => x.siege === siege));
      const donne = { graine: crypto.getRandomValues(new Uint32Array(1))[0], premier: Math.floor(Math.random() * nombre), nombre, humains };
      for (const x of presents()) x.liaison.envoyer("partie", { ...donne, siege: x.siege });
      reseau = reseauHote;
      await jouer({ ...donne, siege: 0 });
      if (salle !== s) return;
      await clicRejouer();
      if (salle !== s) return;
      if (!equipes) {
        attendreRevanche();
        reseauHote.envoyer("revanche");
        await invites[0].liaison.recevoir("revanche");
        if (salle !== s) return;
      }
    }
  }

  const lien = `${ADRESSE}#ami=${code}`;
  const boutons = [annuler];
  boutons.unshift(["Copier le lien", async (b) => {
    try {
      await navigator.clipboard.writeText(lien);
      b.textContent = "Copié !";
    } catch {
      prompt("Copie ce lien :", lien);
    }
  }, equipes]);
  if (navigator.share) boutons.unshift(["Envoyer le lien", () => navigator.share({ title: "Jeu de carte", text: "Viens te battre !", url: lien }).catch(() => {}), equipes]);
  if (equipes) boutons.unshift(["Commencer", () => lancer()]);
  pageLigne(
    "Ta partie est prête !",
    `<p>${publique ? `Elle est dans la liste publique, au nom de <strong>${surnom(code)}</strong>.<br>Tu peux aussi donner ce code :` : "Envoie le lien, ou donne ce code :"}</p><p class="codeAmi">${code}</p>` +
      (equipes ? `<ul class="places"><li><strong>Ton allié</strong> <span id="place2"></span></li><li><strong>Rival 1</strong> <span id="place1"></span></li><li><strong>Rival 2</strong> <span id="place3"></span></li></ul>` : "") +
      `<p id="infoLigne" aria-live="polite">Connexion…</p><p>Laisse cette page ouverte : la partie démarre ${equipes ? "quand tout le monde est là, ou avec « Commencer »" : "dès que quelqu'un arrive"}.</p>`,
    boutons
  );
  invites.forEach(ouvrir);
  if (equipes) afficherSalle();
}

function attendreRevanche() {
  $("rejouer").disabled = true;
  $("rejouer").textContent = "On attend l'autre joueur…";
}

// ---------- Celui qui rejoint ----------

// n : la place essayée. À quatre, si elle est prise, on essaie la suivante.
function rejoindre(code, n = 0) {
  quitterLigne();
  pageLigne("Rejoindre la partie", `<p class="codeAmi">${code}</p><p id="infoLigne" aria-live="polite">Connexion…</p>`, [["Retour", () => accueilLigne(), true]]);
  const liaison = ouvrirLiaison({
    code: codeDePlace(code, n),
    hote: false,
    version: VERSION,
    surEtat(etat) {
      if (salle !== s) return;
      if (enJeu) return bandeau({ silence: "On n'a plus de nouvelles de la partie… on attend.", horsLigne: "Connexion perdue… on réessaie.", parti: "Celui qui a créé la partie est parti." }[etat]);
      if (etat === "complet" && n < 2) return rejoindre(code, n + 1);
      infoLigne(etat === "relie" ? "Tu es dans la partie ! Elle va bientôt commencer…" : n && etat === "personne" ? INFOS.complet : etat === "attente" ? "On cherche la partie…" : INFOS[etat] ?? "");
    },
  });
  const s = { quitter: () => liaison.quitter(), adieu: () => liaison.adieu() };
  salle = s;

  const manches = async () => {
    for (;;) {
      const { v: d } = await liaison.recevoir("partie");
      if (salle !== s) return;
      const { graine, premier, nombre, siege, humains } = d ?? {};
      const bon = [graine, premier, siege].every(Number.isInteger) && (nombre === 2 || nombre === 4) && siege > 0 && siege < nombre && premier >= 0 && premier < nombre && Array.isArray(humains);
      if (!bon) throw new Error("partie illisible");
      if (!enJeu) commencerEnLigne();
      reseau = {
        hote: false,
        equipes: nombre === 4,
        estBot: () => false, // les bots jouent chez celui qui a créé la partie
        estRetourne: (k) => (humains[vraiePlace(k)] ? k % 2 === 1 : siege % 2 === 1),
        envoyer: liaison.envoyer,
        relayer() {},
        recevoir: liaison.recevoir,
      };
      await jouer({ graine, premier, nombre, siege, humains });
      if (salle !== s) return;
      if (nombre === 4) continue;
      await clicRejouer();
      if (salle !== s) return;
      attendreRevanche();
      liaison.envoyer("revanche");
      await liaison.recevoir("revanche");
      if (salle !== s) return;
    }
  };
  manches().catch((e) => erreurLigne(s, e));
}

// quitter : propose aussi d'arrêter et de jouer contre le bot.
function bandeau(texte, quitter = true) {
  $("bandeau").hidden = !texte;
  $("texteBandeau").textContent = texte ?? "";
  $("seul").hidden = !quitter;
}

function quitterLigne() {
  const ancienne = salle;
  salle = reseau = null;
  enJeu = false;
  fermerListe();
  ancienne?.quitter();
  bandeau();
}

function ouvrirLigne() {
  accueilLigne();
  $("ligne").showModal();
}

function suivreLien() {
  const code = /^#ami=([A-Z2-9]{4})$/i.exec(location.hash)?.[1].toUpperCase();
  if (!code) return;
  history.replaceState(null, "", location.pathname + location.search);
  if (!$("ligne").open) $("ligne").showModal();
  rejoindre(code);
}

$("ouvrirLigne").onclick = () => ouvrirLigne();
$("ligne").onclose = () => enJeu || quitterLigne(); // salle d'attente abandonnée
$("seul").onclick = $("seulFin").onclick = () => contreLeBot();
addEventListener("pagehide", () => salle?.adieu());
addEventListener("hashchange", suivreLien);
suivreLien();
