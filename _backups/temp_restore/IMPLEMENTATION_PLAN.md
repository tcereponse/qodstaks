# 🎯 PLAN D'IMPLÉMENTATION : QUODSTAKS FUSION

## 1. STRATÉGIE DE FUSION
L'objectif est de créer un monorepo géré par **pnpm** pour maximiser la réutilisation de code et minimiser l'empreinte disque.

## 2. SERVICES MIGRÉS & ADAPTATIONS

### A. Forge UI (apps/forge-ui)
- Anciennement `editquest/forge_client`.
- Adaptation : Pointer vers `http://localhost:18791` (backend forge) et `http://localhost:3000` (gateway).
- Ajout d'un menu de navigation pour basculer entre l'IDE et le Dashboard Gateway.

### B. Forge Backend (services/forge-backend)
- Anciennement `editquest/forge_backend`.
- Adaptation : Support du mode multi-workspace pour scanner `./apps`, `./services`, et `./skills`.

### C. Gateway Central (services/gateway)
- Anciennement `QoD/gateway`.
- Adaptation : Intégration des prompts EditQuest pour la génération de spécifications directement dans le chat.

### D. RAG Engine (services/rag-engine)
- Anciennement `RAg/backend`.
- Adaptation : Service de recherche unifié pour tous les fichiers du monorepo.

## 3. ORCHESTRATION (The Master Lancer)
Le script `scripts/lancer_total.ps1` utilisera le protocole **Nuclear** :
- Nettoyage radical des ports.
- Lancement en parallèle via `Start-Process`.
- Monitoring des logs dans une fenêtre PowerShell unique ou via fichiers de logs séparés.

## 4. MÉMOIRE RAG UNIFIÉE
Tous les services utiliseront un dossier `.tiger` à la racine de `Qodstaks` pour stocker les missions globales, en plus des dossiers `.tiger` locaux par projet.

---
**VALIDATION REQUISE** : Après migration, lancer `pnpm install` à la racine. 🐯💎✨
