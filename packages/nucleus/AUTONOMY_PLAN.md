# QODSTAKS AUTONOMY PLAN
## Post-Forge Pipeline — Tiger Auto-Correction Protocol
**Version:** 1.0  
**Objectif:** Après chaque forge Nuclear, Tiger exécute automatiquement un pipeline complet d'audit, correction, installation et validation — zéro intervention manuelle requise.

---

## PROBLÈME ACTUEL

Après chaque forge Nuclear Protocol, le projet généré nécessite manuellement :
1. Audit des fichiers construits vs documentation spec
2. Création des fichiers critiques manquants (middleware.ts, cn.ts, etc.)
3. Correction du package.json (packages hallucination AI, versions inexistantes)
4. npm install / pnpm install
5. Génération du .env.local avec tous les placeholders
6. Vérification que le projet peut démarrer

Ce travail représente 30-60 min par projet et doit devenir **100% automatique**.

---

## ARCHITECTURE CIBLE

```
POST-FORGE AUTONOMY PIPELINE
─────────────────────────────────────────────────────────────
[1] TRIGGER          server.js → après generateProjectZip()
         ↓
[2] AUDIT ENGINE     Lit specs/ + staks-build/ → gap table JSON
         ↓
[3] GAP FILLER       AI génère les fichiers critiques manquants
         ↓
[4] DEP VALIDATOR    Vérifie/corrige package.json → npm install
         ↓
[5] ENV BOOTSTRAP    Génère .env.local depuis .env.example
         ↓
[6] LAUNCH VALIDATOR next build --dry / tsc --noEmit → rapport
         ↓
[7] REPORT           Écrit AUTONOMY_REPORT.md dans specs/
         ↓
[8] SSE STREAM       Frontend reçoit chaque phase en temps réel
─────────────────────────────────────────────────────────────
```

---

## PHASES D'IMPLÉMENTATION

---

### PHASE 1 — Audit Engine
**Fichier :** `services/forge-backend/src/autonomy/auditEngine.js`

**Responsabilité :** Comparer le dossier `specs/` (forge output) avec le dossier `staks-build/{projectName}/` (Tiger build output).

**Entrées :**
- `specsPath` : `e:\Qodstaks\services\forge-backend\projects\{project}\`
- `buildPath` : `e:\Qodstaks\staks-build\{project}\`

**Algorithme :**
1. Lire `specs/IMPLEMENTATION_PLAN.md` → extraire liste des fichiers attendus par phase
2. Scanner récursivement `staks-build/{project}/` → liste fichiers existants
3. Pour chaque fichier attendu → check existence dans build
4. Générer `auditResult` :

```javascript
{
  projectName: string,
  specsPath: string,
  buildPath: string,
  totalExpected: number,
  totalBuilt: number,
  completionPercent: number,
  criticalMissing: string[],   // middleware.ts, cn.ts, etc.
  phases: [{
    phase: string,
    expected: string[],
    built: string[],
    missing: string[],
    status: 'complete' | 'partial' | 'missing'
  }],
  packageJsonIssues: {
    phantomPackages: string[],   // packages npm inexistants
    badVersions: [{name, version, latestValid}],
    missingRealPackages: string[]   // stripe, openai non déclarés
  },
  hasEnvExample: boolean,
  hasEnvLocal: boolean
}
```

**Détection packages fantômes :**
Liste noire statique connue + vérification `npm show {pkg}@{version}` pour packages inconnus.

---

### PHASE 2 — Gap Filler (AI-Powered)
**Fichier :** `services/forge-backend/src/autonomy/gapFiller.js`

**Responsabilité :** Pour chaque fichier dans `criticalMissing`, générer le contenu via AI et écrire dans `staks-build/`.

**Fichiers critiques connus par stack :**

```javascript
const CRITICAL_FILES_BY_STACK = {
  'nextjs': [
    'middleware.ts',          // Clerk/Auth protection
    'lib/utils/cn.ts',        // Tailwind classnames
    'lib/utils/format.ts',    // Formatage
  ],
  'nextjs+convex': [
    'middleware.ts',
    'lib/utils/cn.ts', 
    'convex/conversations.ts',
    'convex/messages.ts',
  ],
  'turborepo-nest': [
    'turbo.json',
    'packages/database/prisma/schema.prisma',
  ],
  // ... etc par stack
}
```

**Algorithme :**
1. Pour chaque fichier critique manquant → générer prompt ciblé avec contexte schema.ts
2. Appeler `generateText(prompt, 4000)` 
3. Écrire le fichier dans `staks-build/{project}/{filePath}`
4. Logger `[AUTONOMY] Gap filled: {filePath}`

**Prompt template pour gap filler :**
```
Stack: {stack}
Schema: {convex/schema.ts content or prisma/schema.prisma}
Existing files: {list}
Generate ONLY the file {filePath} — no explanation, raw code.
```

---

### PHASE 3 — Dependency Validator
**Fichier :** `services/forge-backend/src/autonomy/depValidator.js`

**Responsabilité :** Corriger `package.json`, installer les dépendances.

**Algorithme :**

**3.1 — Détection packages fantômes**
```javascript
const KNOWN_PHANTOM_PACKAGES = [
  '@convex-dev/react',
  '@convex-dev/react-query', 
  '@radix-ui/react-badge',
  '@radix-ui/react-button',
  '@radix-ui/react-card',
  '@radix-ui/react-input',
  '@radix-ui/react-table',
  '@radix-ui/react-textarea',
  // ... liste extensible
]
```

**3.2 — Détection versions inexistantes**
- Comparer version demandée vs dernière version npm disponible
- Utiliser `npm show {pkg} version` pour validation
- Auto-corriger vers version `latest` connue

**3.3 — Détection packages manquants**
- Scanner tous les `import` / `require` dans les fichiers src
- Vérifier présence dans `package.json`
- Ajouter automatiquement les manquants avec version stable

**3.4 — Installation**
```javascript
execSync(`npm install --legacy-peer-deps`, { cwd: buildPath })
// Fallback : pnpm install
// Fallback 2 : yarn install
```

**3.5 — Résultat**
```javascript
{
  removed: string[],        // packages fantômes supprimés
  corrected: [{name, oldVersion, newVersion}],
  added: string[],          // packages manquants ajoutés
  installSuccess: boolean,
  installLog: string
}
```

---

### PHASE 4 — Env Bootstrap
**Fichier :** `services/forge-backend/src/autonomy/envBootstrap.js`

**Responsabilité :** Générer `.env.local` complet avec tous les placeholders nécessaires au stack.

**Algorithme :**
1. Lire `.env.example` existant
2. Détecter stack depuis `package.json` dependencies
3. Fusionner avec template de variables pour le stack détecté
4. Écrire `.env.local` (uniquement si inexistant)

**Templates par stack :**
```javascript
const ENV_TEMPLATES = {
  '@clerk/nextjs': `
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_REPLACE_ME
CLERK_SECRET_KEY=sk_test_REPLACE_ME
NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
NEXT_PUBLIC_CLERK_SIGN_UP_URL=/sign-up
  `,
  'convex': `
NEXT_PUBLIC_CONVEX_URL=https://REPLACE_ME.convex.cloud
CONVEX_DEPLOYMENT=dev:REPLACE_ME
  `,
  'stripe': `
STRIPE_SECRET_KEY=sk_test_REPLACE_ME
STRIPE_WEBHOOK_SECRET=whsec_REPLACE_ME
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_REPLACE_ME
  `,
  'openai': `OPENAI_API_KEY=sk-REPLACE_ME`,
  '@anthropic-ai/sdk': `ANTHROPIC_API_KEY=sk-ant-REPLACE_ME`,
  // ... etc
}
```

---

### PHASE 5 — Launch Validator
**Fichier :** `services/forge-backend/src/autonomy/launchValidator.js`

**Responsabilité :** Vérifier que le projet est valide sans dépendances externes réelles.

**Checks (en ordre) :**
1. **TypeScript check** : `tsc --noEmit --skipLibCheck` → liste erreurs TS
2. **ESLint check** : `eslint src --max-warnings 50` → count warnings
3. **Build check** (optionnel, désactivé par défaut car long) : `next build`
4. **Convex schema check** : `convex codegen` si convex présent
5. **Missing env vars** : Scanner le code pour `process.env.XXX` et croiser avec `.env.local`

**Output :**
```javascript
{
  tsErrors: number,
  tsErrorDetails: string[],   // top 10 errors
  eslintWarnings: number,
  missingEnvVars: string[],   // vars référencées mais absentes
  readyToLaunch: boolean,     // true si tsErrors < 20 && missingEnvVars.length === 0
  launchCommand: string       // "npm run dev" ou "pnpm dev" selon détection
}
```

---

### PHASE 6 — Tiger Orchestrator
**Fichier :** `services/forge-backend/src/autonomy/tigerOrchestrator.js`

**Responsabilité :** Coordonner toutes les phases, streamer les événements SSE, écrire le rapport final.

```javascript
async function runAutonomyPipeline(projectName, specsPath, buildPath, sseStream) {
  const sendEvent = (phase, data) => {
    sseStream.write(`data: ${JSON.stringify({ type: 'autonomy', phase, ...data })}\n\n`);
  };

  // Phase 1: Audit
  sendEvent('audit', { status: 'running', message: '[AUTONOMY] Analyse specs vs build...' });
  const audit = await auditEngine.run(specsPath, buildPath);
  sendEvent('audit', { status: 'done', result: audit });

  // Phase 2: Gap Fill
  if (audit.criticalMissing.length > 0) {
    sendEvent('gap-fill', { status: 'running', count: audit.criticalMissing.length });
    const gaps = await gapFiller.fill(buildPath, audit.criticalMissing, audit);
    sendEvent('gap-fill', { status: 'done', filled: gaps.filled, failed: gaps.failed });
  }

  // Phase 3: Deps
  sendEvent('deps', { status: 'running', message: '[AUTONOMY] Validation package.json...' });
  const deps = await depValidator.fix(buildPath);
  sendEvent('deps', { status: 'done', result: deps });

  // Phase 4: Env
  sendEvent('env', { status: 'running' });
  const env = await envBootstrap.generate(buildPath);
  sendEvent('env', { status: 'done', result: env });

  // Phase 5: Launch check
  sendEvent('validate', { status: 'running' });
  const validation = await launchValidator.check(buildPath);
  sendEvent('validate', { status: 'done', result: validation });

  // Write report
  const report = buildReport(audit, gaps, deps, env, validation);
  writeFileSync(path.join(specsPath, 'AUTONOMY_REPORT.md'), report);
  
  sendEvent('complete', { 
    status: 'done', 
    readyToLaunch: validation.readyToLaunch,
    report 
  });

  return report;
}
```

---

### PHASE 7 — Hook dans server.js
**Fichier :** `services/forge-backend/server.js`

Après la ligne où `generateProjectZip` se termine avec succès, ajouter :

```javascript
// POST-FORGE AUTONOMY HOOK
const { runAutonomyPipeline } = require('./src/autonomy/tigerOrchestrator');

// Dans le handler /api/nuclear-forge, après forge complete :
const buildPath = path.join('e:\\Qodstaks\\staks-build', projectName);
if (fs.existsSync(buildPath)) {
  res.write(`data: ${JSON.stringify({ type: 'log', message: '[AUTONOMY] Démarrage pipeline autonome...' })}\n\n`);
  await runAutonomyPipeline(projectName, specsPath, buildPath, res);
}
```

---

### PHASE 8 — UI Frontend (RetroView)
**Fichier :** `apps/forge-ui/components/RetroView.tsx`

**Nouveau panneau "Autonomy Report" après le pipeline :**
- Badge "Auto-corrigé" si gap filler a tourné
- Compteur "X fichiers créés automatiquement"
- Section "Dépendances fixées" avec diff avant/après
- Badge "Prêt à lancer" ou "Action requise" (si env vars manquantes)
- Bouton "Voir rapport complet" → modal AUTONOMY_REPORT.md

**Nouveaux types SSE à gérer dans RetroView :**
```typescript
type: 'autonomy'
phase: 'audit' | 'gap-fill' | 'deps' | 'env' | 'validate' | 'complete'
```

---

## FICHIERS À CRÉER

| Fichier | Responsabilité |
|---|---|
| `services/forge-backend/src/autonomy/auditEngine.js` | Audit specs vs build |
| `services/forge-backend/src/autonomy/gapFiller.js` | Génération AI fichiers manquants |
| `services/forge-backend/src/autonomy/depValidator.js` | Fix package.json + npm install |
| `services/forge-backend/src/autonomy/envBootstrap.js` | Génération .env.local |
| `services/forge-backend/src/autonomy/launchValidator.js` | TypeScript + ESLint check |
| `services/forge-backend/src/autonomy/tigerOrchestrator.js` | Coordinateur pipeline |
| `services/forge-backend/src/autonomy/phantomPackages.js` | Liste noire packages fantômes |
| `services/forge-backend/src/autonomy/criticalFiles.js` | Templates fichiers critiques par stack |
| `services/forge-backend/src/autonomy/envTemplates.js` | Templates .env par service détecté |

---

## FICHIERS MODIFIÉS

| Fichier | Modification |
|---|---|
| `services/forge-backend/server.js` | Hook post-forge → appel tigerOrchestrator |
| `apps/forge-ui/components/RetroView.tsx` | Gestion events SSE type 'autonomy' + panneau UI |
| `apps/forge-ui/App.tsx` | Propagation état autonomy vers RetroView |

---

## CRITÈRES DE SUCCÈS

- [ ] Un projet forgé Next.js + Convex se corrige et s'installe sans intervention
- [ ] `middleware.ts` toujours créé si Clerk est dans les deps
- [ ] `lib/utils/cn.ts` toujours créé si Tailwind présent
- [ ] Aucun package fantôme dans le `package.json` final
- [ ] `npm install` tourne à 0 erreur ETARGET/E404
- [ ] `.env.local` généré avec tous les placeholders
- [ ] TypeScript errors < 20 au final
- [ ] AUTONOMY_REPORT.md écrit dans specs/ du projet
- [ ] Frontend affiche le rapport en temps réel via SSE
- [ ] Durée totale pipeline < 5 minutes

---

## NOTES IMPORTANTES

**Package fantômes récurrents à blacklister immédiatement :**
- `@convex-dev/react`, `@convex-dev/react-query`
- `@radix-ui/react-badge`, `@radix-ui/react-button`, `@radix-ui/react-card`
- `@radix-ui/react-input`, `@radix-ui/react-table`, `@radix-ui/react-textarea`

**Versions récurrentes hallucinations :**
- `tailwindcss@^3.5.x` → n'existe pas, latest = 3.4.19
- `@anthropic-ai/sdk@^0.27` → trop vieux, utiliser ^0.39
- `next@15.x.x` → vérifier CVE avant deployment

**Stack detection logic :**
```
if deps includes 'convex' → nextjs+convex template
if deps includes '@nestjs/core' → turborepo-nest template
if deps includes 'expo' → expostack template
if deps includes 'fastapi' (pyproject.toml) → turborepo-python template
```
