# nesttiger

A modern, high-performance welcome page built with React, TypeScript, and a custom Canvas engine, featuring the "Tiger Road Colore" brand identity with dynamic visuals and premium HeroUI components.

## Overview

nesttiger is a visually stunning, interactive welcome page designed to establish the "Tiger Road Colore" brand identity. It serves as a primary entry point that captivates users instantly with fluid animations, a sophisticated dark theme, and glassmorphism effects. The project leverages a custom Canvas Engine for high-fidelity visuals that surpass standard DOM/CSS capabilities, delivering a premium, native-like user experience with sub-100ms interaction latency.

This project is ideal for developers and teams looking for a production-ready, high-performance landing page template with modern UI/UX patterns, built with rigorous engineering standards and zero technical debt from inception.

## Tech Stack

- **Frontend Framework:** React 18 with TypeScript
- **Build Tool:** Vite
- **Styling:** Tailwind CSS
- **UI Components:** HeroUI (custom design system)
- **Animation Engine:** Custom Canvas-based rendering
- **Package Manager:** pnpm
- **Code Quality:** ESLint, Prettier

## Prerequisites

- **Node.js:** Version 18.x or higher
- **pnpm:** Version 8.x or higher
- **Git:** For version control

## Getting Started

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd nesttiger
   ```

2. Install dependencies:
   ```bash
   pnpm install
   ```

3. Start the development server:
   ```bash
   pnpm dev
   ```

4. Open your browser and navigate to `http://localhost:5173`

## Project Structure

```
nesttiger/
├── src/
│   ├── Level5_EndUser/          # Frontend application layer
│   │   ├── App.tsx              # Root application component
│   │   ├── main.tsx             # Application entry point
│   │   ├── InteractionProvider.tsx  # Interaction context provider
│   │   └── WelcomeCanvas/       # Canvas animation components
│   ├── assets/                  # Static assets (images, fonts)
│   └── styles/                  # Global styles
├── public/                      # Public assets
├── .tiger/                     # Project documentation and contracts
│   └── LLMDOC/
│       ├── INTERFACE_CONTRACTS.md
│       └── UI_ATOMIC_CATALOG.md
├── index.html                  # HTML entry point
├── vite.config.ts              # Vite configuration
├── tailwind.config.js          # Tailwind CSS configuration
├── tsconfig.json               # TypeScript configuration
└── package.json                # Project dependencies and scripts
```

## Scripts

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server |
| `pnpm build` | Build for production |
| `pnpm preview` | Preview production build locally |
| `pnpm lint` | Run ESLint for code quality |
| `pnpm format` | Format code with Prettier |
| `pnpm type-check` | Run TypeScript type checking |

## Environment Variables

This project uses minimal environment configuration. Create a `.env` file in the root directory if needed:

| Variable | Description | Default |
|----------|-------------|---------|
| `VITE_APP_TITLE` | Application title | "Tiger Road Colore" |
| `VITE_APP_DESCRIPTION` | Meta description | "Premium welcome experience" |

## Deployment

### Building for Production

1. Create a production build:
   ```bash
   pnpm build
   ```

2. The built files will be in the `dist/` directory, ready to be deployed to any static hosting service.

### Deployment Options

- **Vercel:** Connect your Git repository for automatic deployments
- **Netlify:** Drag and drop the `dist/` folder or connect via Git
- **AWS S3 + CloudFront:** For enterprise-scale deployments
- **GitHub Pages:** For simple static hosting

### Deployment Configuration

Most static hosts will work with zero configuration. For advanced setups:

1. Ensure the `dist/` directory is set as the publish directory
2. Configure clean URLs (SPA routing) if adding client-side routing later
3. Set appropriate cache headers for static assets

## License

This project is proprietary and confidential. All rights reserved.