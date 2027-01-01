// Affichage et commandes du joueur. Les règles sont dans rules.js.
const $ = (id) => document.getElementById(id);
const VITESSE = window.VITESSE_TEST ?? 1;
// Si une nouvelle partie commence pendant l'attente, l'ancienne reste figée là : elle ne touche plus à rien.
const attendre = (ms) => {
  const moi = numero;
  return new Promise((r) => setTimeout(() => moi === numero && r(), ms * VITESSE));
};

let partie;
let numero = 0; // change à chaque nouvelle partie, pour stopper l'ancienne

let reseau = null; // liaison avec l'ami (enligne.js), ou null contre le bot

// En ligne, l'adversaire n'est pas un bot.
const nommer = (texte) =>
  reseau ? texte.replace(/\bdu bot\b/g, "de l'adversaire").replace(/\ble bot\b/g, "l'adversaire").replace(/\bLe bot\b/g, "L'adversaire") : texte;

// Ce que décide l'adversaire : le bot réfléchit ici, l'ami envoie son choix. valide(v) refuse un choix impossible.
async function choixAdverse(nom, bot, valide = () => true, texte = "Le bot réfléchit…") {
  if (!reseau) return bot?.();
  $("message").textContent = nommer(texte);
  const { v, etat } = await reseau.recevoir(nom);
  if (etat !== empreinte(1)) throw new Error("Les deux parties sont différentes");
  if (!valide(v)) throw new Error("Choix impossible : " + nom);
  return v;
}

// Notre choix, envoyé à l'ami s'il y en a un.
function partager(nom, v) {
  reseau?.envoyer(nom, v, empreinte(0));
  return v;
}

const TYPES = { perso: "Personnage", arme: "Arme", armure: "Armure", main: "Seconde main", objet: "Objet" };

function jauge(v, max, classe) {
  return `<div class="jauge ${classe}"><b style="width:${(100 * v) / max}%"></b><span>${v} / ${max} PV</span></div>`;
}

// Effets en cours sur un joueur.
function badges(j) {
  const actifs = Object.keys(EFFETS).filter((e) => j.effets[e]);
  const liste = actifs.map((e) => `<span title="${EFFETS[e].nom} : ${EFFETS[e].texte}">${EFFETS[e].icone} ${j.effets[e]}</span>`);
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

// Les trois places du sac d'un joueur.
function afficherSac(i, anciens = partie.joueurs[i].sac) {
  const { sac } = partie.joueurs[i];
  $("sac" + i).innerHTML = Array.from({ length: TAILLE_SAC }, (_, n) => {
    const c = sac[n];
    if (!c) return `<div class="objet libre"></div>`;
    return `<div class="objet ${anciens.includes(c) ? "" : "posee"}" title="${c.pouvoir}">${dessin(c.id)}<h3>${c.nom}</h3><p>${c.court}</p></div>`;
  }).join("");
}

let vus = []; // ce qui était affiché pour chaque joueur, pour n'animer que ce qui change

function afficher() {
  partie.joueurs.forEach((j, i) => {
    const camp = $("camp" + i);
    const avant = vus[i] ?? {};
    const textes = [...camp.children].map((el) => [...el.querySelectorAll(".nums b")].map((b) => b.textContent));
    camp.innerHTML =
      htmlCarte(j.perso, j) + (j.arme ? htmlCarte(j.arme, j) : armeVide) + (j.main ? htmlCarte(j.main, j) : mainVide) + (j.armure ? htmlCarte(j.armure, j) : armureVide);
    [j.perso, j.arme, j.main, j.armure].forEach((carte, n) => {
      if (!carte) return;
      const el = camp.children[n];
      if (carte !== avant.cartes?.[n]) return el.classList.add("posee");
      // Numéros dont les dégâts viennent de changer (Enclume, Torche…)
      el.querySelectorAll(".nums b").forEach((b, x) => b.textContent !== textes[n]?.[x] && b.classList.add("change"));
      if (n === 0) animerJauge(el, avant.pv, j.pv, j.perso.pv);
      if (n === 3) animerJauge(el, avant.pvArmure, j.pvArmure, j.armure.pv);
    });
    if (!avant.sac || avant.sac.length !== j.sac.length || j.sac.some((c, n) => c !== avant.sac[n])) afficherSac(i, avant.sac ?? []);
    vus[i] = { sac: [...j.sac], cartes: [j.perso, j.arme, j.main, j.armure], pv: j.pv, pvArmure: j.pvArmure };
  });
  $("reste").textContent = partie.pioche.length;
  $("jetees").textContent = partie.defausse.length;
}

function dire(brut) {
  const texte = nommer(brut);
  $("message").textContent = texte;
  const li = document.createElement("li");
  li.textContent = texte;
  $("journal").prepend(li);
}

function montrerCartes(cartes) {
  $("piochee").innerHTML = cartes.map((c) => htmlCarte(c)).join("");
  $("centre").classList.toggle("multi", cartes.length > 1);
  $("centre").classList.toggle("avecCarte", cartes.length > 0);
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
  if (apres > avant) flotter(el, "+" + (apres - avant), "soin");
}

let dernierJet = 1;

// La case du numéro qui a touché, sur la carte du perso ou de l'arme.
function caseTouchee(k, source, de) {
  const { main } = partie.joueurs[k];
  const n = [dernierJet, 1, 2, 3, 4, 5, 6].find((x) => modifierDe(main, x) === de);
  return $("camp" + k).children[source === "arme" ? 1 : 0].querySelectorAll(".nums > div")[n - 1];
}

// Le nombre de dégâts s'envole de la carte qui attaque vers la carte touchée.
async function envoler(depart, cible, texte) {
  if (calme.matches || !depart?.isConnected) return;
  const [a, b] = [depart, cible].map((el) => el.getBoundingClientRect());
  const p = document.createElement("div");
  p.className = "projectile";
  p.textContent = texte;
  p.style.left = a.left + a.width / 2 + "px";
  p.style.top = a.top + a.height / 2 + "px";
  document.body.append(p);
  const [x, y] = [b.left + b.width / 2 - a.left - a.width / 2, b.top + b.height / 2 - a.top - a.height / 2];
  const centre = "translate(-50%, -50%)";
  p.animate(
    [
      { transform: `${centre} scale(1)` },
      { transform: `translate(${x * 0.45}px, ${y * 0.45}px) ${centre} scale(1.9) rotate(-12deg)`, offset: 0.5 },
      { transform: `translate(${x}px, ${y}px) ${centre} scale(1.2) rotate(8deg)` },
    ],
    { duration: 420 * VITESSE, easing: "ease-in", fill: "forwards" }
  );
  await attendre(420);
  p.remove();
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
}

function conseil(j, c) {
  if (c.type === "arme") return !j.arme ? `${c.nom} : ta première arme ?` : `${c.nom} : la prendre à la place de ${j.arme.nom} ?`;
  if (c.type === "objet") return j.sac.length < TAILLE_SAC ? `${c.nom} : dans ton sac ?` : `${c.nom} : ton sac est plein, il remplacera ${j.sac[0].nom}.`;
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
    if (k === 1) return astuce("bot", "<strong>C'est au tour du bot.</strong> Il pioche et attaque tout seul : regarde ce qu'il fait. Tout est aussi écrit dans le journal.", $("camp1"));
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
    $("message").textContent = k === 0 ? "À toi ! Pioche une carte." : nommer("Le bot pioche…");
    if (k === 0) await astuce("pioche", "<strong>On commence par piocher.</strong> Clique sur le bouton « Piocher » pour prendre une carte.", document.querySelector(".pioche"));
    if (k === 0) return partager("piocher", await choix([["Piocher", 1]]));
    await choixAdverse("piocher", null, undefined, "Le bot va piocher…");
    await attendre(reseau ? 200 : 900);
  },
  async choisir(k, cartes, { refus, titre, seuil }) {
    const j = partie.joueurs[k];
    montrerCartes(cartes);
    let c;
    if (k === 0) {
      const seule = cartes.length === 1;
      $("message").textContent = [titre, seule ? conseil(j, cartes[0]) + " Clique dessus !" : "Clique sur la carte que tu veux."].filter(Boolean).join(" ");
      if (guide) await attendre(500); // la carte finit d'arriver
      for (const [n, x] of cartes.entries()) await astuce("carte-" + x.type, ASTUCES_CARTES[x.type], $("piochee").children[n]);
      c = partager("choisir", await choisirCarte(refus));
    } else {
      await attendre(1300);
      c = await choixAdverse("choisir", () => choixBot(j, cartes, seuil), (v) => Number.isInteger(v) && v >= -1 && v < cartes.length);
    }
    montrerCartes([]);
    return c;
  },
  async voler(k) {
    const [j, adv] = [partie.joueurs[k], partie.joueurs[1 - k]];
    if (k === 1) return choixAdverse("voler", () => botVole(j, adv), (v) => typeof v === "boolean");
    $("message").textContent = j.arme ? `Échanger ${j.arme.nom} contre ${adv.arme.nom} ?` : `Voler ${adv.arme.nom} ?`;
    return partager("voler", await choix([[j.arme ? "Échanger" : "Voler", true], ["Non", false, true]]));
  },
  // Le perso et l'arme touchent tous les deux : lequel frappe ?
  async choisirAttaque(k, de, bonus) {
    const [j, adv] = [partie.joueurs[k], partie.joueurs[1 - k]];
    if (k === 1) return choixAdverse("attaque", () => botAttaque(j, adv, de, bonus), (v) => v === "perso" || v === "arme");
    const cartes = [...$("camp0").children].slice(0, 2);
    await astuce("deux", "<strong>Les deux touchent !</strong> Clique sur la carte qui doit frapper : ton personnage ou ton arme. Regarde les dégâts et les effets pour choisir.", $("camp0"));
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
  async avantLeDe(k) {
    const [j, adv] = [partie.joueurs[k], partie.joueurs[1 - k]];
    if (k === 1) {
      await attendre(500);
      return choixAdverse("objet", () => botObjet(j, adv), (v) => v === -1 || (Number.isInteger(v) && !!j.sac[v] && peutUtiliser(j, adv, j.sac[v])), "Le bot va lancer le dé…");
    }
    await astuce("de", "<strong>C'est l'heure d'attaquer !</strong> Lance le dé : si tu tombes sur un numéro vert de ton personnage ou de ton arme, tu touches.", $("de"));
    const places = j.sac.map((c, n) => n).filter((n) => peutUtiliser(j, adv, j.sac[n]));
    if (!places.length) {
      await choix([["Lancer le dé", 1]]);
      return partager("objet", -1);
    }
    await astuce("sac", "<strong>Ton sac.</strong> Les objets entourés en doré peuvent servir maintenant : clique dessus pour les utiliser, ou garde-les pour plus tard.", $("sac0"));
    $("message").textContent = "Lance le dé, ou utilise d'abord un objet de ton sac !";
    const clic = cliquer(places.map((n) => $("sac0").children[n]), "Utiliser").then((x) => places[x]);
    const n = await Promise.race([clic, choix([["Lancer le dé", -1]])]);
    $("actions").replaceChildren();
    if (j !== partie.joueurs[0]) return n; // nouvelle partie lancée entre-temps
    afficherSac(0);
    return partager("objet", n);
  },
  async utilise(k, carte) {
    dire(`${k === 0 ? "Tu utilises" : "Le bot utilise"} : ${carte.nom} !`);
    afficher();
    montrerCartes([carte]);
    $("piochee").firstChild.classList.add("utilisee");
    await attendre(1000);
    montrerCartes([]);
  },
  async lancer(k) {
    $("de").className = "";
    let jet;
    if (k === 1 && reseau) jet = deballerJet(await choixAdverse("de"));
    else jet = simulerLancer(k === 0 ? 1 : -1);
    if (k === 0 && reseau) partager("de", emballerJet(jet));
    const de = await lancerDePhysique($("de"), jet, 1 / VITESSE);
    dernierJet = de;
    $("de").setAttribute("aria-label", "Dé : " + de);
    await attendre(450);
    return de;
  },
  async resultat(k, de, r) {
    const moi = partie;
    const camps = [$("camp" + k), $("camp" + (1 - k))];
    colorerDe($("de"), r.touche ? "#a5e6a0" : "#ffb3b5");
    $("de").className = r.touche ? "bravo" : "zut";
    if (!r.touche) {
      dire(r.pare ? `${de} : coup annulé ! (${r.pare})` : `${de} : raté !`);
      const garde = r.pare && [...camps[1].children].find((el) => el.querySelector("h3").textContent === r.pare);
      if (garde) {
        garde.classList.add("pare");
        flotter(garde, "Bloqué !", "bloque");
      }
    } else {
      let t = `${de} : ${partie.joueurs[k][r.source].nom} touche ! ${pluriel(r.degats)} ${r.surArmure ? "sur l'armure" : k === 0 ? "sur le bot" : "sur toi"}.`;
      if (r.casse) t += " L'armure est détruite !";
      for (const x of r.retours) t += ` ${x.texte} ${k === 0 ? "ton camp" : "le bot"} : ${pluriel(x.degats)} !`;
      if (r.effet) t += ` ${EFFETS[r.effet].icone} ${k === 0 ? "Le bot est" : "Tu es"} ${EFFETS[r.effet].etat} !`;
      if (r.contact) t += ` ${EFFETS[r.contact].icone} ${k === 0 ? "Tu es" : "Le bot est"} ${EFFETS[r.contact].etat} !`;
      if (r.recollee) t += " Clac ! L'Armure d'os se recolle.";
      dire(t);

      // 1. Le numéro qui touche grossit, 2. les dégâts s'envolent, 3. la cible encaisse.
      const attaquant = camps[0].children[r.parArme ? 1 : 0];
      const numero = caseTouchee(k, r.source, de);
      attaquant.classList.add("choisie");
      numero?.classList.add("vise");
      await attendre(550);
      attaquant.classList.add(k === 0 ? "frappeHaut" : "frappeBas");
      await envoler(numero, camps[1].children[r.surArmure ? 3 : 0], r.degats);
      if (moi !== partie) return; // nouvelle partie lancée pendant l'animation
      if (![r, ...r.retours].some((x) => x.casse)) afficher();
      camps[0].children[r.parArme ? 1 : 0].classList.add("choisie");
      secouer(1 - k, r);
      r.retours.forEach((x) => secouer(k, x));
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
  const [toi, bot] = partie.joueurs;
  $("finDessin").innerHTML = dessin(partie.joueurs[i].perso.id);
  $("finTitre").textContent = i === 0 ? "Victoire !" : "Perdu !";
  $("finTexte").textContent = nommer(i === 0 ? `${toi.perso.nom} : tu as écrasé le bot.` : `${bot.perso.nom} : le bot t'a aplati.`);
  $("rejouer").textContent = reseau ? "Revanche !" : "Rejouer";
  $("rejouer").disabled = false;
  $("seulFin").hidden = !reseau;
  $("fin").querySelectorAll(".confetti").forEach((c) => c.remove());
  if (i === 0) confettis();
  $("fin").hidden = false;
  $("rejouer").focus();
}

// donne (en ligne seulement) : { graine, premier, inverse }, pour que les deux écrans aient la même partie.
async function jouer(donne) {
  const moi = ++numero;
  const ctl = commandesPour(moi);
  semer(donne?.graine);
  partie = nouvellePartie();
  if (donne?.inverse) partie.joueurs.reverse(); // chacun se voit en bas
  document.body.classList.toggle("enLigne", !!donne);
  $("nomAdv").textContent = donne ? "L'adversaire" : "Le bot";
  vus = [];
  $("fin").hidden = $("astuce").hidden = true;
  document.querySelectorAll(".projectile").forEach((p) => p.remove());
  document.querySelectorAll(".montre").forEach((el) => el.classList.remove("montre"));
  $("journal").replaceChildren();
  $("actions").replaceChildren();
  poserDe($("de"));
  montrerCartes([]);
  afficher();
  let i = donne ? donne.premier : guide || Math.random() < 0.5 ? 0 : 1; // pendant le tuto, le joueur commence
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
    `<h2>Effets</h2><ul class="effets">${effets}<li>Changer de personnage enlève tous les effets.</li><li>🎒 <strong>Sac</strong> : jusqu'à ${TAILLE_SAC} objets, à utiliser pendant ton tour avant de lancer le dé.</li></ul>` +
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
    if (!telephone.matches || !el || el.classList.contains("cliquable")) return;
    const j = partie.joueurs[+zone.id.at(-1)];
    const n = [...zone.children].indexOf(el);
    const c = (zone.classList.contains("sac") ? j.sac : [j.perso, j.arme, j.main, j.armure])[n];
    if (!c) return;
    $("zoom").innerHTML = htmlCarte(c, c.type === "objet" ? undefined : j) + "<button>Fermer</button>";
    $("zoom").showModal();
  });
});
$("zoom").onclick = () => $("zoom").close();

// Partie contre le bot. Quitte d'abord l'ami s'il y en a un.
function contreLeBot() {
  quitterLigne();
  $("rejouer").onclick = contreLeBot;
  jouer();
}
$("rejouer").onclick = contreLeBot;
$("nouvelle").onclick = () => {
  if (!reseau || confirm("Quitter la partie en ligne ?")) contreLeBot();
};
// La première partie est lancée par tuto.js, après l'écran d'accueil.
