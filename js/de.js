// Le dé : un vrai cube rigide simulé (gravité, rebonds, frottements, rotation).
// Le résultat est la face du dessus quand il s'arrête. Rien n'est tiré à l'avance.
// Unités : 1 = le côté du dé. x = droite, y = fond du plateau, z = haut.

const DE = {
  gravite: 25,
  rebond: 0.42, // 0 = pâte à modeler, 1 = balle rebondissante
  rebondMur: 0.8, // pareil, contre les bords du plateau
  frottement: 0.5, // plus il accroche, plus il roule au lieu de glisser
  force: 18, // vitesse du lancer
  rotation: 8, // part de hasard dans la rotation de départ
  largeur: 5.2,
  profondeur: 4,
};

const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unite = (a) => a.map((v) => v / Math.hypot(...a));

// Chaque face : sa valeur, sa normale, et deux axes pour dessiner les points.
const FACES = [
  { v: 1, n: [0, 0, 1], a: [1, 0, 0], b: [0, 1, 0] },
  { v: 6, n: [0, 0, -1], a: [0, 1, 0], b: [1, 0, 0] },
  { v: 2, n: [1, 0, 0], a: [0, 1, 0], b: [0, 0, 1] },
  { v: 5, n: [-1, 0, 0], a: [0, 0, 1], b: [0, 1, 0] },
  { v: 3, n: [0, 1, 0], a: [0, 0, 1], b: [1, 0, 0] },
  { v: 4, n: [0, -1, 0], a: [1, 0, 0], b: [0, 0, 1] },
];
const COINS = [-0.5, 0.5].flatMap((x) => [-0.5, 0.5].flatMap((y) => [-0.5, 0.5].map((z) => [x, y, z])));
const MURS = [
  { n: [0, 0, 1], d: 0, mu: DE.frottement, t: [1, 0, 0], s: [0, 1, 0] },
  { n: [1, 0, 0], d: -DE.largeur / 2, mu: 0.05, t: [0, 1, 0], s: [0, 0, 1] },
  { n: [-1, 0, 0], d: -DE.largeur / 2, mu: 0.05, t: [0, 1, 0], s: [0, 0, 1] },
  { n: [0, 1, 0], d: -DE.profondeur / 2, mu: 0.05, t: [1, 0, 0], s: [0, 0, 1] },
  { n: [0, -1, 0], d: -DE.profondeur / 2, mu: 0.05, t: [1, 0, 0], s: [0, 0, 1] },
];

// Rotation d'un vecteur par le quaternion q = [w, x, y, z].
function tourner(q, v) {
  const u = [q[1], q[2], q[3]];
  const t = cross(u, v).map((c) => 2 * c);
  return add(add(v, t, q[0]), cross(u, t));
}

const INV_INERTIE = 6; // cube plein de masse 1 et de côté 1

function pas(c, dt) {
  c.vit[2] -= DE.gravite * dt;

  const contacts = [];
  for (const coin of COINS) {
    const r = tourner(c.q, coin);
    const p = add(c.pos, r);
    for (const m of MURS) {
      const ecart = dot(p, m.n) - m.d;
      if (ecart > 0) continue;
      const vn = dot(add(c.vit, cross(c.rot, r)), m.n);
      const pousse = Math.min(3, Math.max(0, -ecart - 0.004) * 0.15 / dt);
      contacts.push({ r, m, cible: Math.max(vn < -1.2 ? -vn * (m === MURS[0] ? DE.rebond : DE.rebondMur) : 0, pousse), jn: 0, jt: 0, js: 0 });
    }
  }

  const impulsion = (k, axe, cible, ancien, min, max) => {
    const v = dot(add(c.vit, cross(c.rot, k.r)), axe);
    const bras = cross(k.r, axe);
    const total = Math.min(max, Math.max(min, ancien + (cible - v) / (1 + INV_INERTIE * dot(bras, bras))));
    c.vit = add(c.vit, axe, total - ancien);
    c.rot = add(c.rot, bras, (total - ancien) * INV_INERTIE);
    return total;
  };
  for (let i = 0; i < 10; i++)
    for (const k of contacts) {
      k.jn = impulsion(k, k.m.n, k.cible, k.jn, 0, Infinity);
      const max = k.m.mu * k.jn;
      k.jt = impulsion(k, k.m.t, 0, k.jt, -max, max);
      k.js = impulsion(k, k.m.s, 0, k.js, -max, max);
    }

  c.pos = add(c.pos, c.vit, dt);
  const [w, x, y, z] = c.q;
  const o = c.rot.map((v) => (v * dt) / 2);
  c.q = unite([
    w - o[0] * x - o[1] * y - o[2] * z,
    x + o[0] * w + o[1] * z - o[2] * y,
    y + o[1] * w + o[2] * x - o[0] * z,
    z + o[2] * w + o[0] * y - o[1] * x,
  ]);
}

function faceDessus(q) {
  return FACES.map((f) => ({ v: f.v, h: tourner(q, f.n)[2] })).sort((a, b) => b.h - a.h)[0];
}

// Simule tout le lancer. sens : 1 = depuis le bas (toi), -1 = depuis le haut (le bot).
function simulerLancer(sens = 1) {
  const alea = (a, b) => a + Math.random() * (b - a);
  const gauss = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
  const c = {
    pos: [alea(-1.4, 1.4), -sens * 1.1, 2.2],
    q: unite([gauss(), gauss(), gauss(), gauss()]), // orientation au hasard dans la main
    vit: [alea(-0.5, 0.5) * DE.force, sens * alea(0.6, 1) * DE.force, alea(-2, 3)],
  };
  // Il part en roulant dans le sens du lancer, avec un peu de hasard en plus.
  c.rot = cross([0, 0, 1], c.vit).map((v) => v * 1.6 + alea(-DE.rotation, DE.rotation));
  const images = [];
  let calme = 0;
  for (let n = 0; n < 240 * 20; n++) {
    if (n % 4 === 0) images.push({ pos: c.pos, q: c.q });
    pas(c, 1 / 240);
    calme = Math.hypot(...c.vit) < 0.25 && Math.hypot(...c.rot) < 0.4 ? calme + 1 : 0;
    if (calme < 40) continue;
    const f = faceDessus(c.q);
    if (f.h > 0.99) return { images: [...images, { pos: c.pos, q: c.q }], valeur: f.v };
    // Dé cassé (coincé de travers) : une pichenette et ça repart.
    c.vit = [alea(-3, 3), alea(-3, 3), 7];
    c.rot = [0, 0, 0].map(() => alea(-12, 12));
    calme = 0;
  }
  return simulerLancer(sens);
}

// ---------- Dessin ----------

const CAMERA = [0, -4.2, 11.5];
const AVANT = unite(CAMERA.map((v) => -v));
const HAUT = cross([1, 0, 0], AVANT);
const PLACES = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]] };
PLACES[4] = [[-1, -1], [1, 1], [-1, 1], [1, -1]];
PLACES[5] = [...PLACES[4], [0, 0]];
PLACES[6] = [...PLACES[4], [-1, 0], [1, 0]];

function dessinerDe(canvas, { pos, q }, couleur = "#ffffff") {
  const g = canvas.getContext("2d");
  const { width: W, height: H } = canvas;
  const ecran = (p) => {
    const d = add(p, CAMERA, -1);
    const z = dot(d, AVANT);
    return [W / 2 + (d[0] * W * 1.92) / z, H / 2 - (dot(d, HAUT) * W * 1.92) / z];
  };
  const forme = (points, fond, trait) => {
    g.beginPath();
    points.forEach((p) => g.lineTo(...ecran(p)));
    g.closePath();
    g.fillStyle = fond;
    g.fill();
    if (trait) {
      g.lineWidth = trait;
      g.stroke();
    }
  };
  const cadre = (m) => {
    const x = DE.largeur / 2 + m, y = DE.profondeur / 2 + m;
    return [[-x, -y, 0], [x, -y, 0], [x, y, 0], [-x, y, 0]];
  };
  g.clearRect(0, 0, W, H);
  g.lineJoin = "round";
  g.strokeStyle = "#2b1b2e";
  forme(cadre(0.3), "#a8703e", 8);
  forme(cadre(0), "#7a4fa8", 6);

  const faces = FACES.map((f) => {
    const [n, a, b] = [f.n, f.a, f.b].map((v) => tourner(q, v));
    const centre = add(pos, n, 0.5);
    const point = (i, j) => add(add(centre, a, i), b, j);
    return { v: f.v, n, centre, point, carre: [point(-0.5, -0.5), point(0.5, -0.5), point(0.5, 0.5), point(-0.5, 0.5)] };
  });
  // Ombre portée sur le tapis.
  g.beginPath();
  for (const f of faces.filter((f) => f.n[2] > 0)) {
    f.carre.forEach((p, i) => g[i ? "lineTo" : "moveTo"](...ecran([p[0] + p[2] * 0.25, p[1] - p[2] * 0.1, 0])));
    g.closePath();
  }
  g.fillStyle = "#0005";
  g.fill();

  for (const f of faces) {
    if (dot(f.n, add(CAMERA, f.centre, -1)) <= 0) continue;
    forme(f.carre, couleur, 7);
    g.fillStyle = `rgba(43,27,46,${0.28 * (1 - Math.max(0, f.n[2]))})`;
    g.fill();
    const rayon = f.v === 1 ? 0.17 : 0.1;
    for (const [i, j] of PLACES[f.v]) {
      const rond = Array.from({ length: 16 }, (_, k) => (k * Math.PI) / 8);
      forme(rond.map((t) => f.point(i * 0.26 + rayon * Math.cos(t), j * 0.26 + rayon * Math.sin(t))), f.v === 1 ? "#e5484d" : "#2b1b2e");
    }
  }
}

let animation = 0; // une nouvelle animation annule la précédente
let derniere = { pos: [0, 0, 0.5], q: [1, 0, 0, 0] };

function poserDe(canvas) {
  animation++;
  dessinerDe(canvas, derniere);
}

const colorerDe = (canvas, couleur) => dessinerDe(canvas, derniere, couleur);

// Rejoue le lancer simulé à l'écran, puis renvoie la valeur obtenue.
function lancerDePhysique(canvas, sens, vitesse = 1) {
  const { images, valeur } = simulerLancer(sens);
  const moi = ++animation;
  derniere = images.at(-1);
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) vitesse = 1000;
  return new Promise((fini) => {
    let debut;
    const image = (t) => {
      debut ??= t;
      const n = Math.floor(((t - debut) / 1000) * 60 * vitesse);
      if (moi !== animation) return fini(valeur);
      dessinerDe(canvas, images[Math.min(n, images.length - 1)]);
      if (n >= images.length - 1) fini(valeur);
      else requestAnimationFrame(image);
    };
    requestAnimationFrame(image);
  });
}

if (typeof module !== "undefined") module.exports = { simulerLancer, DE };
