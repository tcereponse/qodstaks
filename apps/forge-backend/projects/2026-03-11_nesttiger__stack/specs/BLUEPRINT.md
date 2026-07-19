# BLUEPRINT - Tiger Road Colore Welcome Page (Standard Nuclear 2.0)

## 1. VISION & STRATEGIC POSITIONING

**Why:** To create a visually stunning, high-performance welcome page that establishes the "Tiger Road Colore" brand identity. This page serves as the primary entry point, designed to captivate users instantly with dynamic visuals and a premium, interactive experience.

**Competitive Edge:**
- **Canvas-Powered UI:** Leverages a custom Canvas Engine for fluid, high-fidelity animations and visual effects that surpass standard DOM/CSS capabilities.
- **HeroUI Premium Design:** Utilizes a polished, dark-themed design system with glassmorphism effects for a modern, sophisticated aesthetic.
- **Zero-Latency Interaction:** Engineered for sub-100ms response times on all user interactions, creating a seamless, native-like feel.
- **Autonomous Engineering:** Built with the "Zero TODO" ScoutAI rigor, ensuring a production-ready, fully functional artifact from the first generation.

## 2. CORE TECHNICAL OBJECTIVES

### Functional Objectives:
1.  **Dynamic Welcome Canvas:** A central, animated canvas element that visually represents the "Tiger Road Colore" theme.
2.  **HeroUI Component Integration:** Implementation of HeroUI's `Card`, `Button`, and typography components with dark theme and glassmorphism.
3.  **Interactive Bindings:** Canvas and UI elements must respond to user interactions (hover, click) via the `InteractionProvider`.
4.  **Responsive Layout:** Flawless presentation across desktop and mobile viewports.

### Non-Functional Objectives (NFRS):
- **Latency:** All UI interactions (hover states, clicks) must have a visual feedback latency of **<100ms**.
- **Scalability:** The static architecture is inherently scalable. Asset delivery should be optimized via Vite's bundling.
- **Memory Hygiene:** Canvas animations must be garbage-collected properly on component unmount to prevent memory leaks.
- **Cross-Platform:** The web app must function identically on Chrome, Firefox, and Safari (latest versions).

## 3. PENTAGON ARCHITECTURE 2.0 (Simple Mode)

Given the **SIMPLE** mandate, the architecture is condensed into the essential `Level5_EndUser` layer, with implicit contracts for other levels. The `simpleArch` of the selected stack is strictly followed.

*   **Level 5: EndUser (Frontend State & UI)**
    *   **Module:** `src/Level5_EndUser/`
    *   **Components:**
        *   `App.tsx`: Root application component. Orchestrates the layout, integrates the `InteractionProvider`, and renders the `WelcomeCanvas` and HeroUI components.
        *   `main.tsx`: Application entry point. Wraps `App` with `HeroUIProvider` and `React.StrictMode`.
        *   `index.css`: Global Tailwind CSS directives and base styles. Enforces dark theme and glassmorphism utilities.
    *   **Engine/Bindings:**
        *   `InteractionProvider.tsx`: Context provider that defines and exposes interaction functions (`openUrl`, `showNotification`) to child components. The Canvas and buttons will bind to these.

*   **Levels 1-4 (Implicit/Stubbed for Simple Mode):**
    *   **Level 1 (Central):** Implicitly handled by Vite's dev server and build process.
    *   **Level 2 (Transmission):** Interaction events are passed to the `InteractionProvider` but have no backend network logic.
    *   **Level 3 (Substation):** Business logic for color themes and animation sequences is contained within the React components and hooks.
    *   **Level 4 (Microgrid):** No persistent data layer required. Assets are served from the `public/` directory.

## 4. NUCLEAR DOCUMENTATION PILLARS (`.tiger/LLMDOC/`)

### INTERFACE_CONTRACTS
```typescript
// InteractionEngine Contract
interface InteractionEngine {
  openUrl: (url: string) => void;
  showNotification: (title: string, message: string) => void;
}

// Canvas Element Contract
interface CanvasElement {
  id: string;
  type: 'rectangle' | 'circle' | 'path' | 'text';
  props: {
    x: number; y: number; width?: number; height?: number;
    fill: string; stroke?: string;
    [key: string]: any;
  };
  interaction?: {
    onHover?: () => void;
    onClick?: keyof InteractionEngine;
    onClickArgs?: any[];
  };
}
```

### DATA_SCHEMA
*Not applicable for this simple static page. No persistent data models.*

### UI_ATOMIC_CATALOG
| Atom (Token) | Value (Dark Theme) | Usage |
| :--- | :--- | :--- |
| `--background` | `#0a0a0a` | Page background |
| `--foreground` | `#ededed` | Primary text |
| `--primary` | `#ff6b35` (Tiger Orange) | Primary buttons, accents |
| `--card-bg` | `rgba(255, 255, 255, 0.05)` | Glassmorphism card background |
| `--card-border` | `rgba(255, 255, 255, 0.1)` | Card border |

| Molecule (Component) | HeroUI Equivalent | Props |
| :--- | :--- | :--- |
| `PrimaryButton` | `<Button color="primary" variant="shadow">` | `onPress`, `children` |
| `GlassCard` | `<Card isBlurred className="backdrop-blur-md">` | `children`, `className` |
| `PageTitle` | `<h1 className="text-5xl font-bold bg-gradient-to-r...">` | `children` |

### DECISION_LOG
1.  **Stack Choice:** Selected `vite-heroui-canvas` for its perfect alignment with the need for a premium UI (`HeroUI`) coupled with a custom rendering layer (`Canvas Engine`). Vite ensures the NFR for low latency is achievable.
2.  **Architecture Simplification:** Adhered to the **SIMPLE** mandate by implementing only the `Level5_EndUser` `simpleArch`. This eliminates complexity for a single-page welcome screen.
3.  **State Management:** No need for external state libraries (Redux, Zustand). Component-local state (`useState`) and the `InteractionProvider` context are sufficient.

### VALIDATION_CHECKLIST
- [ ] `/check` passes with zero import errors or linting warnings.
- [ ] Canvas animations run at 60fps without jank.
- [ ] All `<Button>` components have visual feedback (`whileHover`, `whileTap` from framer-motion).
- [ ] `HeroUIProvider` is correctly instantiated in `main.tsx`.
- [ ] The page is fully responsive (tested at 320px, 768px, 1920px).
- [ ] `InteractionProvider` functions (`openUrl`) work when bound to canvas/button clicks.

## 5. DATA MODELS
*Not applicable for this simple static page.*

## 6. TECH STACK SELECTION & JUSTIFICATION

**Selected Stack:** `vite-heroui-canvas` (React Vite + HeroUI + Canvas Engine)

**Decision Matrix:**

| Criteria | Weight | `vite-heroui-canvas` | `react-vite` | `vanilla-web` | **Rationale** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Premium UI/UX** | 5 | 5 (✅ HeroUI + Glassmorphism) | 4 (Has HeroUI) | 2 (Custom CSS) | **Critical.** "Tiger Road Colore" demands a high-end, polished visual identity which HeroUI's design system delivers out-of-the-box. |
| **Canvas Engine** | 5 | 5 (✅ Native Support) | 3 (Possible, not native) | 5 (Native) | **Critical.** The welcome page concept implies dynamic, artistic visuals best rendered and animated via `<canvas>`. This stack has built-in patterns for it. |
| **Development Speed** | 4 | 5 (Vite + Pre-built Components) | 5 (Vite + Pre-built Components) | 2 (Everything from scratch) | **High.** Vite offers instant hot reload. HeroUI provides battle-tested, accessible components, accelerating development. |
| **Performance (Latency <100ms)** | 5 | 5 (Vite Optimized) | 5 (Vite Optimized) | 5 (No Framework O/H) | **Critical.** All candidates can meet the NFR. Vite's fast build and efficient bundling are optimal. |
| **Architectural Fit** | 4 | 5 (✅ Matches `simpleArch`) | 4 (Fits) | 1 (No Pentagon structure) | **High.** The stack's prescribed `simpleArch` provides a direct, blueprint-compliant path to implementation with zero architectural drift. |
| **Total Score** | | **24** | **21** | **15** | |

**Justification:** The `vite-heroui-canvas` stack scores highest by directly addressing the two core mandates: 1) A **premium visual experience** (via HeroUI and Canvas), and 2) **adherence to a strict, simple architecture** that eliminates ambiguity. It is the optimal tool for the job.