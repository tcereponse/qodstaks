# Template – React Vite + HeroUI + Canvas Engine

## Objectif

Ce template fournit une base pour des applications **React + Vite** avec :

- HeroUI comme bibliothèque UI premium.
- Tailwind CSS pour les utilitaires CSS.
- Un Canvas Engine générique pour le rendu 2D/3D ou des UIs générées depuis des canvas.

Il est conçu comme un monorepo pnpm minimal, prêt à être instancié par Qodstaks pour des projets “Canvas-to-Code Premium UI (Pentagon)”.

## Structure

```text
apps/
  web/               # Application web principale (React + Vite)
packages/
  ui/                # Design system partagé (HeroUI + composants maison)
  canvas-engine/     # Moteur canvas générique (Engine, Scene, Renderer)
  config/            # Config partagée (TS, ESLint, Tailwind)
tools/
  scripts/           # Scripts d’orchestration (optionnel)
```

### apps/web
Responsable de :
- Le shell de l’app (layout, routing).
- La composition des composants UI (HeroUI + @qodstaks/ui).
- L’intégration du Canvas Engine pour les pages canvas.

### packages/ui
Responsable de :
- Composants UI réutilisables (Button, Card, etc.).
- Paramétrage HeroUI commun (thèmes, provider, etc.).

### packages/canvas-engine
Responsable de :
- API du moteur Canvas générique (Engine, Scene, Renderer).
- Abstractions pour manipuler des scènes, nodes, etc.

### packages/config
Responsable de :
- `tsconfig.base.json` – base TypeScript partagée.
- `eslint.config.mjs` – règles ESLint partagées.
- `tailwind.config.cjs` – config Tailwind + HeroUI.

## Règles de dépendances
Tous les packages internes utilisent le scope `@qodstaks/*` et `workspace:*`.

## Scripts
- `pnpm dev` – lance Vite sur `apps/web`.
- `pnpm build` – build tous les packages et l’app web.
- `pnpm lint` – lint tous les packages.
- `pnpm clean` – suppression node_modules.
