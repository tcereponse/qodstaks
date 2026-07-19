# 🌐 Guide de Partage SOP Multi-Projets (Standard de Senior Engineering)

Ce dossier est le "Cerveau" technique de votre écosystème. Il est conçu pour être PARTAGÉ entre tous vos projets afin d'éviter de résoudre deux fois le même problème.

## 🏛️ Architecture de Partage (Protocol "Nexus")
Pour que tous vos projets accèdent à la MÊME base de connaissances en temps réel :

1.  **Centralisation** : Déplacez ce dossier `SOP` dans un endroit racine (ex: `E:\SOP_CENTRAL`).
2.  **Lien Symbolique** : Dans chaque projet (ex: `Return - Copie`, `2emechance`), créez un lien physique pour que l'IA puisse le lire :
    ```powershell
    # Dans le dossier de votre projet :
    New-Item -ItemType SymboliLink -Path ".\SOP" -Target "E:\SOP_CENTRAL"
    ```
3.  **Héritage** : Chaque solution ajoutée par Antigravity dans le `Projet A` sera immédiatement connue et applicable par l'IA dans le `Projet B`.

## 📑 Structure de l'Excellence
- **`/solutions_fournies`** : Les "Blueprints" de réparation (ex: Migration SDK 54, Fix Metro Windows).
- **`/erreurs_rencontrees`** : Le journal de bord des blocages (pour ne plus jamais se faire surprendre).
- **`README.md`** : L'index stratégique des connaissances.

## 🚀 Fonctionnalités Avancées
- **Tiger Road Autonomous** (SOP 013) : Portail de débarquement Node.js 22 avec WebSocket, Safe-Mode UI et Self-Healing — *résolution ERR_UNKNOWN_FILE_EXTENSION (ts-node).*
- **Mouchard Strategic** (SOP 009) : Diagnostic temps réel des blocages Metro.
- **Hoisting Protect** (SOP 010) : Sécurisation des modules sous Windows.
- **React 19 Stabilizer** (SOP 011) : Patch critique NativeWind et résolution tRPC v11.

---
*Ce guide définit le standard opérationnel pour la Gestion-Pro Factory. Le protocole Nexus est désormais le standard par défaut pour tous les projets générés via le `spec-generator`.*
