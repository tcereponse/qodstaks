# Template – Tauri + React + HeroUI

## Objectif

Ce template est conçu pour les **applications desktop légères et performantes** au sein de Qodstaks. Contrairement à Electron, Tauri utilise le moteur Web natif de l'OS et un backend en **Rust**, ce qui réduit drastiquement la taille du binaire final.

## Stack
- **Frontend :** React + Vite + HeroUI + Tailwind CSS
- **Backend :** Rust (Tauri Core)
- **Communication :** Commands & Events (invoke)

## Structure

```text
apps/
  desktop/
    src/             # Frontend React
    src-tauri/       # Backend Rust
packages/
  ui/                # Design system (HeroUI)
  core/              # Logique métier partagée
  config/            # Configs (TS, Tailwind, Tauri)
```

### apps/desktop
- `src/` : Application React classique.
- `src-tauri/` : Configuration Tauri, icônes, et logique Rust.

## Scripts
- `pnpm dev` : Lance l'application en mode développement (Vite + Tauri dev).
- `pnpm build` : Compile le frontend et le binaire Rust.
- `pnpm lint` : Vérifie la qualité du code (ESLint + Cargo clippy).

## Avantages
- Taille de bundle réduite (quelques Mo).
- Sécurité renforcée grâce à Rust.
- Consommation mémoire optimisée.
