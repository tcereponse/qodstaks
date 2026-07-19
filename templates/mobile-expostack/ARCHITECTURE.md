# Template – ExpoStack (Hono + tRPC + NativeWind)

## Objectif

Ce template est le "noyau dur" pour les applications **mobiles fullstack** au sein de Qodstaks. Il permet de partager les types et la logique entre une application mobile Expo et un backend Hono via tRPC.

## Stack
- **Mobile :** Expo (React Native) + NativeWind (Tailwind for RN)
- **Backend :** Hono
- **API :** tRPC (Type-safe)
- **Validation :** Zod

## Structure

```text
apps/
  mobile/            # Application Expo
  api/               # Backend Hono + tRPC Router
packages/
  ui/                # Composants UI compatibles mobile (NativeWind)
  core/              # Logique métier & Schémas Zod
  shared/            # Types partagés
  config/            # Configs (TS, ESLint)
```

### apps/mobile
- `app/` : Navigation Expo Router.
- `src/components/` : UI mobile.

### apps/api
- `src/index.ts` : Entrée Hono.
- `src/trpc/` : Définition des procédures.

## Scripts
- `pnpm dev:mobile` : Lance Expo Go / Metro.
- `pnpm dev:api` : Lance le backend Hono.
- `pnpm build` : Compile tout le monorepo.
- `pnpm lint` : Vérifie la qualité du code.

## Variantes
Ce template sert de base pour les profils :
- **AI-Native :** Ajout de `packages/ai`.
- **Real-time :** Ajout de `packages/realtime`.
- **Offline-First :** Ajout de `packages/offline` (SQLite).
