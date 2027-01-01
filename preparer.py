"""À lancer avant de publier : met dans index.html le numéro de version de chaque fichier (?v=...).
Sans ça, un navigateur peut mélanger d'anciens fichiers gardés en mémoire avec les nouveaux."""
import hashlib
import pathlib
import re

ici = pathlib.Path(__file__).parent
pages = [ici / "index.html", ici / "essai" / "index.html"]


def numeroter(m):
    contenu = (page.parent / m[2]).read_bytes().replace(b"\r\n", b"\n")
    return f'{m[1]}="{m[2]}?v={hashlib.sha1(contenu).hexdigest()[:8]}"'


for page in pages:
    texte = page.read_text(encoding="utf-8")
    page.write_text(re.sub(r'(src|href)="((?:\.\./)?(?:js/)?\w+\.(?:js|css))(?:\?v=\w+)?"', numeroter, texte), encoding="utf-8", newline="\n")
