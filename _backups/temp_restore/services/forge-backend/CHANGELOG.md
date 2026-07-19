# Forge Backend — CHANGELOG

All notable changes to the Forge documentation engine.

---

## [2.0.0] — 2026-02-19

### Sprint 1 — Stability & Coherence (P0)

- **S1.1** `generateReadme()` — Dedicated README generator independent of scaffold JSON. Eliminates "Scaffold Error" README.
- **S1.2** `extractCanonicalStructure(blueprint)` — AI extracts `{ apps, services, packages, dbEngine, authStrategy }` at temp 0.2. Shared across all Wave 2 prompts.
- **S1.3** `generateProjectZip()` refactored to 3-wave architecture:
  - Wave 1 (sequential): generateBlueprint → validateBlueprint → extractCanonicalStructure
  - Wave 2 (Promise.all): 6 documentation generators receiving canonicalStructure
  - Wave 3 (Promise.all): scaffold + readme + skills + bash + mcp + conditional artifacts
- **S1.4** All Wave 2 functions now accept `canonicalStructure` parameter and inject it in prompts.
- **S1.5** `isBlueprintValid()` — Pentagon section validator with auto-retry ×2 on failure.
- **S1.6** `generateScaffold()` — Raised to 8192 tokens, retry ×3, graceful fallback (no more "Scaffold Error").
- **S1.7** `buildOutput` in `nuclear_manifest.json` now correctly set to `staks-build/${name}__${stack}`.
- **S1.8** Differentiated AI temperatures: Blueprint/LlmDoc/DevGuide=0.5, Plan/Tasks/Scaffold=0.2, Pulse/CursorRules=0.7.

### Sprint 2 — Enrichment (P1)

- **S2.1** `generateBashScripts()` — Generates `scripts/setup.sh`, `setup.ps1`, `dev.sh`, `Makefile`.
- **S2.2** `generateMcpConfig()` — Generates `.mcp/servers.json`, `.mcp/TOOLS_MAP.md`, `claude_desktop_config_snippet.json`.
- **S2.3** `generateTasksMachineReadable()` — Replaces `generateTaskMd`. Outputs both `specs/TASK.md` (YAML frontmatter) and `specs/TASKS.json` (structured task array with `id, phase, title, status, file_ref, estimated_hours`).
- **S2.4** `generateSkillsYaml()` enriched — Added `version`, `last_tested`, `compatibility`, `test_scenarios`, `error_handling`, `mcp_tool_call` step format (S3.9).
- **S2.5** `runForgeAudit()` — Post-forge validation. Checks 9 required artifacts, scores /100, writes `specs/FORGE_AUDIT.md`.
- **S2.6** `getStackSpecificPhase()` — Stack-aware prompt injection for Next.js, Expo/React Native, Supabase, Electron, Convex.
- **S2.7** `forgePromptHeader()` + `setForgeRunMeta()` — Module-level context injected into all generate* prompts: `# Project: X | Stack: Y | Date: Z`.
- **S2.8** `callAiWithRetry()` — Exponential backoff retry wrapper (max 3 attempts) wrapping all AI calls.
- **S2.9** `generateImplementationPlan()` — Added `isComplex` param and "Estimation: X days" per phase.

### Sprint 3 — Web Intelligence & MCP (P2)

- **S3.1** `researchGate.js` — Brave Search API integration with in-memory cache (1h TTL). `researchForProject()` runs 3 parallel research angles (similar apps, stack best practices, npm packages) before blueprint generation.
- **S3.2** `generateCompetitiveAnalysis()` — Conditional SaaS/product detection via regex. Writes `specs/COMPETITIVE_ANALYSIS.md` when triggered.
- **S3.3** `fetchNpmVersions(packages)` — npm registry version lookup via `Promise.allSettled`. Added to `researchGate.js`.
- **S3.4** `generateDockerCompose()` — Conditional on DB keywords (postgres/redis/prisma/mongo). Writes `docker-compose.yml` + `docker-compose.override.yml`.
- **S3.5** `generateCiCd()` — GitHub Actions CI workflow. Writes `.github/workflows/ci.yml` for all projects.
- **S3.6** `initProgressTracker()` — Parses `TASKS.json` and writes `specs/PROGRESS.json` with `completionPercent: 0` per phase.
- **S3.7** `generateSkillsDiscovery()` — Reads `skills_index.json`, compares blueprint technologies, writes `skills/DISCOVERY.md` with gap analysis.
- **S3.8** Global 15-minute timeout — `generateProjectZip()` body wrapped in `Promise.race([_forgeBody(), _timeoutPromise])`. Writes `specs/FORGE_TIMEOUT.md` on timeout.
- **S3.9** `mcp_tool_call` SKILL format — `generateSkillsYaml()` now requires at least one behavior step using `type: mcp_tool_call` format.

### Phase 5 — Optimization & Maintenance

- **P5** `FORGE_VERSION = "2.0.0"` constant added; injected into `nuclear_manifest.json` as `forgeVersion`.
- **P5** `_forgeTokenAccumulator` — Cumulative token counter per forge run. Logged as `[Forge] Total tokens used: N`, stored in `nuclear_manifest.json` under `meta.tokensUsed`, and returned in API response.
- **P5** `CHANGELOG.md` created.

---

## [1.0.0] — 2026-01-01 (Baseline)

- Initial single-wave `generateProjectZip()` with flat parallel generation.
- Basic scaffold, blueprint, llmDoc, plan, taskMd, devGuide, skillRouter, pulse, cursorRules.
- Known issues: "Scaffold Error" README, missing `__stack` in buildOutput, no retry on AI failures, all temps at 0.7.
