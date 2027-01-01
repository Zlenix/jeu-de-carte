// Liaison entre deux joueurs, à travers des relais publics gratuits (protocole MQTT sur WebSocket).
// Chaque message part par tous les relais à la fois : si l'un tombe en panne, la partie continue.
const RELAIS = ["wss://broker.hivemq.com:8884/mqtt", "wss://broker.emqx.io:8084/mqtt"];

const octets = (texte) => new TextEncoder().encode(texte);
const hasardTexte = (n, alphabet = "ABCDEFGHJKMNPQRSTUVWXYZ23456789") =>
  Array.from(crypto.getRandomValues(new Uint32Array(n)), (v) => alphabet[v % alphabet.length]).join("");

function paquetMqtt(type, ...morceaux) {
  const corps = morceaux.flatMap((m) => [...m]);
  const longueur = [];
  let reste = corps.length;
  do {
    const o = reste % 128;
    reste = Math.floor(reste / 128);
    longueur.push(reste ? o + 128 : o);
  } while (reste);
  return new Uint8Array([type, ...longueur, ...corps]);
}
const champ = (texte) => {
  const o = octets(texte);
  return [o.length >> 8, o.length & 255, ...o];
};

// Un relais : se connecte, écoute un sujet, et se reconnecte tout seul.
function ouvrirRelais(url, sujet, surMessage) {
  let ws, pret, ferme = false, recu = 0, tampon = new Uint8Array();

  const lire = (donnees) => {
    recu = Date.now();
    const tout = new Uint8Array(tampon.length + donnees.byteLength);
    tout.set(tampon);
    tout.set(new Uint8Array(donnees), tampon.length);
    tampon = tout;
    for (;;) {
      let taille = 0, n = 1, o;
      do {
        if (n >= tampon.length) return; // paquet incomplet : la suite arrive
        o = tampon[n];
        taille += (o & 127) * 128 ** (n - 1);
        n++;
      } while (o & 128 && n < 5);
      if (taille > 200000) return ws.close();
      if (tampon.length < n + taille) return;
      const corps = tampon.slice(n, n + taille);
      const type = tampon[0] >> 4;
      tampon = tampon.slice(n + taille);
      if (type === 2 && corps[1] === 0) ws.send(paquetMqtt(0x82, [0, 1], champ(sujet), [0]));
      if (type === 9) pret = true;
      if (type === 3) surMessage(new TextDecoder().decode(corps.slice(2 + corps[0] * 256 + corps[1])));
    }
  };

  const connecter = () => {
    pret = false;
    recu = Date.now();
    tampon = new Uint8Array();
    const s = (ws = new WebSocket(url, "mqtt"));
    s.binaryType = "arraybuffer";
    s.onopen = () => s.send(paquetMqtt(0x10, champ("MQTT"), [4, 2, 0, 60], champ("j" + hasardTexte(16))));
    s.onmessage = (e) => s === ws && lire(e.data);
    s.onclose = () => s === ws && (pret = false);
  };
  connecter();

  const veille = setInterval(() => {
    if (ws.readyState === 3 || Date.now() - recu > 15000) {
      ws.close();
      connecter();
    } else if (pret) ws.send(paquetMqtt(0xc0));
  }, 4000);

  return {
    pret: () => pret && ws.readyState === 1,
    publier(vers, texte) {
      if (pret && ws.readyState === 1) ws.send(paquetMqtt(0x30, champ(vers), octets(texte)));
    },
    fermer() {
      if (ferme) return;
      ferme = true;
      clearInterval(veille);
      const s = ws;
      setTimeout(() => s.close(), 300); // laisse partir l'au revoir
    },
  };
}

// Liaison fiable : messages numérotés, remis dans l'ordre, renvoyés s'ils se perdent.
//   envoyer(nom, v, etat) ; recevoir(nom) -> { v, etat } ; quitter()
//   surEtat(etat) : "attente", "relie", "silence", "horsLigne", "personne", "parti", "complet" ou "version"
function ouvrirLiaison({ code, hote, version, surEtat, relais = RELAIS }) {
  const moi = hasardTexte(12);
  const [ecoute, vers] = hote ? ["i", "h"] : ["h", "i"];
  const sujet = (x) => `jdc1/${code}/${x}`;
  const envoyes = [];
  const recus = new Map();
  let ami = null, lu = 0, suivant = 0, attente = null, vu = 0, etat = "", fini = false, parti = 0;

  const changer = (e) => {
    if (e !== etat && !fini) surEtat((etat = e));
  };
  const emettre = (m) => {
    const texte = JSON.stringify({ de: moi, pour: ami, ...m });
    liens.forEach((l) => l.publier(sujet(vers), texte));
  };
  const pouls = () => emettre({ pouls: 1, recu: suivant, version });

  const servir = () => {
    if (!attente || !recus.has(lu)) return;
    const m = recus.get(lu);
    recus.delete(lu++);
    const { nom, ok, non } = attente;
    attente = null;
    if (m.nom === nom) ok(m);
    else non(new Error(`Message inattendu : ${m.nom} au lieu de ${nom}`));
  };

  const lire = (texte) => {
    if (fini) return;
    let m;
    try {
      m = JSON.parse(texte);
    } catch {
      return;
    }
    if (!m || typeof m.de !== "string") return;
    if (!ami) {
      if (!m.pouls) return;
      if (!hote && m.pour && m.pour !== moi) return changer("complet");
      if (m.version !== version) {
        if (hote) pouls(); // l'autre verra aussi la différence
        return changer("version");
      }
      ami = m.de;
    }
    if (m.de !== ami) return hote && m.pouls && pouls(); // un troisième joueur : il verra que c'est complet
    if (!hote && m.pour && m.pour !== moi) return changer("complet");
    if (parti && !m.adieu && Date.now() - parti < 3000) return; // message en retard, parti avant l'au revoir
    vu = Date.now();
    if (m.adieu) {
      parti = Date.now();
      return changer("parti");
    }
    parti = 0; // il est revenu
    if (Number.isInteger(m.n) && m.n >= suivant && m.n < suivant + 200) {
      recus.set(m.n, m);
      while (recus.has(suivant)) suivant++;
      servir();
    }
    if (m.pouls) {
      if (m.pour !== moi) pouls(); // il ne sait pas encore qu'on l'a trouvé
      else changer("relie");
      if (Number.isInteger(m.recu) && m.recu >= 0) envoyes.slice(m.recu).forEach(emettre);
    }
  };

  const liens = relais.map((url) => ouvrirRelais(url, sujet(ecoute), lire));
  const debut = Date.now();
  const rythme = setInterval(() => {
    pouls();
    const silence = Date.now() - (vu || debut) > 9000;
    if (parti || ["complet", "version"].includes(etat)) return;
    if (!liens.some((l) => l.pret())) return silence && changer("horsLigne");
    if (!ami) changer(silence && !hote ? "personne" : "attente");
    else if (silence) changer("silence");
  }, 1500);

  return {
    hote,
    envoyer(nom, v, etatPartie) {
      const m = { n: envoyes.length, nom, v, etat: etatPartie };
      envoyes.push(m);
      emettre(m);
    },
    recevoir: (nom) =>
      new Promise((ok, non) => {
        attente = { nom, ok, non };
        servir();
      }),
    adieu: () => emettre({ adieu: 1 }),
    quitter() {
      emettre({ adieu: 1 });
      fini = true;
      clearInterval(rythme);
      liens.forEach((l) => l.fermer());
    },
  };
}

if (typeof module !== "undefined") module.exports = { ouvrirLiaison, ouvrirRelais, RELAIS, hasardTexte };
