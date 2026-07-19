# gzmre

**Your minimalist, customizable video game collection manager**

## Overview

gzmre is a modern, client‑first video game collection manager designed for gamers who want a clean, fast, and highly customizable way to track their library across all platforms. Think of it as the "Notion for games" – a minimal interface with powerful organization, discovery, and sharing tools.

Built with performance and offline‑first principles, gzmre works seamlessly without constant internet access and offers keyboard‑driven navigation, intelligent tagging, social image generation, and an embeddable widget SDK.

## Tech Stack

- **Frontend Framework**: Vite + Vanilla Web Components
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **State & Storage**: IndexedDB, localStorage, custom event bus
- **Routing**: Client‑side hash‑based router
- **Build Tool**: pnpm, Vite
- **Deployment**: Static hosting (GitHub Pages, Vercel, Netlify)

## Prerequisites

- Node.js 18 or higher
- pnpm 8 or higher (`npm install -g pnpm`)
- Git

## Getting Started

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/gzmre.git
   cd gzmre
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Start the development server:
   ```bash
   pnpm dev
   ```

4. Open your browser to `http://localhost:5173`

## Project Structure

```
gzmre/
├── public/                 # Static assets
├── src/
│   ├── components/         # Reusable UI components (Web Components)
│   ├── core/              # Core application logic
│   │   ├── central/       # Level 1: Gateway (routing, UI orchestration)
│   │   ├── transmission/  # Level 2: Events & communication
│   │   ├── substation/    # Level 3: Business logic
│   │   ├── microgrid/     # Level 4: Data & storage
│   │   └── enduser/       # Level 5: UI components & widgets
│   ├── styles/            # Global styles, Tailwind config
│   ├── utils/             # Helper functions, constants
│   └── index.html         # Entry point
├── index.html             # Main HTML file
├── vite.config.ts         # Vite configuration
├── tailwind.config.js     # Tailwind CSS configuration
├── tsconfig.json          # TypeScript configuration
└── package.json
```

## Scripts

| Command          | Description                              |
|------------------|------------------------------------------|
| `pnpm dev`       | Start development server                 |
| `pnpm build`     | Build for production                     |
| `pnpm preview`   | Preview production build locally         |
| `pnpm lint`      | Run ESLint                               |
| `pnpm format`    | Format code with Prettier                |
| `pnpm type-check`| Run TypeScript compiler checks           |

## Environment Variables

Create a `.env` file in the project root for local development. The following variables are optional for enhanced features:

| Variable                | Description                              | Required |
|-------------------------|------------------------------------------|----------|
| `VITE_API_BASE_URL`     | Base URL for external game data API      | No       |
| `VITE_API_KEY`          | API key for game data service            | No       |
| `VITE_WS_URL`           | WebSocket URL for real‑time features     | No       |
| `VITE_DISCORD_WEBHOOK`  | Discord webhook for sharing              | No       |

## Deployment

gzmre is a static SPA and can be deployed to any static hosting service.

**Example with Vercel:**
```bash
pnpm build
vercel --prod
```

**Example with GitHub Pages:**
1. Update `vite.config.ts` with your repo name:
   ```ts
   base: '/gzmre/'
   ```
2. Build and deploy:
   ```bash
   pnpm build
   # Push the dist/ folder to the gh‑pages branch
   ```

## License

MIT