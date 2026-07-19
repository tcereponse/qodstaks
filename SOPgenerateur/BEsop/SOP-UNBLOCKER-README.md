# SOP Unblocker System - Documentation

## 🚀 Vue d'ensemble

Le **SOP Unblocker System** est un système intelligent de déblocage de projets qui combine:

- **Détection automatique de projets** (Expo, React, Electron, Node/TS)
- **Pipeline de diagnostic orchestré** (env check, install, lint, test, dev)
- **Analyse intelligente des logs** avec détection de patterns d'erreurs
- **Génération de SOP (Standard Operating Procedures)** via IA (Google Gemini)
- **Agent réparateur dynamique** capable d'appliquer automatiquement les corrections
- **Recherche sémantique (RAG)** avec Supabase + pgvector pour réutiliser les solutions passées
- **Interface web moderne** avec Next.js 16 et shadcn/ui

## 📋 Architecture du Système

### Core Domain

```
src/lib/
├── sop-types.ts              # Types partagés pour tout le système
├── project-scanner.ts        # Détection de projets
├── log-analyzer.ts           # Analyse des logs
├── process-manager.ts        # Exécution des commandes
├── sop-store.ts             # Persistance des SOP
├── ai-client.ts             # Intégration Google Gemini
├── unblock-engine.ts        # Pipeline orchestré
└── repair-agent.ts          # Agent réparateur
```

### API Routes

```
src/app/api/
├── projects/
│   └── route.ts            # GET (liste), POST (scan)
├── unblock/
│   └── route.ts            # POST (exécuter pipeline)
└── sops/
    └── route.ts            # GET (liste), POST (recherche RAG)
```

### Frontend

```
src/
├── app/
│   └── page.tsx            # Page principale
└── components/
    └── sop-unblocker-dashboard.tsx   # Dashboard principal
```

## 🗄️ Base de Données

### Schémas Prisma

| Modèle | Description |
|---------|-------------|
| `Project` | Métadonnées des projets scannés |
| `Run` | Exécutions du pipeline de déblocage |
| `Issue` | Erreurs détectées dans les logs |
| `Sop` | Documents SOP générés |
| `SopIssue` | Relation SOP ↔ Issues |
| `FixPlan` | Plans de réparation générés par IA |
| `Repair` | Actions de réparation appliquées |

## 🔧 Fonctionnalités Principales

### 1. Détection de Projets

Le `ProjectScanner` scanne les répertoires pour détecter automatiquement les projets:

- **Expo**: Détection de `app.json`, `app.config.*`, ou dépendance `expo`
- **React Web**: Détection de `react` et `react-dom`
- **Electron**: Détection de la dépendance `electron`
- **Node/TS**: Détection de `tsconfig.json`
- **Unknown**: Autres projets avec `package.json`

### 2. Pipeline de Diagnostic

L'`UnblockEngine` exécute un pipeline en 5 étapes:

1. **Env Check** - Vérification de l'environnement (Node, pnpm)
2. **Install** - Installation des dépendances
3. **Lint** - Exécution du linting
4. **Test** - Exécution des tests
5. **Dev** - Démarrage du serveur de développement

### 3. Analyse des Logs

Le `LogAnalyzer` détecte automatiquement les erreurs:

- **TypeScript**: Erreurs de compilation TS, modules introuvables
- **ESLint**: Violations de style et erreurs de linting
- **Metro** (Expo/RN): Erreurs de bundling Metro
- **Webpack**: Erreurs de compilation Webpack
- **Node Deprecation**: Avertissements de dépréciation
- **Dependency**: Dépendances manquantes ou incompatibles
- **Runtime**: Erreurs d'exécution (ReferenceError, TypeError, etc.)

### 4. Génération de SOP

Le système génère automatiquement des SOP contenant:

- **Summary**: Résumé du problème et solution
- **Root Cause**: Analyse de la cause racine
- **Steps**: Étapes détaillées de résolution
- **Commands**: Commandes à exécuter
- **File Edits**: Modifications de fichiers nécessaires

### 5. IA Integration

L'`AiClient` utilise **Google Gemini** via `z-ai-web-dev-sdk` pour:

- Analyser les problèmes détectés
- Générer des plans de réparation (FixPlan)
- Suggérer des commandes et modifications de fichiers
- Évaluer la confiance de chaque solution (low/medium/high)

### 6. Agent Réparateur

Le `RepairAgent` peut:

- Appliquer automatiquement les corrections sur les fichiers
- Créer des backups avant modifications
- Exécuter des commandes de réparation
- Valider les réparations en ré-exécutant le pipeline
- Effectuer des rollbacks en cas d'échec

### 7. RAG avec Supabase

Le système supporte la recherche sémantique:

- Stockage des SOP avec embeddings vectoriels
- Recherche de SOP similaires pour de nouveaux problèmes
- Enrichissement du contexte IA avec les solutions passées
- Synchronisation locale ↔ cloud

## 📡 API Endpoints

### Projects

```bash
# Lister tous les projets
GET /api/projects

# Scanner de nouveaux projets
POST /api/projects
Body: { rootPaths?: string[], maxDepth?: number }
```

### Unblock Pipeline

```bash
# Exécuter le pipeline sur un projet
POST /api/unblock/run
Body: { projectId: string, pipelineSteps?: PipelineStep[] }
```

### SOPs

```bash
# Lister tous les SOPs
GET /api/sops

# Lister les SOPs d'un projet
GET /api/sops?projectId={id}

# Rechercher des SOPs similaires (RAG)
POST /api/sops/search
Body: { query: string, limit?: number }
```

## 🎯 Utilisation

### 1. Scanner des Projets

```typescript
const response = await fetch('/api/projects?rescan=true');
const { success, data: projects } = await response.json();
```

### 2. Diagnostiquer un Projet

```typescript
const response = await fetch('/api/unblock/run', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ projectId: 'proj_123' })
});

const { success, data } = await response.json();
// data.runId contient l'ID de l'exécution
```

### 3. Rechercher des SOPs

```typescript
const response = await fetch('/api/sops/search', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: 'TypeScript error module not found',
    limit: 5
  })
});

const { success, data } = await response.json();
// data contient les SOPs similaires avec scores
```

## 🔮 Roadmap

### Phase 1: Core (✅ Complété)
- [x] Détection de projets
- [x] Pipeline de diagnostic
- [x] Analyse des logs
- [x] Génération de SOP
- [x] Intégration IA

### Phase 2: Frontend (✅ Complété)
- [x] Dashboard principal
- [x] Liste des projets
- [x] Interface SOP
- [x] API REST

### Phase 3: Avancé (⏳ En cours)
- [ ] WebSocket pour logs en temps réel
- [ ] Timeline des exécutions
- [ ] Console de logs interactive
- [ ] Statistiques MTTR

### Phase 4: Extension (⏳ Planifié)
- [ ] Extension VS Code
- [ ] Dossier SOP partagé multi-projets
- [ ] RAG avec Supabase complet
- [ ] Notifications push

## 🛠️ Configuration

### Variables d'Environnement

```bash
# Base de données (SQLite par défaut)
DATABASE_URL="file:./db/custom.db"

# Supabase (optionnel, pour RAG cloud)
SUPABASE_URL="https://xxx.supabase.co"
SUPABASE_SERVICE_KEY="eyJ..."

# Modèle IA (default: gemini-2.0-flash-exp)
AI_MODEL="gemini-2.0-flash-exp"
```

## 📊 Métriques

### MTTR (Mean Time To Repair)

- **Cible incidents connus**: < 15 minutes
- **Cible incidents nouveaux**: < 60 minutes

### KPIs Suivis

- Nombre total de projets scannés
- Nombre de SOP générés
- Confiance moyenne des FixPlans
- Temps moyen de réparation
- Taux de succès des réparations automatiques

## 🔐 Sécurité

- **Isolation**: Les commandes s'exécutent côté serveur uniquement
- **Validation**: Toutes les entrées sont validées
- **Backups**: Les fichiers sont sauvegardés avant modification
- **Rollback**: Possibilité d'annuler les réparations

## 🤝 Contribution

Le système est conçu pour être extensible:

- Ajouter de nouveaux patterns de détection d'erreurs dans `LogAnalyzer`
- Étendre les types de projets dans `ProjectScanner`
- Intégrer d'autres modèles IA dans `AiClient`
- Personnaliser l'interface dans le dashboard

## 📝 Notes

- Le système utilise **Next.js 16** avec App Router
- La base de données par défaut est **SQLite** (Prisma)
- L'IA est fournie par **Google Gemini** via `z-ai-web-dev-sdk`
- L'interface utilise **shadcn/ui** pour un design moderne
- Le support **Supabase + pgvector** est optionnel

---

**Version**: 1.0.0
**Date**: 2025-01-12
**Tech Stack**: Next.js 16, React 19, Prisma, shadcn/ui, Google Gemini
