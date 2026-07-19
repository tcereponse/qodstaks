# page_ - Tiger IA Landing Page

## Overview

A professional, immersive landing page for Tiger IA, serving as the official showcase and primary entry point for users. This single-page application embodies the Tiger IA brand identity—power, precision, innovation—while delivering a smooth, modern user experience. Built with a strict, zero-TODO architecture, the page is not only informative but also a demonstration of ScoutAI's engineering principles and the Fichtec methodology.

The project is designed for stakeholders, potential clients, and users seeking a first impression of the Tiger IA brand, providing a visually striking and technically flawless digital front door.

## Tech Stack

This project is built with a minimal, high-performance vanilla web stack:

*   **HTML5**: Semantic markup for structure and accessibility.
*   **CSS3**: Modern styling with CSS Grid, Flexbox, Custom Properties (CSS Variables), and keyframe animations.
*   **Vanilla JavaScript (ES6+)**: Lightweight, non-framework logic for interactivity and DOM manipulation.

**Architecture Rationale:** For a focused, static landing page, a complex framework (React, Next.js) would introduce unnecessary overhead. The vanilla web stack provides direct control, optimal performance, and maximum portability, aligning with the project's mandate for simplicity and technical rigor.

## Prerequisites

This is a static website with no build step. The only requirement is a modern web browser (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+) to view and interact with the page.

No Node.js, package managers, or CLI tools are required for development or production use.

## Getting Started

To run the project locally, simply open the `index.html` file in your web browser.

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd page_
    ```

2.  **Launch the application:**
    Open the `index.html` file directly in your browser, or use a simple local HTTP server for the best experience (optional).

    **Using Python (one-liner):**
    ```bash
    # Python 3
    python3 -m http.server 8000
    ```
    Then navigate to `http://localhost:8000` in your browser.

    **Using Node.js (one-liner):**
    ```bash
    npx serve .
    ```

## Project Structure

The project follows a clean, separation-of-concerns architecture inspired by the Pentagon model, adapted for a static web page.

```
page_/
├── index.html          # Niveau 5 - EndUser (UI & State): The main HTML structure.
├── style.css           # Niveau 4 - Microgrid (Data & Components): All styles, layout, and visual states.
├── script.js           # Niveau 3 - Substation (Logic & Control): Event listeners and DOM manipulation.
└── README.md           # This file.
```

## Scripts

As a vanilla HTML/CSS/JS project, there are no build scripts or package manager commands. Development involves directly editing the source files (`index.html`, `style.css`, `script.js`) and refreshing the browser.

## Environment Variables

No environment variables are required for this static application. All configuration is contained within the source code.

## Deployment

Deployment is straightforward due to the static nature of the project. The entire application consists of the three core files (`index.html`, `style.css`, `script.js`).

**Steps:**
1.  Ensure all files are in the root directory as per the project structure.
2.  Upload the entire directory to any static web hosting service.

**Recommended Hosting Platforms:**
*   **GitHub Pages:** Connect your repository and enable Pages in the settings.
*   **Netlify:** Drag and drop the project folder or connect your Git repository.
*   **Vercel:** Import your Git repository for automatic deployments.
*   **Any traditional web server (Apache, NGINX):** Place the files in the server's web root directory.

## License

All rights reserved. This project and its source code are proprietary.