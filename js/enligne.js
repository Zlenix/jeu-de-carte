// Jouer contre un ami sur un autre écran.
// Les deux écrans déroulent la même partie (même graine de hasard) et s'envoient seulement les choix et les dés.
const ADRESSE = location.protocol === "file:" ? "https://zlenix.com/jeu-de-carte/" : location.origin + location.pathname;

// Les deux joueurs doivent avoir les mêmes règles : on compare une empreinte des cartes et du moteur.
const VERSION = hacher(
  JSON.stringify([PERSOS, ARMES, ARMURES, MAINS, OBJETS, EFFETS]) +
    [jouerTour, nouvellePartie, melanger, piocher, neuve, equiper, blesser, attaquer, degatsContre, calculerDegats, protection, peutUtiliser, semer].join("").replace(/\r/g, "")
);

function hacher(texte) {
  let h = 5381;
  for (let n = 0; n < texte.length; n++) h = (Math.imul(h, 33) ^ texte.charCodeAt(n)) | 0;
  return (h >>> 0).toString(36);
}

// Résumé de la partie, pareil sur les deux écrans : moi = position chez nous de celui qui joue ce choix.
function empreinte(moi) {
  const un = (j) => [j.perso.id, j.pv, j.arme?.id, j.arme?.charge, j.main?.id, j.armure?.id, j.pvArmure, j.sac.map((c) => c.id), Object.keys(EFFETS).map((e) => j.effets[e] || 0), j.bulle, j.reserve?.id, j.jetons, j.or, j.garde];
  return hacher(JSON.stringify([un(partie.joueurs[moi]), un(partie.joueurs[1 - moi]), partie.pioche.length, partie.pioche.at(-1)?.id, partie.defausse.length]));
}

// Un lancer de dé tient dans une liste de nombres entiers. À l'arrivée on le tourne d'un demi-tour : il vient d'en face.
const emballerJet = ({ images }) => images.flatMap(({ pos, q }) => [...pos, ...q].map((v) => Math.round(v * 1000)));
function deballerJet(t) {
  if (!Array.isArray(t) || !t.length || t.length % 7 || t.length > 9000 || !t.every((v) => Number.isInteger(v) && Math.abs(v) < 20000)) throw new Error("Dé illisible");
  const images = [];
  for (let n = 0; n < t.length; n += 7) {
    const [x, y, z, a, b, c, d] = t.slice(n, n + 7).map((v) => v / 1000);
    images.push({ pos: [-x, -y, z], q: [-d, -c, b, a] });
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

function accueilLigne() {
  pageLigne(
    "Jouer avec un ami",
    `<p>Chacun sur son écran : ordinateur, téléphone ou tablette.</p>
     <p>L'un crée la partie et envoie le lien ou le code à l'autre.</p>
     <form id="formCode"><label for="code">Tu as reçu un code ?</label>
     <div><input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="AB23"><button>Rejoindre</button></div></form>
     <p id="infoLigne" aria-live="polite"></p>`,
    [["Créer une partie", creer], annuler]
  );
  $("formCode").onsubmit = (e) => {
    e.preventDefault();
    const code = $("code").value.trim().toUpperCase();
    if (/^[A-Z2-9]{4}$/.test(code)) rejoindre(code);
    else infoLigne("Un code fait 4 lettres ou chiffres.");
  };
}

function creer() {
  const code = hasardTexte(4);
  const lien = `${ADRESSE}#ami=${code}`;
  const boutons = [annuler];
  boutons.unshift(["Copier le lien", async (b) => {
    try {
      await navigator.clipboard.writeText(lien);
      b.textContent = "Copié !";
    } catch {
      prompt("Copie ce lien :", lien);
    }
  }]);
  if (navigator.share) boutons.unshift(["Envoyer le lien", () => navigator.share({ title: "Jeu de carte", text: "Viens te battre !", url: lien }).catch(() => {})]);
  pageLigne(
    "Ta partie est prête !",
    `<p>Envoie le lien à ton ami, ou donne-lui ce code :</p><p class="codeAmi">${code}</p><p id="infoLigne" aria-live="polite">Connexion…</p><p>Laisse cette page ouverte : la partie démarre dès qu'il arrive.</p>`,
    boutons
  );
  relier(code, true);
}

function rejoindre(code) {
  pageLigne("Rejoindre la partie", `<p class="codeAmi">${code}</p><p id="infoLigne" aria-live="polite">Connexion…</p>`, [annuler]);
  relier(code, false);
}

const INFOS = {
  attente: "On attend ton ami…",
  personne: "Personne pour l'instant. Vérifie le code, et que ton ami a gardé sa page ouverte.",
  horsLigne: "Impossible de se connecter. Vérifie ton Internet, on continue d'essayer…",
  complet: "Cette partie a déjà deux joueurs.",
  version: "Vous n'avez pas la même version du jeu : rechargez la page tous les deux.",
  parti: "Ton ami est parti.",
};

let salle = null; // la liaison ouverte ; elle devient `reseau` quand la partie commence vraiment
let enJeu = false; // false : pas d'ami, ou on l'attend encore

function relier(code, hote) {
  quitterLigne();
  const liaison = ouvrirLiaison({
    code,
    hote,
    version: VERSION,
    surEtat(etat) {
      if (liaison !== salle) return;
      if (!enJeu) {
        infoLigne(INFOS[etat] ?? "");
        if (etat !== "relie") return;
        enJeu = commencee = true;
        guide = false;
        $("ligne").close();
        $("tuto").close();
        $("zoom").close();
        $("index").close();
        manches(liaison).catch((e) => {
          if (liaison !== salle) return;
          console.error(e);
          bandeau("Les deux écrans ne sont plus d'accord : la partie en ligne s'arrête.");
          liaison.quitter();
        });
      }
      bandeau({ silence: "L'autre joueur ne répond plus… on attend son retour.", horsLigne: "Connexion perdue… on réessaie.", parti: "L'autre joueur a quitté la partie." }[etat]);
    },
  });
  salle = liaison;
}

function bandeau(texte) {
  $("bandeau").hidden = !texte;
  $("texteBandeau").textContent = texte ?? "";
}

// Enchaîne les parties avec le même ami, tant que les deux veulent une revanche.
async function manches(liaison) {
  for (;;) {
    let d = { graine: crypto.getRandomValues(new Uint32Array(1))[0], hoteCommence: Math.random() < 0.5 };
    if (liaison.hote) liaison.envoyer("partie", d);
    else d = (await liaison.recevoir("partie")).v;
    if (!Number.isInteger(d?.graine)) throw new Error("partie illisible");
    if (liaison !== salle) return;
    reseau = liaison;
    await jouer({ graine: d.graine, premier: !!d.hoteCommence === liaison.hote ? 0 : 1, inverse: !liaison.hote });
    if (liaison !== reseau) return;
    await new Promise((ok) => ($("rejouer").onclick = ok));
    $("rejouer").disabled = true;
    $("rejouer").textContent = "On attend l'autre joueur…";
    liaison.envoyer("revanche");
    await liaison.recevoir("revanche");
    if (liaison !== reseau) return;
  }
}

function quitterLigne() {
  const ancienne = salle;
  salle = reseau = null;
  enJeu = false;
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

$("ouvrirLigne").onclick = ouvrirLigne;
$("ligne").onclose = () => enJeu || quitterLigne(); // salle d'attente abandonnée
$("seul").onclick = $("seulFin").onclick = contreLeBot;
addEventListener("pagehide", () => salle?.adieu());
addEventListener("hashchange", suivreLien);
suivreLien();
