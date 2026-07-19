# AUTONOMY TASKS — QODSTAKS Post-Forge Auto-Correction
**Objectif :** Tiger pipeline autonome après chaque forge Nuclear  
**Référence :** `nucleus/AUTONOMY_PLAN.md`

---

## SPRINT 1 — Fondations (Priorité HAUTE)

### T1.1 — phantomPackages.js
**Fichier :** `services/forge-backend/src/autonomy/phantomPackages.js`  
**Durée estimée :** 30 min  
**Travail :**
- Créer liste noire statique des packages npm inexistants générés par AI
- Ajouter logique de vérification dynamique `npm show {pkg}` pour packages inconnus
- Exporter `isPhantomPackage(name, version)` → boolean
- Exporter `getLatestValidVersion(name)` → string | null

```javascript
// Entrée : "@convex-dev/react"
// Sortie : true (package fantôme)
// Entrée : "convex"  
// Sortie : false (package réel, latest = "1.17.0")
```

---

### T1.2 — criticalFiles.js
**Fichier :** `services/forge-backend/src/autonomy/criticalFiles.js`  
**Durée estimée :** 45 min  
**Travail :**
- Créer mapping stack → liste fichiers critiques obligatoires
- Pour chaque fichier critique : définir un template de génération (prompt AI ou contenu statique)
- Contenu statique pour : `middleware.ts`, `lib/utils/cn.ts`, `lib/utils/format.ts`
- Contenu AI-généré pour : `convex/conversations.ts`, `convex/messages.ts`, `convex/websites.ts`

---

### T1.3 — envTemplates.js
**Fichier :** `services/forge-backend/src/autonomy/envTemplates.js`  
**Durée estimée :** 20 min  
**Travail :**
- Mapping `{dependency}` → bloc variables d'env
- Détecter stack depuis `package.json`
- Exporter `generateEnvContent(packageJson)` → string

---

## SPRINT 2 — Audit Engine

### T2.1 — auditEngine.js (core)
**Fichier :** `services/forge-backend/src/autonomy/auditEngine.js`  
**Durée estimée :** 2h  
**Travail :**
- `scanSpecsExpected(specsPath)` → Parse IMPLEMENTATION_PLAN.md pour extraire fichiers attendus par phase
- `scanBuildActual(buildPath)` → `fs.glob` récursif des fichiers réels
- `detectMissingFiles(expected, actual)` → diff
- `detectCriticalMissing(missing, stack)` → filtrer selon criticalFiles.js
- `auditPackageJson(buildPath)` → détecter fantômes + versions invalides
- `run(specsPath, buildPath)` → orchestrer et retourner `auditResult` JSON

**Test :** Appeler sur `saas_convex___nextjs` et vérifier que tous les gaps trouvés manuellement apparaissent.

---

### T2.2 — Parser IMPLEMENTATION_PLAN.md
**Sous-tâche de T2.1**  
**Travail :**
- Parser le markdown pour extraire les chemins de fichiers dans les listes (`- \`path/to/file.ts\``)
- Extraire les sous-sections "Phase X" et grouper les fichiers par phase
- Fallback si format non-standard : utiliser `nuclear_manifest.json` s'il existe

---

## SPRINT 3 — Gap Filler

### T3.1 — gapFiller.js (static templates)
**Fichier :** `services/forge-backend/src/autonomy/gapFiller.js`  
**Durée estimée :** 1h  
**Travail :**
- `fillStaticFile(filePath, buildPath, stack)` → écrire contenu statique connu
- Support fichiers : `middleware.ts`, `lib/utils/cn.ts`, `lib/utils/format.ts`, `lib/utils/validation.ts`
- Templates adaptatifs : `middleware.ts` change selon auth provider (Clerk vs NextAuth vs Lucia)

---

### T3.2 — gapFiller.js (AI-generated)
**Durée estimée :** 2h  
**Travail :**
- `fillAIFile(filePath, buildPath, auditContext)` → appel `generateText()` avec prompt ciblé
- Contexte injecté dans le prompt : schema.ts, tenants.ts, users.ts existants
- Timeout : 60s max par fichier
- Retry : 1 seule tentative (pas de boucle → pas de timeout cascade)
- Écriture atomique : temp file → rename

---

### T3.3 — Tests gap filler
**Travail :**
- Tester sur un projet nextjs vide : vérifier que `middleware.ts` est créé correctement
- Vérifier que le contenu généré est TypeScript valide (tsc --noEmit)

---

## SPRINT 4 — Dependency Validator

### T4.1 — depValidator.js (detection)
**Fichier :** `services/forge-backend/src/autonomy/depValidator.js`  
**Durée estimée :** 1h30  
**Travail :**
- `readPackageJson(buildPath)` → parse JSON
- `removePhantomPackages(pkg)` → filtrer via phantomPackages.js
- `fixBadVersions(pkg)` → corriger versions via `npm show` ou mapping statique
- `detectMissingPackages(buildPath, pkg)` → scanner imports vs declared deps

---

### T4.2 — depValidator.js (installation)
**Durée estimée :** 1h  
**Travail :**
- `writePackageJson(buildPath, pkg)` → écrire via `node -e "fs.writeFileSync..."` (éviter BOM)
- `installDeps(buildPath)` → `execSync('npm install --legacy-peer-deps')`
- Fallback chain : npm → pnpm → yarn
- Parser output npm pour détecter erreurs résiduelles E404/ETARGET
- Retry avec version `latest` si version spécifique introuvable

---

## SPRINT 5 — Env Bootstrap

### T5.1 — envBootstrap.js
**Fichier :** `services/forge-backend/src/autonomy/envBootstrap.js`  
**Durée estimée :** 45 min  
**Travail :**
- `detectRequiredEnvVars(buildPath)` → scanner les fichiers pour `process.env.` et `NEXT_PUBLIC_`
- `readEnvExample(buildPath)` → lire `.env.example`
- `generateEnvLocal(buildPath)` → fusionner example + templates stack + vars détectées
- Ne pas écraser si `.env.local` existe déjà avec des vraies valeurs
- Ajouter commentaires contextuels au-dessus de chaque section

---

## SPRINT 6 — Launch Validator

### T6.1 — launchValidator.js
**Fichier :** `services/forge-backend/src/autonomy/launchValidator.js`  
**Durée estimée :** 1h  
**Travail :**
- `runTscCheck(buildPath)` → `tsc --noEmit --skipLibCheck` → parser output → count errors
- `detectMissingEnvVars(buildPath)` → croiser `process.env.*` trouvés vs `.env.local`
- `detectLaunchCommand(buildPath)` → lire scripts dans package.json → retourner commande dev
- `check(buildPath)` → orchestrer et retourner rapport

---

## SPRINT 7 — Tiger Orchestrator

### T7.1 — tigerOrchestrator.js
**Fichier :** `services/forge-backend/src/autonomy/tigerOrchestrator.js`  
**Durée estimée :** 2h  
**Travail :**
- `runAutonomyPipeline(projectName, specsPath, buildPath, sseStream)` 
- Gestion erreurs par phase : une phase qui échoue ne bloque pas les suivantes
- `buildReport(phases)` → générer `AUTONOMY_REPORT.md` markdown
- Streamer chaque début/fin de phase via SSE avec format `{type: 'autonomy', phase, status, data}`

---

### T7.2 — AUTONOMY_REPORT.md template
**Travail :**
- Template markdown du rapport final
- Sections : Résumé, Fichiers créés, Packages corrigés, Env vars manquantes, Erreurs TS
- Badge "PRÊT À LANCER ✅" ou "ACTION REQUISE ⚠️" en header

---

## SPRINT 8 — Hook Backend

### T8.1 — Modifier server.js
**Fichier :** `services/forge-backend/server.js`  
**Durée estimée :** 1h  
**Travail :**
- Importer `tigerOrchestrator`
- Dans le handler `/api/nuclear-forge`, après le `[Nuclear] Project forged successfully`
- Vérifier que `buildPath` existe avant de lancer
- Passer la SSE `res` au pipeline
- Protéger avec try/catch → ne jamais faire planter le stream principal

---

## SPRINT 9 — Frontend RetroView

### T9.1 — Types SSE autonomy
**Fichier :** `apps/forge-ui/components/RetroView.tsx`  
**Durée estimée :** 30 min  
**Travail :**
- Ajouter `AutonomyEvent` type
- Dans le parse SSE : détecter `type === 'autonomy'` et stocker dans `autonomyState`
- State : `{ audit, gapFill, deps, env, validate, report, isRunning, isDone }`

---

### T9.2 — Panneau Autonomy UI
**Durée estimée :** 2h  
**Travail :**
- Nouveau composant `AutonomyPanel` dans RetroView (collapsible, après pipeline stages)
- Afficher : spinner par phase pendant exécution
- Afficher après : badges colorés par phase (✅ OK / ⚠️ Partiel / ❌ Échec)
- Section "Fichiers auto-créés" avec liste `<code>` scrollable
- Section "Packages corrigés" : tableau avant/après
- Section "Variables d'env" : liste des `REPLACE_ME` à remplir
- Footer : bouton "Voir rapport complet" + bouton "Copier commande de lancement"

---

### T9.3 — Pipeline stages update
**Travail :**
- Ajouter après le stage actuel "build-done" les stages autonomy dans `nuclearPipelineStages` :
  - `autonomy-audit` : "Audit specs vs build"
  - `autonomy-gaps` : "Correction fichiers manquants"
  - `autonomy-deps` : "Validation dépendances"
  - `autonomy-env` : "Bootstrap .env.local"
  - `autonomy-done` : "Projet prêt"
- Total stages : 12 → 17

---

## SPRINT 10 — Tests End-to-End

### T10.1 — Test sur projet existant (saas_convex___nextjs)
**Travail :**
- Simuler le pipeline sur le projet déjà forgé (sans re-forger)
- Endpoint test : `POST /api/autonomy-check { projectName, specsPath, buildPath }`
- Vérifier que l'audit détecte les gaps connus
- Vérifier que le rapport AUTONOMY_REPORT.md est correct

### T10.2 — Test forge complète + pipeline
**Travail :**
- Forger un nouveau projet `nextjs` minimal
- Vérifier que le pipeline autonome se déclenche automatiquement
- Vérifier que la durée totale (forge + autonomy) est < 35 min

---

## ORDRE D'EXÉCUTION RECOMMANDÉ

```
Sprint 1 (fondations) → Sprint 2 (audit) → Sprint 4 (deps) → Sprint 7.1 (orchestrateur)
     ↓ parallel ↓
Sprint 3 (gap filler)    Sprint 5 (env)    Sprint 6 (launch)
     ↓
Sprint 8 (hook backend) → Sprint 9 (frontend) → Sprint 10 (tests)
```

**MVP minimal fonctionnel (sans gap filler AI) :** Sprints 1 + 2 + 4 + 5 + 7 + 8 = ~10h

**Version complète (avec gap filler + UI):** Tous sprints = ~20h

---

## DÉPENDANCES TECHNIQUES

Tous dans `services/forge-backend/` — aucun nouveau package npm requis :
- `fs` (natif Node.js) — lectures/écritures fichiers
- `child_process` (natif) — `execSync` pour npm install, tsc
- `path` (natif) — manipulation chemins
- `aiService.js` existant — pour `generateText()` dans gap filler

---

## CRITÈRES D'ACCEPTATION PAR TASK

| Task | Critère GO |
|---|---|
| T1.1 phantomPackages | `isPhantomPackage('@convex-dev/react')` retourne `true` |
| T1.2 criticalFiles | `getCriticalFiles('nextjs+convex')` retourne liste avec `middleware.ts` |
| T2.1 auditEngine | Retourne gap table correcte sur `saas_convex___nextjs` |
| T3.1 gapFiller static | `middleware.ts` créé valide TypeScript |
| T4.1 depValidator detect | Détecte `@convex-dev/react` comme fantôme |
| T4.2 depValidator install | `npm install` exit code 0 sur projet corrigé |
| T5.1 envBootstrap | `.env.local` créé avec toutes les vars Clerk + Convex |
| T6.1 launchValidator | Retourne `tsErrors` count correct |
| T7.1 orchestrator | Pipeline complet en < 5 min sans crash |
| T8.1 server hook | Pipeline se déclenche automatiquement post-forge |
| T9.2 UI panel | Rapport visible dans RetroView après forge |
| T10.1 E2E existing | Rapport correct sur saas_convex___nextjs |
| T10.2 E2E new forge | Nouveau projet forgé + auto-corrigé sans intervention |
