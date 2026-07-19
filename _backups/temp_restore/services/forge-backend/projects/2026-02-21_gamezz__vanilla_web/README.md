# gamezz

A modern, intuitive, and comprehensive video game cataloging platform that allows players to discover, organize, and share their game collections.

## Overview

**gamezz** is a full-featured web application built with vanilla HTML, CSS, and JavaScript. It serves as a centralized hub for video game enthusiasts to manage their digital libraries. Users can add games with rich metadata, organize them into custom collections, perform real-time searches with advanced filters, and automatically generate cover art for titles missing official imagery.

The project is designed for a wide audience, including casual gamers, hardcore collectors, indie developers looking to showcase their titles, and journalists or critics needing a reference tool.

## Tech Stack

- **Core**: Vanilla HTML5, CSS3, JavaScript (ES6+)
- **Architecture**: Custom modular architecture (Pentagon Pattern)
- **Styling**: Pure CSS with CSS Custom Properties (Variables)
- **Data Persistence**: Browser LocalStorage API
- **Build Tool**: Vite (for development and bundling)
- **Package Manager**: pnpm
- **Code Quality**: ESLint, Prettier

## Prerequisites

Ensure you have the following installed on your system:

- **Node.js**: Version 18.x or higher
- **pnpm**: Version 8.x or higher
- A modern web browser (Chrome 90+, Firefox 88+, Safari 14+)

## Getting Started

Follow these steps to set up the project locally:

1.  **Clone the repository**
    ```bash
    git clone <repository-url>
    cd gamezz
    ```

2.  **Install dependencies**
    ```bash
    pnpm install
    ```

3.  **Start the development server**
    ```bash
    pnpm dev
    ```
    The application will be available at `http://localhost:5173` (or the next available port).

## Project Structure

The project follows a modular, layered architecture for clear separation of concerns.

```
gamezz/
├── index.html                    # Single entry point (SPA)
├── style.css                     # Global styles and CSS variables
├── script.js                     # Main application entry point
├── assets/
│   ├── css/                      # Modular CSS components
│   │   ├── layout.css
│   │   ├── components.css
│   │   └── utilities.css
│   └── js/                       # Core application modules
│       ├── core/                 # Niveau 1: Central (Gateway)
│       │   ├── router.js
│       │   └── ui-controller.js
│       ├── events/               # Niveau 2: Transmission (Events)
│       │   ├── event-bus.js
│       │   ├── state-manager.js
│       │   └── api-client.js
│       ├── logic/                # Niveau 3: Substation (Logic)
│       │   ├── game-manager.js
│       │   ├── search-engine.js
│       │   ├── image-generator.js
│       │   └── collection-manager.js
│       ├── data/                 # Niveau 4: Microgrid (Data)
│       │   ├── local-storage.js
│       │   ├── cache-manager.js
│       │   └── data-sync.js
│       └── state/                # Niveau 5: EndUser (State)
│           ├── user-preferences.js
│           ├── ui-state.js
│           └── session-manager.js
├── public/                       # Static assets (fonts, icons, fallback images)
└── package.json
```

## Scripts

The following `pnpm` scripts are available in the project root:

| Command         | Description                                                                 |
| :-------------- | :-------------------------------------------------------------------------- |
| `pnpm dev`      | Starts the Vite development server with hot module replacement (HMR).       |
| `pnpm build`    | Builds the project for production. Outputs to the `dist/` directory.        |
| `pnpm preview`  | Serves the production build from the `dist/` directory locally for preview. |
| `pnpm lint`     | Runs ESLint to analyze code for potential problems and enforce style rules. |
| `pnpm format`   | Runs Prettier to format all project files.                                  |

## Environment Variables

The application is currently configured for client-side operation. For future backend integration, create a `.env` file in the project root. The following variables are anticipated:

| Variable Name         | Description                                      | Example                          |
| :-------------------- | :----------------------------------------------- | :------------------------------- |
| `VITE_API_BASE_URL`   | Base URL for the backend API (future use).       | `https://api.gamezz.example.com` |
| `VITE_IMAGE_API_KEY`  | API key for the image generation service (future use). | `sk-...`                         |

## Deployment

The application is built as a static site. To deploy:

1.  Build the production bundle:
    ```bash
    pnpm build
    ```
2.  The `dist/` directory will contain all optimized HTML, CSS, and JS files.
3.  Deploy the contents of the `dist/` folder to any static hosting service, such as:
    - **Vercel**
    - **Netlify**
    - **GitHub Pages**
    - **Cloudflare Pages**
    - Any traditional web server (Apache, Nginx)

## License

This project is proprietary. All rights reserved.