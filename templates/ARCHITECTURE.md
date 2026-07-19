# Qodstaks Templates – Architecture

## But

Qodstaks fournit un ensemble de **templates officiels** pour créer des projets sur différentes stacks (web, mobile, desktop, data, natif) avec une structure hiérarchique standardisée (dossiers / fichiers types).

Chaque template respecte les mêmes principes :

- Monorepo pnpm possible (apps / packages / tools).
- Stack minimaliste : framework principal + UI + API + DB + validation (selon le contexte).
- Pas de dépendances “bonus” non justifiées.
- Fichiers d’entrée et conventions toujours au même endroit.

## Organisation globale

Les templates sont rangés par famille dans `templates/` :

- `templates/web-react-vite-heroui-canvas`
- `templates/web-next-trpc-heroui`
- `templates/web-astro-heroui`
- `templates/web-vanilla-canvas`
- `templates/mobile-expostack`
- `templates/mobile-solito`
- `templates/desktop-electron-heroui`
- `templates/desktop-tauri-heroui`
- `templates/game-webgpu`
- `templates/data-streamlit-ia`
- `templates/enterprise-monorepo-turbo`
- etc.

Chaque template contient :

- `apps/` – applications déployables (front, backend, workers, extension).
- `packages/` – librairies partagées (ui, core, db, config).
- `tools/` – scripts/CLI/outils build.
- `pnpm-workspace.yaml` – définition des workspaces (quand monorepo).
- `ARCHITECTURE.md` – description spécifique du template.

## Conventions communes

### Monorepo (quand applicable)

```yaml
# pnpm-workspace.yaml
packages:
  - "apps/*"
  - "packages/*"
  - "tools/*"
```

**apps/** : chaque app = un binaire / service / front déployable.

**packages/** :
- **ui** : Design system / composants (ex: HeroUI).
- **core** : logique métier partagée.
- **db** : ORM + migrations (Prisma / Drizzle / autre).
- **config** : tsconfig/eslint/tailwind/etc.

**tools/** :
- scripts Node / TS, CLI, helpers CI.

### Nommage packages internes
Tous les packages internes utilisent un scope unique : `@qodstaks/*`.
Liens internes en `workspace:*` :
```json
"@qodstaks/ui": "workspace:*"
```

### Root minimal
Le root ne contient que des outils (`pnpm`, `turbo`, `typescript`), jamais de code applicatif.
Scripts root standard :
```json
{
  "scripts": {
    "dev": "pnpm -C apps/web dev",
    "build": "pnpm -r build",
    "lint": "pnpm -r lint",
    "clean": "pnpm -r exec rm -rf node_modules && pnpm store prune"
  }
}
```

## Règle d'Or
**Un projet = une famille de stack = un template canonique.**
Toujours partir d'un template, jamais d'un projet existant copié/collé.
