# RECOV-019 : Gridlock Monorepo (pnpm, Turbo 2.0 & JSON Corrupt) 🐛🛠️

## Symptômes
1. **`npm ERR! Unsupported URL Type "workspace:"`** : Échec de `npm install` dans un monorepo utilisant le protocole workspace.
2. **`turbo package_json_parse_error`** : Turbo 2.0 refuse de se lancer car un `package.json` est malformé (ex: guillemet manquant).
3. **`turbo task rename warning`** : Erreur de configuration Turbo demandant de renommer `pipeline` en `tasks`.

4. **`ERR_INVALID_THIS` (URLSearchParams)** : Échec critique de `pnpm fetch` sur Windows avec Node.js 20.x, rendant l'installation des dépendances impossible.

## Cause Racine
- **Incompatibilité de Package Manager** : `npm` ne gère pas les liens symboliques de workspace de la même manière que `pnpm`.
- **Dette de Versioning** : La forge générait des fichiers `turbo.json` basés sur la v1.x alors que l'environnement global utilisait la v2.x.
- **Hallucination de fin de fichier** : Le LLM coupait parfois le JSON avant la fermeture des accolades sur les gros fichiers.
- **Node.js 20 Regression** : Un bug dans l'implémentation native de `fetch` / `URLSearchParams` dans Node 20.11.0 provoque un crash de `pnpm`.

## Résolution (Correctifs appliqués)
1.  **Migration pnpm** :
    - Remplacement de `packageManager: npm` par `pnpm`.
    - Création du fichier `pnpm-workspace.yaml` à la racine.
    - Utilisation de `pnpm install` au lieu de `npm install`.
2.  **Mise à jour Turbo 2.0** :
    - Renommage de la clé `"pipeline"` en `"tasks"` dans `turbo.json`.
3.  **Réparation JSON** :
    - Complétion manuelle/automatique des structures JSON tronquées (scripts, dependencies).
4.  **Fix Environment (ERR_INVALID_THIS)** :
    - Mise à jour impérative de Node.js vers `>=20.12.0` ou passage à `Node 21`.
    - Mise à jour de `pnpm` via `pnpm add -g pnpm@latest`.

## Prévention pour le Futur (Directives Forge)
- **Règle P5-001** : Tout monorepo Qodstaks doit être initialisé en `pnpm`.
- **Règle P5-002** : Le template `turbo.json` doit utiliser la clé `tasks` par défaut.
- **Règle P5-003** : Valider chaque `package.json` généré avant de passer à la phase suivante.
