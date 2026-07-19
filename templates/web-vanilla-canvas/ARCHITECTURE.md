# Template – HTML/CSS/JS Vanilla + Canvas Engine

## Objectif

Ce template est conçu pour des **expériences ultra-légères** (mini-apps, démos graphiques, outils simples) sans les lourdeurs d'un bundler complexe. Il utilise le Vanilla JS et le Canvas Engine de Qodstaks.

## Stack
- **Langage :** JavaScript (ES6+) / HTML5 / CSS3
- **Moteur :** Canvas Engine (Vanilla version)
- **UI :** Custom CSS / Tailwind via JS

## Structure

```text
apps/
  web/               # Application Vanilla (index.html, script.js)
packages/
  canvas-engine/     # Moteur canvas vanilla
  config/            # Configs minimales
```

### apps/web
- `index.html` : Structure de base, icônes Lucide via CDN.
- `style.css` : Styles globaux et glassmorphism.
- `src/main.js` : Point d'entrée de la logique.

## Scripts
- `pnpm dev` : Lance un serveur statique (Vite en mode static ou simple http-server).
- `pnpm lint` : Vérifie la syntaxe JavaScript.
