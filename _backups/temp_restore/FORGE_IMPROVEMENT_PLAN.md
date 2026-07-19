# FORGE DOCUMENTATION — PLAN D'AMÉLIORATION QUALITÉ
### Analyse CTO · Senior Engineering Lead · 2026-02-19

---

## EXECUTIVE SUMMARY

La Forge génère actuellement **9 artefacts documentaires** via un pipeline mono-modèle (DeepSeek) sans validation croisée, sans recherche web, sans bash executable, sans MCP natif ni gestion de tâche active. Le résultat est un dossier cohérent dans ~80% des cas mais avec des défauts structurels récurrents : structure monorepo incohérente entre les docs, README vide en cas d'erreur JSON, skills YAML sans test, aucun script d'exécution direct.

**Objectif** : passer d'un pipeline "documentation statique" à un pipeline "documentation actionnable + executable + auto-validée".

---

## TABLEAU AVANT / APRÈS — ANALYSE COMPLÈTE

| # | Dimension | AVANT (État actuel) | APRÈS (Cible v2) | Priorité | Impact |
|---|-----------|--------------------|--------------------|----------|--------|
| **A. FICHIERS GÉNÉRÉS** | | | | | |
| A1 | README.md | Généré via JSON scaffold = **"Scaffold Error"** en cas d'échec parse | Généré par fonction dédiée `generateReadme(blueprint, stack)` indépendante du JSON — fallback garanti | 🔴 P0 | Critique |
| A2 | BLUEPRINT.md | Prompt unique, pas de validation structure Pentagon | Prompt enrichi + **auto-validation** : vérification que les 5 sections Pentagon sont présentes avant écriture | 🔴 P0 | Haute |
| A3 | IMPLEMENTATION_PLAN.md | Structure monorepo **non synchronisée** avec BLUEPRINT (apps/web vs apps/widget) | Phase 0 ajoutée : `canonicalStructure` extraite du Blueprint et injectée dans **tous** les prompts suivants | 🔴 P0 | Critique |
| A4 | DEV_GUIDE.md | Structure workspace hardcodée dans le prompt, pas liée au Blueprint réel | Génération **post-Blueprint** avec `canonicalStructure` JSON injecté = structure 100% cohérente | 🔴 P0 | Haute |
| A5 | TASK.md | Checklist statique markdown | + **Frontmatter YAML** : `status`, `phase_active`, `last_updated`, `stack`, `project` — machine-readable | 🟡 P1 | Haute |
| A6 | LLMDOC.md | Généré en parallèle du Blueprint (ne peut pas s'en nourrir pleinement) | Généré **après** Blueprint + canonicalStructure, contexte plus riche | 🟡 P1 | Moyenne |
| A7 | .cursorrules | Généré depuis LLMDOC tronqué (5000 chars) | Généré depuis LLMDOC complet + **stack-aware** : règles spécifiques Next.js / Convex / React Native etc. | 🟡 P1 | Haute |
| A8 | nuclear_manifest.json | `buildOutput` manque le suffixe `__stack` (ex: `live_support_chat_saas` sans `__nextjs`) | Corrigé : `buildOutput = staks-build/${name}__${stack}` + champ `canonicalStructure` ajouté | 🔴 P0 | Haute |
| A9 | .tiger/PULSE.md | Généré sans input Blueprint (prompt générique) | Généré depuis Blueprint réel + décisions clés extraites | 🟢 P2 | Moyenne |
| A10 | .tiger/SKILLS_MAP.md | Liste skills sans mapping composant ↔ skill précis | + tableau Priority Matrix P0/P1/P2/P3 + timeline Week 1-6 | 🟡 P1 | Haute |
| **B. BASH & SCRIPTS EXÉCUTABLES** | | | | | |
| B1 | Scripts de setup | ❌ Aucun script bash/PS généré | `scripts/setup.sh` + `scripts/setup.ps1` générés avec : `pnpm install`, init DB, `.env.local` template, vérification Node version | 🔴 P0 | Critique |
| B2 | Scripts de dev | ❌ Aucun | `scripts/dev.sh` : start backend + frontend + watch + tunnel (si SaaS) | 🟡 P1 | Haute |
| B3 | Scripts de migration DB | ❌ Aucun | `scripts/db-migrate.sh` pour Prisma/Convex/Supabase selon stack | 🟡 P1 | Haute |
| B4 | Makefile | ❌ Aucun | `Makefile` avec targets : `make dev`, `make build`, `make deploy`, `make clean` | 🟡 P1 | Haute |
| B5 | Docker Compose | ❌ Aucun | `docker-compose.yml` généré si stack inclut Prisma/PostgreSQL/Redis | 🟢 P2 | Haute |
| B6 | CI/CD GitHub Actions | ❌ Aucun | `.github/workflows/ci.yml` : lint + test + build sur push/PR | 🟢 P2 | Haute |
| **C. SKILLS & EXTENSIONS** | | | | | |
| C1 | SKILL.yaml contenu | Généré par `generateSkillsYaml()` avec un prompt minimal | Prompt enrichi : `inputs`, `outputs`, `behavior[]`, `safety[]`, `test_scenarios[]`, `error_handling` | 🔴 P0 | Critique |
| C2 | SKILL.yaml couverture | 3-5 skills génériques pour tout projet | Mapping automatique depuis **keywords du prompt + stack** : si `auth` détecté → skill `authentication_guard`, si `payment` → `stripe_integration`, etc. | 🟡 P1 | Haute |
| C3 | SKILL.md physique | Injection depuis `antigravity-skills-main` via fuzzy match | + **score de pertinence** affiché dans SKILLS_MAP.md + skills non trouvées signalées comme GAP | 🟡 P1 | Haute |
| C4 | Skills extension marketplace | ❌ Aucun mécanisme | `skills/DISCOVERY.md` : liste les skills potentielles **non présentes** dans le catalogue = roadmap extensions | 🟢 P2 | Moyenne |
| C5 | Skills versioning | ❌ Pas de version dans SKILL.yaml | Champ `version`, `compatibility`, `last_tested` ajouté à chaque SKILL.yaml | 🟢 P2 | Moyenne |
| **D. MCP — MODEL CONTEXT PROTOCOL** | | | | | |
| D1 | Définitions MCP serveurs | ❌ Aucune | `.mcp/servers.json` généré : liste des MCP servers nécessaires (filesystem, github, supabase, etc.) selon stack | 🟡 P1 | Critique |
| D2 | MCP tools mapping | ❌ Aucun | `.mcp/TOOLS_MAP.md` : quel outil MCP pour quelle fonction du projet (ex: `mcp_github` pour PR automation) | 🟡 P1 | Haute |
| D3 | MCP client config (Claude/Cursor) | ❌ Aucune config générée | `claude_desktop_config.json` + `.cursor/mcp.json` pré-remplis avec les MCP servers du projet | 🟡 P1 | Haute |
| D4 | MCP skills intégration | Skills YAML référencent des tools sans format MCP | Skills YAML migrés vers format `mcp_tool_call` compatible avec protocole MCP standard | 🟢 P2 | Haute |
| D5 | MCP Filesystem server | ❌ Pas d'accès filesystem structuré | `.mcp/filesystem.json` : définit les `allowed_directories` pour le projet, prêt à l'emploi | 🟢 P2 | Moyenne |
| **E. RECHERCHE WEB** | | | | | |
| E1 | Research pre-forge | ❌ Aucune recherche avant génération | **"Research Gate"** : avant Blueprint, recherche web sur `{project_name} best practices {stack} 2025` → contexte injecté | 🟡 P1 | Haute |
| E2 | Competitive analysis | ❌ Aucune | `specs/COMPETITIVE_ANALYSIS.md` : auto-généré si projet SaaS/product détecté — alternatives, pricing, differentiation | 🟡 P1 | Haute |
| E3 | Stack version check | ❌ Versions hardcodées dans prompts | Vérification npm registry : version actuelle de Next.js/Prisma/Convex injectée dans scaffold `package.json` | 🟢 P2 | Haute |
| E4 | API documentation scraping | ❌ Aucune | Si stack contient Stripe/Twilio/SendGrid → récupérer les endpoints clés et les injecter dans DEV_GUIDE | 🟢 P2 | Moyenne |
| **F. PLAN MODE (VALIDATION EN CASCADE)** | | | | | |
| F1 | Validation Blueprint | ❌ Pas de validation post-génération | `validateBlueprint()` : check regex/présence des 5 sections Pentagon, sinon regénération auto (max 2 retries) | 🔴 P0 | Critique |
| F2 | Cohérence cross-documents | ❌ Chaque doc généré en isolation | `canonicalStructure` : objet JSON extrait du Blueprint injecté dans TOUS les prompts suivants = cohérence garantie | 🔴 P0 | Critique |
| F3 | Plan mode progressive | ❌ Tout généré en parallèle (7 tâches simultanées) | Génération en **3 vagues** : Vague 1 Blueprint → Vague 2 (plan+guide+llmdoc) → Vague 3 (skills+scaffold+bash) | 🔴 P0 | Haute |
| F4 | Audit automatique post-forge | ❌ Aucun | `runForgeAudit()` après génération : score /100, liste des problèmes, écriture dans `specs/FORGE_AUDIT.md` | 🟡 P1 | Haute |
| F5 | Mode Preview avant écriture | ❌ Les fichiers sont écrits immédiatement | Option `dryRun: true` : retourne structure + preview sans écrire = validation utilisateur possible | 🟢 P2 | Moyenne |
| **G. GESTION DES TÂCHES** | | | | | |
| G1 | TASK.md machine-readable | Markdown pur, non parseable | Frontmatter YAML + structure JSON parallèle dans `specs/TASKS.json` | 🟡 P1 | Haute |
| G2 | Statut par phase | ❌ Toutes les tâches à "[ ]" | Phase active détectée selon stack complexity + champ `estimated_days` par phase | 🟡 P1 | Haute |
| G3 | Intégration Retrofit | ❌ TASK.md lu en lecture seule dans Retrofit | Retrofit peut ticker ✅ les tâches directement via `/api/save-file` = gestion tâche live | 🟡 P1 | Haute |
| G4 | Progress tracker | ❌ Aucun | `specs/PROGRESS.json` : pourcentage d'avancement par phase, mis à jour à chaque sauvegarde de tâche | 🟢 P2 | Haute |
| G5 | Timeline estimation | ❌ Aucune | IMPLEMENTATION_PLAN inclut une estimation de temps par phase selon stack + complexity | 🟡 P1 | Moyenne |
| **H. QUALITÉ PROMPT ENGINEERING** | | | | | |
| H1 | Contexte nucleus dans prompts | Nucleus tronqué à 3000 chars dans Blueprint | Nucleus complet injecté + **stack-specific rules** extraites de `tech-rules.json` selon `targetEngine` | 🟡 P1 | Haute |
| H2 | Temperature génération | 0.7 pour tous les fichiers | Temperature adaptée : 0.2 pour TASK/IMPLEMENTATION (précision), 0.6 pour BLUEPRINT (créativité) | 🟡 P1 | Moyenne |
| H3 | Max tokens scaffold | 4096 tokens pour scaffold JSON → parse errors | 8192 tokens pour scaffold + **validation JSON** avant écriture, retry si parse fail | 🔴 P0 | Critique |
| H4 | Prompts stack-spécifiques | Phases hardcodées (Phase 1: Foundation, etc.) | Phases adaptées par stack : Next.js a une phase "Vercel Edge Config", React Native a "Expo EAS", etc. | 🟡 P1 | Haute |
| H5 | Injection du nom projet dans docs | Le nom projet est parfois absent des titres de fichiers | Tous les prompts incluent `PROJECT_NAME: ${projectName}` et `STACK: ${targetEngine}` comme contexte header | 🟡 P1 | Haute |
| **I. ROBUSTESSE & FIABILITÉ** | | | | | |
| I1 | README scaffold error | README = "Scaffold Error" si JSON parse fail | `generateReadme()` dédiée, indépendante du scaffold JSON | 🔴 P0 | Critique |
| I2 | buildOutput dans manifest | Manque `__stack` suffix | Corrigé dans `artifactRoots.buildOutput` | 🔴 P0 | Haute |
| I3 | Retry logique | ❌ Aucun retry sur génération AI | Retry x2 avec backoff exponentiel sur chaque génération | 🟡 P1 | Haute |
| I4 | Validation fichiers post-write | ❌ Aucune | Vérification que tous les `requiredArtifacts` ont été écrits après `generateProjectZip()` | 🟡 P1 | Haute |
| I5 | Timeout global forge | Timeout 2min par call AI, pas de timeout global | Timeout global 15 minutes pour `generateProjectZip()` complet | 🟢 P2 | Moyenne |

---

## RÉSUMÉ CHIFFRÉ

| Catégorie | Nombre d'améliorations | P0 Critique | P1 Haute | P2 Moyenne |
|-----------|----------------------|-------------|---------|------------|
| A. Fichiers générés | 10 | 5 | 4 | 1 |
| B. Bash & Scripts | 6 | 1 | 3 | 2 |
| C. Skills & Extensions | 5 | 1 | 2 | 2 |
| D. MCP | 5 | 0 | 3 | 2 |
| E. Recherche Web | 4 | 0 | 2 | 2 |
| F. Plan Mode | 5 | 3 | 1 | 1 |
| G. Gestion Tâches | 5 | 0 | 4 | 1 |
| H. Prompt Engineering | 5 | 1 | 4 | 0 |
| I. Robustesse | 5 | 3 | 2 | 0 |
| **TOTAL** | **50** | **14** | **25** | **11** |

---

## ROADMAP D'IMPLÉMENTATION

### SPRINT 1 — Stabilité & Cohérence (P0 uniquement) — ~2 jours

```
1. generateReadme() dédié (A1, I1) — découple README du scaffold JSON
2. canonicalStructure JSON (A3, A4, F2, F3) — synchronise toutes les docs
3. validateBlueprint() (F1) — régénération si sections Pentagon manquantes
4. scaffold 8192 tokens + retry (H3) — élimine les Scaffold Errors
5. robustParse() durci: échappe les backslashes invalides dans les JSON IA (ex: chemins Windows `C:\users...` → évite `Bad Unicode escape`)
6. nuclear_manifest buildOutput fix (A8, I2) — suffixe __stack
```

### SPRINT 2 — Enrichissement (P1 priorités) — ~3 jours

```
6. Bash scripts générés (B1, B2, B3, B4) — setup.sh, dev.sh, Makefile
7. MCP definitions (D1, D2, D3) — servers.json + TOOLS_MAP.md + claude_config
8. TASK.md machine-readable (G1, G2, G3) — frontmatter YAML + TASKS.json
9. Prompts stack-spécifiques (H4, H5) — température + phases par stack
10. Forge audit auto (F4) — FORGE_AUDIT.md après chaque génération
```

### SPRINT 3 — Intelligence (P1-P2 avancés) — ~4 jours

```
11. Research Gate / web search (E1, E2) — enrichit Blueprint avant génération
12. Skills v2 : test_scenarios + error_handling (C1, C2) — SKILL.yaml complets
13. GitHub Actions CI/CD (B6) — workflow lint+test+build
14. Docker Compose (B5) — si stack PostgreSQL/Redis détecté
15. Stack version check npm registry (E3) — package.json versions réelles
```

---

## IMPACT ATTENDU SUR LE SCORE AUDIT

| Métrique | Score Actuel | Score Cible Sprint 1 | Score Cible Sprint 3 |
|----------|-------------|---------------------|---------------------|
| Cohérence cross-documents | 55/100 | 90/100 | 98/100 |
| Qualité README | 10/100 | 90/100 | 95/100 |
| Scripts exécutables | 0/100 | 40/100 | 90/100 |
| Coverage Skills | 60/100 | 70/100 | 95/100 |
| Intégration MCP | 0/100 | 50/100 | 85/100 |
| Score Global Forge | **72/100** | **85/100** | **96/100** |

---

## DÉCISION ARCHITECTURALE CLÉ : canonicalStructure

Le problème racine de la majorité des incohérences est que les 7 documents sont générés **en parallèle** depuis le Blueprint brut sans partager un référentiel structurel commun. La solution est d'extraire un objet `canonicalStructure` après génération du Blueprint et de l'injecter dans tous les prompts suivants :

```javascript
// AVANT (actuel)
const [llmDoc, plan, taskList, devGuide, skillRouter, pulse, scaffold] = await Promise.all([
    generateLlmDoc(blueprint),          // Ne connaît pas la structure monorepo
    generateImplementationPlan(blueprint), // Invente ses propres paths
    generateTaskMd(blueprint),
    generateDevGuide(blueprint),         // Structure diverge du blueprint
    ...
]);

// APRÈS (cible)
const blueprint = await generateBlueprint(userPrompt);
const canonicalStructure = await extractCanonicalStructure(blueprint); // { monorepo: {...}, apps: [...], packages: [...] }

const [llmDoc, plan, taskList, devGuide, skillRouter, pulse, scaffold] = await Promise.all([
    generateLlmDoc(blueprint, canonicalStructure),     // Structure injectée
    generateImplementationPlan(blueprint, canonicalStructure), // Même structure
    generateTaskMd(blueprint, canonicalStructure),
    generateDevGuide(blueprint, canonicalStructure),    // 100% aligné
    ...
]);
```

---

## PROCHAINE ACTION

Confirme le **Sprint 1** pour que je l'implémente immédiatement dans `aiService.js` :

- [ ] `generateReadme()` dédié (élimine Scaffold Error)
- [ ] `extractCanonicalStructure()` → injection dans tous les prompts
- [ ] `validateBlueprint()` → retry si sections manquantes
- [ ] Scaffold 8192 + retry JSON
- [ ] `nuclear_manifest.json` buildOutput fix

Ou indique si tu veux d'abord valider le tableau complet ci-dessus.
