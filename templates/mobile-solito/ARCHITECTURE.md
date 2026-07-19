# Template – Solito (Next.js + Expo Shared)

## Objectif

Ce template est conçu pour le **partage maximal de code** entre le Web (Next.js) et le Mobile (Expo). Grâce à Solito, les écrans et la navigation sont définis une seule fois dans un package partagé et consommés par les deux plateformes.

## Stack
- **Web :** Next.js 14+
- **Mobile :** Expo (React Native)
- **Partage :** Solito (Unified Navigation)
- **UI :** NativeWind (Tailwind for all)

## Structure

```text
apps/
  web/               # Application Next.js (Wrapper)
  mobile/            # Application Expo (Wrapper)
packages/
  app/               # LE COEUR : Écrans, Navigation, Features partagées
  ui/                # Composants atomiques NativeWind
  core/              # Logique métier
  config/            # Configs (TS, Tailwind, Solito)
```

### packages/app
C'est ici que vit l'application. Les dossiers `apps/web` et `apps/mobile` ne sont que des "shells" qui importent les écrans de `packages/app`.

## Scripts
- `pnpm dev:web` : Lance Next.js.
- `pnpm dev:mobile` : Lance Expo.
- `pnpm build` : Compile tout le monorepo.
- `pnpm lint` : Vérifie la qualité du code.
