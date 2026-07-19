# Template – Astro + HeroUI Islands

## Objectif

Ce template est optimisé pour les projets **axés sur le contenu** (landing pages, blogs, documentation) qui nécessitent des interactions premium via des "islands" React (HeroUI).

## Stack
- **Framework :** Astro 4+
- **UI :** HeroUI + Tailwind CSS (via React Islands)
- **Language :** TypeScript

## Structure

```text
apps/
  web/               # Application Astro
packages/
  ui/                # Design system (Composants React HeroUI)
  config/            # Configs partagées
```

### apps/web
- `src/pages/` : Routes Astro (.astro ou .md).
- `src/components/` : Composants Astro et wrappers d'islands React.

## Scripts
- `pnpm dev` : Lance le serveur de développement Astro.
- `pnpm build` : Compile le site statique ou hybride.
- `pnpm lint` : Vérifie la qualité du code.
