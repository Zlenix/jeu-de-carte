// Effets visuels : les dessins sortent de leur carte pour taper, les objets volent, ça explose, ça se casse.
// Juste pour l'œil : rien ici ne change la partie. Tout est posé sur la page avec la classe « vfx ».
const duree = (ms) => ms * VITESSE * allure;
const pos = (x, y, tour = 0, taille = 1) => `translate(${x}px, ${y}px) rotate(${tour}deg) scale(${taille})`;
const auHasard = (liste) => liste[Math.floor(Math.random() * liste.length)];

function poser(html, x, y, classe = "") {
  const el = document.createElement("div");
  el.className = "vfx " + classe;
  el.innerHTML = html;
  el.style.left = x + "px";
  el.style.top = y + "px";
  document.body.append(el);
  return el;
}
const viderEffets = () => document.querySelectorAll(".vfx").forEach((el) => el.remove());

function bouger(el, images, ms, options = {}) {
  return el.animate(images.map((i) => (typeof i === "string" ? { transform: i } : i)), { duration: Math.max(1, duree(ms)), easing: "ease-in-out", fill: "forwards", ...options });
}

// Des petits morceaux qui giclent. motif : des emojis, ou des couleurs pour des éclats.
function gicler([x, y], motif, { nombre = 12, force = 120, monte = 40, taille = 22, ms = 750 } = {}) {
  if (calme.matches) return;
  for (let n = 0; n < nombre; n++) {
    const m = auHasard(motif);
    const eclat = m.startsWith("#");
    const el = poser(eclat ? "" : m, x, y, eclat ? "eclat" : "");
    if (eclat) el.style.background = m;
    const t = taille * (0.6 + Math.random() * 0.8);
    el.style.fontSize = t + "px";
    if (eclat) el.style.width = el.style.height = t + "px";
    const a = (2 * Math.PI * (n + Math.random())) / nombre;
    const d = force * (0.4 + Math.random() * 0.7);
    const [dx, dy] = [Math.cos(a) * d - t / 2, Math.sin(a) * d * 0.8 - monte - t / 2];
    bouger(el, [{ transform: pos(-t / 2, -t / 2, 0, 0.3), opacity: 1 }, { transform: pos(dx, dy, 200 * (Math.random() - 0.5), 1), opacity: 1, offset: 0.55 }, { transform: pos(dx * 1.15, dy + 70, 500 * (Math.random() - 0.5), 0.7), opacity: 0 }], ms, { easing: "ease-out" }).onfinish = () => el.remove();
  }
}

// L'étoile de BD avec un bruit rigolo dedans.
function bruitage([x, y], mot, couleur = "#ffd84a") {
  if (calme.matches) return;
  const pointes = Array.from({ length: 24 }, (_, n) => {
    const a = (n * Math.PI) / 12;
    const r = n % 2 ? 62 : 92 + (n % 3) * 6;
    return `${(Math.cos(a) * r * 1.25).toFixed(0)},${(Math.sin(a) * r * 0.8).toFixed(0)}`;
  }).join(" ");
  const el = poser(`<svg viewBox="-135 -90 270 180"><polygon points="${pointes}" fill="${couleur}" stroke="#2b1b2e" stroke-width="6" stroke-linejoin="round"/><text text-anchor="middle" y="13" font-size="38">${mot}</text></svg>`, x, y, "bruit");
  const t = Math.random() * 16 - 8;
  bouger(el, [{ transform: pos(-85, -57, t - 25, 0.2) }, { transform: pos(-85, -57, t, 1.15), offset: 0.2 }, { transform: pos(-85, -57, t, 1), offset: 0.75 }, { transform: pos(-85, -57, t, 1.1), opacity: 0 }], 850).onfinish = () => el.remove();
}

function trembler(force) {
  if (calme.matches) return;
  const main = document.querySelector("main");
  const pas = [1, -1, 0.7, -0.7, 0.4, -0.3].map((k) => `translate(${k * force}px, ${-k * force * 0.6}px)`);
  main.animate([{ transform: "none" }, ...pas.map((transform) => ({ transform })), { transform: "none" }], { duration: Math.max(1, duree(380)) });
}

const carteDuCamp = (k, n) => $("camp" + k).children[n];

// ---------- Les attaques ----------

const FLECHE = `<svg viewBox="0 0 90 24"><path d="M4 12h64" stroke="#8a5a33" stroke-width="6" stroke-linecap="round"/><path d="M64 2l24 10-24 10z" fill="#c9d3dc" stroke="#2b1b2e" stroke-width="4" stroke-linejoin="round"/><path d="M4 4l12 8-12 8M14 4l12 8-12 8" fill="none" stroke="#e5484d" stroke-width="4"/></svg>`;
const caillou = (c) => `<svg viewBox="0 0 50 50"><path d="M8 30C4 14 18 4 30 7s18 16 12 28-28 12-34-5z" fill="${c}" stroke="#2b1b2e" stroke-width="5"/></svg>`;
// Les armes à distance : ce qu'elles tirent, et sa largeur.
const TIRS = {
  arc: [FLECHE, 70], arbalete: [FLECHE, 84], baliste: [FLECHE, 130], spectral: [FLECHE, 84, "fantome"], arcFeu: [FLECHE, 78, "enflamme"],
  sarbacane: [FLECHE, 42], fronde: [caillou("#a9a9b5"), 30], catapulte: [caillou("#8d8a94"), 62],
};
const BRUITS = { masse: ["BOUM !", "BONG !"], belier: ["BOUM !", "BLAM !"], fleau: ["BONK !"], catapulte: ["BADABOUM !"], baliste: ["TCHAK !"], marteauFoudre: ["ZZZAP !"], forgeron: ["BONG !"], hacheGlace: ["CRRRIC !"], vampire: ["SLURP !"], perso: ["PIF !", "PAF !", "BAFFE !", "BING !"], arme: ["TCHAC !", "SHLAK !", "PAF !", "ZBAM !"] };

// Le dessin quitte sa carte : une copie vole, l'original se cache.
function sortir(k, n) {
  const svg = carteDuCamp(k, n).querySelector("svg");
  const b = svg.getBoundingClientRect();
  const el = poser("", b.left, b.top, "acteur");
  el.append(svg.cloneNode(true));
  el.style.width = b.width + "px";
  el.style.height = b.height + "px";
  svg.style.visibility = "hidden";
  return { el, k, n, x: b.left + b.width / 2, y: b.top + b.height / 2 };
}

// Il rentre dans sa carte (qui a pu être redessinée entre-temps). Ne bloque pas la partie.
function rentrer(acteur, depuis) {
  const svg = () => carteDuCamp(acteur.k, acteur.n)?.querySelector("svg");
  const cacher = (v) => svg() && (svg().style.visibility = v);
  cacher("hidden");
  bouger(acteur.el, [depuis, pos(0, 0)], 340).onfinish = () => {
    acteur.el.remove();
    cacher("");
  };
}

// L'attaquant k frappe (r : ce qui s'est passé). Renvoie la fonction qui le fait rentrer, à appeler une fois les cartes redessinées.
async function frapper(k, r, cible) {
  const j = partie.joueurs[k];
  const source = r.source ?? (j.arme ? "arme" : "perso");
  const rate = !r.touche && !r.pare;
  if (calme.matches) return () => {};
  const but = r.touche ? carteDuCamp(cible, r.surArmure ? 3 : 0) : carteQuiPare(cible, r.pare);
  const [cx, cy] = milieu(but);
  const a = sortir(k, source === "arme" ? 1 : 0);
  const cote = Math.random() < 0.5 ? -1 : 1;
  const sens = cx >= a.x ? 1 : -1;
  let [dx, dy] = [cx - a.x, cy - a.y];
  if (rate) [dx, dy] = [dx * 0.8 + cote * 70, dy * 0.72]; // il vise à côté
  const tir = source === "arme" && TIRS[j.arme.id];
  let fin;

  if (tir) {
    // L'arme s'avance, recule d'un coup, et le projectile part.
    const [ax, ay] = [dx * 0.12, dy * 0.16];
    fin = pos(ax, ay, 0, 1.7);
    bouger(a.el, [pos(0, 0), pos(ax * 1.3, ay * 1.3, -10 * sens, 1.8), fin], 300);
    await attendre(260);
    const [image, l, classe = ""] = tir;
    const p = poser(image, a.x + ax, a.y + ay, "tir " + classe);
    p.style.width = l + "px";
    const rond = image !== FLECHE;
    const [tx, ty] = [dx - ax, dy - ay];
    const angle = rond ? 0 : (Math.atan2(ty, tx) * 180) / Math.PI;
    const c = `translate(-50%, -50%) `;
    const haut = rond ? -90 : 0; // un caillou monte puis retombe
    bouger(p, [c + pos(0, 0, angle, 0.6), c + pos(tx / 2, ty / 2 + haut, angle + (rond ? 260 : 0), 1.2), c + pos(tx, ty, angle + (rond ? 520 : 0), 1)], 280, { easing: "linear" });
    await attendre(280);
    if (rate) bouger(p, [c + pos(tx, ty, angle), { transform: c + pos(tx * 1.25, ty * 1.25 + 40, angle + 200, 0.7), opacity: 0 }], 260).onfinish = () => p.remove();
    else p.remove();
  } else if (source === "arme") {
    // L'arme prend son élan, fonce et donne un grand coup.
    fin = pos(dx * 0.9, dy * 0.88, 75 * sens, 1.8);
    bouger(a.el, [pos(0, 0), { transform: pos(-dx * 0.06, -dy * 0.1, -50 * sens, 1.4), offset: 0.35 }, { transform: pos(dx * 0.85, dy * 0.85, -35 * sens, 1.9), offset: 0.8 }, fin], 560);
    await attendre(550);
  } else {
    // Le bonhomme court en sautillant et saute sur sa cible.
    const pas = [0.2, 0.4, 0.6].flatMap((p, n) => [pos(dx * (p - 0.1), dy * (p - 0.1) - 26, n % 2 ? 12 : -12, 1.3), pos(dx * p, dy * p, n % 2 ? -8 : 8, 1.35)]);
    fin = pos(dx * 0.92, dy * 0.9, 18 * sens, 1.7);
    bouger(a.el, [pos(0, 0), ...pas, pos(dx * 0.8, dy * 0.8 - 46, -25 * sens, 1.8), fin], 620, { easing: "linear" });
    await attendre(610);
  }

  if (rate) {
    // Patatras !
    bruitage([a.x + dx, a.y + dy - 20], auHasard(["RATÉ !", "OUPS !", "FIOU !", "ZUT !"]), "#fff");
    if (!tir) {
      const chute = pos(dx, dy + 24, 100 * cote, 1.4);
      bouger(a.el, [fin, pos(dx, dy - 30, 200 * cote, 1.5), chute], 300);
      gicler([a.x + dx, a.y + dy + 40], ["💨"], { nombre: 4, force: 60, monte: 0 });
      await attendre(480);
      fin = chute;
    } else await attendre(200);
  } else if (r.pare) {
    const immunise = partie.joueurs[cible].garde && r.pare === "Parade";
    bruitage([cx, cy], immunise ? auHasard(["DOING !", "BOING !"]) : "CLONG !", immunise ? "#ffe680" : "#9cc3ea");
    gicler([cx, cy], immunise ? ["✨", "⭐"] : ["✨", "#9cc3ea", "#fff"], { nombre: 9 });
    if (!tir) {
      const rebond = pos(dx * 0.45, dy * 0.45 - 30, -360 * sens, 1.4);
      bouger(a.el, [fin, rebond], 260);
      await attendre(250);
      fin = rebond;
    }
  } else {
    bruitage([cx + cote * 30, cy + 30], auHasard(BRUITS[source === "arme" ? j.arme.id : "perso"] ?? BRUITS[source]));
    gicler([cx, cy], r.surArmure ? ["#9cc3ea", "#c9d3dc", "✨"] : ["⭐", "💥", "#e5484d"], { nombre: 6 + Math.min(12, r.degats) });
    if (r.degats >= 7) trembler(Math.min(16, r.degats));
  }
  return () => rentrer(a, fin);
}

// La carte qui a bloqué le coup, sinon le personnage.
const carteQuiPare = (k, nom) => [...$("camp" + k).children].find((el) => el.querySelector("h3").textContent === nom) ?? carteDuCamp(k, 0);

// ---------- Les objets ----------

const ECLABOUSSURES = {
  bombe: [["🔥", "💥", "#ffb02e", "#e5484d", "#2b1b2e"], "BOUM !", "#ff9b3d"],
  neige: [["❄️", "#fff", "#cfe8ff"], "SPLATCH !", "#dff1ff"],
  oeuf: [["🧪", "#b6d957", "#ffe680"], "BEURK !", "#cdea7a"],
  banane: [["💫", "#ffd84a"], "ZIOUP !"],
  tarte: [["💚", "#ffb870"], "MIAM !", "#ffd0a0"],
  colle: [["#fff", "✨"], "SPLOTCH !", "#fff"],
  savon: [["🫧", "#dff1ff"], "FROTT !", "#dff1ff"],
  bulle: [["🫧"], "BLOP !", "#dff1ff"],
  piment: [["🌶️", "🔥"], "ÇA PIQUE !", "#ff8f6b"],
  cafe: [["☕", "⚡"], "GLOUGLOU !", "#e0b98a"],
  patte: [["🍀", "✨"], "CHANCE !", "#c9f0b0"],
};

// L'objet part du milieu et va sur sa cible : un adversaire, ou celui qui l'utilise.
async function lancerObjet(k, carte, depart) {
  const effet = ECLABOUSSURES[carte.id];
  if (!effet || calme.matches) return;
  const surAutre = SUR_ADVERSAIRE.includes(carte.id);
  const qui = surAutre ? partie.cible : k;
  const n = carte.id === "banane" ? 1 : carte.id === "colle" || (carte.id === "bombe" && partie.joueurs[qui].armure) ? 3 : 0;
  const but = milieu(carteDuCamp(qui, n));
  const [dx, dy] = [but[0] - depart[0], but[1] - depart[1]];
  const el = poser(dessin(carte.id), depart[0] - 45, depart[1] - 45, "acteur objetLance");
  const tours = surAutre ? 540 : 0;
  bouger(el, [pos(0, 0, 0, 0.8), { transform: pos(dx * 0.5, dy * 0.5 - 90, tours / 2, 1.3), offset: 0.5, easing: "ease-in" }, pos(dx, dy, tours, 0.9)], 520, { easing: "ease-out" });
  await attendre(520);
  el.remove();
  bruitage(but, effet[1], effet[2]);
  gicler(but, effet[0], { nombre: carte.id === "bombe" ? 26 : 13, force: carte.id === "bombe" ? 190 : 110 });
  if (carte.id === "bombe") trembler(15);
}

// Un cadeau : la carte vole jusqu'à l'allié.
async function passer(carte, [x, y], [x2, y2]) {
  if (calme.matches) return;
  const el = poser(dessin(carte.id), x - 45, y - 45, "acteur objetLance");
  bouger(el, [pos(0, 0, 0, 0.5), { transform: pos((x2 - x) / 2, (y2 - y) / 2 - 70, 180, 1.3), offset: 0.5 }, pos(x2 - x, y2 - y, 360, 0.8)], 600);
  await attendre(600);
  el.remove();
  gicler([x2, y2], ["🎁", "✨", "💛"], { nombre: 9, force: 70 });
}

// ---------- Ce qui arrive aux cartes ----------

// L'armure vole en morceaux.
const briser = (el) => gicler(milieu(el), ["#9cc3ea", "#7d93a8", "#c9d3dc", "#2b1b2e"], { nombre: 22, force: 150, taille: 20, ms: 950 });
const soigner = (el, metal) => gicler(milieu(el), metal ? ["🔧", "✨"] : ["💚", "✨"], { nombre: 7, force: 60, monte: 60, taille: 18 });

// Le dôme de défense et l'aura des effets (feu, poison…), d'après l'état du joueur.
function afficherAuras(k) {
  const j = partie.joueurs[k];
  const zone = camp(k);
  zone.classList.toggle("garde", !!j.garde && !j.parade);
  zone.classList.toggle("immunise", !!j.parade);
  zone.classList.toggle("bulle", !!j.bulle);
  for (const e in EFFETS) carteDuCamp(k, 0).classList.toggle("e-" + e, !!j.effets[e] && enVie(j));
}
