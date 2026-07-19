# Erreur Rencontrée : Uvicorn non reconnu dans le PATH (Environnement Mixte)

## ❌ Problème
Tentative de lancement d'une API FastAPI via Turbo échouant avec le message : `'uvicorn' n'est pas reconnu en tant que commande interne ou externe`.

## 🔍 Cause Racine
Bien que Python soit installé, l'exécutable `uvicorn` peut ne pas être ajouté au PATH global de l'utilisateur, surtout dans des environnements Windows où les dépendances sont installées via `pip` ou des environnements virtuels non sourcés explicitement par Turbo.

## ✅ Résolution (Atomic Fix)
Utiliser l'invocation via le module Python au lieu de l'exécutable direct :
Modifier le script `dev` dans `package.json` de :
`"dev": "uvicorn src.main:app"`
en :
`"dev": "python -m uvicorn src.main:app"`

## 🛡️ Prévention
Dans un contexte de monorepo hybride orchestré par Turbo/Node, privilégier systématiquement `python -m <module>` pour garantir que les outils utilisent l'interpréteur Python actif sans dépendre du PATH système.

[ID: ERR_015_PYTHON_UVICORN_PATH]
