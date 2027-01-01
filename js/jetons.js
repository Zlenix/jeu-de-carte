// Jetons et pièces qui tombent, rebondissent et se cognent, puis s'empilent à côté de ses cartes.
// Juste pour l'œil : les vrais nombres sont dans la partie, le compteur les rattrape à l'arrivée.
// Unités : pixels et secondes.
const CHUTE = { gravite: 1900, rebond: 0.55, frottement: 0.86, rayon: 15, sol: 1.45 /* secondes avant de rentrer */ };

const VALEUR = { or: 10, jetons: 1 }; // ce que vaut une pièce ou un jeton dessiné

const pieces = [];
const enVol = [0, 1, 2, 3].map(() => ({ jetons: 0, or: 0 })); // gagnés mais pas encore arrivés
const toile = document.createElement("canvas");
toile.id = "pluie";
toile.setAttribute("aria-hidden", "true");
document.body.append(toile);

const milieu = (el) => {
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
};
const compteur = (i, type) => $("bourse" + i).children[type === "or" ? 0 : 1];

function afficherBourse(i) {
  const j = partie.joueurs[i];
  const vu = (type) => Math.max(0, j[type] - enVol[i][type] * VALEUR[type]);
  $("bourse" + i).innerHTML =
    `<span title="Or : jeter ou vendre des cartes en rapporte, ${OR.pioche} paient une pioche en plus">💰 ${vu("or")}</span>` +
    `<span title="Jetons de concentration : un raté en donne 1, ${PRIX_DE} déplacent le dé de 1">🎯 ${vu("jetons")}/${JETONS_MAX}</span>`;
  for (const type of ["or", "jetons"]) {
    const pile = piles[i][type];
    while (pile.length > vu(type) / VALEUR[type]) pile.pop();
    while (pile.length < vu(type) / VALEUR[type]) pile.push({ h: 16, v: 0, dx: Math.random() * 3 - 1.5 }); // tombe sur la pile
  }
  demarrer();
}

// ---------- Les piles en 3D, entre l'armure et le sac ----------

// Trois colonnes : deux pour l'or, une pour les jetons. h : hauteur au-dessus de sa place, v : vitesse.
const piles = [0, 1, 2, 3].map(() => ({ or: [], jetons: [] }));
const PILE = { rayon: 15, epais: 6, plat: 0.42 };

// Où se pose la n-ième pièce, en pixels dans le dessin. m : mesures du dessin.
function place(type, n, m) {
  const colonne = type === "jetons" ? 2 : Math.floor(n / m.haut) % 2;
  return [m.l * (colonne + 0.5) / 3, m.h - m.r * PILE.plat - m.ep - 2 * m.e - (n % m.haut) * m.ep];
}

function mesures(canvas) {
  const [l, h] = [canvas.clientWidth, canvas.clientHeight];
  const e = l / 104; // échelle : plus petit sur téléphone
  const [r, ep] = [PILE.rayon * e, PILE.epais * e];
  return { l, h, e, r, ep, haut: Math.min(12, Math.max(6, Math.floor((h - 2 * r * PILE.plat - 10 * e) / ep))) };
}

// Le haut d'une pile à l'écran : c'est là que les pièces arrivent et d'où elles repartent.
function sommet(i, type) {
  const canvas = $("pile" + i);
  const b = canvas.getBoundingClientRect();
  const [x, y] = place(type, Math.max(0, piles[i][type].length - 1), mesures(canvas));
  return [b.left + x, b.top + y];
}

// Un disque épais vu de biais. ecrase : 1 = vu de face, 0 = vu par la tranche.
function disque(g, x, y, r, ecrase, epais, type) {
  const [dessus, dedans, tranche] = type === "jetons" ? ["#e5484d", "#fff", "#a32a35"] : ["#ffd84a", "#f0b429", "#c98a12"];
  const ovale = (dy, k, couleur) => {
    g.beginPath();
    g.ellipse(x, y + dy, r * k, Math.max(0.5, r * ecrase * k), 0, 0, 2 * Math.PI);
    g.fillStyle = couleur;
    g.fill();
  };
  g.lineWidth = Math.max(1.3, r * 0.15);
  g.strokeStyle = "#2b1b2e";
  // La tranche : l'ovale du dessous, reliée à celui du dessus.
  g.beginPath();
  g.ellipse(x, y + epais, r, Math.max(0.5, r * ecrase), 0, 0, Math.PI);
  g.lineTo(x - r, y);
  g.ellipse(x, y, r, Math.max(0.5, r * ecrase), 0, Math.PI, 2 * Math.PI);
  g.closePath();
  g.fillStyle = tranche;
  g.fill();
  g.stroke();
  ovale(0, 1, dessus);
  g.stroke();
  ovale(0, 0.64, dedans);
  if (type === "jetons") ovale(0, 0.32, dessus);
  else {
    g.fillStyle = "#ffef9e";
    g.fillRect(x - r * 0.12, y - r * ecrase * 0.4, r * 0.24, r * ecrase * 0.8);
  }
}

// Fait tomber les pièces de la pile les unes sur les autres. Renvoie true tant que ça bouge.
function tasser(dt) {
  let bouge = false;
  for (const pile of piles.flatMap((p) => [p.or, p.jetons]))
    for (const [n, d] of pile.entries()) {
      const appui = n ? Math.max(0, pile[n - 1].h) : 0; // jamais à travers celle du dessous
      d.v -= 900 * dt;
      d.h += d.v * dt;
      if (d.h <= appui) {
        d.h = appui;
        d.v = d.v < -45 ? -d.v * 0.45 : 0;
      }
      if (d.h > 0.05 || d.v) bouge = true;
    }
  return bouge;
}

function dessinerPiles() {
  for (const i of partie.joueurs.keys()) {
    const canvas = $("pile" + i);
    const m = mesures(canvas);
    const net = devicePixelRatio || 1;
    canvas.width = m.l * net;
    canvas.height = m.h * net;
    const g = canvas.getContext("2d");
    g.scale(net, net);
    // Les ronds au sol, pour voir où vont l'or et les jetons.
    for (const type of ["or", "jetons"]) {
      const [x, y] = place(type, 0, m);
      g.beginPath();
      g.ellipse(x, y + m.ep, m.r * 1.12, m.r * 1.12 * PILE.plat, 0, 0, 2 * Math.PI);
      g.fillStyle = "#0003";
      g.fill();
    }
    for (const type of ["or", "jetons"])
      for (const [n, d] of piles[i][type].slice(0, type === "or" ? 2 * m.haut : m.haut).entries()) {
        const [x, y] = place(type, n, m);
        disque(g, x + d.dx * m.e, y - d.h * m.e, m.r, PILE.plat, m.ep, type);
      }
  }
}

// n jetons gagnés (ils vont vers le compteur) ou dépensés (n négatif : ils en tombent).
function lancerPieces(i, type, n, [x, y]) {
  if (calme.matches) return grossir(i, type);
  const gagne = n > 0;
  n /= VALEUR[type];
  if (!gagne) [x, y] = sommet(i, type);
  for (let k = 0; k < Math.abs(n); k++) {
    if (gagne) enVol[i][type]++;
    pieces.push({
      i, type, gagne, x: x + (Math.random() - 0.5) * 24, y,
      vx: (Math.random() - 0.5) * 520, vy: gagne ? -420 - Math.random() * 320 : -180 - Math.random() * 160,
      angle: 0, tour: (Math.random() - 0.5) * 14, // roule
      bascule: 0, flip: 9 + Math.random() * 9, // tourne sur la tranche
      age: -k * 0.07, // elles partent l'une après l'autre
    });
  }
  demarrer();
}

function grossir(i, type) {
  afficherBourse(i);
  compteur(i, type).classList.add("gagne");
}

function viderPieces() {
  pieces.length = 0;
  for (const c of enVol) c.jetons = c.or = 0;
  for (const p of piles) p.or.length = p.jetons.length = 0;
}

function avancer(dt, bords) {
  const R = CHUTE.rayon;
  for (const p of pieces) {
    p.age += dt;
    if (p.age < 0) continue;
    if (p.gagne && p.age > CHUTE.sol) {
      // Retour au compteur, de plus en plus vite.
      const [cx, cy] = bords.cibles[p.i][p.type];
      const part = 1 - Math.exp(-dt * 26 * (p.age - CHUTE.sol));
      p.x += (cx - p.x) * part;
      p.y += (cy - p.y) * part;
      p.arrivee = Math.hypot(cx - p.x, cy - p.y) < 9;
      continue;
    }
    p.vy += CHUTE.gravite * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.angle += p.tour * dt;
    p.bascule += p.flip * dt;
    if (!p.gagne) continue; // dépensée : elle traverse tout et sort de l'écran
    if (p.y > bords.sol - R && p.vy > 0) {
      p.y = bords.sol - R;
      p.vy = p.vy < 90 ? 0 : -p.vy * CHUTE.rebond;
      p.vx *= CHUTE.frottement;
      p.tour = p.vx / R; // elle roule sur le sol
      p.flip *= 0.55;
      if (Math.abs(p.flip) < 2) p.bascule = p.flip = 0; // posée bien en face
    }
    if (p.x < bords.gauche + R) [p.x, p.vx] = [bords.gauche + R, Math.abs(p.vx) * CHUTE.rebond];
    if (p.x > bords.droite - R) [p.x, p.vx] = [bords.droite - R, -Math.abs(p.vx) * CHUTE.rebond];
  }
  // Chocs entre elles : deux disques de même masse.
  const libres = pieces.filter((p) => p.gagne && p.age >= 0 && p.age <= CHUTE.sol);
  for (const [n, a] of libres.entries())
    for (const b of libres.slice(n + 1)) {
      const d = Math.hypot(b.x - a.x, b.y - a.y) || 0.01;
      if (d >= 2 * R) continue;
      const [nx, ny] = [(b.x - a.x) / d, (b.y - a.y) / d];
      const trop = (2 * R - d) / 2;
      a.x -= nx * trop;
      a.y -= ny * trop;
      b.x += nx * trop;
      b.y += ny * trop;
      const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (v >= 0) continue;
      const choc = (-(1 + CHUTE.rebond) * v) / 2;
      a.vx -= choc * nx;
      a.vy -= choc * ny;
      b.vx += choc * nx;
      b.vy += choc * ny;
    }
}

function dessinerPiece(g, p) {
  const face = Math.max(0.06, Math.abs(Math.cos(p.bascule)));
  g.save();
  g.translate(p.x, p.y);
  g.rotate(p.angle);
  disque(g, 0, 0, CHUTE.rayon, face, PILE.epais * Math.sqrt(1 - face * face), p.type);
  g.restore();
}

addEventListener("resize", () => demarrer());

let tourne = false;
function demarrer() {
  if (tourne) return;
  tourne = true;
  let avant;
  const image = (t) => {
    const ecoule = Math.min(0.05, (t - (avant ?? t)) / 1000) / VITESSE;
    avant = t;
    const c = $("centre").getBoundingClientRect();
    const bords = {
      gauche: c.left, droite: c.right, sol: Math.min(c.bottom, innerHeight - 6),
      cibles: partie.joueurs.map((_, i) => ({ jetons: sommet(i, "jetons"), or: sommet(i, "or") })),
    };
    const pas = Math.min(600, Math.ceil(ecoule * 240));
    let bouge = false;
    for (let n = 0; n < pas; n++) {
      avancer(ecoule / pas, bords);
      bouge = tasser(ecoule / pas);
    }

    for (let n = pieces.length - 1; n >= 0; n--) {
      const p = pieces[n];
      if (p.arrivee) {
        pieces.splice(n, 1);
        enVol[p.i][p.type]--;
        grossir(p.i, p.type);
      } else if (!p.gagne && p.y > innerHeight + 40) pieces.splice(n, 1);
    }

    const g = toile.getContext("2d");
    const net = devicePixelRatio || 1;
    toile.width = innerWidth * net;
    toile.height = innerHeight * net;
    g.scale(net, net);
    for (const p of pieces) if (p.age >= 0) dessinerPiece(g, p);
    dessinerPiles();
    if (pieces.length || bouge || !pas) requestAnimationFrame(image);
    else tourne = false;
  };
  requestAnimationFrame(image);
}
