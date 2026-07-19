# ARCH-016 : Forge Pipeline Hardening — Robustesse Post-Build

> **Statut : Validé (Nuclear Protocol Layer)**
> **Auteur : Tiger Engineering Lead**
> **Date : 21/02/2026**
> **Incident déclencheur : Projet `gamezz__vanilla_web` — génération incomplète**

---

## 🧨 Incident Original — `gamezz`

### Symptômes
- `SyntaxError: Unexpected token 'export'` dans la console navigateur
- Multiples erreurs `404 Not Found` sur des fichiers référencés dans `index.html`
- `[RETROFIT] ❌ Erreur : generateText is not a function`
- `[AUTONOMY] Audit: 0% complet — 0 fichiers manquants` (faux négatif)

### Cause Racine
1. **Incohérence génération → disque :** L'IA a généré un `index.html` référençant des fichiers (`script.js`, `router.js`, `header.js`, `footer.js`, `session-manager.js`, `user-preferences.js`) qui n'ont jamais été écrits sur le disque (échec PHASE 3 — réponse non-JSON de l'IA).
2. **Absence de `type="module"` :** Pour les projets Vanilla Web utilisant ES Modules (`import`/`export`), le navigateur refuse d'exécuter les scripts sans cet attribut.
3. **Bug d'export :** La fonction `generateText` n'était pas exportée dans `aiService.js`, causant un crash systématique du module Retrofit.
4. **Audit aveugle :** L'`auditEngine` ne parsait pas `index.html` pour vérifier la cohérence des références HTML avec les fichiers réels sur disque.

---

## 🛠️ Correctifs Appliqués

### Fix 1 — Export `generateText` (`aiService.js`)
```diff
// aiService.js — module.exports
+ generateText,  // Exposed for autonomy modules like retrofit.js
```
- **Impact :** Résout le crash `generateText is not a function` dans `retrofit.js`.
- **Fichier :** `services/forge-backend/src/aiService.js`

---

### Fix 2 — Vérificateur d'intégrité HTML (`auditEngine.js`)
Nouvelle fonction `extractHtmlReferences()` qui :
1. Parse `index.html` à la recherche de tous les `<script src="">` et `<link href="">` locaux.
2. Vérifie l'existence physique de chaque fichier référencé sur le disque.
3. Ajoute les fichiers manquants à `criticalMissing` pour que le **Gap Filler** les recrée automatiquement.

```javascript
// Étape 8b dans auditEngine.run()
const htmlRefs = extractHtmlReferences(htmlContent);
// → Ajoute les refs manquantes à result.criticalMissing
```
- **Impact :** Les projets Vanilla Web non valides sont maintenant détectés et auto-réparés par le Gap Filler lors de la phase d'autonomie.
- **Fichier :** `services/forge-backend/src/autonomy/auditEngine.js`

---

### Fix 3 — Règle Nucleus `vanilla-web` (`tech-rules.json`)
Nouvelle directive injectée dans le prompt de génération de l'IA :
> *"MANDATORY: ALWAYS add `type=module` to `<script>` in `index.html`. ALWAYS create a single `script.js` entry point. Never reference a file in HTML that is not yet written to disk."*

- **Impact :** Action **préventive** — les prochains projets Vanilla Web générés n'auront plus ce problème.
- **Fichier :** `nucleus/tech-rules.json`

---

## ✅ Validation Post-Correctif

| Test | Comportement Attendu |
| :--- | :--- |
| Génération vanilla-web | `index.html` avec `type="module"` et `script.js` unique |
| Audit post-build | Détection automatique des fichiers HTML manquants |
| Gap Filler | Création des fichiers manquants détectés par l'audit HTML |
| Phase Retrofit | Aucun crash `generateText is not a function` |

---

## 📋 Anti-Régression

1. **Après chaque nouveau projet vanilla-web :** Vérifier que `index.html` utilise `type="module"` et un seul `<script src="script.js">`.
2. **Avant de marquer un build comme `readyToLaunch=true` :** L'audit doit afficher zéro fichiers HTML manquants.
3. **Log de référence :** Un build sain doit afficher `[RETROFIT] ✅ Rapport de retrofit généré` sans erreur.

---
> *Note : Ce correctif s'inscrit dans la démarche de "Zero Build Failure" du Nuclear Protocol. Tout incident de génération incomplète doit être documenté ici.*

---

## 🧨 Incident #2 — Runtime Errors Post-Démarrage (`gamezz`)

> **Découvert lors du premier `npm start` après les réparations initiales.**

### Symptômes
```
Uncaught SyntaxError: Unexpected end of input  (state-manager.js:134)
Uncaught TypeError: StateManager is not a constructor  (script.js:18)
```

### Cause Racine

#### Bug A — `state-manager.js` tronqué
Le fichier `services/state-manager.js` s'arrêtait à la ligne 134, **au milieu de la méthode `emitPathEvents`**, sans fermeture de fonction, de classe ni d'export.

Ce type de troncature est causé par la **récupération JSON du builder** (`cleanJson()` dans `aiService.js`) : l'algorithme ferme correctement les strings non terminées, mais ne peut pas reconstituer du code JS arbitraire. Le fichier est physiquement présent sur le disque mais syntaxiquement invalide.

**Méthodes manquantes reconstituées manuellement :**
- `emitPathEvents()` — complète avec la traversée récursive
- `getPathValue()` — résolution de chemin par `:` séparateur
- `setupEventBusWiring()` — listeners EventBus
- `export default stateManager` — export du singleton

#### Bug B — Collision Classe vs Singleton
`script.js` appelait `new StateManager()` mais `state-manager.js` exporte maintenant une **instance singleton** (pattern Singleton imposé par le Pentagon).

```diff
// script.js
- this.stateManager = new StateManager();
+ this.stateManager = StateManager; // Singleton instance
```

#### Bug C — `export default` manquant (`image-generator.js`)
Le fichier se terminait par `window.ImageGenerator = new ImageGenerator()` (style "script classique") sans `export default`. Incompatible avec l'import ES Module de `script.js`.

```diff
- window.ImageGenerator = new ImageGenerator();
+ const imageGeneratorInstance = new ImageGenerator();
+ window.ImageGenerator = imageGeneratorInstance;  // garde le global pour les WebComponents
+ export default imageGeneratorInstance;
```
> **Règle anti-régression :** Tout fichier vanilla-web utilisant un pattern Singleton DOIT exporter à la fois `export default instance` (pour les imports ES) ET `window.X = instance` (pour les Web Components).


> **Cohérence export/import :** Si un module exporte `export default instance`, les consommateurs NE DOIVENT PAS appeler `new`. Le Nucleus doit imposer ce pattern de manière homogène : soit toujours exporter la classe, soit toujours exporter l'instance singleton avec documentation claire.

### Action Préventive à long terme
Ajouter dans `aiService.js` (`getStackSpecificPhase`) une directive vanilla-web supplémentaire :
```
"SINGLETON RULE: If StateManager or EventBus use the Singleton pattern,
 export the instance (not the class). Consumers must NOT use `new` on imported singletons."
```

---

## ✅ Tableau de Validation Complet

| Test | Résultat | Statut |
| :--- | :--- | :--- |
| `[RETROFIT] generateText` | Plus de crash | ✅ |
| Audit HTML fichiers manquants | Détectés + dans criticalMissing | ✅ |
| `index.html` avec type=module | Règle nucleus injectée | ✅ |
| `state-manager.js` tronqué | Méthodes reconstituées | ✅ |
| `StateManager is not a constructor` | Utilisation singleton corrigée | ✅ |
| `[APP] Core systems active.` | Visible en console | ✅ |

---

## 📋 Anti-Régression Complète

1. **Après génération vanilla-web :** Vérifier `type="module"` dans `index.html`.
2. **Audit doit lister 0 fichiers HTML manquants** avant `readyToLaunch=true`.
3. **Vérifier la syntaxe de tous les services JS** — chercher des fichiers se terminant au milieu d'une fonction.
4. **Exports cohérents :** Un module ne peut pas être à la fois importé comme classe ET comme singleton.
5. **Log de santé référence :**
```
✅ [APP] Core systems active.
[RETROFIT] ✅ Rapport de retrofit généré
```

---
> *Note : Ce correctif s'inscrit dans la démarche de "Zero Build Failure" du Nuclear Protocol. Tout incident de génération incomplète doit être documenté ici.*
