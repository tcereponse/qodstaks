# SOP - Stabilisation et Orchestration de la stack DevGame Hybride

## 📝 Contexte de la Solution
Suite à l'audit d'intégration du 20/02/2026, l'application générée `devgame__react_native` présentait des défauts d'orchestration empêchant son lancement par les outils standards (Turbo, Node). Cette solution stabilise le monorepo pour un lancement fluide.

## 🛠️ Architecture Technique
- **Orchestrateur** : Turbo v2.8+ configuré avec la nouvelle syntaxe `tasks`.
- **Backend Service** : API FastAPI (Python 3.11+) lancée via l'interpréteur direct.
- **Frontend Service** : Application Vanilla JS servie via `npx serve`.
- **Infrastructure** : Docker Compose (PostgreSQL, Redis, MinIO) servant de fondation de données.

## 🚀 Composants Clés
1. **Workspaces Hybrides** : Inclusion des services Python dans la structure npm pour une gestion unifiée via la racine.
2. **Migration Turbo V2** : Mise à jour du fichier de configuration `turbo.json`.
3. **Scripts d'Initialisation** : Ajout de fichiers `package.json` proxy dans les dossiers non-Node pour exposer leurs commandes de démarrage à l'orchestrateur.

## 💡 Solutions Apportées
- **Correction Turbo** : Remplacement de `pipeline` par `tasks`.
- **Interopérabilité Python/Node** : Substitution de `uvicorn` par `python -m uvicorn`.
- **Structuration Workspaces** : Ajout de `services/*` dans le `package.json` racine.

## 📈 Impact
L'application passe d'un état "non lançable" à un état opérationnel orchestré par une commande unique (`npm run dev`), avec une visibilité totale sur les logs des services backend et frontend simultanément.

[ID: SOP_014_DEVGAME_LAUNCH_STABILIZATION]
