# Template – Electron + React + HeroUI

## Objectif

Ce template est la base pour les **applications desktop lourdes** (IDE, clients de gestion, outils système) au sein de Qodstaks. Il combine la puissance de l'accès système d'Electron avec une interface premium React + HeroUI.

## Stack
- **Framework :** Electron + React (via Vite)
- **UI :** HeroUI + Tailwind CSS
- **Communication :** IPC (Inter-Process Communication)

## Structure

```text
apps/
  desktop/           # Application Electron (Main + Renderer)
packages/
  ui/                # Design system (HeroUI)
  core/              # Logique métier / Services OS
  config/            # Configs (TS, Tailwind, Electron)
```

### apps/desktop
- `electron/` : Code du process Main et Preload (Node.js).
- `renderer/` : Code du process Renderer (React + Vite).

## Scripts
- `pnpm dev` : Lance l'application en mode développement.
- `pnpm build` : Compile le renderer et le main, puis package l'app.
- `pnpm lint` : Vérifie la qualité du code.

## Conventions
Toutes les interactions avec le système (fichiers, réseau, OS) passent par le process `Main` via le `Preload` script pour garantir la sécurité.
