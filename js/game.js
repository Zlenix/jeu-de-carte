// Affichage et commandes du joueur. Les règles sont dans rules.js.
const $ = (id) => document.getElementById(id);
const VITESSE = window.VITESSE_TEST ?? 1;
// Si une nouvelle partie commence pendant l'attente, l'ancienne reste figée là : elle ne touche plus à rien.
const attendre = (ms) => {
  const moi = numero;
  return new Promise((r) => setTimeout(() => moi === numero && r(), ms * VITESSE * allure));
};

let partie;
let allure = 1; // à quatre, les tours des autres vont plus vite
let numero = 0; // change à chaque nouvelle partie, pour stopper l'ancienne

let reseau = null; // liaison avec l'ami (enligne.js), ou null contre le bot

// En ligne, l'adversaire n'est pas un bot.
const nommer = (texte) =>
  reseau ? texte.replace(/\bdu bot\b/g, "de l'adversaire").replace(/\ble bot\b/g, "l'adversaire").replace(/\bLe bot\b/g, "L'adversaire") : texte;

// Ce que décide le joueur k : un bot réfléchit ici, un humain envoie son choix. valide(v) refuse un choix impossible.
async function choixAdverse(k, nom, bot, valide = () => true, texte = "Le bot réfléchit…") {
  if (!reseau) return bot?.();
  if (reseau.estBot(k)) return partager(nom, await bot?.());
  $("message").textContent = nommer(avecNom(texte, partie.joueurs[k].nom));
  const m = await reseau.recevoir(nom, k);
  if (!m) return partager(nom, await bot?.()); // il est parti : un bot prend sa place
  if (m.etat !== empreinte()) throw new Error("Les deux parties sont différentes");
  if (!valide(m.v)) throw new Error("Choix impossible : " + nom);
  reseau.relayer(nom, m.v, m.etat, k);
  return m.v;
}

// Notre choix (ou celui d'un bot qu'on fait jouer), envoyé aux autres.
function partager(nom, v) {
  reseau?.envoyer(nom, v, empreinte());
  return v;
}

// Chacun se voit à la place 0 : passage entre nos places et les vraies places, pareilles pour tout le monde.
const vraiePlace = (k) => (k + partie.siege) % partie.joueurs.length;
const placeVue = (s) => (s - partie.siege + partie.joueurs.length) % partie.joueurs.length;
const aQuatre = () => partie.joueurs.length > 2;
const qui = (k, tu, bot) => (k === 0 ? tu : avecNom(bot, partie.joueurs[k].nom));
const viseur = (k) => [partie.joueurs[k], partie.joueurs[partie.cible]]; // celui qui joue et celui qu'il vise

const TYPES = { perso: "Personnage", arme: "Arme", armure: "Armure", main: "Seconde main", objet: "Objet" };

function jauge(v, max, classe) {
  return `<div class="jauge ${classe}"><b style="width:${(100 * v) / max}%"></b><span>${v} / ${max} PV</span></div>`;
}

// Effets en cours sur un joueur.
function badges(j) {
  const actifs = Object.keys(EFFETS).filter((e) => j.effets[e]);
  const liste = actifs.map((e) => `<span title="${EFFETS[e].nom} : ${EFFETS[e].texte}">${EFFETS[e].icone} ${j.effets[e]}</span>`);
  if (j.garde) liste.push(`<span title="Les dégâts reçus sont divisés par deux">🛡️ ÷2</span>`);
  if (j.parade) liste.push(`<span title="Immunisé : aucun dégât des coups reçus">✨ Immunisé</span>`);
  if (j.bulle) liste.push(`<span title="Bloque le prochain coup">🫧 Bulle</span>`);
  if (j.boost.piment) liste.push(`<span title="Dégâts en plus ce tour-ci">🌶️ +${j.boost.piment}</span>`);
  if (j.boost.patte) liste.push(`<span title="Un raté sera relancé">🐇 Chance</span>`);
  if (j.boost.cafe) liste.push(`<span title="Une attaque de plus ce tour-ci">☕ +1</span>`);
  return liste.length ? `<p class="badges">${liste.join("")}</p>` : "";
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
    if (c.lame) infos += `<p class="badges"><span>🔨 Aiguisée : +${c.lame}</span></p>`;
  } else if (c.type === "armure") {
    infos = j ? jauge(j.pvArmure, c.pv, "metal") : `<p><strong>+${c.pv}</strong> PV</p>`;
  } else if (c.type === "main") {
    infos = c.forge ? numeros({ coups: c.forge }) : "";
  } else if (c.type === "objet") {
    infos = `<p class="badges"><span>${c.court}</span></p>`;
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

// Les trois places du sac d'un joueur, puis sa carte en réserve.
function afficherSac(i, anciens = [...partie.joueurs[i].sac, partie.joueurs[i].reserve]) {
  const { sac, reserve } = partie.joueurs[i];
  $("sac" + i).innerHTML = Array.from({ length: TAILLE_SAC }, (_, n) => {
    const c = sac[n];
    if (!c) return `<div class="objet libre"></div>`;
    return `<div class="objet ${anciens.includes(c) ? "" : "posee"}" title="${c.pouvoir}">${dessin(c.id)}<h3>${c.nom}</h3><p>${c.court}</p></div>`;
  }).join("") + (reserve
    ? `<div class="objet reserve ${anciens.includes(reserve) ? "" : "posee"}" title="En réserve. ${reserve.pouvoir ?? ""}">${dessin(reserve.id)}<h3>${reserve.nom}</h3><p>Réserve</p></div>`
    : `<div class="objet reserve libre"><p>Réserve</p></div>`);
}

// Rappel à côté d'un nom : ce joueur se défend.
const bouclier = (j) => (j.parade ? " ✨ immunisé" : j.garde ? " 🛡️ ÷2" : "");
const camp = (i) => $("camp" + i).parentElement; // toute la zone d'un joueur

let departOr = null; // d'où partent les prochaines pièces : la carte vendue, sinon le centre
let vus = []; // ce qui était affiché pour chaque joueur, pour n'animer que ce qui change

function afficher() {
  partie.joueurs.forEach((j, i) => {
    const zone = $("camp" + i);
    camp(i).classList.toggle("ko", !enVie(j));
    const avant = vus[i] ?? {};
    for (const type of ["jetons", "or"]) {
      const n = j[type] - (avant[type] ?? j[type]);
      if (n) lancerPieces(i, type, n, type === "jetons" ? milieu($("de")) : departOr ?? milieu($("centre")));
    }
    afficherBourse(i);
    const textes = [...zone.children].map((el) => [...el.querySelectorAll(".nums b")].map((b) => b.textContent));
    zone.innerHTML =
      htmlCarte(j.perso, j) + (j.arme ? htmlCarte(j.arme, j) : armeVide) + (j.main ? htmlCarte(j.main, j) : mainVide) + (j.armure ? htmlCarte(j.armure, j) : armureVide);
    [j.perso, j.arme, j.main, j.armure].forEach((carte, n) => {
      if (!carte) return;
      const el = zone.children[n];
      if (carte !== avant.cartes?.[n]) return el.classList.add("posee");
      // Numéros dont les dégâts viennent de changer (Enclume, Torche…)
      el.querySelectorAll(".nums b").forEach((b, x) => b.textContent !== textes[n]?.[x] && b.classList.add("change"));
      if (n === 0) animerJauge(el, avant.pv, j.pv, j.perso.pv);
      if (n === 3) animerJauge(el, avant.pvArmure, j.pvArmure, j.armure.pv);
    });
    const sac = [...j.sac, j.reserve];
    if (!avant.sac || avant.sac.length !== sac.length || sac.some((c, n) => c !== avant.sac[n])) afficherSac(i, avant.sac ?? []);
    afficherAuras(i);
    vus[i] = { jetons: j.jetons, or: j.or, sac, cartes: [j.perso, j.arme, j.main, j.armure], pv: j.pv, pvArmure: j.pvArmure };
  });
  departOr = null;
  afficherMarchand();
  if (surVente) poserVente(); // les cartes viennent d'être redessinées
  $("reste").textContent = partie.pioche.length;
  $("jetees").textContent = partie.defausse.length;
}

// Qui vient, et dans combien de tours.
function afficherMarchand() {
  const reste = VISITES.tous - (partie.manche % VISITES.tous);
  const { icone, court, nom, role } = VISITEURS[partie.prochain];
  $("marchand").innerHTML = `${icone} ${court}<br>${reste === 1 ? "après ce tour" : `dans ${reste} tours`}`;
  $("marchand").title = `${nom} ${role}.`;
  $("marchand").classList.toggle("bientot", reste === 1);
}

function dire(brut) {
  const texte = nommer(brut);
  $("message").textContent = texte;
  const li = document.createElement("li");
  li.textContent = texte;
  $("journal").prepend(li);
}

function montrerCartes(cartes) {
  $("centre").classList.remove("boutique", "visite");
  $("piochee").innerHTML = cartes.map((c) => htmlCarte(c)).join("");
  $("centre").classList.toggle("multi", cartes.length > 1);
  $("centre").classList.toggle("trois", cartes.length > 2);
  $("centre").classList.toggle("avecCarte", cartes.length > 0);
  $("reste").textContent = partie.pioche.length;
  $("jetees").textContent = partie.defausse.length;
}

// Le visiteur derrière son étal, avec ce qu'il nous propose.
function montrerVisiteur(id, offres) {
  const etal = offres.filter((o) => !o.vendue);
  montrerCartes([]);
  $("centre").classList.add("visite", "multi", "avecCarte");
  $("centre").classList.toggle("boutique", etal.length > 0);
  $("centre").classList.toggle("trois", etal.length > 2);
  const html = (o) => (o.carte ? htmlCarte(o.carte) : `<article class="carte service">${dessin(o.dessin)}<h3>${o.nom}</h3><p class="pouvoir">${o.texte}</p></article>`);
  $("piochee").innerHTML = `<div class="visiteur">${dessin("v-" + id)}<strong>${VISITEURS[id].nom}</strong></div>` + etal.map(html).join("");
  const cartes = [...$("piochee").querySelectorAll(".carte")];
  cartes.forEach((el, n) => {
    const b = document.createElement("button");
    b.className = "prix";
    b.textContent = etal[n].utile === false ? "Inutile" : `${etal[n].prix} 💰`;
    b.disabled = !etal[n].possible;
    el.classList.toggle("tropCher", !etal[n].possible);
    el.append(b);
  });
  return cartes;
}

// Notre choix devant le visiteur : la position d'une offre, ou -1. En ligne, on a 15 secondes.
async function choisirOffre(id, offres) {
  const { icone, mot } = VISITEURS[id];
  const j = partie.joueurs[0];
  const cartes = montrerVisiteur(id, offres);
  const ouvertes = offres.map((_, n) => n).filter((n) => offres[n].possible);
  $("message").textContent = `${icone} « ${mot} »`;
  if (!ouvertes.length) {
    if (enVie(j)) $("message").textContent += offres.every((o) => o.utile === false) ? " Tu n'as besoin de rien." : ` Tu n'as que ${j.or} 💰 : rien pour toi cette fois.`;
    await attendre(1300);
    return -1;
  }
  const vente = id === "brocanteur";
  $("message").textContent += vente ? ` Vends-lui une carte pour ${VISITES.rachat} 💰 : clique sur un bouton jaune.` : ` Tu as ${j.or} 💰 : prends une chose.`;
  await astuce("visite", `<strong>${icone} De la visite !</strong> Toutes les ${VISITES.tous} manches, quelqu'un passe voir tout le monde en même temps. Tu peux faire une seule affaire avec lui. Sous la pioche, tu vois qui vient ensuite.`, $("piochee"));
  const moi = numero;
  setTimeout(() => moi === numero && $("centre").scrollIntoView({ block: "nearest" }), 300); // petit écran : tout voir, bouton compris
  const offre = vente
    ? boutonsVente(VISITES.rachat).then((v) => offres.findIndex((o) => o.place === VENDRE - v))
    : cliquer(ouvertes.map((n) => cartes[n]), "Prendre").then((x) => ouvertes[x]);
  const courses = [choix([["Non merci", -1, true]]), offre];
  let rythme;
  if (reseau) {
    const fin = Date.now() + 15000 * Math.max(VITESSE, 0.1);
    courses.push(new Promise((ok) => {
      rythme = setInterval(() => {
        const reste = Math.ceil((fin - Date.now()) / 1000);
        if (moi !== numero || reste <= 0) return clearInterval(rythme), ok(-1);
        if ($("actions").firstChild) $("actions").firstChild.textContent = `Non merci (${reste})`;
      }, 250);
    }));
  }
  const c = await Promise.race(courses);
  clearInterval(rythme);
  if (moi !== numero) return c;
  fermerMarche();
  $("actions").replaceChildren();
  if (c >= 0 && !vente) departOr = milieu(cartes[c]);
  return c;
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
        if (e.target !== el || (e.key !== "Enter" && e.key !== " ")) return;
        e.preventDefault();
        ok(n);
      };
    });
  });
  cartes[0].focus({ preventScroll: true });
  return clic;
}

// Attend un clic sur une des cartes piochées (sa position), sur son bouton « En réserve »
// (sa position + le nombre de cartes) ou sur le bouton de refus (-1).
function choisirCarte(refus, cartes, reserve) {
  const bouton = choix([[refus, -1, true]]);
  const clic = cliquer([...$("piochee").children], "Prendre");
  const mettre = new Promise((ok) => {
    cartes.forEach((c, n) => {
      if (!reserve || !reservable(c)) return;
      const b = document.createElement("button");
      b.className = "reserver secondaire";
      b.textContent = "En réserve";
      b.onclick = (e) => {
        e.stopPropagation();
        ok(n + cartes.length);
      };
      $("piochee").children[n].append(b);
    });
  });
  return Promise.race([clic, bouton, mettre]).finally(() => $("actions").replaceChildren());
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

// ---------- Animations ----------

const calme = matchMedia("(prefers-reduced-motion: reduce)");

// Petit texte qui s'envole au-dessus d'une carte ou du dé.
function flotter(el, texte, classe = "") {
  const p = document.createElement("div");
  p.className = "degats " + classe;
  p.textContent = texte;
  el.append(p);
  p.onanimationend = () => p.remove();
}

// La barre de vie glisse jusqu'à sa nouvelle valeur ; un soin affiche « +2 ».
function animerJauge(el, avant, apres, max) {
  if (avant === apres) return;
  if (!calme.matches) el.querySelector(".jauge b").animate([{ width: `${(100 * avant) / max}%` }, {}], { duration: 500 * VITESSE, easing: "ease-out" });
  if (apres <= avant) return;
  flotter(el, "+" + (apres - avant), "soin");
  soigner(el, el.classList.contains("armure"));
}

let dernierJet = 1;

// La case du numéro qui a touché, sur la carte du perso ou de l'arme.
function caseTouchee(k, source, de) {
  const { main } = partie.joueurs[k];
  const n = [dernierJet, 1, 2, 3, 4, 5, 6].find((x) => modifierDe(main, x) === de);
  return $("camp" + k).children[source === "arme" ? 1 : 0].querySelectorAll(".nums > div")[n - 1];
}

function confettis() {
  const couleurs = ["#ffd84a", "#e5484d", "#4caf50", "#9cc3ea", "#fff6df"];
  for (let n = 0; n < 50; n++) {
    const c = document.createElement("i");
    c.className = "confetti";
    c.style.cssText = `left:${Math.random() * 100}%;background:${couleurs[n % 5]};animation-delay:${Math.random() * 1.5}s;animation-duration:${2 + Math.random() * 2}s`;
    $("fin").append(c);
  }
}

function secouer(i, r) {
  const cible = $("camp" + i).children[r.surArmure ? 3 : 0];
  cible.classList.add(r.casse ? "casse" : "aie");
  flotter(cible, r.casse ? "CRAC !" : "-" + r.degats);
  if (r.casse) briser(cible);
  if (r.mort) cible.classList.add("terrasse");
}

function conseil(j, c) {
  if (c.type === "arme") return !j.arme ? `${c.nom} : ta première arme ?` : `${c.nom} : la prendre à la place de ${j.arme.nom} ?`;
  if (c.type === "objet") return j.sac.length < TAILLE_SAC ? `${c.nom} : dans ton sac ?` : `${c.nom} : ton sac est plein, il remplacera ${j.sac[0].nom}.`;
  if (c.type === "main") return j.main ? `${c.nom} : le prendre à la place de ${j.main.nom} ?` : `${c.nom} : le prendre en seconde main ?`;
  if (c.type === "armure") return j.armure ? `${c.nom} : ${c.pv} PV, contre ${j.pvArmure} sur ton armure actuelle.` : `${c.nom} : l'enfiler ?`;
  return `${c.nom} : si tu changes, tu passes de ${j.pv} à ${pvApresChangement(j, c)} PV.`;
}

// Le bouton sous notre or : payer une pioche en plus.
function marche(acheter) {
  return new Promise((ok) => {
    $("acheter").disabled = !acheter;
    $("acheter").onclick = () => ok(ACHETER);
  });
}

// Un petit bouton au-dessus de chacune de nos cartes, pour la vendre. Le clic répond VENDRE - place.
let surVente = null;
let prixVente = OR.vente;
let aDonner = null; // les places qu'on peut donner, quand les boutons servent à offrir
const boutonsVente = (prix = OR.vente, dons = null) =>
  new Promise((ok) => {
    prixVente = prix;
    aDonner = dons;
    surVente = ok;
    poserVente();
  });

function poserVente() {
  const [camp, sac] = [$("camp0").children, $("sac0").children];
  const cases = [camp[1], camp[2], camp[3], sac[3], sac[0], sac[1], sac[2]];
  enVente(partie.joueurs[0]).forEach((c, n) => {
    if (!c || cases[n].querySelector(".vendre") || (aDonner && !aDonner.includes(n))) return;
    const b = document.createElement("button");
    b.className = "vendre";
    b.innerHTML = n < 3 ? `<span class="long">Vendre </span>+${prixVente} 💰` : `<span class="long">+${prixVente} </span>💰`;
    b.setAttribute("aria-label", `Vendre ${c.nom}`);
    b.title = `Vendre ${c.nom} : +${prixVente} pièces`;
    if (aDonner) {
      b.innerHTML = `🎁<span class="long"> Donner</span>`;
      b.title = `Donner ${c.nom} à ton allié`;
      b.setAttribute("aria-label", b.title);
    }
    b.onclick = (e) => {
      e.stopPropagation(); // sinon le clic utiliserait aussi la carte
      departOr = milieu(cases[n]);
      surVente?.(VENDRE - n);
    };
    cases[n].append(b);
  });
}

function fermerMarche() {
  surVente = null;
  $("acheter").disabled = true;
  document.querySelectorAll(".vendre").forEach((b) => b.remove());
}

// À quatre : choisir un cadeau pour son allié. Renvoie le choix, ou null pour revenir en arrière.
async function choisirDon() {
  const { or } = partie.joueurs[0];
  const places = enVente(partie.joueurs[0]).map((_, n) => n).filter((n) => lireDon(partie, 0, DONNER - n));
  $("message").textContent = `🎁 ${places.length ? "Clique sur une carte à donner" : "Ton allié n'a pas de place pour tes cartes"}${or ? `${places.length ? ", ou choisis" : " : choisis"} une somme (tu as ${or} 💰)` : ""}.`;
  const sommes = [...new Set([10, 50, or])].filter((n) => n > 0 && n <= or).sort((a, b) => a - b);
  const moi = numero;
  const n = await Promise.race([
    choix([...sommes.map((x) => [`${x} 💰`, DONNER_OR - x / 10]), ["Retour", null, true]]),
    boutonsVente(0, places).then((v) => DONNER - (VENDRE - v)),
  ]);
  if (moi !== numero) return n;
  fermerMarche();
  $("actions").replaceChildren();
  return n;
}

const pluriel = (n) => `${n} dégât${n > 1 ? "s" : ""}`;

// Ce que le moteur de règles appelle pendant un tour.
const commandes = {
  async debutTour(k) {
    document.body.dataset.tour = k;
    allure = aQuatre() && k ? 0.65 : 1;
    document.querySelectorAll(".joueur").forEach((el, n) => el.classList.remove("vise", "actif"));
    camp(k).classList.add("actif");
    $("de").className = "attente";
    afficher();
    if (k) return astuce("bot", "<strong>C'est au tour du bot.</strong> Il pioche et attaque tout seul : regarde ce qu'il fait. Tout est aussi écrit dans le journal.", $("camp1"));
    await astuce("camp", "<strong>Voici tes cartes.</strong> À gauche, ton personnage et sa vie. À droite, ton armure, qui prend les coups à ta place. Les places vides attendent une arme et une seconde main : à toi de les piocher !" + (telephone.matches ? " <strong>Touche une carte</strong> pour lire ce qu'elle fait." : ""), $("camp0"));
    const { effets } = partie.joueurs[0];
    for (const e in EFFETS) if (effets[e]) await astuce(e, `<strong>${EFFETS[e].icone} Tu es ${EFFETS[e].etat} !</strong> ${EFFETS[e].texte}`, $("camp0").children[0]);
  },
  async degatsEffet(k, r, texte) {
    dire(texte + (r.recollee ? " Clac ! L'Armure d'os se recolle." : ""));
    if (!r.casse) afficher();
    secouer(k, r);
    await attendre(1200);
    afficher();
  },
  async pretAPiocher(k) {
    $("message").textContent = nommer(qui(k, "À toi ! Tu pioches…", "Le bot pioche…"));
    if (k === 0) await astuce("pioche", "<strong>On commence par piocher.</strong> À chaque tour, tu vois 2 cartes et tu en gardes une.", document.querySelector(".pioche"));
    if (k === 0) {
      partager("piocher", 1);
      return attendre(350);
    }
    await choixAdverse(k, "piocher", null, undefined, "Le bot va piocher…");
    await attendre(reseau ? 200 : 900);
  },
  async choisir(k, cartes, options) {
    const { refus, titre, reserve } = options;
    const j = partie.joueurs[k];
    montrerCartes(cartes);
    let c;
    if (k === 0) {
      const seule = cartes.length === 1;
      $("message").textContent = [titre, seule ? conseil(j, cartes[0]) + " Clique dessus !" : "Clique sur la carte que tu veux garder."].filter(Boolean).join(" ");
      if (guide) await attendre(500); // la carte finit d'arriver
      for (const [n, x] of cartes.entries()) await astuce("carte-" + x.type, ASTUCES_CARTES[x.type], $("piochee").children[n]);
      if (reserve && cartes.some(reservable)) await astuce("reserve", "<strong>La réserve.</strong> Tu peux garder une arme ou une seconde main de côté avec « En réserve ». Plus tard, tu pourras l'échanger avec celle que tu portes.", $("piochee"));
      c = partager("choisir", await choisirCarte(refus, cartes, reserve));
    } else {
      await attendre(1300);
      c = await choixAdverse(k, "choisir", () => choixBot(j, cartes, options), (v) =>
        Number.isInteger(v) && v >= -1 && (v < cartes.length || (!!reserve && v < 2 * cartes.length && reservable(cartes[v - cartes.length])))
      );
    }
    montrerCartes([]);
    return c;
  },
  // À quatre : qui attaquer ? On clique sur son camp ou sur le bouton à son nom.
  async choisirCible(k, places, carte) {
    let c;
    if (k) {
      await attendre(600);
      c = await choixAdverse(k, "cible", () => vraiePlace(botCible(partie, k, places)), (v) => Number.isInteger(v) && places.includes(placeVue(v)));
      c = placeVue(c);
    } else {
      $("message").textContent = carte ? `${carte.nom} : sur qui ?` : "Qui veux-tu attaquer ?";
      const clics = places.map((n) => new Promise((ok) => {
        camp(n).classList.add("aViser");
        camp(n).onclick = () => ok(n);
      }));
      c = await Promise.race([...clics, choix(places.map((n) => [(carte ? "" : "⚔️ ") + partie.joueurs[n].nom + (carte ? "" : bouclier(partie.joueurs[n])), n]))]);
      $("actions").replaceChildren();
      places.forEach((n) => {
        camp(n).classList.remove("aViser");
        camp(n).onclick = null;
      });
      partager("cible", vraiePlace(c));
    }
    document.querySelectorAll(".joueur.vise").forEach((el) => el.classList.remove("vise"));
    camp(c).classList.add("vise");
    return c;
  },
  // Un visiteur : tout le monde choisit en même temps. En ligne, celui qui a créé la partie rassemble les réponses.
  async visite(id, offres) {
    allure = 1;
    document.querySelectorAll(".joueur").forEach((el) => el.classList.remove("vise", "actif"));
    const verifier = (k, v) => {
      if (v !== -1 && !(Number.isInteger(v) && offres[k][v]?.possible)) throw new Error("Choix impossible : visite");
      return v;
    };
    const moi = numero;
    const mien = choisirOffre(id, offres[0]).then((c) => {
      if (moi !== numero || !reseau) return c;
      montrerVisiteur(id, []);
      $("message").textContent = `${VISITEURS[id].icone} ${nommer("Le bot")} réfléchit encore…`;
      if (aQuatre()) $("message").textContent = `${VISITEURS[id].icone} Les autres réfléchissent encore…`;
      return reseau.hote ? c : partager("visite", c);
    });
    const places = partie.joueurs.map((_, k) => k);
    let tous;
    if (!reseau || reseau.hote) {
      const reponse = async (k) => {
        if (k === 0) return mien;
        if (!reseau || reseau.estBot(k)) return botVisite(offres[k]);
        const m = await reseau.recevoir("visite", k);
        if (!m) return botVisite(offres[k]); // il est parti
        if (m.etat !== empreinte()) throw new Error("Les deux parties sont différentes");
        return verifier(k, m.v);
      };
      tous = await Promise.all(places.map(reponse));
      if (moi === numero) partager("visites", places.map((s) => tous[placeVue(s)]));
    } else {
      await mien;
      if (moi !== numero) return [];
      const m = await reseau.recevoir("visites", 1);
      if (m.etat !== empreinte()) throw new Error("Les deux parties sont différentes");
      tous = places.map((k) => verifier(k, m.v[vraiePlace(k)]));
    }
    if (moi === numero) montrerCartes([]);
    return tous;
  },
  // Le perso et l'arme touchent tous les deux : lequel frappe ?
  async choisirAttaque(k, de, bonus) {
    const [j, adv] = viseur(k);
    if (k) return choixAdverse(k, "attaque", () => botAttaque(j, adv, de, bonus), (v) => v === "perso" || v === "arme");
    const cartes = [...$("camp0").children].slice(0, 2);
    await astuce("deux", "<strong>Les deux touchent, et ton arme a un effet en plus !</strong> Clique sur la carte qui doit frapper : ton personnage ou ton arme. Regarde les dégâts et les effets pour choisir.", $("camp0"));
    const option = (s) => {
      const { effet, sur } = s === "arme" ? j.arme : {};
      return `${j[s].nom} (${pluriel(degatsContre(j, adv, de, s, bonus))}${sur?.includes(de) && !immunise(adv, effet) ? " " + EFFETS[effet].icone : ""})`;
    };
    colorerDe($("de"), "#a5e6a0");
    const cases = ["perso", "arme"].map((s) => caseTouchee(k, s, de));
    cases.forEach((c) => c?.classList.add("vise"));
    $("message").textContent = `${de} : les deux touchent ! ${option("perso")} ou ${option("arme")} ? Clique sur ta carte !`;
    const source = ["perso", "arme"][await cliquer(cartes, "Attaquer avec")];
    cases[source === "perso" ? 1 : 0]?.classList.remove("vise");
    for (const el of cartes) {
      el.classList.remove("cliquable");
      el.onclick = el.onkeydown = null;
    }
    return partager("attaque", source);
  },
  async avantLeDe(k, options) {
    const { defendre, echanger, acheter, vendre, donner } = options;
    const [j, adv] = viseur(k);
    if (k) {
      await attendre(500);
      return choixAdverse(k, "objet", () => botAvantLeDe(j, adv, options, donner && partie.joueurs[allie(partie, k)]), (v) =>
        v === LANCER || (donner && !!lireDon(partie, k, v)) || (v === DEFENDRE && defendre) || (v === ECHANGER && echanger) || (v === ACHETER && acheter) || (Number.isInteger(v) && v <= VENDRE && vendre && !!enVente(j)[VENDRE - v]) || (Number.isInteger(v) && !!j.sac[v] && ciblesObjet(partie, k, j.sac[v]).length > 0), "Le bot va lancer le dé…");
    }
    await astuce("de", "<strong>C'est l'heure d'attaquer !</strong> Lance le dé : si tu tombes sur un numéro vert de ton personnage ou de ton arme, tu touches.", $("de"));
    const places = j.sac.map((c, n) => n).filter((n) => ciblesObjet(partie, k, j.sac[n]).length);
    const plusieurs = ennemis(partie, k).length > 1;
    const boutons = [[plusieurs ? "⚔️ Attaquer" : "Lancer le dé", LANCER]];
    if (defendre) boutons.push(["🛡️ Défendre", DEFENDRE, true]);
    const cadeau = donner && (j.or > 0 || enVente(j).some((_, n) => lireDon(partie, 0, DONNER - n)));
    if (cadeau) boutons.push(["🎁 Donner", "don", true]);
    if (acheter) await astuce("acheter", `<strong>💰 Tu as assez d'or !</strong> Pour ${OR.pioche} pièces, ce bouton te fait piocher encore 2 cartes pour en garder une, une fois par tour.`, $("marche"));
    if (defendre && astucesVues.has("rate")) await astuce("defendre", `<strong>Attaquer ou se défendre ?</strong> Si tu te défends, tu n'attaques pas, mais les dégâts reçus sont <strong>divisés par deux</strong> et tu gagnes <strong>${GARDE.jetons} jetons</strong> 🎯. Et tu lances le dé : avec un ${GARDE.parer}, tu ne prends aucun dégât ! Pas deux tours de suite !`, $("actions"));
    if (echanger) await astuce("echange", "<strong>Ta réserve.</strong> Clique dessus pour l'échanger avec la carte que tu portes, une fois par tour.", $("sac0"));
    if (places.length) await astuce("sac", "<strong>Ton sac.</strong> Les objets entourés en doré peuvent servir maintenant : clique dessus pour les utiliser, ou garde-les pour plus tard.", $("sac0"));
    $("message").textContent = plusieurs ? "Que fais-tu ?" : places.length ? "Lance le dé, ou utilise d'abord ton sac !" : echanger ? "Lance le dé, ou échange d'abord avec ta réserve !" : "À l'attaque ! Lance le dé.";
    if (!plusieurs && adv.garde) $("message").textContent = nommer(qui(partie.cible, "", adv.parade ? "✨ Le bot est immunisé : ton attaque ne lui fera rien !" : "🛡️ Le bot se défend : tes dégâts seront divisés par deux."));
    const cases = places.map((n) => $("sac0").children[n]);
    if (echanger) {
      places.push(ECHANGER);
      cases.push($("sac0").lastElementChild);
    }
    const moi = numero;
    const clic = cases.length ? cliquer(cases, "Utiliser").then((x) => places[x]) : new Promise(() => {});
    const offres = [clic, choix(boutons), marche(acheter)];
    if (vendre) offres.push(boutonsVente());
    const n = await Promise.race(offres);
    if (moi !== numero) return n;
    fermerMarche();
    $("actions").replaceChildren();
    if (j !== partie.joueurs[0]) return n; // nouvelle partie lancée entre-temps
    afficherSac(0);
    if (n === "don") {
      const don = await choisirDon();
      return don === null ? commandes.avantLeDe(k, options) : partager("objet", don);
    }
    return partager("objet", n);
  },
  // Un cadeau entre alliés : la carte ou les pièces volent de l'un à l'autre.
  async donne(k, a, don) {
    if (don.or) departOr = sommet(k, "or");
    else await passer(don.carte, milieu($("camp" + k)), milieu(don.vers === "sac" || don.vers === "reserve" ? $("sac" + a) : carteDuCamp(a, ["arme", "main", "armure"].indexOf(don.vers) + 1)));
  },
  // Assez de jetons pour déplacer le dé vers un numéro qui touche ?
  async ajusterDe(k, de, possibles, infos) {
    const [j, adv] = viseur(k);
    if (k) return choixAdverse(k, "ajuster", () => botAjuste(j, adv, de, possibles, infos), (v) => Number.isInteger(v) && v >= -1 && v < possibles.length);
    const degats = (n) => Math.max(...infos.sources.map((s) => degatsContre(j, adv, n, s, infos.bonus)));
    await astuce("jetons", `<strong>🎯 Concentration !</strong> Chaque raté te donne 1 jeton. Avec ${PRIX_DE} jetons, tu déplaces le dé de 1. Dépense-les maintenant, ou garde-les pour un plus gros coup.`, $("de"));
    $("message").textContent = `Tu as fait ${de} (${degats(de) ? pluriel(degats(de)) : "raté"}). Tu as ${j.jetons} jetons : changer le dé ?`;
    $("actions").classList.add("petits");
    const c = await choix([[`Garder le ${de}`, -1, true], ...possibles.map((p, n) => [`${p.de} : ${pluriel(degats(p.de))}\n-${p.prix} 🎯`, n])]);
    $("actions").classList.remove("petits");
    return partager("ajuster", c);
  },
  async utilise(k, carte) {
    dire(`${qui(k, "Tu utilises", "Le bot utilise")} : ${carte.nom} !`);
    afficher();
    montrerCartes([carte]);
    $("piochee").firstChild.classList.add("utilisee");
    await attendre(650);
    const depart = milieu($("piochee"));
    await attendre(350);
    montrerCartes([]);
    await lancerObjet(k, carte, depart);
  },
  async lancer(k) {
    $("de").className = "";
    let jet;
    const lance = () => (jet = simulerLancer(k % 2 ? -1 : 1));
    if (!reseau) lance();
    else if (k === 0) partager("de", emballerJet(lance()));
    else {
      const recu = await choixAdverse(k, "de", () => emballerJet(lance()));
      jet ??= deballerJet(recu, reseau.estRetourne(k));
    }
    const de = await lancerDePhysique($("de"), jet, 1 / VITESSE);
    dernierJet = de;
    $("de").setAttribute("aria-label", "Dé : " + de);
    await attendre(450);
    return de;
  },
  async resultat(k, de, r) {
    const moi = partie;
    const cible = partie.cible;
    const camps = [$("camp" + k), $("camp" + cible)];
    colorerDe($("de"), r.touche ? "#a5e6a0" : "#ffb3b5");
    $("de").className = r.touche ? "bravo" : "zut";
    if (!r.touche) {
      const retours = (r.retours ?? []).map((x) => ` ${x.texte} ${qui(k, "toi", "le bot")} : ${pluriel(x.degats)} !`).join("");
      dire(r.pare ? `${de} : coup annulé ! (${r.pare})${retours}` : `${de} : raté !`);
      if (r.pare) caseTouchee(k, r.source, de)?.classList.add("vise");
      await attendre(250);
      const revenir = await frapper(k, r, cible);
      if (moi !== partie) return;
      const plein = vus[k].jetons === JETONS_MAX;
      if (!r.retours?.some((x) => x.casse)) afficher();
      revenir();
      if (r.pare) {
        const garde = carteQuiPare(cible, r.pare);
        garde.classList.add("pare");
        flotter(garde, partie.joueurs[cible].parade ? "0 dégât !" : "Bloqué !", "bloque");
      }
      r.retours?.forEach((x) => secouer(k, x));
      flotter(camps[0].children[0], plein ? "🎯 max !" : "+1 🎯", "effet");
    } else {
      let t = `${de} : ${partie.joueurs[k][r.source].nom} touche ! ${pluriel(r.degats)} ${r.surArmure ? "sur l'armure" : qui(cible, "sur toi", "sur le bot")}.`;
      if (r.casse) t += " L'armure est détruite !";
      for (const x of r.retours) t += ` ${x.texte} ${qui(k, "ton camp", "le bot")} : ${pluriel(x.degats)} !`;
      if (r.effet) t += ` ${EFFETS[r.effet].icone} ${qui(cible, "Tu es", "Le bot est")} ${EFFETS[r.effet].etat} !`;
      if (r.contact) t += ` ${EFFETS[r.contact].icone} ${qui(k, "Tu es", "Le bot est")} ${EFFETS[r.contact].etat} !`;
      if (r.recollee) t += " Clac ! L'Armure d'os se recolle.";
      dire(t);

      // 1. Le numéro qui touche grossit, 2. les dégâts s'envolent, 3. la cible encaisse.
      const attaquant = camps[0].children[r.parArme ? 1 : 0];
      const numero = caseTouchee(k, r.source, de);
      attaquant.classList.add("choisie");
      numero?.classList.add("vise");
      await attendre(450);
      const revenir = await frapper(k, r, cible);
      if (moi !== partie) return; // nouvelle partie lancée pendant l'animation
      if (![r, ...r.retours].some((x) => x.casse)) afficher();
      revenir();
      camps[0].children[r.parArme ? 1 : 0].classList.add("choisie");
      secouer(cible, r);
      r.retours.forEach((x) => secouer(k, x));
      if (partie.joueurs[cible].garde) flotter(camps[1].children[r.surArmure ? 0 : 3], "🛡️ ÷2", "bloque");
      if (r.effet) flotter(camps[1].children[0], EFFETS[r.effet].icone, "effet");
      if (r.contact) flotter(camps[0].children[0], EFFETS[r.contact].icone, "effet");
    }
    await attendre(1200);
    if (moi !== partie) return;
    afficher();
    if (k === 0 && !r.touche && !r.pare) await astuce("rate", "<strong>Raté !</strong> Ça arrive. Plus tu as de numéros verts différents sur ton personnage et ton arme, plus tu touches souvent.", $("camp0"));
    if (k === 0 && r.pare) await astuce("pare", "<strong>Coup bloqué !</strong> Une carte du bot protège de ce numéro. Lis ses cartes pour savoir lesquels éviter.", $("camp1"));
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
  const gagne = i % 2 === 0;
  const [toi, bot] = partie.joueurs;
  $("finDessin").innerHTML = dessin(partie.joueurs[i].perso.id);
  $("finTitre").textContent = gagne ? "Victoire !" : "Perdu !";
  $("finTexte").textContent = aQuatre()
    ? gagne ? "Ton équipe a écrasé celle d'en face." : "L'équipe d'en face vous a aplatis."
    : nommer(gagne ? `${toi.perso.nom} : tu as écrasé le bot.` : `${bot.perso.nom} : le bot t'a aplati.`);
  const attend = reseau?.equipes && !reseau.hote;
  $("rejouer").textContent = attend ? "Le chef de la partie peut relancer…" : reseau ? "Revanche !" : "Rejouer";
  $("rejouer").disabled = !!attend;
  $("seulFin").hidden = !reseau;
  $("fin").querySelectorAll(".confetti").forEach((c) => c.remove());
  if (gagne) confettis();
  $("fin").hidden = false;
  $("rejouer").focus();
}

// nombre : 2 ou 4 joueurs. En ligne, tous les écrans partent de la même graine, et chacun se voit à la place 0 :
// siege = notre vraie place, premier = la vraie place de celui qui commence, noms = qui est un humain.
async function jouer({ nombre = 2, graine, siege = 0, premier, humains = [] } = {}) {
  const moi = ++numero;
  const ctl = commandesPour(moi);
  semer(graine);
  partie = nouvellePartie(nombre);
  partie.joueurs = partie.joueurs.map((_, k) => partie.joueurs[(k + siege) % nombre]); // chacun se voit en bas
  partie.siege = siege;
  allure = 1;
  document.body.classList.toggle("enLigne", !!reseau);
  document.body.classList.toggle("equipes", nombre > 2);
  $("zone2").hidden = $("zone3").hidden = nombre === 2;
  $("nom1").textContent = reseau ? "L'adversaire" : "Le bot";
  if (nombre > 2) {
    guide = false; // les astuces expliquent le 1 contre 1
    const humain = (k) => humains[(k + siege) % nombre];
    ["", humain(1) ? "Rival 1" : "Bot 1", "ton allié", humain(3) ? "Rival 2" : "Bot 2"].forEach((nom, k) => {
      if (!k) return;
      partie.joueurs[k].nom = nom;
      $("nom" + k).textContent = k === 2 ? (humain(2) ? "Ton allié" : "Ton allié (bot)") : nom;
    });
  }
  let i = premier !== undefined ? (premier - siege + nombre) % nombre : guide ? 0 : Math.floor(Math.random() * nombre); // pendant le tuto, le joueur commence
  document.body.dataset.tour = i;
  document.querySelectorAll(".joueur").forEach((el) => {
    el.classList.remove("vise", "aViser", "actif", "ko");
    el.onclick = null;
  });
  vus = [];
  viderPieces();
  $("fin").hidden = $("astuce").hidden = true;
  fermerMarche();
  $("actions").classList.remove("petits");
  viderEffets();
  document.querySelectorAll(".montre").forEach((el) => el.classList.remove("montre"));
  $("journal").replaceChildren();
  $("actions").replaceChildren();
  poserDe($("de"));
  montrerCartes([]);
  afficher();
  try {
    await ctl.dire(qui(i, "Tu commences.", "Le bot commence."));
    let gagnant;
    while ((gagnant = await jouerTour(partie, i, ctl)) === null) i = suivant(partie, i);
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
    `<h2>Effets</h2><ul class="effets">${effets}<li>Changer de personnage enlève tous les effets.</li><li>🎒 <strong>Sac</strong> : jusqu'à ${TAILLE_SAC} objets, à utiliser pendant ton tour avant de lancer le dé.</li>
    <li>🎯 <strong>Concentration</strong> : un raté donne 1 jeton (${JETONS_MAX} maximum). ${PRIX_DE} jetons déplacent le dé de 1.</li>
    <li>🛡️ <strong>Se défendre</strong> : au lieu d'attaquer. Tu gagnes ${GARDE.jetons} jetons, les dégâts reçus sont divisés par deux (arrondis, 1 minimum), et tu lances le dé : avec un ${GARDE.parer}, les coups ne te font aucun dégât. Jamais deux tours de suite.</li>
    <li>💰 <strong>Or</strong> : une carte piochée puis jetée rapporte ${OR.jetee} pièces, une carte vendue ${OR.vente}. ${OR.pioche} pièces paient une pioche en plus, une fois par tour.</li>
    <li>👋 <strong>Visiteurs</strong> : toutes les ${VISITES.tous} manches, quelqu'un passe voir tout le monde en même temps. Une seule affaire chacun. Sous la pioche, tu vois qui vient ensuite.</li>
    ${Object.values(VISITEURS).map((v) => `<li>${v.icone} <strong>${v.nom}</strong> ${v.role}.</li>`).join("")}
    <li>⚔️ <strong>2 contre 2</strong> : à chaque tour, tu choisis qui attaquer. Avec « 🎁 Donner », tu offres des pièces ou une carte à ton allié, s'il a une place libre. Un joueur KO ne joue plus, mais son allié peut encore gagner pour deux.</li>
    <li>🔁 <strong>Réserve</strong> : une arme ou une seconde main de côté, à échanger une fois par tour avant le dé.</li></ul>` +
    rayon("Personnages", "perso", PERSOS) + rayon("Armes", "arme", ARMES) + rayon("Seconde main", "main", MAINS) + rayon("Armures", "armure", ARMURES) + rayon("Objets à usage unique", "objet", OBJETS);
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
  if (tape !== CODE || reseau || j.main?.id === "enclume" || !$("fin").hidden) return;
  equiper(partie, j, { ...MAINS.find((c) => c.id === "enclume"), type: "main" });
  // Pendant le choix perso/arme, ces deux cartes attendent un clic : on ne redessine que la seconde main.
  if ($("camp0").querySelector(".cliquable")) $("camp0").children[2].outerHTML = htmlCarte(j.main, j);
  else afficher();
  dire("Code secret : l'Enclume tombe du ciel !");
});

// ---------- Téléphone : toucher une carte posée l'affiche en grand ----------

const telephone = matchMedia("(max-width: 700px)");

document.querySelectorAll(".camp, .sac").forEach((zone) => {
  zone.addEventListener("click", (e) => {
    const el = [...zone.children].find((x) => x.contains(e.target));
    if ((!telephone.matches && !aQuatre()) || !el || el.closest(".aViser") || e.target.closest("button") || el.classList.contains("cliquable")) return;
    const j = partie.joueurs[+zone.id.at(-1)];
    const n = [...zone.children].indexOf(el);
    const c = (zone.classList.contains("sac") ? [0, 1, 2].map((x) => j.sac[x]).concat(j.reserve) : [j.perso, j.arme, j.main, j.armure])[n];
    if (!c) return;
    $("zoom").innerHTML = htmlCarte(c, zone.classList.contains("sac") ? undefined : j) + "<button>Fermer</button>";
    $("zoom").showModal();
  });
});
$("zoom").onclick = () => $("zoom").close();

$("acheter").textContent = `Piocher -${OR.pioche} 💰`;

let nombreJoueurs = 2; // le dernier mode choisi contre les bots

// Partie contre les bots. Quitte d'abord les amis s'il y en a.
function contreLeBot(nombre = nombreJoueurs) {
  nombreJoueurs = nombre;
  quitterLigne();
  commencee = true;
  $("rejouer").onclick = () => contreLeBot();
  jouer({ nombre });
}
$("rejouer").onclick = () => contreLeBot();
$("nouvelle").onclick = () => {
  if (!reseau || confirm("Quitter la partie en ligne ?")) choisirMode();
};
// La première partie est lancée par tuto.js, après l'écran d'accueil.
