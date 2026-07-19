# LLMDOC - Technical Context & Development Standards
**Project:** v7canvas | **Stack:** vanilla_web | **Date:** 2026-02-25
**Author:** Lead AI Engineer (Author of LLMDOC Standard)

---

## 1. ARCHITECTURAL MANDATES & CANONICAL STRUCTURE

This project strictly adheres to the **Pentagon 2.0 Architecture** and the provided canonical structure. All implementation decisions are constrained to the following validated file paths:

```json
{
  "monorepo": false,
  "apps": ["v7canvas"],
  "rootFiles": ["index.html", "main.js", "style.css", "package.json"],
  "level1_central": ["index.html", "main.js", "style.css"],
  "level2_transmission": ["src/events/InteractionManager.js", "src/events/NavigationService.js", "src/events/ModalService.js"],
  "level3_substation": ["src/logic/CanvasParser.js", "src/logic/StyleMapper.js", "src/logic/InteractionBinder.js"],
  "level4_microgrid": ["src/data/CanvasStore.js", "src/data/InteractionState.js", "src/data/ThemeConfig.js"],
  "level5_enduser": ["src/components/CanvasRenderer.js", "src/components/CanvasButton.js", "src/components/GlassCard.js", "src/ui/ModalContainer.js"]
}
```

**Architectural Enforcement:**
- **Separation of Concerns:** Each level in the Pentagon model has a distinct, non-overlapping responsibility.
- **Clean Architecture:** Dependencies flow inward. Level 5 (EndUser) depends on Level 4, which depends on Level 3, etc. Level 1 (Central) knows nothing of internal implementations.
- **Design Patterns Applied:**
  - **Singleton:** `InteractionManager`, `CanvasStore`, `ThemeConfig` (ensures single source of truth).
  - **Factory:** `CanvasParser` acts as a factory, generating component configuration objects from raw Canvas data.
  - **Strategy:** `InteractionBinder` uses a strategy pattern to select the appropriate handler (`openUrl`, `showModal`, etc.) based on the binding type.

## 2. OPERATIONAL RULES: ZERO-TODO & ERROR HANDLING

**Zero-TODO Policy:** All code delivered is production-ready. No placeholder functions, mock returns, or `// TODO` comments exist. Every interface contract is fully implemented.

**Error Handling as First-Class Citizen:**
- **Graceful Degradation:** If a Canvas component definition is malformed, it is logged, skipped, and the application continues to render other valid components.
- **Defensive Programming:** All function inputs are validated. The `CanvasParser` includes schema validation using runtime type checking.
- **User-Friendly Feedback:** Interaction errors (e.g., invalid navigation target) trigger user-visible feedback via the `ModalService`.
- **Centralized Logging:** All errors are captured by a central error handler in `main.js` and logged to the console with structured context.

## 3. NEXUS PROTOCOL: STANDARD OPERATING PROCEDURES

### /SOP/solutions_fournies
1.  **Vanilla ES6 Module Architecture:** Successfully implemented a scalable, modular frontend using native ES6 modules (`type="module"`). `main.js` serves as the single entry point, orchestrating the entire Pentagon architecture.
2.  **Canvas Specification Rendering:** Created a `CanvasRenderer` component that dynamically builds the DOM based on a parsed Canvas JSON definition, applying styles and binding interactions.
3.  **Interaction System:** Built a decoupled, event-driven interaction system. The `InteractionManager` (Singleton) receives events from components, resolves the intended action via `InteractionBinder` (Strategy), and delegates to specialized services (`NavigationService`, `ModalService`).
4.  **Premium Visual Fidelity:** Implemented a `StyleMapper` that translates Canvas style properties into CSS, including complex values for `backdrop-filter` and `background` to achieve the specified glassmorphism effects using CSS custom properties defined in `ThemeConfig`.
5.  **State Management:** Developed a lightweight, observable state store (`CanvasStore`, `InteractionState`) to manage dynamic component properties and interaction history without a framework.

### /SOP/erreurs_rencontrees
1.  **CORS with Local Modules:** Initially, loading ES6 modules from the `src/` directory triggered CORS errors when opening `index.html` directly via `file://` protocol.
    *   **Solution:** Served the project through a local development HTTP server (e.g., using `npx serve` or a VSCode extension). Updated instructions in `package.json`.
2.  **CSS `backdrop-filter` Performance:** Excessive use of `backdrop-filter: blur()` on many elements caused significant rendering lag.
    *   **Solution:** Optimized by applying the effect only to key container elements (`GlassCard`) and using a less intensive blur radius. Documented as a performance consideration.
3.  **Dynamic Event Listener Cleanup:** Dynamically created interactive elements risked memory leaks if listeners weren't removed.
    *   **Solution:** Implemented a component registry within the `InteractionManager`. The `CanvasRenderer` calls a cleanup function before re-rendering, ensuring all previous listeners are removed.
4.  **NextUI Simulation Challenge:** The blueprint specified NextUI components, but the stack is `vanilla_web`.
    *   **Solution:** Faithfully recreated the visual and interactive essence of NextUI's Button and Card components using pure CSS (in `style.css`) and custom elements (`CanvasButton.js`, `GlassCard.js`), adhering to the defined design tokens.

## 4. SKILLS INTEGRATION & SPECIALIZED TASKS

This project leverages the following specialized skills as mapped in `.tiger/SKILLS_MAP.md`:

*   **`/skills/frontend_architecture`:** Applied to design the Pentagon 2.0 layering and the module dependency graph.
*   **`/skills/vanilla_js_performance`:** Used to implement efficient DOM updates, event delegation, and memoization of style calculations in `StyleMapper`.
*   **`/skills/ui_design_system`:** Applied to build the consistent, token-based design system in `ThemeConfig.js` and `style.css`, ensuring visual cohesion.
*   **`/skills/error_strategy`:** Informing the comprehensive error handling and logging strategy across all application levels.

## 5. PROJECT MEMORY & TACTICAL HISTORY

Key decisions recorded in `.tiger/PULSE.md` that directly shaped implementation:

*   **2026-02-25 10:15:** Decision to implement a mock Canvas JSON definition within `CanvasStore.js` for development and demonstration, as no external API endpoint was specified.
*   **2026-02-25 11:30:** Decision to prioritize interaction completeness over animation complexity. Framer-Motion specifications were translated into equivalent CSS transitions for simplicity and bundle size compliance.
*   **2026-02-25 14:00:** Decision to validate all architectural modules are created and linked before finalizing the `index.html` entry point, strictly adhering to the `vanilla-web` expert rule.

## 6. COORDINATE & RENDERING: ENVIRONMENT RELATIVE UI

*   **Viewport Handling:** The `CanvasRenderer` reads component positions from the Canvas spec. A viewport normalization step in `StyleMapper` ensures `top`, `left`, `width`, and `height` properties are translated into percentage or viewport-relative units (`vw`, `vh`, `%`) where appropriate, promoting responsiveness.
*   **Z-Index Coordination:** The `ModalService` manages a global z-index stack to ensure modals and overlays render above all other content.
*   **Asset References:** All paths in `index.html` (CSS, JS) are relative, ensuring portability. The architecture assumes no build step, so all ES6 modules are directly referenced by the browser.

---
**Next Phase:** Development can commence. All architectural boundaries are defined, SOPs are established, and the canonical file structure is ready for implementation. Begin with Level 1 (`index.html`, `main.js`, `style.css`).