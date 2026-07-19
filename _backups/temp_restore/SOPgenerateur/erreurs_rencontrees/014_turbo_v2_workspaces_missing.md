# Erreur Rencontrée : Échec de l'orchestration Turbo (Pipeline Legacy & Workspaces Incomplets)

## ❌ Problème
Lors de l'exécution de `npm run dev` dans le monorepo `devgame__react_native`, Turbo v2.x échoue avec deux symptômes :
1. Erreur de syntaxe : `Found pipeline field instead of tasks`.
2. Erreur de portée : `Running dev in 0 packages`, aucun script de développement n'est trouvé.

## 🔍 Cause Racine
1. **Évolution de l'API Turbo** : La version 2.0+ de Turbo a renommé le champ `pipeline` en `tasks`.
2. **Configuration des Workspaces** : Le fichier `package.json` racine déclarait des dossiers (`apps/*`, `packages/*`) mais les sous-répertoires ne contenaient pas de fichiers `package.json` valides, les rendant invisibles pour Turbo.

## ✅ Résolution (Atomic Fix)
1. **Migration Turbo** : Renommer le champ `"pipeline"` en `"tasks"` dans `turbo.json`.
2. **Initialisation des Workspaces** : Créer des fichiers `package.json` minimum pour chaque sous-projet (`apps/web`, `services/api`, etc.) et s'assurer que `services/*` est inclus dans le champ `"workspaces"` du `package.json` racine.

## 🛡️ Prévention
Toujours valider que chaque dossier listé dans les workspaces contient son propre `package.json` avec au moins les scripts `build` et `dev`, même pour les technos non-JavaScript (Python/Docker), afin de permettre l'orchestration par Turbo.

[ID: ERR_014_TURBO_V2_WORKSPACES]
