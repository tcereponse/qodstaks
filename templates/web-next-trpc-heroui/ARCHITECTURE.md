# Template – Next.js (App Router) / T3 Stack + HeroUI + Canvas Engine

## Objectif

Ce template est la référence pour les projets **SaaS, SEO et multi-pages** au sein de Qodstaks. Il utilise la puissance du Next.js App Router couplée à tRPC pour une sécurité de type de bout en bout.

## Stack
- **Framework :** Next.js 14+ (App Router)
- **API :** tRPC
- **UI :** HeroUI + Tailwind CSS
- **DB :** Prisma / Drizzle
- **Validation :** Zod

## Structure

```text
apps/
  web/               # Application Next.js (Frontend + API Routes)
packages/
  ui/                # Design system (HeroUI)
  core/              # Logique métier / Services
  canvas-engine/     # Moteur canvas
  db/                # Schéma Prisma & Client
  config/            # Configs partagées
```

### apps/web
- `src/app/` : Pages, Layouts et API Route pour tRPC.
- `src/server/` : Procédures tRPC (routers, procedures).

### packages/db
- Contient le fichier `schema.prisma` et le client généré.

## Scripts
- `pnpm dev` : Lance le serveur de développement Next.js.
- `pnpm build` : Compile tout le monorepo.
- `pnpm lint` : Vérifie la qualité du code.
