// Tous les dessins, en SVG : gros traits, yeux qui louchent, langues qui pendent.

const oeil = (x, y, r, dx = 0, dy = 0) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + dx}" cy="${y + dy}" r="${r * 0.38}" fill="#2b1b2e" stroke="none"/>`;
const yeux = (x, y, e = 1) => oeil(x - 9 * e, y, 9 * e, 3 * e, 2 * e) + oeil(x + 9 * e, y - 2 * e, 6.5 * e, -2 * e, -1.5 * e);
const langue = (x, y) =>
  `<path d="M${x - 13} ${y}q13 11 26 -2" fill="none"/><path d="M${x} ${y + 5}q-1 13 6 12q6-1 3-14z" fill="#ff7d9c"/>`;
const dents = (x, y) =>
  `<path d="M${x - 14} ${y}h28q-2 15-14 15t-14-15z" fill="#5b1f33"/><path d="M${x - 7} ${y}h7v7h-7zM${x + 3} ${y}h6v5h-6z" fill="#fff" stroke-width="2"/>`;
const PEAU = "#ffc79a";

const DESSINS = {
  mage: `<path d="M28 118q2-34 32-34t32 34z" fill="#7a5cd6"/>
    <ellipse cx="60" cy="66" rx="25" ry="23" fill="${PEAU}"/>
    <path d="M37 72q-3 44 25 43q27-3 22-43q-12 12-24 4q-12 8-23-4z" fill="#f4f1ff"/>
    <path d="M26 50q35-14 70-2L72 34Q80 14 99 17Q70-6 47 30z" fill="#5a3fc0"/>
    <path d="M62 24l3 5 6 0-4 5 2 6-7-3-5 3 1-6-5-4 7-1z" fill="#ffd84a" stroke-width="2"/>
    ${yeux(60, 60)}<path d="M57 66q-9 15 5 15q10-1 2-14z" fill="#ff9f7a"/>`,
  barbare: `<path d="M12 118q2-32 48-32t48 32z" fill="${PEAU}"/><path d="M34 118L74 86l14 4-28 28z" fill="#8a5a35"/>
    <path d="M30 40Q8 70 26 92q10-4 9-20zM90 40q22 30 4 52q-10-4-9-20z" fill="#e8622c"/>
    <rect x="33" y="32" width="54" height="60" rx="20" fill="${PEAU}"/>
    <path d="M31 40q29-24 58 0l-1 9q-28-12-56 0z" fill="#8f98a8"/>
    <path d="M32 38Q10 36 13 12q8 14 24 14zM88 38q22-2 19-26q-8 14-24 14z" fill="#fff3d6"/>
    <path d="M38 48l19 5M82 45l-17 7" stroke-width="6"/>${yeux(60, 61)}${dents(60, 74)}`,
  chevalier: `<path d="M20 118q0-30 40-30t40 30z" fill="#9fb0c4"/>
    <path d="M58 22Q50 0 76 3q20 4 15 20q-10-9-22 1z" fill="#ff5a5f"/>
    <path d="M30 94V48q0-28 30-28t30 28v46q-30 10-60 0z" fill="#c9d5e3"/>
    <rect x="36" y="44" width="48" height="26" rx="10" fill="#3a3350"/>${yeux(60, 57)}
    <path d="M46 80v8M56 81v9M66 81v9M76 80v8"/><path d="M60 70v7"/>`,
  voleur: `<path d="M22 118q4-34 38-34t38 34z" fill="#3f6b52"/>
    <path d="M24 92Q18 22 64 14Q104 24 96 92Q60 108 24 92z" fill="#4f8a68"/>
    <ellipse cx="60" cy="64" rx="26" ry="27" fill="${PEAU}"/>
    <path d="M33 52q27-10 54 0v15q-27 8-54 0z" fill="#2f2740"/>${yeux(60, 59)}
    <path d="M59 66l14 9-13 3z" fill="#ff9f7a"/>${langue(56, 82)}`,
  nain: `<path d="M22 118q2-26 38-26t38 26z" fill="#a8453a"/>
    <ellipse cx="60" cy="62" rx="31" ry="25" fill="${PEAU}"/>
    <path d="M27 66q-9 38 10 40l7 11 9-7 8 9 7-9 10 6 6-12q19-4 9-38q-13 12-26 5q-20 9-40-5z" fill="#f08a2c"/>
    <path d="M27 50q2-34 33-34t33 34q-33-10-66 0z" fill="#8f98a8"/><circle cx="60" cy="15" r="6" fill="#ffd84a"/>
    ${yeux(60, 57)}<ellipse cx="61" cy="71" rx="12" ry="9" fill="#ff8b6b"/><path d="M52 87q9 6 18 0" fill="none"/>`,
  barde: `<path d="M26 118q2-34 34-34t34 34z" fill="#e0559a"/>
    <path d="M36 92l12-8 12 9 12-9 13 8-12 12-13-7-13 7z" fill="#fff"/>
    <path d="M35 40Q22 74 36 82h48q14-10 1-42z" fill="#ffd45e"/>
    <ellipse cx="60" cy="60" rx="23" ry="26" fill="${PEAU}"/>
    <path d="M26 40q12-26 42-22q28 4 27 20q-36-8-69 2z" fill="#35a7a0"/>
    <path d="M80 24Q94-4 110 8Q108 24 86 30z" fill="#ff5a5f"/>${yeux(60, 56)}
    <ellipse cx="61" cy="77" rx="8" ry="9" fill="#5b1f33"/><path d="M12 62v-20l12-4v20" fill="none"/><circle cx="9" cy="63" r="4"/><circle cx="21" cy="59" r="4"/>`,

  necromancien: `<path d="M22 118q4-34 38-34t38 34z" fill="#3a3350"/><path d="M22 96Q14 20 60 10Q106 20 98 96Q60 110 22 96z" fill="#4b4268"/>
    <path d="M35 58q0-28 25-28t25 28q0 14-9 19v14H44V77q-9-5-9-19z" fill="#d9f0c8"/><path d="M52 80v10M60 80v10M68 80v10"/>${yeux(60, 56, 1.1)}<path d="M59 69l4 6h-7z" fill="#2b1b2e"/>`,
  alchimiste: `<path d="M24 118q2-34 36-34t36 34z" fill="#f4f1ff"/><path d="M34 44Q14 30 30 22Q26 6 44 14Q54 0 64 12Q80 2 84 18Q102 18 88 42z" fill="#7cc254"/>
    <ellipse cx="60" cy="60" rx="26" ry="28" fill="${PEAU}"/><path d="M34 54h52" stroke-width="7"/><circle cx="49" cy="55" r="14" fill="#8f98a8"/><circle cx="73" cy="53" r="12" fill="#8f98a8"/>${yeux(61, 55)}${dents(60, 74)}
    <path d="M92 82h12v12l10 18q0 6-6 6H88q-6 0-6-6l10-18z" fill="#c9f0ff"/><path d="M87 104h22l5 9q0 5-6 5H88q-6 0-6-5z" fill="#e0559a"/>`,
  marchande: `<path d="M20 118q2-34 40-34t40 34z" fill="#c9762b"/><path d="M36 48Q18 84 30 100h12L48 60zM84 48Q102 84 90 100H78L72 60z" fill="#6b3f2a"/><ellipse cx="60" cy="62" rx="25" ry="27" fill="#c98b62"/>
    <path d="M28 46Q28 14 60 14t32 32q-32-14-64 0z" fill="#e5484d"/><circle cx="60" cy="13" r="7" fill="#ffd84a"/><circle cx="32" cy="76" r="5" fill="#ffd84a"/><circle cx="88" cy="76" r="5" fill="#ffd84a"/>
    ${yeux(60, 58)}<path d="M46 74q14 14 28-2q-14 4-28 2z" fill="#fff"/><path d="M64 75l5 0-1 4-4 1z" fill="#ffd84a" stroke-width="2"/><circle cx="96" cy="104" r="11" fill="#ffd84a"/><path d="M96 98v12"/>`,
  paysan: `<path d="M22 118q2-32 38-32t38 32z" fill="#5b8fd0"/><path d="M42 88v30M78 88v30" stroke-width="7"/><ellipse cx="60" cy="64" rx="27" ry="28" fill="${PEAU}"/>
    <path d="M8 46q52-20 104 0q-6 10-22 6q-30-8-60 0q-16 4-22-6z" fill="#ffd45e"/><path d="M36 40q0-28 24-28t24 28q-24-8-48 0z" fill="#ffd45e"/><path d="M37 38q23-8 46 0" stroke="#e5484d" stroke-width="6"/>
    ${yeux(60, 60)}${dents(60, 76)}<path d="M72 80q16 4 28-8" fill="none"/><path d="M98 74l8-8 2 10z" fill="#ffd45e"/>`,
  bouffon: `<path d="M24 118q2-32 36-32t36 32z" fill="#7a5cd6"/><path d="M60 86v32h36q-2-32-36-32z" fill="#7cc254"/><ellipse cx="60" cy="66" rx="25" ry="25" fill="#fff"/>
    <path d="M32 56Q34 26 10 30Q22 2 60 34v18q-16-4-28 4z" fill="#e5484d"/><path d="M88 56Q86 26 110 30Q98 2 60 34v18q16-4 28 4z" fill="#ffd84a"/><circle cx="11" cy="34" r="7" fill="#ffd84a"/><circle cx="109" cy="34" r="7" fill="#e5484d"/>
    ${yeux(60, 62)}<circle cx="60" cy="73" r="6" fill="#e5484d"/>${langue(60, 80)}`,

  fronde: `<path d="M34 114Q50 84 56 72L30 16M56 72h10L92 16" fill="none" stroke="#2b1b2e" stroke-width="16"/><path d="M34 114Q50 84 56 72L30 16M58 72h6L92 16" fill="none" stroke="#a8703e" stroke-width="8"/><path d="M30 18Q60 66 92 18" fill="none" stroke="#e5484d" stroke-width="6"/><circle cx="61" cy="44" r="18" fill="#a5aec4"/>${yeux(61, 41, 0.8)}<path d="M54 52q7 5 13-1" fill="none"/>`,
  fourche: `<rect x="54" y="56" width="12" height="60" rx="5" fill="#a8703e"/><path d="M28 6l7 0 3 38h16V4h12v40h16l3-38h7l-2 52q-30 14-60 0z" fill="#a5aec4"/>${yeux(60, 52, 0.85)}<path d="M52 72q8 6 16-1" fill="none"/>`,
  masse: `<rect x="53" y="58" width="14" height="58" rx="6" fill="#8a5a35"/><path d="M60 2l9 10 14-4 2 14 14 5-7 12 7 12-14 5-2 14-14-3-9 9-9-9-14 3-2-14-14-5 7-12-7-12 14-5 2-14 14 4z" fill="#77809a"/><circle cx="60" cy="39" r="24" fill="#a5aec4"/>${yeux(60, 34)}${dents(60, 45)}`,
  faux: `<path d="M84 14l10 4-40 98-11-4z" fill="#a8703e"/><path d="M94 22Q46-10 6 48Q46 22 84 46z" fill="#dbe5f0"/>${yeux(62, 24, 0.75)}${langue(56, 33)}`,
  trident: `<rect x="55" y="60" width="11" height="56" rx="5" fill="#35a7a0"/><path d="M60 2l9 16-4 2v26h13V26l-5-1 11-17 10 17-5 1v22q0 14-14 14H46q-14 0-14-14V26l-5-1 10-17 11 17-5 1v20h12V20l-4-2z" fill="#ffd84a"/>${yeux(60, 54, 0.8)}<path d="M53 65q8 5 14 0" fill="none"/>`,
  catapulte: `<path d="M14 88h92v14H14z" fill="#8a5a35"/><path d="M36 88L58 56l24 32z" fill="#a8703e"/><path d="M92 86L34 32l-8 8 56 52z" fill="#b9783f"/><path d="M10 32q12 24 34 8q-2-14-34-8z" fill="#8a5a35"/><circle cx="26" cy="21" r="15" fill="#a5aec4"/>${yeux(26, 19, 0.7)}<circle cx="30" cy="104" r="12" fill="#c98b4e"/><circle cx="90" cy="104" r="12" fill="#c98b4e"/>${yeux(61, 78, 0.75)}`,

  epines: `<path d="M30 16l4-14 9 18M90 16L86 2l-9 18M14 38L2 30l18-4M106 38l12-8-18-4M29 64L12 60l16-10M91 64l17-4-16-10M29 88l-16 0 15-12M91 88l16 0-15-12" fill="#fff3d6"/><path d="M30 16l18 8q12 8 24 0l18-8 18 24-16 14 2 54q-34 12-68 0l2-54-16-14z" fill="#5b8c4a"/><path d="M52 90l8-14 8 14z" fill="#fff3d6"/>${yeux(60, 48)}<path d="M50 66q10-7 20 1M46 36l12 5M74 34l-12 5" fill="none"/>`,
  dragon: `<path d="M30 16l18 8q12 8 24 0l18-8 20 26-18 12 2 54q-34 14-68 0l2-54-18-12z" fill="#e5484d"/><path d="M34 74q7 9 13 0q7 9 13 0q7 9 13 0q7 9 13 0M34 88q7 9 13 0q7 9 13 0q7 9 13 0q7 9 13 0M36 102q6 7 11 0q7 9 13 0q7 9 13 0q6 7 11 0" fill="none" stroke-width="3"/><path d="M36 20L28 4l18 14M84 20L92 4 74 18" fill="#ffd84a"/>${yeux(60, 44)}${dents(60, 58)}`,
  cape: `<path d="M44 14h32q30 34 32 96l-14-8-12 10-11-10-11 10-11-10-11 10-12-10-14 8q2-62 32-96z" fill="#3a3350"/><path d="M42 14q18 14 36 0l4 12q-22 16-44 0z" fill="#7a4fa8"/><circle cx="60" cy="28" r="6" fill="#ffd84a"/>${yeux(60, 56)}<path d="M50 74q12 6 20-4" stroke="#fff" fill="none"/>`,
  robe: `<path d="M42 12q18 12 36 0l30 40-16 12-10-14 14 62q-36 12-72 0l14-62-10 14-16-12z" fill="#5a7fe0"/><path d="M42 72h36" stroke="#ffd84a" stroke-width="7"/><path d="M42 90l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1zM74 84l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#ffd84a" stroke-width="2"/>${yeux(60, 42)}${langue(60, 56)}`,
  tonneau: `<path d="M38 28V8M82 28V8" stroke-width="7"/><path d="M28 24h64q16 44 0 88H28q-16-44 0-88z" fill="#b9783f"/><path d="M46 25q-7 43 0 86M74 25q7 43 0 86" fill="none" stroke-width="3"/><path d="M25 34h70l3 11H22zM22 91h76l-3 11H25z" fill="#8f98a8"/>${yeux(60, 60)}${dents(60, 72)}`,
  doree: `<path d="M10 40Q12 12 38 18l10 7q12 7 24 0l10-7q26-6 28 22l-18 8 2 44q-34 34-68 0l2-44z" fill="#ffd84a"/><path d="M60 76l9 11-9 12-9-12z" fill="#ff5a5f"/><path d="M20 14v12M14 20h12M104 88v12M98 94h12" stroke="#fff"/>${yeux(60, 48)}<path d="M48 63q12 11 24-1" fill="none"/>`,

  trefle: `<path d="M60 62q4 34 24 50" fill="none" stroke="#2b1b2e" stroke-width="12"/><path d="M60 62q4 34 24 50" fill="none" stroke="#3f8f3a" stroke-width="5"/><path d="M60 54Q30 50 34 26Q42 8 60 26Q78 8 86 26Q90 50 60 54z" fill="#7cc254"/><path d="M58 54Q54 84 30 82Q10 74 28 56Q10 40 30 32Q54 30 58 54zM62 54Q66 84 90 82Q110 74 92 56Q110 40 90 32Q66 30 62 54z" fill="#5fae45"/>${yeux(60, 48)}<path d="M50 64q10 9 20-1" fill="none"/>`,
  pipe: `<path d="M22 40L64 18l38 20-40 24z" fill="#fff"/><path d="M22 40l40 22v48L24 86z" fill="#ffe9e9"/><path d="M102 38L62 62v48l38-26z" fill="#ffc9cb"/><circle cx="50" cy="38" r="4" fill="#e5484d"/><circle cx="74" cy="40" r="4" fill="#e5484d"/><circle cx="82" cy="66" r="4" fill="#e5484d"/><circle cx="82" cy="82" r="4" fill="#e5484d"/>${yeux(42, 70, 0.85)}${langue(42, 86)}`,
  gantelet: `<path d="M36 112l-4-40Q16 60 20 46q8-8 18 6V22q2-9 12-6 3-10 13-7 11-5 14 6 12-2 12 10v48l-6 39z" fill="#c9d5e3"/><path d="M50 18v22M63 12v28M77 18v22" fill="none"/><path d="M32 88h56l-2 13H34z" fill="#ffd84a"/>${yeux(62, 56)}<path d="M50 72q12 9 24-1" fill="none"/>`,
  torche: `<path d="M48 62h24l-6 54H54z" fill="#a8703e"/><path d="M42 54h36v13H42z" fill="#8f98a8"/><path d="M60 2q4 14 18 22 14 18-2 32H42Q24 40 40 22q2 8 8 8 0-18 12-28z" fill="#ff8a3c"/><path d="M60 26q14 14 8 28H50q-6-14 10-28z" fill="#ffd84a" stroke="none"/>${yeux(60, 38, 0.85)}${langue(60, 80)}`,
  bouclier: `<path d="M60 6q20 14 44 10 4 66-44 98Q12 82 16 16q24 4 44-10z" fill="#5b8fd0"/><path d="M60 6q20 14 44 10 4 66-44 98z" fill="#e5484d"/><path d="M60 18q16 9 32 8 0 48-32 72Q28 74 28 26q16 1 32-8z" fill="none" stroke="#ffd84a"/>${yeux(60, 46, 1.15)}${dents(60, 64)}`,
  miroir: `<rect x="53" y="78" width="14" height="38" rx="6" fill="#e0559a"/><ellipse cx="60" cy="46" rx="36" ry="41" fill="#ffd84a"/><ellipse cx="60" cy="46" rx="26" ry="31" fill="#c9f0ff"/><path d="M42 40l12-16M44 54l6-8" stroke="#fff"/>${yeux(62, 44)}<path d="M52 62q10-8 18 1" fill="none"/>`,
  potion: `<path d="M48 14h24v26q26 14 26 40 0 34-38 34T22 80q0-26 26-40z" fill="#eafaff"/><path d="M25 70q17 9 35 0t35 0q8 44-35 44T25 70z" fill="#e5484d"/><rect x="46" y="4" width="28" height="13" rx="4" fill="#a8703e"/><circle cx="42" cy="100" r="4" fill="#ffb3b5"/><circle cx="80" cy="102" r="3" fill="#ffb3b5"/>${yeux(60, 66)}${langue(60, 84)}`,
  grimoire: `<path d="M22 14h68q8 0 8 8v80H30q-12 0-12-10V22z" fill="#7a4fa8"/><path d="M24 92h72v14H30q-8-2-6-14z" fill="#fff6df"/><path d="M34 14v78" fill="none"/><path d="M98 48H84v18h14z" fill="#ffd84a"/><path d="M66 20l3 6 6 1-5 4 1 6-5-3-5 3 1-6-5-4 6-1z" fill="#ffd84a" stroke-width="2"/>${yeux(64, 54)}${dents(62, 68)}`,
  videMain: `<path d="M60 10q20 14 40 10 4 58-40 90Q16 78 20 20q20 4 40-10z" fill="none" stroke-dasharray="7 9" opacity=".35"/>`,

  videArme: `<path d="M60 6q14 24 10 66h22v12H70v28H50V84H28V72h22Q46 30 60 6z" fill="none" stroke-dasharray="7 9" opacity=".35"/>`,
  dague: `<path d="M60 6q17 26 13 58H47Q42 32 60 6z" fill="#dbe5f0"/><rect x="32" y="63" width="56" height="12" rx="6" fill="#ffd84a"/><rect x="51" y="75" width="18" height="30" rx="6" fill="#8a5a35"/><circle cx="60" cy="108" r="8" fill="#ff5a5f"/>${yeux(60, 42, 0.8)}<path d="M53 54q7 5 14 0" fill="none"/>`,
  epee: `<path d="M46 80Q36 40 60 3Q80 26 70 50q-4 14 4 30z" fill="#dbe5f0"/><path d="M24 84q36-14 72 0v9q-36-10-72 0z" fill="#ffd84a"/><rect x="51" y="90" width="18" height="20" rx="5" fill="#7a5cd6"/><circle cx="60" cy="112" r="6" fill="#ffd84a"/>${yeux(59, 38, 0.85)}${langue(59, 54)}`,
  lance: `<path d="M16 110L78 42l8 8-62 67z" fill="#a8703e"/><path d="M68 34Q84 6 113 6q1 30-26 48z" fill="#dbe5f0"/><path d="M64 46l16 16-12 22-4-14-14-2z" fill="#ff5a5f"/>${yeux(91, 30, 0.7)}`,
  arc: `<path d="M34 8Q106 26 94 64T34 112" fill="none" stroke="#2b1b2e" stroke-width="15"/><path d="M34 8Q106 26 94 64T34 112" fill="none" stroke="#b9783f" stroke-width="8"/><path d="M34 8L22 60l12 52" fill="none"/><path d="M22 60h82" stroke-width="6"/><path d="M100 48l18 12-18 12z" fill="#dbe5f0"/><path d="M22 60l-12-10h13l8 10-8 10H10z" fill="#7cc254"/>${yeux(74, 42, 0.8)}`,
  fleau: `<rect x="16" y="48" width="14" height="66" rx="6" fill="#8a5a35" transform="rotate(12 23 80)"/><path d="M30 48Q36 18 62 38" fill="none" stroke-width="6" stroke-dasharray="8 5"/><path d="M76 24l7-16 7 16 17-5-4 17 15 9-15 9 4 17-17-4-8 15-8-15-17 5 5-17-15-9 15-10-5-17z" fill="#77809a"/><circle cx="82" cy="46" r="24" fill="#a5aec4"/>${yeux(82, 42, 0.85)}<path d="M72 57q10 7 20-1" fill="none"/>`,
  hache: `<rect x="53" y="8" width="13" height="108" rx="6" fill="#a8703e"/><path d="M64 20Q88 22 104 6q14 32 0 64Q88 54 64 58z" fill="#dbe5f0"/><path d="M54 24L30 16q-8 22 0 42l24-6z" fill="#a5aec4"/>${yeux(86, 36, 0.85)}${langue(86, 48)}`,
  arbalete: `<path d="M12 46Q60 4 108 46l-8 9Q60 26 20 55z" fill="#8a5a35"/><path d="M14 52l46 32 46-32" fill="none"/><rect x="48" y="28" width="24" height="86" rx="9" fill="#b9783f"/><path d="M60 2l12 18H48z" fill="#dbe5f0"/>${yeux(60, 56, 0.85)}${dents(60, 72)}`,

  cuir: `<path d="M30 16l18 8q12 8 24 0l18-8 18 24-16 14 2 54q-34 12-68 0l2-54-16-14z" fill="#a8703e"/><path d="M60 78v30M52 84l16 6M52 96l16 6" stroke-width="3"/>${yeux(60, 52)}<path d="M50 68q10-5 20 1" fill="none"/>`,
  mailles: `<path d="M30 14l18 8q12 8 24 0l18-8 20 28-18 14 2 54-10-6-8 8-8-8-8 8-8-8-8 8-8-8-10 6 2-54-18-14z" fill="#9aa7bd"/><path d="M34 82q6 6 12 0t12 0 12 0 14 0M34 94q6 6 12 0t12 0 12 0 14 0" fill="none" stroke-width="3"/>${yeux(60, 48)}${langue(60, 63)}`,
  plaques: `<path d="M10 40Q12 12 38 18l10 7q12 7 24 0l10-7q26-6 28 22l-18 8 2 44q-34 34-68 0l2-44z" fill="#d6e0ec"/><path d="M28 86q32 18 64 0" fill="none"/><circle cx="22" cy="32" r="4" fill="#ffd84a"/><circle cx="98" cy="32" r="4" fill="#ffd84a"/>${yeux(60, 48)}${dents(60, 63)}`,
  vide: `<path d="M30 16l18 8q12 8 24 0l18-8 18 24-16 14 2 54q-34 12-68 0l2-54-16-14z" fill="none" stroke-dasharray="7 9" opacity=".35"/>`,
};

// Versions élémentaires : on recolore l'arme de base et on ajoute des détails.
const goutte = (x, y) => `<path d="M${x} ${y}q8 11 0 14q-8-3 0-14z" fill="#9b4fd0" stroke-width="3"/>`;
const flamme = (x, y, e = 1) =>
  `<g transform="translate(${x} ${y}) scale(${e})"><path d="M0-26q3 12 12 18 10 20-12 26-22-6-12-24 2 6 6 6-2-14 6-26z" fill="#ff8a3c"/><path d="M0-6q9 12 0 20-9-8 0-20z" fill="#ffd84a" stroke="none"/></g>`;
const eclair = (x, y) => `<path d="M${x} ${y}l-10 16h8l-6 16 18-21h-9l7-11z" fill="#ffd84a" stroke-width="3"/>`;
Object.assign(DESSINS, {
  daguePoison: DESSINS.dague.replace("#dbe5f0", "#9be06a").replace("#ff5a5f", "#9b4fd0") + goutte(38, 34) + goutte(84, 22) + goutte(86, 44),
  sarbacane: `<path d="M12 96L92 16l12 12-80 80z" fill="#7cc254"/><path d="M36 72l12 12M66 42l12 12" stroke-width="5"/><path d="M8 92l12-4 12 12-4 12z" fill="#b9783f"/>${yeux(60, 60, 0.9)}${langue(66, 74)}${goutte(100, 40)}${goutte(86, 58)}`,
  epeeFeu: flamme(36, 44, 1.1) + flamme(84, 40, 1.2) + flamme(80, 68, 0.8) + DESSINS.epee.replace("#dbe5f0", "#ffb066").replace("#7a5cd6", "#e5484d"),
  arcFeu: DESSINS.arc.replace("#b9783f", "#e5484d").replace("#7cc254", "#ff8a3c") + flamme(104, 56, 1),
  marteauFoudre: `<rect x="53" y="50" width="14" height="66" rx="6" fill="#8a5a35"/><rect x="20" y="14" width="80" height="46" rx="10" fill="#8fa8d8"/><path d="M34 14v46M86 14v46" stroke="#ffd84a" stroke-width="6"/>${yeux(60, 34)}${dents(60, 44)}${eclair(22, 66)}${eclair(100, 66)}`,
  hacheGlace: DESSINS.hache.replace("#dbe5f0", "#a8ecff").replace("#a5aec4", "#7fd0f0").replace("#a8703e", "#5b8fd0") + `<path d="M74 60l5 18 6-14zM88 64l5 20 6-15zM32 60l4 16 6-14z" fill="#e6fbff" stroke-width="3"/>`,
});

// Armes à passif.
Object.assign(DESSINS, {
  vampire: `<path d="M50 70Q14 40 6 74q14-6 18 6 10-8 26 4zM70 70q36-30 44 4-14-6-18 6-10-8-26 4z" fill="#3a3350"/>` + DESSINS.epee.replace("#dbe5f0", "#e5484d").replace("#ffd84a", "#4b4268") + `<path d="M50 53l3 9 4-8zM62 54l3 9 4-9z" fill="#fff" stroke-width="2"/>`,
  belier: `<path d="M8 44h70v34H8z" fill="#a8703e"/><path d="M24 44v34M50 44v34" stroke-width="8"/><path d="M70 32q36-10 44 26-2 34-44 30z" fill="#c9d5e3"/><path d="M78 40Q60 8 90 12q22 6 8 24-10 4-8-8" fill="none" stroke="#2b1b2e" stroke-width="14"/><path d="M78 40Q60 8 90 12q22 6 8 24-10 4-8-8" fill="none" stroke="#fff3d6" stroke-width="7"/>${yeux(90, 54, 0.85)}${dents(92, 68)}<circle cx="24" cy="94" r="12" fill="#c98b4e"/><circle cx="60" cy="94" r="12" fill="#c98b4e"/>`,
  spectral: `<g opacity=".8">${DESSINS.arc.replace("#b9783f", "#9fe8ff").replace("#7cc254", "#c9b8ff").replace("#dbe5f0", "#e6fbff")}</g><path d="M10 98q6-16 14-4t12-2q8 4 2 18-6-6-10 2-6-8-12 2-8-6-6-16z" fill="#e6fbff" stroke-width="3"/><circle cx="22" cy="100" r="1.5"/><circle cx="29" cy="99" r="1.5"/>`,
  jumelles: `<g transform="rotate(-24 60 110) translate(-6 14) scale(.86)">${DESSINS.dague}</g><g transform="rotate(24 60 110) translate(23 14) scale(.86)">${DESSINS.dague.replace("#ff5a5f", "#35a7a0")}</g>`,
  maudite: (flamme(36, 40, 1.1) + flamme(84, 42, 1.2) + flamme(38, 68, 0.8)).replaceAll("#ff8a3c", "#7a4fa8").replaceAll("#ffd84a", "#e0a8ff") + DESSINS.epee.replace("#dbe5f0", "#5a4a78").replace("#ffd84a", "#8f98a8") + `<path d="M44 26l12 6M76 24l-12 5" stroke-width="5"/>`,
  desespoir: DESSINS.hache.replace("#dbe5f0", "#ff8a8d").replace("#a5aec4", "#e5484d").replace("#a8703e", "#4b4268") + `<path d="M74 44q-5 9 0 12 6-3 0-12zM98 42q-5 9 0 12 6-3 0-12z" fill="#7fd0f0" stroke-width="2.5"/>`,
  forgeron: `<rect x="53" y="50" width="14" height="66" rx="6" fill="#a8703e"/><path d="M18 18h66l22 20-22 20H18z" fill="#8f98a8"/><path d="M18 18h14v40H18z" fill="#ffd84a"/><path d="M96 74l4 8 8 1-6 6 2 8-8-4-8 4 2-8-6-6 8-1zM24 74l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1z" fill="#ffd84a" stroke-width="3"/>${yeux(60, 34)}<path d="M49 48q11 7 22-1" fill="none"/>`,
  baliste: `<path d="M20 100h80v12H20z" fill="#8a5a35"/><path d="M50 60h20l12 42H38z" fill="#b9783f"/><path d="M8 58Q60 6 112 58l-10 8Q60 30 18 66z" fill="#a8453a"/><path d="M14 62l46 26 46-26" fill="none"/><path d="M55 22h10v66H55z" fill="#a8703e"/><path d="M60 0l14 24H46z" fill="#dbe5f0"/>${yeux(60, 50)}${langue(60, 64)}`,
  grappin: `<path d="M60 60q-34 14-14 30t-22 24" fill="none" stroke="#2b1b2e" stroke-width="12"/><path d="M60 60q-34 14-14 30t-22 24" fill="none" stroke="#d9b77a" stroke-width="5"/><path d="M54 62V34Q30 40 28 14l-10 8Q16 0 34 2q8 20 26 20T86 2q18-2 16 20l-10-8q-2 26-26 20v28z" fill="#a5aec4"/>${yeux(60, 32, 0.9)}<path d="M53 48q7 6 14 0" fill="none"/>`,
});

// Seconde main, deuxième fournée.
Object.assign(DESSINS, {
  enclume: `<path d="M6 34h22v-8h80v20q-24 4-30 22v14l18 12v14H26V94l18-12V68Q40 52 26 50 8 48 6 34z" fill="#77809a"/><path d="M28 26h80v9H28z" fill="#a5aec4"/>${yeux(62, 52)}${dents(61, 66)}`,
  sablier: `<path d="M32 18h56q0 28-22 42 22 14 22 42H32q0-28 22-42-22-14-22-42z" fill="#eafaff"/><path d="M38 34h44q-4 14-19 24h-6Q42 48 38 34zM38 102q4-16 22-22 18 6 22 22z" fill="#ffd84a" stroke-width="3"/><path d="M24 8h72v12H24zM24 100h72v12H24z" fill="#8a5a35"/>${yeux(60, 34)}${langue(60, 84)}`,
  orbe: flamme(28, 62, 1.1) + flamme(92, 62, 1.1) + flamme(60, 30, 1.2) + `<circle cx="60" cy="64" r="34" fill="#e5484d"/><path d="M38 56q4-14 16-18" fill="none" stroke="#fff"/><path d="M34 98h52l8 16H26z" fill="#ffd84a"/>${yeux(61, 60, 1.1)}<path d="M50 78q11 9 22-1" fill="none"/>`,
  fiole: `<path d="M46 16h28v28l26 54q4 16-12 16H32q-16 0-12-16l26-54z" fill="#eafaff"/><path d="M36 68h48l15 32q3 14-11 14H32q-14 0-11-14z" fill="#9be06a"/><rect x="42" y="6" width="36" height="12" rx="4" fill="#a8703e"/><circle cx="36" cy="100" r="4" fill="#d6ffb8"/><circle cx="84" cy="98" r="5" fill="#d6ffb8"/>${yeux(60, 74)}${dents(60, 88)}${goutte(98, 30)}`,
  cloche: `<circle cx="60" cy="100" r="11" fill="#c98b4e"/><path d="M52 14q8-14 16 0 24 8 24 44 0 24 12 36H16q12-12 12-36 0-36 24-44z" fill="#ffd84a"/><path d="M20 86h80" stroke-width="4"/>${yeux(60, 48)}${dents(60, 62)}${eclair(14, 20)}${eclair(108, 20)}`,
  casserole: `<path d="M80 48l34-26 6 9-32 30z" fill="#8a5a35"/><path d="M10 46h80v32q0 28-40 28T10 78z" fill="#77809a"/><ellipse cx="50" cy="46" rx="40" ry="11" fill="#a5aec4"/>${yeux(50, 68)}${langue(50, 84)}`,
  trompette: `<path d="M14 52h50q20-4 42-28v68Q84 72 64 68H14z" fill="#ffd84a"/><ellipse cx="106" cy="58" rx="8" ry="34" fill="#c9962b"/><path d="M28 68q0 24 18 24t18-24" fill="none"/><path d="M30 52V40M42 52V40M54 52V40" stroke-width="7"/><rect x="4" y="50" width="12" height="20" rx="4" fill="#fff"/>${yeux(76, 52, 0.85)}<path d="M66 64q9 6 18 0" fill="none"/>`,
  pelle: `<path d="M46 6h28v11H46z" fill="#e5484d"/><rect x="54" y="14" width="12" height="50" fill="#a8703e"/><path d="M30 58h60v26q-6 24-30 32-24-8-30-32z" fill="#a5aec4"/>${yeux(60, 76)}${langue(60, 92)}`,
});

// Armures, deuxième fournée.
Object.assign(DESSINS, {
  givre: DESSINS.plaques.replace("#d6e0ec", "#a8ecff") + `<path d="M16 48l5 20 6-18zM93 50l6 18 5-20zM44 104l5 14 6-13zM66 105l6 13 5-14z" fill="#e6fbff" stroke-width="3"/>`,
  braise: flamme(26, 30, 0.9) + flamme(94, 30, 0.9) + flamme(60, 20, 0.8) + DESSINS.cuir.replace("#a8703e", "#a8453a").replace("M60 78v30M52 84l16 6M52 96l16 6", "M38 84l10 8 8-10 10 12 8-10 8 6"),
  orage: DESSINS.plaques.replace("#d6e0ec", "#8fa8d8") + eclair(20, 54) + eclair(104, 54),
  champignon: `<path d="M34 54h52l4 50q-30 16-60 0z" fill="#fff6df"/><path d="M6 56Q10 10 60 10t54 46q-54 16-108 0z" fill="#e5484d"/><circle cx="34" cy="34" r="8" fill="#fff"/><circle cx="62" cy="24" r="7" fill="#fff"/><circle cx="90" cy="38" r="8" fill="#fff"/>${yeux(60, 74)}${langue(60, 90)}`,
  os: `<path d="M56 14h9v94h-9z" fill="#fff6df"/><path d="M58 34Q22 24 18 50M62 34q36-10 40 16M58 60Q26 52 24 74M62 60q32-8 34 14M58 84q-24-6-24 14M62 84q24-6 24 14" fill="none" stroke="#2b1b2e" stroke-width="14"/><path d="M58 34Q22 24 18 50M62 34q36-10 40 16M58 60Q26 52 24 74M62 60q32-8 34 14M58 84q-24-6-24 14M62 84q24-6 24 14" fill="none" stroke="#fff6df" stroke-width="7"/>${yeux(60, 46)}${dents(60, 60)}`,
  pyjama: `<path d="M34 14l16 6q10 8 20 0l16-6 26 46-16 10-10-14 2 52H32l2-52-10 14L8 60z" fill="#9cc3ea"/><path d="M60 26v82" stroke-width="3"/><circle cx="60" cy="84" r="4" fill="#fff"/><circle cx="60" cy="98" r="4" fill="#fff"/><path d="M40 80q8 2 6 12 8-8-6-12zM78 80q8 2 6 12 8-8-6-12z" fill="#ffd84a" stroke-width="2"/><path d="M42 50q8 7 15 0M64 48q8 7 14 0" fill="none"/>${langue(60, 60)}<path d="M92 8h12L92 20h12" fill="none"/>`,
  pieces: DESSINS.mailles.replace("#9aa7bd", "#8a5a35") + [[40, 84], [60, 88], [80, 84], [38, 34], [82, 34]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#ffd84a" stroke-width="3"/><path d="M${x} ${y - 4}v8" stroke-width="3"/>`).join(""),
  benie: DESSINS.plaques.replace("#d6e0ec", "#ffffff") + `<ellipse cx="60" cy="9" rx="24" ry="6" fill="none" stroke="#2b1b2e" stroke-width="9"/><ellipse cx="60" cy="9" rx="24" ry="6" fill="none" stroke="#ffd84a" stroke-width="4"/><path d="M22 60Q-4 54 4 34M98 60q26-6 18-26" fill="none"/>`,
});

// Objets à usage unique
Object.assign(DESSINS, {
  tarte: `<path d="M14 62h92l-12 40q-34 12-68 0z" fill="#d99a4e"/><path d="M8 62Q12 26 60 24t52 38q-52 14-104 0z" fill="#f2c06b"/><path d="M34 38l16 18M58 32l16 24M82 36l12 18M86 34L66 58M60 32L38 58" stroke="#c07a35"/><path d="M44 16q-6-6 0-12M62 14q-6-6 0-12M80 16q-6-6 0-12" fill="none" stroke="#fff"/>${yeux(60, 76, 0.9)}${langue(60, 88)}`,
  colle: `<path d="M26 44h68v58q0 12-34 12T26 102z" fill="#fff"/><path d="M26 58h68v32H26z" fill="#5b8fd0"/><path d="M20 30h80v16H20z" fill="#e5484d"/><path d="M70 30V16q0-10-10-10t-10 10v14z" fill="#ffd84a"/><path d="M84 46q0 26 8 26t8-14v-12z" fill="#eafaff"/>${yeux(58, 68)}${langue(58, 80)}`,
  bombe: `<circle cx="56" cy="72" r="42" fill="#3d3a52"/><path d="M78 30l14 14-10 8-14-14z" fill="#8f98a8"/><path d="M88 36q6-22 20-16" fill="none"/><path d="M108 4l3 10 9 3-8 6 1 10-8-6-9 4 3-10-6-8h10z" fill="#ff9f2e" stroke-width="3"/>${yeux(54, 66, 1.3)}${dents(54, 84)}`,
  piment: `<path d="M34 30q-8 84 74 76Q70 92 78 38 58 18 34 30z" fill="#e5484d"/><path d="M28 34q10-20 28-12 18-6 26 14-28 12-54-2z" fill="#4caf50"/><path d="M56 22Q52 8 64 4" fill="none" stroke="#4caf50" stroke-width="8"/>${yeux(56, 54)}${langue(58, 68)}`,
  patte: `<path d="M40 8h40v54q20 6 20 28 0 24-40 24T20 90q0-22 20-28z" fill="#f4e6d2"/><path d="M36 6h48v18H36z" fill="#ffd84a"/><path d="M42 112V98M60 114V98M78 112V98" fill="none"/>${yeux(60, 66, 1.1)}<path d="M50 80q10 10 20 0" fill="none"/>`,
  cafe: `<path d="M84 52q26-4 26 18T82 92" fill="none" stroke-width="10"/><path d="M84 52q26-4 26 18T82 92" fill="none" stroke="#fff" stroke-width="4"/><path d="M18 40h70v46q0 24-35 24T18 86z" fill="#fff"/><ellipse cx="53" cy="40" rx="35" ry="10" fill="#7a4a2a"/><path d="M38 24q-8-8 0-18M58 24q-8-8 0-18" fill="none" stroke="#8f98a8"/>${oeil(40, 66, 12, 0, 0)}${oeil(66, 64, 12, 0, 0)}${dents(53, 84)}`,
  bulle: `<circle cx="60" cy="60" r="50" fill="#cdeffc"/><path d="M26 44q8-20 28-26" fill="none" stroke="#fff" stroke-width="8"/><path d="M94 76q-6 18-24 24" fill="none" stroke="#f5b8e4" stroke-width="6"/>${yeux(60, 58, 1.2)}<circle cx="62" cy="80" r="6" fill="#5b1f33"/>`,
  savon: `<rect x="12" y="44" width="96" height="58" rx="22" fill="#ff9fc4"/><rect x="26" y="54" width="68" height="38" rx="14" fill="#ffc2da" stroke-width="3"/><circle cx="28" cy="36" r="12" fill="#eafaff"/><circle cx="50" cy="24" r="16" fill="#eafaff"/><circle cx="76" cy="34" r="11" fill="#eafaff"/><circle cx="92" cy="18" r="7" fill="#eafaff"/>${yeux(60, 66, 0.9)}${langue(60, 78)}`,
  neige: `<circle cx="60" cy="64" r="46" fill="#f4fbff"/><path d="M24 86q30 28 70 4" fill="none" stroke="#b5dcf2" stroke-width="7"/><path d="M14 22l6 6M104 14l-6 8M100 40h10M36 8v8" stroke="#9cc3ea"/>${yeux(60, 56, 1.3)}${dents(60, 74)}`,
  oeuf: `<path d="M60 8q42 30 42 66 0 38-42 38T18 74Q18 38 60 8z" fill="#d9e8a0"/><path d="M34 40l12 10 8-12 12 14 10-12 12 10" fill="none"/><circle cx="34" cy="84" r="6" fill="#8fae4a" stroke="none"/><circle cx="84" cy="92" r="8" fill="#8fae4a" stroke="none"/><path d="M104 30q10-8 2-18M14 34q-10-8-2-18" fill="none" stroke="#7ba83c"/>${yeux(60, 68, 1.1)}${langue(60, 84)}`,
  parchemin: `<path d="M26 22h68v76H26z" fill="#f6e3b4"/><rect x="14" y="10" width="92" height="18" rx="9" fill="#e5c987"/><rect x="14" y="92" width="92" height="18" rx="9" fill="#e5c987"/><path d="M38 80h44M38 40h14" stroke="#a8703e"/>${yeux(62, 52)}<path d="M50 66q12 8 24-2" fill="none"/>`,
  banane: `<path d="M60 20q-10 34-48 62 6 14 22 12 20-12 24-30 0 26 4 46 14 4 20-6 0-24-6-42 10 18 28 22 10-8 4-18Q80 50 74 20z" fill="#ffd84a"/><path d="M58 22l2-16h12l4 16q-8 6-18 0z" fill="#8a5a35"/>${yeux(66, 42, 0.95)}${langue(67, 54)}`,
});

// Les visiteurs, et ce qu'ils vendent.
Object.assign(DESSINS, {
  "v-marchand": `<path d="M10 118q2-40 50-40t50 40z" fill="#2f8f7d"/><path d="M46 80l14 38 14-38z" fill="#fff6df"/><circle cx="60" cy="102" r="4" fill="#ffd84a"/>
    <ellipse cx="60" cy="56" rx="32" ry="29" fill="${PEAU}"/><path d="M22 36q38-16 76 0l-4 8q-34-12-68 0z" fill="#8a3fa0"/><path d="M36 32q0-28 26-26 24 2 22 26-24-8-48 0z" fill="#a855c4"/><path d="M80 14Q92-6 106 6 104 20 84 24z" fill="#ffd84a"/>
    ${yeux(60, 50)}<ellipse cx="61" cy="62" rx="8" ry="6" fill="#ff8b6b"/><path d="M60 69q-14-8-30 6 16 10 30-2 14 12 30 2-16-14-30-6z" fill="#5b3a24"/>`,
  "v-forgeron": `<path d="M8 118q2-38 52-38t52 38z" fill="#d99368"/><path d="M34 84h52v34H34z" fill="#6b4a35"/><path d="M34 84l-8-8M86 84l8-8" />
    <rect x="30" y="22" width="60" height="62" rx="26" fill="#e0a07a"/><path d="M30 60q-6 36 30 40 36-4 30-40-10 12-30 10-20 2-30-10z" fill="#3a3038"/>
    <path d="M36 44l20 5M84 41l-18 7" stroke-width="7"/>${yeux(60, 55)}<circle cx="42" cy="32" r="4" fill="#5b4a45" stroke="none"/><circle cx="80" cy="70" r="3" fill="#8a7a75" stroke="none"/>${dents(60, 78)}
    <path d="M100 116V62" stroke-width="12"/><path d="M100 116V62" stroke="#8a5a35" stroke-width="5"/><rect x="82" y="44" width="36" height="22" rx="5" fill="#8f98a8"/>`,
  "v-brocanteur": `<path d="M6 110V58q0-20 20-20h68q20 0 20 20v52z" fill="#8a6a3f"/><path d="M14 40L6 12M6 12l10 6M104 40l8-30M98 14l18-4" /><circle cx="104" cy="52" r="11" fill="#c9d5e3"/><path d="M104 46v6l4 3"/>
    <path d="M24 118q2-32 36-32t36 32z" fill="#5f7a4a"/><path d="M50 98h16v14H50z" fill="#e5487d"/><ellipse cx="60" cy="62" rx="26" ry="27" fill="${PEAU}"/>
    <path d="M30 42h60q-2-26-30-26T30 42z" fill="#9aa3b3"/><path d="M90 40l26-8" stroke-width="8"/>${yeux(60, 57)}<path d="M58 64q18 2 14 12-8 4-15-4z" fill="#ff9f7a"/>${dents(56, 78)}`,
  "v-epiciere": `<path d="M12 118q4-38 48-38t48 38z" fill="#e5484d"/><path d="M36 86h48l6 32H30z" fill="#fff"/><path d="M22 92Q16 18 60 14q44 4 38 78-20 8-38 8t-38-8z" fill="#ffb52e"/>
    <circle cx="38" cy="30" r="4" fill="#fff" stroke="none"/><circle cx="62" cy="22" r="4" fill="#fff" stroke="none"/><circle cx="84" cy="34" r="4" fill="#fff" stroke="none"/><ellipse cx="60" cy="62" rx="27" ry="27" fill="${PEAU}"/>
    <path d="M40 46q20-16 40 0" fill="none" stroke="#b5b0bd" stroke-width="7"/>${yeux(60, 58)}<circle cx="42" cy="72" r="6" fill="#ff8f8f" stroke="none"/><circle cx="79" cy="72" r="6" fill="#ff8f8f" stroke="none"/>${langue(60, 76)}
    <path d="M98 118l-8-34q12-6 16 2z" fill="#ff8a2c"/><path d="M96 82l-6-16M98 82l4-18M99 83l12-10" stroke="#4caf50" stroke-width="6"/>`,
  "v-voyante": `<path d="M12 118q4-42 48-42t48 42z" fill="#5a3fc0"/><path d="M30 50Q18 88 34 92h52q16-6 4-42z" fill="#2b2436"/><ellipse cx="60" cy="56" rx="24" ry="27" fill="#d39a76"/>
    <path d="M28 40Q28 8 62 10q32 2 30 30-32-12-64 0z" fill="#e0559a"/><path d="M30 38q30-16 62 2" fill="none" stroke="#ffd84a" stroke-width="5"/><circle cx="60" cy="24" r="7" fill="#35c7b4"/>
    ${yeux(60, 52, 1.1)}<path d="M50 70q10 8 20-1" fill="none"/><circle cx="33" cy="74" r="6" fill="#ffd84a"/><circle cx="88" cy="73" r="6" fill="#ffd84a"/>
    <path d="M40 112h40l6 8H34z" fill="#8a5a35"/><circle cx="60" cy="98" r="18" fill="#b9ecff"/><path d="M50 92q4-8 12-7" fill="none" stroke="#fff" stroke-width="5"/>${oeil(62, 100, 6, 1, 1)}`,
  pomme: `<path d="M60 34Q40 18 24 36 8 62 30 96q14 18 30 8 16 10 30-8 22-34 6-60-16-18-36-2z" fill="#e5484d"/><path d="M60 34q0-16 8-24" fill="none" stroke="#8a5a35" stroke-width="7"/><path d="M68 20q20-14 34 0-18 14-34 0z" fill="#6cc04a"/>${yeux(60, 58, 1.1)}${langue(60, 76)}`,
  soupe: `<path d="M12 56h96q0 50-48 50T12 56z" fill="#6f8fd6"/><ellipse cx="60" cy="56" rx="48" ry="14" fill="#f2a03d"/><circle cx="40" cy="54" r="6" fill="#e5602c"/><circle cx="74" cy="59" r="5" fill="#6cc04a"/><path d="M84 52l22-36" stroke-width="10"/><path d="M84 52l22-36" stroke="#c9a06a" stroke-width="4"/><path d="M40 34q-8-8 0-18M60 32q-8-8 0-18" fill="none" stroke="#8f98a8"/>${yeux(60, 80, 0.9)}<path d="M50 94q10 7 20 0" fill="none"/>`,
  gigot: `<path d="M84 84l16 16" stroke-width="20"/><path d="M84 84l14 14" stroke="#fff3d6" stroke-width="12"/><circle cx="108" cy="96" r="9" fill="#fff3d6"/><circle cx="97" cy="108" r="9" fill="#fff3d6"/><path d="M14 52Q14 12 54 12q44 4 42 46-2 36-34 36-44-2-48-42z" fill="#b5652f"/><path d="M26 44q4-20 24-20" fill="none" stroke="#e09a5a" stroke-width="6"/>${yeux(56, 50, 1.1)}${dents(56, 66)}`,
  mire: `<circle cx="60" cy="60" r="50" fill="#fff"/><circle cx="60" cy="60" r="36" fill="#e5484d"/><circle cx="60" cy="60" r="22" fill="#fff"/><path d="M36 60q24-22 48 0-24 22-48 0z" fill="#eafaff"/><circle cx="62" cy="61" r="9" fill="#7a5cd6"/><circle cx="62" cy="61" r="3" fill="#2b1b2e" stroke="none"/><path d="M60 4v14M60 102v14M4 60h14M102 60h14"/>`,
  meule: `<path d="M22 112l20-50M98 112L78 62" stroke-width="10"/><path d="M22 112l20-50M98 112L78 62" stroke="#8a5a35" stroke-width="4"/><circle cx="60" cy="66" r="38" fill="#a9a9b5"/><circle cx="60" cy="66" r="6" fill="#5b5563"/>${yeux(60, 50, 0.9)}<path d="M50 84q10 8 20 0" fill="none"/><path d="M6 26l70-14 6 10-70 16z" fill="#dfe8f0"/><path d="M84 24l14 2M88 34l12 8M80 40l8 12" stroke="#ffb02e"/>`,
});

const dessin = (id) =>
  `<svg viewBox="0 0 120 120" aria-hidden="true" stroke="#2b1b2e" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${DESSINS[id]}</svg>`;
