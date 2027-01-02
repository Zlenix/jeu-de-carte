// Tous les dessins, en SVG : gros traits et couleurs vives.

const ENCRE = "#2b1b2e";
const PEAU = "#ffc79a";
const ACIER = "#dbe5f0", FER = "#a5aec4", SOMBRE = "#77809a", BOIS = "#b9783f", BOIS2 = "#8a5a35", OR_ = "#ffd84a", OR2 = "#c9962b", CUIR = "#a8703e", ROUGE = "#e5484d", OS = "#fff3d6";

// Une forme, un reflet, un simple trait, une pièce ronde.
const f = (d, c, plus = "") => `<path d="${d}" fill="${c}" ${plus}/>`;
const l = (d, force = 0.4) => `<path d="${d}" fill="#fff" opacity="${force}" stroke="none"/>`;
const t_ = (d, e = 2, c = ENCRE) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${e * 1.35}"/>`;
const rond = (x, y, r, c, plus = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${plus}/>`;
const tige = (d, e, c) => t_(d, (e + 7) / 1.35) + t_(d, e / 1.35 + 0.4, c); // un trait épais avec son contour

// ---------- Les visiteurs ----------
const buste = (c) => f("M8 118q3-25 33-31h38q30 6 33 31z", c);
const visage = (peau = PEAU, sourcils = "#8d4e25") =>
  f("M49 78v14q11 9 22 0V78z", peau) +
  f("M38 48Q38 28 60 28t22 20l-2 19Q74 85 60 88 46 85 40 67z", peau) +
  t_("M43 51q6-4 12-1M65 50q6-3 12 1", 3, sourcils) +
  f("M44 57q5-4 11 0-5 3.5-11 0zM65 57q6-4 11 0-6 3.5-11 0z", "#fcf7ed", 'stroke-width="1.8"') + rond(50, 56.8, 2.1, ENCRE, 'stroke="none"') + rond(70, 56.8, 2.1, ENCRE, 'stroke="none"') +
  t_("M60 56l-3 12q3 2.5 6 .5", 1.8) + t_("M53 77q7 1.5 14 0", 2);

const DESSINS = {
  // ---------- Armes ----------
  fronde: tige("M36 116Q44 84 30 60M36 116Q66 92 88 58", 4, CUIR) + f("M20 46q36 38 78 4-6 30-38 32-32-4-40-36z", "#d07128") + f("M40 34q8-16 26-13t16 20-24 20-18-27z", FER) + l("M46 34q5-8 13-8-4 6-10 12z"),
  fourche: f("M56 50h8v68h-8z", BOIS) + f("M34 4l5 4v32q2 10 17 11V6l4-4 4 4v45q15-1 17-11V8l5-4v38q-2 20-26 20T34 42z", FER),
  masse: f("M55 54h10v62H55z", BOIS) + t_("M55 92h10M55 99h10M55 106h10", 2) + f("M52 8L30 22v22l22 14zM68 8l22 14v22L68 58z", FER) + f("M52 8l-10 10v30l10 10zM68 8l10 10v30L68 58z", ACIER) + f("M54 6l6-4 6 4v54H54z", ACIER) + f("M52 60h16v7H52z", SOMBRE),
  faux: f("M82 10l8 4-38 104-9-3z", BOIS) + f("M90 20Q40-2 6 50 40 22 84 38z", ACIER) + f("M80 12l14 5-7 24-13-5z", SOMBRE) + tige("M64 68l14 6", 4, BOIS),
  trident: f("M56 46h8v72h-8z", BOIS) + f("M60 2l8 16-5 2v26h13q7-2 7-10V24l-5-1 9-15 8 15-5 1v14q-2 18-22 18H52q-20 0-22-18V24l-5-1 8-15 9 15-5 1v12q0 8 7 10h13V20l-5-2z", OR_),
  catapulte: f("M10 86h100v11H10z", BOIS) + f("M44 86l16-46 16 46h-9l-7-22-7 22z", BOIS2) + tige("M96 84L32 34", 6, BOIS) + f("M12 26q4 22 28 16l4-10z", BOIS2) + rond(27, 22, 12, FER) + [26, 94].map((x) => rond(x, 102, 13, BOIS) + rond(x, 102, 4, SOMBRE) + t_(`M${x - 11} 102h7M${x + 4} 102h7M${x} 91v7M${x} 106v7`)).join("") + rond(60, 56, 5, SOMBRE),

  // ---------- Armures ----------
  cape: f("M44 14h32q28 34 32 100l-16-5-14 6-18-5-18 5-14-6-16 5q4-66 32-100z", "#473a81") + t_("M44 36q-10 34-12 70M60 40v66M76 36q10 34 12 70", 1.8, "#1d1929") + f("M40 14q20 12 40 0l5 12q-25 16-50 0z", "#6f3ca4") + rond(60, 27, 5, OR_),
  robe: f("M44 12q16 10 32 0l32 42-15 11-13-15 14 60q-34 12-68 0l14-60-13 15-15-11z", "#2b58c4") + t_("M44 12q4 20 16 26 12-6 16-26", 4, OR_) + t_("M60 38v76", 3, OR_) + f("M41 62h38l1 7H40z", CUIR) + f("M55 60h10v11H55z", OR_) + t_("M28 104q32 11 64 0", 3, OR_),
  tonneau: t_("M40 28V6M80 28V6", 6, CUIR) + f("M30 24h60q14 42 0 86H30q-14-44 0-86z", BOIS) + t_("M46 24q-7 43 0 86M60 24v86M74 24q7 43 0 86", 1.8) + f("M27 34h66l3 9H24zM24 90h72l-3 9H27z", FER),

  // ---------- Secondes mains ----------
  trefle: tige("M60 60q2 32 20 52", 4, "#41a434") + [0, 120, 240].map((a) => `<g transform="rotate(${a} 60 56)">${f("M60 56Q28 40 38 18q12-12 22 2 10-14 22-2 10 22-22 38z", "#55bc3f")}${t_("M60 52V28", 1.5, "#38942c")}</g>`).join(""),
  pipe: f("M20 40l40-20 40 20-40 22z", "#fcf2de") + f("M20 40l40 22v48L20 88z", "#ecddba") + f("M100 40L60 62v48l40-22z", "#c8b287") + rond(60, 41, 4.5, ROUGE) + [[32, 58], [48, 92], [40, 75]].map(([x, y]) => rond(x, y, 4, ENCRE)).join("") + [[72, 70], [88, 62], [72, 92], [88, 83]].map(([x, y]) => rond(x, y, 4, ENCRE)).join(""),
  gantelet: f("M38 74L24 56q-2-9 8-9l10 9V18q5-8 11 0V12q6-8 12 0v5q6-7 12 0v8q6-5 10 2v40L80 78z", ACIER) + t_("M42 34h45M42 48h45M53 18v40M65 14v44M77 20v38", 1.8) + f("M38 74h42l10 40H28z", FER) + f("M34 82h50l2 7H32z", OR_),
  torche: f("M53 60h14l-4 58h-6z", BOIS) + f("M46 46h28l-4 18H50z", SOMBRE) + f("M60 2q2 14 14 24 10 14 0 26H46q-12-12 0-28 2 6 6 7 0-16 8-29z", "#f96e22") + f("M60 24q10 12 6 26H53q-6-12 7-26z", "#fac64b", 'stroke="none"') + t_("M48 54h24", 2, FER),
  bouclier: f("M60 6q20 12 42 10 2 64-42 98Q16 80 18 16q22 2 42-10z", FER) + f("M60 15q17 9 34 9 0 52-34 79-34-27-34-79 17 0 34-9z", "#2b58c4") + f("M60 15q17 9 34 9 0 20-5 36H60zM31 60h29v43Q38 86 31 60z", ROUGE) + f("M55 14h10v90l-5 5-5-5zM27 54h66v10H27z", OR_, 'stroke-width="2.8"') + rond(60, 59, 9, ACIER),
  miroir: f("M54 82h12l-2 34h-8z", OR_) + `<ellipse cx="60" cy="46" rx="33" ry="40" fill="${OR_}"/><ellipse cx="60" cy="46" rx="25" ry="32" fill="#b9dbe7"/>` + l("M42 50Q42 28 56 22L46 62z", 0.55) + rond(60, 6, 4, ROUGE),
  potion: f("M50 16h20v26q26 12 26 38 0 32-36 32T24 80q0-26 26-38z", "#e5f1ee") + f("M27 70q33 10 66 0 10 42-33 42T27 70z", ROUGE, 'stroke-width="2.2"') + l("M34 68q3-12 14-18-6 12-7 32-8 0-7-14z", 0.5) + f("M48 5h24v13H48z", BOIS) + t_("M50 26h20", 3, CUIR),
  grimoire: f("M22 12h68q8 0 8 8v82H30q-10 0-10-9V20z", "#733591") + f("M24 92h74v14H30q-10-3-6-14z", OS) + t_("M28 97h70M28 101h70", 1.2, "#b29d74") + f("M22 12h12v80H24q-4 0-4 4V20z", "#612b7f") + t_("M42 22h46v60H42z", 2, OR_) + rond(65, 52, 13, "#612b7f", `stroke="${OR_}"`) + f("M65 42l3 7 7 3-7 3-3 7-3-7-7-3 7-3z", OR_, 'stroke-width="2.1"') + f("M90 46h12v12H90z", OR_),
  coeur: f("M60 108C20 78 8 56 12 36c5-24 36-28 48-6 12-22 43-18 48 6 4 20-8 42-48 72z", ROUGE) + t_("M24 40q2-13 14-16", 4, "#fff"),
  poing: f("M26 56q-4-20 12-22 4-12 18-8 10-8 20 0 14-2 16 12 10 6 6 24-4 30-26 36v14H42V98Q28 86 26 56z", PEAU) + t_("M44 34v18M62 28v22M80 34v18M30 62q24 10 42 0 8-4 4-10-4-4-14 0", 2.6) + f("M40 100h34v12H40z", CUIR),
  videMain: `<path d="M60 10q20 14 40 10 4 58-40 90Q16 78 20 20q20 4 40-10z" fill="none" stroke-dasharray="7 9" opacity=".35"/>`,
  vide: `<path d="M30 16l18 8q12 8 24 0l18-8 18 24-16 14 2 54q-34 12-68 0l2-54-16-14z" fill="none" stroke-dasharray="7 9" opacity=".35"/>`,
};

// ---------- Les armes et armures qui existent en plusieurs versions ----------
const dague = (lame = ACIER, garde = OR_, pommeau = ROUGE) =>
  f("M60 4l12 18-4 42H52l-4-42z", lame) + t_("M60 18v38", 1.6) + f("M34 62q26 8 52 0l2 8q-28 9-56 0z", garde) + f("M54 74h12v26H54z", CUIR) + t_("M54 81l12-4M54 88l12-4M54 95l12-4", 1.8) + rond(60, 107, 7.5, pommeau) + l("M55 105q1-4 5-4-1 3-3 5z");
const epee = (lame = ACIER, garde = OR_, poignee = "#2b58c4") =>
  f("M60 1l10 13v66H50V14z", lame) + t_("M60 16v54", 2) + f("M30 78q30 6 60 0l3 9q-33 7-66 0z", garde) + f("M55 89h10v19H55z", poignee) + t_("M55 95l10-3M55 101l10-3M55 107l10-3", 1.6) + rond(60, 112, 6, garde);
const hache = (lame = ACIER, dos = FER, manche = BOIS) =>
  f("M54 6h10v111H54z", manche) + f("M64 22q16-2 30-16 20 32 0 64-14-14-30-16z", lame) + l("M94 6q20 32 0 64l-6-6q14-26 0-52z", 0.55) + t_("M88 12q14 26 0 52", 1.6) + f("M54 26L30 38l24 12z", dos) + f("M51 20h16v36H51z", dos) + t_("M54 94h10M54 101h10M54 108h10", 2);
const arc = (bois = BOIS, plume = ROUGE, pointe = ACIER) =>
  tige("M36 6Q52 12 74 32 96 60 74 88 52 108 36 114", 6, bois) + t_("M36 6L24 60l12 54", 1.8) + tige("M80 48v24", 8, CUIR) + tige("M20 60h80", 3, "#cb8e4d") + f("M98 50l20 10-20 10 4-10z", pointe) + f("M8 50h13l9 10-9 10H8l8-10z", plume);
const torse = "M32 14l16 8q12 7 24 0l16-8 22 27-18 13 2 54q-34 12-68 0l2-54-18-13z";
const cuir = (c = CUIR, coutures = "M60 28v84M53 46l14 6M67 46l-14 6M53 62l14 6M67 62l-14 6M53 78l14 6M67 78l-14 6") => f(torse, c) + t_("M48 22q12 14 24 0", 3, OS) + t_(coutures, 2, "#f8d392") + f("M27 92h66v9H27z", BOIS2) + f("M53 90h14v13H53z", OR_);
const mailles = (c = FER) =>
  f("M32 14l16 8q12 7 24 0l16-8 22 27-18 13 2 52-8 6-9-6-8 6-9-6-9 6-8-6-9 6-8-6 2-52-18-13z", c) + [34, 44, 54, 64, 74, 84, 94].map((y, n) => t_(`M${n < 2 ? 22 : 30} ${y}${"q3.5 6 7 0".repeat(n < 2 ? 11 : 8)}`, 1.5)).join("") + t_("M48 22q12 14 24 0", 5, CUIR);
const plaques = (c = ACIER) =>
  f("M36 24q24 12 48 0l6 30-4 44q-26 14-52 0l-4-44z", c) + t_("M60 30v44", 2) + t_("M34 74q26 14 52 0M34 86q26 14 52 0", 2) + f("M8 46Q6 16 38 18l4 14-10 22zM112 46q2-30-30-28l-4 14 10 22z", c) + t_("M12 38q8-10 26-10M108 38q-8-10-26-10", 2) + [[20, 42], [100, 42], [40, 66], [80, 66]].map(([x, y]) => rond(x, y, 2.5, OR_, 'stroke-width="2.1"')).join("") + l("M40 36q5 2 9 3l-4 26-8-8z", 0.45);

const goutte = (x, y) => f(`M${x} ${y}q8 11 0 14q-8-3 0-14z`, "#61d02a", 'stroke-width="2.5"');
const flamme = (x, y, e = 1) =>
  `<g transform="translate(${x} ${y}) scale(${e})"><path d="M0-26q3 12 12 18 10 20-12 26-22-6-12-24 2 6 6 6-2-14 6-26z" fill="#f96e22" stroke-width="2.8"/><path d="M0-6q9 12 0 20-9-8 0-20z" fill="#fac64b" stroke="none"/></g>`;
const eclair = (x, y) => f(`M${x} ${y}l-10 16h8l-6 16 18-21h-9l7-11z`, "#fbd551", 'stroke-width="2.5"');
const glacon = (d) => f(d, "#e6f9fe", 'stroke-width="2.5"');
const jeton = (x, y) => rond(x, y, 9, ROUGE, 'stroke-width="2.8"') + rond(x, y, 5.5, "#fff", 'stroke="none"') + rond(x, y, 2.6, ROUGE, 'stroke="none"');
const piece = (x, y, r = 9) => rond(x, y, r, OR_, 'stroke-width="2.8"') + rond(x, y, r * 0.62, "none", `stroke="${OR2}" stroke-width="2.2"`);

Object.assign(DESSINS, {
  dague: dague(),
  epee: epee(),
  lance: tige("M10 114L80 40", 6, BOIS) + f("M70 42Q74 16 114 4q-10 40-36 46z", ACIER) + t_("M80 40L104 14", 1.6) + f("M64 46l10 10-16 30-4-13-14-2z", ROUGE) + tige("M68 46l8 8", 5, OR_),
  arc: arc(),
  fleau: tige("M22 112L36 42", 8, BOIS) + f("M30 38l14 3-2 10-14-3z", SOMBRE) + [[44, 32], [51, 25], [60, 24]].map(([x, y]) => rond(x, y, 5, "none", 'stroke-width="3.6"')).join("") + f("M78 16l6-14 6 14 15-8-3 17 15 5-15 9 6 16-17-3-6 16-8-15-16 5 4-17-14-8 15-8-4-16z", SOMBRE) + rond(82, 36, 21, FER) + l("M68 32q3-9 12-10-5 5-7 12z") + [[76, 44], [90, 34], [80, 28]].map(([x, y]) => f(`M${x - 4} ${y + 3}l4-8 4 8z`, ACIER, 'stroke-width="2.2"')).join(""),
  hache: hache(),
  arbalete: f("M54 26h12v68l6 22H48l6-22z", BOIS) + tige("M8 52Q28 26 60 28 92 26 112 52", 6, FER) + t_("M8 52l52 24 52-24", 1.8) + tige("M60 76V14", 3, "#cb8e4d") + f("M60 0l8 18H52z", ACIER) + f("M52 72h16v8H52z", SOMBRE) + tige("M66 92l10 12", 3, SOMBRE),

  cuir: cuir(),
  mailles: mailles(),
  plaques: plaques(),
  doree: plaques(OR_) + f("M60 46l9 11-9 13-9-13z", ROUGE) + l("M60 46l-9 11h9z"),
  epines: f("M28 22L20 2l18 16M92 22l8-20-18 16M14 42L0 36l16-10M106 42l14-6-16-10M28 66L8 64l20-10M92 66l20-2-20-10M27 92l-19-2 19-10M93 92l19-2-19-10", OS) + cuir("#639144", "M60 28v84M44 42l6 6M76 42l-6 6M44 70l6 6M76 70l-6 6") + [[44, 56], [76, 56], [60, 46], [60, 74]].map(([x, y]) => f(`M${x - 6} ${y + 6}l6-16 6 16z`, OS, 'stroke-width="2.5"')).join(""),
  dragon: f(torse, "#c51520") + [36, 50, 64, 78, 92].map((y, n) => f(`M${n ? 29 : 24} ${y}${"q6 13 12.4 0".repeat(n ? 5 : 6)}`, n % 2 ? "#d61c24" : "#cb1721", 'stroke-width="2.5"')).join("") + f("M34 20L24 0l24 20M86 20l10-20-24 20", OS) + t_("M48 22q12 14 24 0", 4, OR_),

  // Versions élémentaires
  daguePoison: dague("#96d25b", SOMBRE, "#613eb9") + goutte(36, 30) + goutte(86, 20) + goutte(88, 44),
  sarbacane: tige("M14 102L100 18", 9, "#acc24a") + t_("M36 74l9 9M58 52l9 9M80 31l9 9", 3) + tige("M14 102l6-6", 11, BOIS) + goutte(104, 38) + goutte(90, 58) + tige("M62 104l34-16", 2, BOIS) + f("M94 84l14-2-10 10z", ACIER) + f("M62 104l-12-2 4 12z", ROUGE),
  epeeFeu: flamme(36, 44, 1.1) + flamme(84, 40, 1.2) + flamme(80, 66, 0.8) + epee("#fbb870", OR_, ROUGE),
  arcFeu: arc("#c51520", "#f96e22") + flamme(108, 54, 0.9),
  marteauFoudre: f("M54 50h12v66H54z", BOIS) + f("M20 14h80l5 8v28l-5 8H20l-5-8V22z", "#7597c9") + f("M32 14h9v44h-9zM79 14h9v44h-9z", OR_) + t_("M60 22l-7 15h13l-7 15", 3, "#fbd551") + eclair(24, 66) + eclair(102, 66),
  hacheGlace: hache("#b2e8fa", "#6abadf", "#3d76b1") + glacon("M74 54l4 18 6-14zM88 60l4 20 6-16zM34 42l4 14 5-10z"),

  // Armes à passif
  vampire: f("M50 62Q18 34 4 70q12-6 17 5 9-8 29 3zM70 62q32-28 46 8-12-6-17 5-9-8-29 3z", "#4f3b6a") + t_("M46 66Q26 52 12 66M74 66q20-14 34 0", 1.6, "#6d5289") + epee("#dd1e2e", "#594278", "#231a1e") + rond(60, 84, 4.5, "#fa2d38"),
  belier: f("M4 46h76v28H4z", BOIS) + f("M18 44h9v32h-9zM48 44h9v32h-9z", SOMBRE) + f("M72 38q30-10 42 16 4 20-14 28-16 2-28-8z", FER) + tige("M80 42Q62 12 88 10q22 4 14 24-8 8-12-4", 7, OS) + f("M94 52q6-3 9 1-5 3-9-1z", ENCRE) + t_("M108 72q-6 2-10 0", 2) + [22, 64].map((x) => rond(x, 94, 13, BOIS) + rond(x, 94, 4, SOMBRE) + t_(`M${x - 11} 94h7M${x + 4} 94h7M${x} 83v7M${x} 98v7`)).join(""),
  spectral: `<g opacity=".8">${arc("#95d8ec", "#a99be3", "#ecfafd")}</g>` + t_("M14 92q10-10 20 0t20 0M30 104q9-8 18 0t18 0", 3, "#87c8e0"),
  jumelles: `<g transform="rotate(-24 60 110) translate(-6 14) scale(.86)">${dague()}</g><g transform="rotate(24 60 110) translate(23 14) scale(.86)">${dague(ACIER, OR_, "#28a49f")}</g>`,
  maudite: (flamme(36, 40, 1.1) + flamme(84, 42, 1.2) + flamme(38, 66, 0.8)).replaceAll("#f96e22", "#5f31ac").replaceAll("#fac64b", "#ac7ee2") + epee("#634986", FER, "#231a1e") + t_("M60 22v8l-4 4 8 6-8 6 4 6v10", 2, "#bf93f7"),
  desespoir: hache("#d9474d", "#c51520", "#594278") + f("M78 66q-5 9 0 12 6-3 0-12zM94 72q-5 9 0 12 6-3 0-12z", "#c51520", 'stroke-width="2.5"'),
  forgeron: f("M54 48h12v68H54z", BOIS) + f("M18 18h62l24 14v6L80 52H18z", FER) + f("M18 18h14v34H18z", ACIER) + f("M50 16h20v38H50z", SOMBRE) + t_("M94 62l6 8M104 56l8 4M86 66l1 9", 2.6, "#faae2a"),
  baliste: f("M16 102h88v10H16z", BOIS2) + f("M50 58h20l14 46H36z", BOIS) + tige("M8 60Q28 32 60 34 92 32 112 60", 7, BOIS2) + t_("M8 60l52 28 52-28", 1.8) + f("M55 20h10v70H55z", "#cb8e4d") + f("M60 0l12 24H48z", ACIER) + rond(60, 96, 4, SOMBRE),
  grappin: tige("M60 64q-34 12-14 28t-24 24", 5, "#d6a85a") + f("M55 60V34Q32 38 29 16l-9 7Q20 4 34 2q6 20 26 20T86 2q14 2 14 21l-9-7q-3 22-26 18v26z", FER) + rond(60, 64, 6, "none", 'stroke-width="5.6"'),

  // Seconde main, deuxième fournée
  enclume: f("M4 34h24v-8h84v16q-26 4-34 22v14l14 12v14H30V90l14-12V66Q38 50 22 48 6 46 4 34z", SOMBRE) + f("M28 26h84v9H28z", FER) + l("M30 27h60v3H30z", 0.5),
  sablier: f("M34 20h52q0 28-21 40 21 12 21 40H34q0-28 21-40-21-12-21-40z", "#daedef") + f("M40 38h40q-5 12-18 20h-4Q45 50 40 38zM38 100q3-14 22-20 19 6 22 20z", "#f6bb46", 'stroke-width="2.2"') + t_("M60 58v24", 2, "#f6bb46") + l("M40 24h8q0 14 6 24-12-8-14-24z", 0.5) + f("M26 8h68v12H26zM26 100h68v12H26z", BOIS) + t_("M30 20v80M90 20v80", 4, BOIS2),
  orbe: flamme(30, 58, 1) + flamme(90, 58, 1) + flamme(60, 26, 1.1) + rond(60, 62, 32, "#ea3d06") + f("M60 84q-22-8-12-30 4 8 9 8-2-14 8-22 4 12 10 18 6 18-15 26z", "#faa334", 'stroke="none"') + l("M36 56q3-14 16-20-7 9-9 20z", 0.5) + f("M34 96h52l8 18H26z", OR_),
  fiole: f("M48 18h24v26l24 52q4 16-12 16H36q-16 0-12-16l24-52z", "#e5f1ee") + f("M37 70h46l13 28q2 14-12 14H36q-14 0-12-14z", "#80d230", 'stroke-width="2.2"') + l("M50 22h5v24L38 84q-3-4 0-10l12-28z", 0.5) + f("M46 6h28v13H46z", BOIS) + rond(50, 92, 3, "#d1f495", 'stroke="none"') + rond(66, 82, 2.5, "#d1f495", 'stroke="none"') + rond(60, 101, 3.5, "#d1f495", 'stroke="none"'),
  cloche: rond(60, 102, 9, SOMBRE) + t_("M60 16V4", 6, SOMBRE) + f("M60 12q26 2 28 42 0 24 14 40H18q14-16 14-40 2-40 28-42z", OR_) + t_("M28 78h64M33 56h54", 2.4) + l("M42 50q1-20 11-28-4 12-4 30z", 0.45),
  casserole: tige("M84 50l30-18", 7, BOIS) + f("M10 46h78v32q-4 26-39 26T10 78z", SOMBRE) + `<ellipse cx="49" cy="46" rx="39" ry="11" fill="${FER}"/><ellipse cx="49" cy="47" rx="31" ry="7" fill="#49506b" stroke-width="2.2"/>` + l("M18 62q3 20 12 28-4-12-5-26z", 0.25),
  trompette: f("M10 54h58q22-4 38-28v66Q90 70 68 66H10z", OR_) + `<ellipse cx="106" cy="59" rx="7" ry="33" fill="${OR2}"/>` + f("M4 50h8v20H4z", ACIER) + f("M30 64h32v36l-8-6-8 6-8-6-8 6z", ROUGE) + f("M46 70l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1z", OR_, 'stroke-width="2.1"'),
  pelle: f("M55 12h10v54H55z", BOIS) + f("M44 4h32v10H44z", BOIS2) + f("M34 62h52v26q-4 22-26 30-22-8-26-30z", FER) + t_("M60 66v34", 2) + l("M39 67h6v28q-6-6-6-14z"),

  // Armures, deuxième fournée
  givre: plaques("#a4e0f6") + glacon("M14 50l5 20 6-17zM95 52l6 18 5-20zM42 100l5 17 6-14zM66 103l6 14 5-17z"),
  braise: flamme(28, 26, 0.9) + flamme(92, 26, 0.9) + cuir("#a52e1a", "M40 40l10 10-6 12 12 12-6 12M78 38l-8 14 8 10-10 12 6 12").replace("#f8d392", "#fa9038"),
  orage: plaques("#6e8fca") + t_("M62 36l-10 18h14l-10 20", 3, "#fbd551") + eclair(18, 58) + eclair(108, 58),
  champignon: f("M42 52h36l6 54q-24 14-48 0z", OS) + f("M6 56Q12 10 60 10t54 46q-54 18-108 0z", ROUGE) + [[32, 38, 7], [58, 24, 6], [84, 40, 8], [56, 48, 5]].map(([x, y, r]) => rond(x, y, r, OS, 'stroke-width="2.2"')).join("") + t_("M48 66v36M60 68v40M72 66v36", 1.3, "#bca878"),
  os: tige("M59 32Q24 24 22 48M61 32q35-8 37 16M59 54q-31-6-33 18M61 54q31-6 33 18M59 76q-25-4-26 18M61 76q25-4 26 18", 6, OS) + f("M54 12h12v98H54z", OS) + t_("M54 26h12M54 40h12M54 54h12M54 68h12M54 82h12M54 96h12", 1.8) + tige("M34 16q26 10 52 0", 5, OS),
  pyjama: f("M36 14l14 6q10 7 20 0l14-6 26 46-15 9-12-15 3 54H34l3-54-12 15-15-9z", "#7ba4d0") + t_("M46 20v88M74 20v88M36 60v48M84 60v48", 1.5, "#5a86b3") + t_("M60 26v82", 2) + [44, 62, 80, 96].map((y) => rond(60, y, 3, OS, 'stroke-width="2.2"')).join("") + f("M50 20l10 14 10-14 4 10-14 12-14-12z", "#a6c5e3"),
  pieces: cuir("#a35821", "M60 28v20") + [[40, 50], [60, 54], [80, 50], [44, 70], [76, 70], [60, 76], [30, 36], [90, 36]].map(([x, y]) => jeton(x, y)).join(""),
  benie: plaques("#f5f1e6") + t_("M60 42v26M50 50h20", 5, OR_) + `<ellipse cx="60" cy="8" rx="24" ry="5.5" fill="none" stroke="${ENCRE}" stroke-width="8.4"/><ellipse cx="60" cy="8" rx="24" ry="5.5" fill="none" stroke="#fbd054" stroke-width="4.2"/>`,

  // Objets à usage unique
  tarte: f("M12 62h96l-14 36q-34 12-68 0z", "#dd832b") + t_("M26 66l8 32M44 68l4 36M62 68v36M78 68l-4 36M94 66l-8 32", 1.6) + `<ellipse cx="60" cy="58" rx="54" ry="20" fill="#f7a53b"/><ellipse cx="60" cy="56" rx="44" ry="14" fill="#f34a07" stroke-width="2.5"/>` + t_("M24 48l60 20M44 43l52 17M20 60l44 10M96 48L36 68M76 43L24 60M100 57l-44 13", 4, "#fab54f"),
  colle: f("M28 44h64v58q0 12-32 12T28 102z", "#dacaa6") + f("M28 60h64v28H28z", "#b5964c") + t_("M38 70h44M38 78h32", 2) + f("M24 32h72v14H24z", BOIS) + tige("M68 32L82 4", 5, BOIS2) + f("M82 46q0 22 6 22t6-12V46z", "#f6e299"),
  bombe: rond(56, 72, 40, "#4e4e6f") + l("M28 62q4-18 20-22-10 10-12 24z", 0.28) + f("M76 28l16 16-10 9-15-15z", SOMBRE) + tige("M86 34q6-20 20-14", 2.5, "#d6a85a") + f("M108 4l3 9 9 2-8 6 1 9-7-5-8 4 3-9-6-7h9z", "#faaa36", 'stroke-width="2.5"'),
  piment: f("M36 30q-10 84 72 78Q72 92 76 40 56 18 36 30z", ROUGE) + l("M42 40q-4 30 12 48-4-26-3-46z", 0.3) + f("M30 34q8-18 26-12 18-4 24 16-10 2-14-4-6 8-12 2-8 8-24-2z", "#50b039") + tige("M56 22q-4-10 6-17", 4, "#50b039"),
  patte: f("M44 20h32l2 46q16 8 14 28-2 20-32 20T28 94q-2-20 14-28z", "#cf9455") + t_("M46 112q-2-10 2-18M60 114V94M74 112q2-10-2-18", 2.4) + f("M40 8h40v16H40z", OR_) + rond(60, 3, 4, "none", 'stroke-width="4.2"') + t_("M50 40l4 6M64 36l3 6M54 60l4 6", 1.6, "#b6712d"),
  cafe: tige("M84 54q24-4 24 16T82 88", 5, "#b5a382") + f("M18 42h68v44q-2 22-34 22T18 86z", "#cbb997") + `<ellipse cx="52" cy="42" rx="34" ry="10" fill="#dfcfb2"/><ellipse cx="52" cy="43" rx="27" ry="6.5" fill="#8a4216" stroke-width="2.2"/>` + t_("M40 26q-7-8 0-18M58 24q-7-8 0-18", 3, "#a9a5ad"),
  bulle: `<circle cx="60" cy="60" r="48" fill="#b5e5f7" fill-opacity=".55"/>` + `<path d="M24 50q6-22 28-30" fill="none" stroke="#fff" stroke-width="8.4"/><path d="M96 74q-8 18-26 24" fill="none" stroke="#d8a7e1" stroke-width="5.6"/>` + f("M60 36q11 7 22 6 1 30-22 46-23-16-22-46 11 1 22-6z", "#edf9fd", 'stroke-width="2.8" opacity=".8"'),
  savon: f("M12 62l24-16h72v34L86 98H12z", "#dec887") + f("M12 62h74v36H12z", "#eddba2") + t_("M24 72h50v16H24z", 1.8, "#bba25a") + t_("M86 62l22-16", 2) + [[30, 32, 11], [54, 22, 14], [80, 30, 9], [94, 16, 6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e2f3f9" fill-opacity=".8" stroke-width="2.8"/>` + l(`M${x - r * 0.6} ${y}q0-${r * 0.6} ${r * 0.6}-${r * 0.6}l-1 3z`, 0.9)).join(""),
  neige: rond(60, 62, 44, "#eef7fc") + t_("M36 46q6-4 12 0M56 76q7-4 14 0M70 42q5-3 10 0M34 72q5-3 9 0", 2, "#a6cee3") + t_("M14 20v12M8 26h12M106 10v12M100 16h12M12 100v10M7 105h10", 2, "#88bcd8"),
  oeuf: f("M60 8q38 32 38 66 0 38-38 38T22 74Q22 40 60 8z", "#e3db9b") + [[42, 62, 5], [74, 84, 7], [50, 92, 5], [66, 48, 4]].map(([x, y, r]) => rond(x, y, r, "#a3b944", 'stroke="none"')).join("") + t_("M58 10l-6 14 10 8-6 12 8 8", 2.2) + t_("M100 34q8-8 2-18M20 34q-8-8-2-18", 2.4, "#9acc38"),
  parchemin: f("M28 20h64v80H28z", "#f8e09e") + f("M16 10h88q6 9 0 18H16q-6-9 0-18zM16 92h88q6 9 0 18H16q-6-9 0-18z", "#e3be65") + t_("M38 40h44M38 50h44M38 60h36M38 70h42", 2, "#aa732d") + rond(76, 84, 8, ROUGE, 'stroke-width="2.8"') + t_("M76 80v8M72 84h8", 1.5),
  banane: f("M84 10q24 52-12 84-28 20-58 6 2-10 12-10 50-4 44-76z", "#faca33") + t_("M78 16q8 62-50 80", 2, "#dea206") + f("M70 14l4-12 10 2v10q-8 6-14 0z", BOIS2) + f("M14 100q-4-8 4-10l6 1-3 11z", BOIS2),
});

// Les visiteurs, et ce qu'ils vendent.
Object.assign(DESSINS, {
  "v-marchand": buste("#2e9789") + f("M42 88l18 30 18-30-8-4H50z", OS) + f("M28 90l12-4 14 32H38zM92 90l-12-4-14 32h16z", "#d06d17") + visage(PEAU, "#8d4e25") + f("M42 70q8 2 18-2 10 4 18 2-3 20-18 25-15-5-18-25z", "#8d4e25") + t_("M54 79q6 1.5 12 0", 2, "#d27f4d") +
    f("M32 44Q28 14 62 14q32 2 26 30-28-12-56 0z", "#6f3ca4") + t_("M33 42q27-12 54 0", 4, OR_) + f("M80 22Q88 2 106 4q0 16-22 24z", OS) + piece(60, 106, 7),
  "v-forgeron": f("M4 118q4-28 36-32h40q32 4 36 32z", "#e49053") + f("M36 86h10v12h28V86h10v32H36z", CUIR) + visage("#e49053", "#2b211f") + f("M40 62q-2 34 20 40 22-6 20-40-6 9-12 8-8-5-16 0-6 1-12-8z", "#64433b") + t_("M54 79q6-1.5 12 0", 2, "#e49053") + f("M38 46q-2-20 22-20t22 20q-8-9-22-9t-22 9z", "#64433b") +
    tige("M102 118V60", 6, BOIS) + f("M84 42h34v22H84z", FER),
  "v-brocanteur": f("M6 110V54q0-18 18-18h72q18 0 18 18v56z", "#ac742d") + tige("M14 38L8 8M104 38l6-28", 4, BOIS) + f("M2 10l6-10 6 10zM100 12h18V4h-18z", FER) + rond(104, 62, 8, OR_) + buste("#70914f") + visage(PEAU, "#978970") + f("M42 68q2 22 18 26 16-4 18-26-5 6-11 5-7-3-14 0-6 1-11-5z", "#a99d88") + t_("M54 78q6 1.5 12 0", 2) + f("M34 44q0-28 26-28t26 28z", "#846a53") + f("M24 46q36-12 72 0-36 9-72 0z", "#93765c"),
  "v-epiciere": buste(ROUGE) + f("M42 88h36l6 30H36z", OS) + f("M30 90Q24 16 60 14t30 76q-8 6-14 2V50H44v42q-6 4-14-2z", "#ef9d26") + visage("#f5ac77", "#8d8782") + t_("M40 47q20-20 40 0", 5, "#b2a496") + t_("M46 68q2 4 4 5M74 68q-2 4-4 5", 1.3, "#c98152") +
    f("M98 118l-8-28q10-7 16 1z", "#f96e19") + t_("M96 88l-5-14M98 88l3-16M100 89l9-11", 3.4, "#50b039"),
  "v-voyante": buste("#4931ac") + f("M36 42q-14 32-2 52h52q12-20-2-52z", "#221b26") + visage("#da874f", "#221b26") + f("M32 44Q30 12 60 12t28 32q-28-16-56 0z", "#bb255f") + t_("M34 41q26-15 52 0", 3.4, OR_) + f("M60 20l6 8-6 9-6-9z", "#2bcbb9") + rond(38, 78, 3.5, OR_, 'stroke-width="2.1"') + rond(82, 78, 3.5, OR_, 'stroke-width="2.1"') +
    f("M44 112h32l6 7H38z", BOIS2) + rond(60, 100, 15, "#a5d8eb") + l("M49 98q1-7 8-9-4 4-5 10z", 0.8) + t_("M54 104q5-6 9-1t6-3", 1.6, "#598dbc"),
  pomme: f("M60 34Q40 20 24 38 10 64 32 96q14 16 28 8 14 8 28-8 22-32 8-58-16-18-36-4z", ROUGE) + l("M30 50q4-12 14-14-6 8-8 20z", 0.4) + tige("M60 36q0-16 7-24", 4, BOIS) + f("M68 20q18-14 32 0-16 12-32 0z", "#5ebd3c") + t_("M70 20h22", 1.4),
  soupe: f("M12 54h96q-2 48-48 50Q14 102 12 54z", BOIS) + t_("M18 74q42 16 84 0", 1.8) + `<ellipse cx="60" cy="54" rx="48" ry="14" fill="#d18641"/><ellipse cx="60" cy="55" rx="40" ry="10" fill="#f79925" stroke-width="2.2"/>` + rond(42, 55, 4, "#f34a07", 'stroke-width="2"') + rond(58, 59, 4, "#5ebd3c", 'stroke-width="2"') + tige("M78 54l26-36", 4, "#cb8e4d") + t_("M40 34q-7-8 0-18M60 32q-7-8 0-18", 3, "#a9a5ad"),
  gigot: tige("M82 82l20 20", 7, OS) + rond(107, 98, 7.5, OS) + rond(98, 107, 7.5, OS) + f("M12 52Q12 12 52 12q44 4 44 48-2 32-34 34-46-2-50-42z", "#de570d") + l("M22 48q3-22 24-26-14 10-15 28z", 0.3) + t_("M44 38l16 16M36 50l16 16M58 32l14 14", 2.4, "#b23f05"),
  mire: rond(60, 56, 46, "#efd595") + rond(60, 56, 34, ROUGE) + rond(60, 56, 22, "#f8e4b2") + rond(60, 56, 10, ROUGE) + t_("M28 94l-10 24M92 94l10 24", 5, BOIS2) + tige("M62 54l36-34", 3, BOIS) + f("M94 24l4-14 12-8-2 12-8 10z", OS),
  meule: tige("M24 116l18-52M96 116L78 64", 6, BOIS) + rond(60, 66, 36, "#a39f9c") + rond(60, 66, 27, "none", 'stroke-width="2.1" stroke="#76716f"') + rond(60, 66, 6, SOMBRE) + f("M4 26l72-14 10 8-78 18z", ACIER) + tige("M4 32l-2 0", 8, CUIR) + t_("M86 28l14 2M84 34l14 9M78 36l8 13", 2.4, "#faae2a"),
});

const dessin = (id) =>
  `<svg viewBox="0 0 120 120" aria-hidden="true" stroke="${ENCRE}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${DESSINS[id]}</svg>`;
