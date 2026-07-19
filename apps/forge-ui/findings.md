# Findings: Canvas Auto-Wiring

- **Initial State:** Canvas Auto-wiring was done synchronously in the `useEffect` on `UiUxWorkspace.tsx` via hard-coded keyword checks (e.g., `if (text.includes('contact'))`).
- **Target Architecture:** Transition parsing to an AI Server Endpoint using a specialized Skill. The Canvas should silently push its JSON (debounced) and receive patch instructions to inject `interactions` on newly duplicated or modified nodes.
- **Node Format Requirement:** We must ensure the `interactions` key is checked so we don't accidentally overwrite an interaction a user has manually defined. Only inject interactions where `!node.interactions || node.interactions.length === 0`.
