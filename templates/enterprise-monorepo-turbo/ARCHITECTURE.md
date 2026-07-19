# Template – Enterprise Pentagon Hub

## Objectif

Ce template est le **noyau d'entreprise** de Qodstaks. Il est conçu pour les produits à grande échelle nécessitant plusieurs applications Web, des APIs complexes, des workers de fond et de nombreuses librairies partagées.

## Structure "Pentagon"

```text
apps/
  web/               # Frontend Next.js / React
  admin/             # Dashboard administration
services/
  api/               # API Gateway / Backend Principal (NestJS / Hono)
  worker/            # Jobs asynchrones (BullMQ / Cron)
packages/
  ui/                # Design System (HeroUI)
  db/                # ORM / Schémas (Prisma / Drizzle)
  core/              # Logique métier universelle
  config/            # Configs ESLint, TS, Tailwind
  shared/            # Utilitaires communs
tools/
  cli/               # Outils de ligne de commande internes
```

## Orchestration
- **Turbo :** Gère le cache de build et l'exécution parallèle.
- **pnpm :** Workspace manager pour une gestion efficace des dépendances.

## Scripts
- `pnpm dev` : Lance tout l'écosystème en parallèle via Turbo.
- `pnpm build` : Build optimisé avec cache.
- `pnpm lint` : Validation globale.

## Règle de dépendances
Tous les services consomment `@qodstaks/core` et `@qodstaks/db` pour garantir l'intégrité des types à travers tout le système.
