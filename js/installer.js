// Propose d'installer le jeu comme une vraie application (écran d'accueil du téléphone, bureau du PC).
const RACINE = new URL("../", document.currentScript.src);
const installe = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const surApple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const surFirefoxMobile = /Android.*Firefox/.test(navigator.userAgent);
let invitation = null; // donnée par le navigateur quand il sait installer le jeu lui-même

function montrerInstaller(oui) {
  $("proposer").hidden = $("installerMenu").hidden = !oui;
}

async function installer() {
  if (location.protocol === "file:") return void open(ADRESSE, "_blank"); // seul un site peut s'installer
  if (invitation) {
    const demande = invitation;
    invitation = null; // elle ne sert qu'une fois ; le navigateur en redonne une si on refuse
    montrerInstaller(false);
    return void demande.prompt();
  }
  $("aideInstaller").innerHTML = surApple
    ? "Touche <strong>Partager</strong> (le carré avec une flèche ⬆️) dans ton navigateur, puis <strong>« Sur l'écran d'accueil »</strong>."
    : "Ouvre le menu <strong>⋮</strong> de ton navigateur, puis touche <strong>« Installer »</strong> ou « Ajouter à l'écran d'accueil ».";
  $("aideInstaller").hidden = false;
  $("aideInstaller").scrollIntoView({ block: "nearest" });
}

$("installer").onclick = $("installerMenu").onclick = () => installer();

if (!installe) {
  addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    invitation = e;
    montrerInstaller(true);
  });
  addEventListener("appinstalled", () => {
    invitation = null;
    montrerInstaller(false);
  });
  if (surApple || surFirefoxMobile || location.protocol === "file:") montrerInstaller(true);
}

// Garde une copie du jeu pour pouvoir jouer contre le bot sans internet.
if ("serviceWorker" in navigator && location.protocol !== "file:") navigator.serviceWorker.register(new URL("sw.js", RACINE)).catch(() => {});
