# Task Plan: AI Canvas Auto-Wiring with Skills

## Objective
Implement an intelligent auto-wiring system for the Canvas Assistant. Instead of hardcoding text checks (`if name.includes('contact')`), we will create a dedicated AI Skill that runs silently in the background, analyzing the UI JSON tree via a debounced backend ping, and returning a JSON patch with semantic interactions (triggers & bindings).

## Phases

### Phase 1: Create the "canvas-autowiring" Skill
- [x] Define the `SKILL.md` for `canvas-autowiring`.
- [x] Explain the rules: Take a Canvas JSON, identify semantically named components (e.g. "Bouton Paiement", "Login"), and output missing `interactions` (e.g., `openModal` with target `stripe-checkout`).
- [x] Ensure the skill mandates a strict JSON response containing only the `[{ id, interaction }]` patches to apply.

### Phase 2: Create the Backend API Endpoint
- [x] Create or update an API route (e.g. `/api/canvas-assist` or `/api/autowire`) in the Forge API.
- [x] This endpoint should receive the Canvas nodes, use the AI Provider (OpenAI/Anthropic) infused with the `canvas-autowiring` skill, and return the interaction patches.

### Phase 3: Update `UiUxWorkspace.tsx`
- [x] Implement a debounced `useEffect` (e.g., 2000ms after user pauses editing).
- [x] If components lack interactions, send their IDs, types, and names down to the new API.
- [x] On response, silently patch the specified nodes using `handleUpdateNode` without interrupting the user's flow.

## Status
- **Current Phase:** Completed
- **Status:** Done
