// Jetons et pièces qui tombent, rebondissent et se cognent, puis rentrent dans le compteur du joueur.
// Juste pour l'œil : les vrais nombres sont dans la partie, le compteur les rattrape à l'arrivée.
// Unités : pixels et secondes.
const CHUTE = { gravite: 1900, rebond: 0.55, frottement: 0.86, rayon: 15, sol: 1.45 /* secondes avant de rentrer */ };

const pieces = [];
const enVol = [{ jetons: 0, or: 0 }, { jetons: 0, or: 0 }]; // gagnés mais pas encore arrivés
const toile = document.createElement("canvas");
toile.id = "pluie";
toile.setAttribute("aria-hidden", "true");
document.body.append(toile);

const milieu = (el) => {
  const r = el.getBoundingClientRect();
  return [r.left + r.width / 2, r.top + r.height / 2];
};
const compteur = (i, type) => $("bourse" + i).children[type === "jetons" ? 0 : 1];

function afficherBourse(i) {
  const j = partie.joueurs[i];
  const vu = (type) => Math.max(0, j[type] - enVol[i][type]);
  $("bourse" + i).innerHTML =
    `<span title="Jetons de concentration : un raté en donne 1, ${PRIX_DE} déplacent le dé de 1">🎯 ${vu("jetons")}/${JETONS_MAX}</span>` +
    `<span title="Or : jeter ou vendre des cartes en rapporte, ${OR.pioche} paient une pioche en plus">💰 ${vu("or")}</span>`;
}

// n jetons gagnés (ils vont vers le compteur) ou dépensés (n négatif : ils en tombent).
function lancerPieces(i, type, n, [x, y]) {
  if (calme.matches) return grossir(i, type);
  const gagne = n > 0;
  if (!gagne) [x, y] = milieu(compteur(i, type));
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
  if (pieces.length) demarrer();
}

function grossir(i, type) {
  afficherBourse(i);
  compteur(i, type).classList.add("gagne");
}

function viderPieces() {
  pieces.length = 0;
  for (const c of enVol) c.jetons = c.or = 0;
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
  const R = CHUTE.rayon;
  const rond = (r, fond, trait) => {
    g.beginPath();
    g.arc(0, 0, r, 0, 2 * Math.PI);
    g.fillStyle = fond;
    g.fill();
    if (!trait) return;
    g.lineWidth = trait;
    g.strokeStyle = "#2b1b2e";
    g.stroke();
  };
  g.save();
  g.translate(p.x, p.y);
  g.rotate(p.angle);
  g.scale(1, Math.max(0.18, Math.abs(Math.cos(p.bascule))));
  if (p.type === "jetons") {
    rond(R, "#e5484d", 3);
    rond(R * 0.62, "#fff");
    rond(R * 0.3, "#e5484d");
  } else {
    rond(R, "#ffd84a", 3);
    rond(R * 0.64, "#f0b429");
    g.fillStyle = "#ffef9e";
    g.fillRect(-2, -6, 4, 12);
  }
  g.restore();
}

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
      cibles: [0, 1].map((i) => ({ jetons: milieu(compteur(i, "jetons")), or: milieu(compteur(i, "or")) })),
    };
    const pas = Math.min(600, Math.ceil(ecoule * 240));
    for (let n = 0; n < pas; n++) avancer(ecoule / pas, bords);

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
    if (pieces.length) requestAnimationFrame(image);
    else tourne = false;
  };
  requestAnimationFrame(image);
}
