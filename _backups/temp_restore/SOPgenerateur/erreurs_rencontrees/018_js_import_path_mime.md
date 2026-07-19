# Erreur Rencontrée : Échec d'importation ESM (MIME Type text/html)

## ❌ Problème
Le navigateur refuse de charger les modules JS (`header.js`, `hero-section.js`, etc.) avec l'erreur : `Failed to load module script: Expected a JavaScript-or-Wasm module script but the server responded with a MIME type of "text/html"`.

## 🔍 Cause Racine
Les chemins d'importation dans `app.js` étaient incorrects (`../../` au lieu de `../../../`). Le serveur de développement (`serve -s`) est configuré en mode SPA : lorsqu'un fichier n'est pas trouvé, il renvoie par défaut le contenu de `index.html` avec un type MIME `text/html`. Le navigateur, attendant du JavaScript, rejette le fichier pour des raisons de sécurité (MIME checking).

## ✅ Résolution (Atomic Fix)
Correction des chemins d'importation dans `app.js` pour refléter la profondeur réelle du fichier (`assets/js/core/app.js` nécessite 3 remontées pour atteindre la racine `web/`).

```javascript
// Avant
import { loadHeader } from '../../components/header/header.js';
// Après
import { loadHeader } from '../../../components/header/header.js';
```

## 🛡️ Prévention
Utiliser des chemins absolus (commençant par `/`) pour les imports si le serveur le permet, ou valider systématiquement l'arborescence lors de la génération des fichiers de routage JS.

[ID: ERR_018_JS_IMPORT_PATH_MIME]
