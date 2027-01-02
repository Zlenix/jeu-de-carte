// Permet de jouer sans internet. Avec internet, on prend toujours la version du site ; la copie ne sert qu'en secours.
const COPIE = "jeu-de-carte";

async function garder(demande, reponse) {
  const copie = await caches.open(COPIE);
  await copie.delete(demande, { ignoreSearch: true }); // l'ancienne version du même fichier
  await copie.put(demande, reponse);
}

// À l'installation, copie les deux pages et tous les fichiers qu'elles utilisent.
async function toutCopier() {
  for (const page of ["./", "essai/"]) {
    const adresse = new URL(page, self.registration.scope);
    const reponse = await fetch(adresse);
    if (!reponse.ok) throw new Error(adresse);
    const html = await reponse.clone().text();
    const fichiers = [...html.matchAll(/(?:src|href)="([^":#]+\.(?:js|css|png|webmanifest)(?:\?[^"]*)?)"/g)];
    const police = new URL("police/comic-neue.woff2", self.registration.scope).href; // citée dans style.css
    for (const f of new Set([...fichiers.map((m) => new URL(m[1], adresse).href), police])) {
      const r = await fetch(f);
      if (!r.ok) throw new Error(f);
      await garder(f, r);
    }
    await garder(adresse.href, reponse);
  }
}

self.addEventListener("install", (e) => e.waitUntil(toutCopier().then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (e) => {
  const demande = e.request;
  if (demande.method !== "GET" || !demande.url.startsWith(self.registration.scope)) return;
  e.respondWith(
    fetch(demande).then(
      (reponse) => {
        if (reponse.status === 200 && !reponse.redirected) e.waitUntil(garder(demande.url, reponse.clone()).catch(() => {}));
        return reponse;
      },
      async (erreur) => {
        const copie = await caches.open(COPIE);
        const adresse = demande.url.replace(/index\.html(?=$|[?#])/, "");
        const gardee = (await copie.match(demande.url, { ignoreSearch: true })) || (await copie.match(adresse, { ignoreSearch: true }));
        if (gardee) return gardee;
        throw erreur;
      },
    ),
  );
});
