# Audit des Modules - Projet v9canvas_

Ce document présente le découpage modulaire du projet **v9canvas_** en 4 blocs de construction (Build Modules), alignés sur l'architecture **Pentagon 5-Level** et le plan d'implémentation. Chaque module est conçu pour être "LLM-friendly" en limitant la charge cognitive et le nombre de tokens par étape.

## Vue d'ensemble des Modules

| ID | Module | Objectif Principal | Dépendances |
|:---|:---|:---|:---|
| **M1** | **Foundation & Infra** | Mise en place du Monorepo, Shared Packages, Base de données, Auth et API Gateway. | Aucune |
| **M2** | **Canvas Engine** | Moteur de rendu (Parser), Système d'interactions et services Multi-tenant. | M1 |
| **M3** | **Product Apps** | Applications Mobile (Expo) et Admin (Web/Expo), UI, State et Mode Offline. | M1, M2 |
| **M4** | **Advanced Features** | Temps réel (WebSockets), Notifications, Paiements (Stripe), Media AI et SDK. | M1, M2, M3 |

---

## Détail des Étapes et Résultats Attendus

### Module M1 – Foundation & Infra
*Focus : Structure, Typage et Services de base.*

| Étape | Sous-module | Résultat attendu (Audit) | Artefacts Clés |
|:---|:---|:---|:---|
| M1.1 | **Monorepo & Tooling** | Environnement de développement opérationnel avec TurboRepo. | `package.json`, `pnpm-workspace.yaml`, `turbo.json`, `docker-compose.yml` |
| M1.2 | **Shared Packages** | Packages partagés compilables et utilisables par les apps/services. | `packages/shared/`, `packages/ui/` |
| M1.3 | **Pentagon Types** | Typage complet des 5 niveaux d'architecture (Level 1 à 5). | `packages/shared/src/architecture/LevelX/types.ts` |
| M1.4 | **LLM Docs Pillars** | Documentation structurée pour guider les agents IA (Contrats, Schémas, UI). | `.tiger/LLMDOC/*.md` |
| M1.5 | **DB Multi-tenant** | Schéma Prisma valide avec isolation RLS (Row Level Security). | `schema.prisma` (Tenants, Users, Projects) |
| M1.6 | **Auth & API Gateway** | Authentification Clerk intégrée et Gateway Hono sécurisée. | `services/gateway/`, `packages/shared/src/auth/` |
| M1.7 | **Cache & Storage** | Clients Redis et Storage (R2/S3) configurés. | `redis.ts`, `r2.ts`, `s3.ts` |

### Module M2 – Canvas Engine & Interaction
*Focus : Intelligence du Canvas et Logique Métier.*

| Étape | Sous-module | Résultat attendu (Audit) | Artefacts Clés |
|:---|:---|:---|:---|
| M2.1 | **Canvas Parser** | Conversion de la spécification JSON en arbre de composants. | `packages/canvas-parser/src/parser/` |
| M2.2 | **Generators** | Générateurs de composants pour React Native et Web. | `generators/react-native.tsx`, `generators/web.tsx` |
| M2.3 | **Interaction Mapping** | Mapping des bindings (navigate, openUrl, notification, etc.). | `packages/interaction-engine/src/bindings/` |
| M2.4 | **Interaction Runtime** | Moteur d'exécution des interactions avec gestion des conditions. | `runtime/executor.ts`, `runtime/conditions.ts` |
| M2.5 | **Tenant Services** | Gestionnaire de tenants, quotas et monitoring d'usage. | `tenant-manager.ts`, `usage-tracker.ts` |

### Module M3 – Product Apps (Mobile & Admin)
*Focus : Expérience Utilisateur et Interface Finale.*

| Étape | Sous-module | Résultat attendu (Audit) | Artefacts Clés |
|:---|:---|:---|:---|
| M3.1 | **Mobile Foundation** | App mobile Expo fonctionnelle avec Thème NextUI (Glassmorphism). | `apps/mobile/app/_layout.tsx`, `ThemeProvider.tsx` |
| M3.2 | **Dashboard Mobile** | Interface de gestion des projets et actions rapides. | `ProjectGrid.tsx`, `QuickActions.tsx` |
| M3.3 | **Canvas Editor** | Éditeur visuel intégrant le CanvasRenderer et la Toolbar. | `CanvasRenderer.tsx`, `Toolbar.tsx` |
| M3.4 | **State & Offline** | Gestion du state avec Zustand et file d'attente de synchro offline. | `canvas.store.ts`, `offline/queue.ts` |
| M3.5 | **Admin Interface** | Dashboard d'administration pour la gestion globale (Tenants, Users). | `apps/admin/`, `AdminSidebar.tsx` |

### Module M4 – Advanced Features & SDK
*Focus : Fonctionnalités Premium et Extensibilité.*

| Étape | Sous-module | Résultat attendu (Audit) | Artefacts Clés |
|:---|:---|:---|:---|
| M4.1 | **Real-time Core** | Serveur WebSockets pour la collaboration en direct (Curseurs, Sync). | `services/realtime/`, `sync-engine.ts` |
| M4.2 | **Push Notifications** | Système de notifications multi-canal (Expo, Email, Discord). | `dispatchers/push.ts`, `usePushNotifications.ts` |
| M4.3 | **Stripe Payments** | Intégration complète des paiements et abonnements. | `stripe/client.ts`, `webhooks.ts`, `BillingUI.tsx` |
| M4.4 | **Media AI** | Services de transcription (Whisper) et d'optimisation media. | `transcription/whisper.ts`, `optimizer/image.ts` |
| M4.5 | **Widget SDK** | Package permettant d'intégrer le Canvas dans des sites tiers. | `packages/sdk/`, `CanvasEmbed.tsx` |

---

## Recommandations de Mise en Place (Dev Senior)

1. **Approche Modulaire** : Ne jamais tenter de générer plus d'un sous-module à la fois pour éviter la saturation du contexte.
2. **Contrats d'Interface** : Toujours définir les types dans `packages/shared` avant d'implémenter la logique dans les services.
3. **Audit Continu** : Utiliser le fichier `PROGRESS.json` pour suivre l'état d'avancement de chaque étape.
4. **Validation RLS** : Tester systématiquement l'isolation des données entre tenants dès la phase M1.5.
