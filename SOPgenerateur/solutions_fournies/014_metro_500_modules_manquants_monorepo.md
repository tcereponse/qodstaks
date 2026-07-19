# SOP 014 - Metro 500 : Résolution des Modules Manquants dans un Monorepo pnpm + Expo

## 📝 Contexte de la Solution
Dans un monorepo `pnpm` avec `expo-router`, Metro retourne une erreur **500** avec un corps JSON au lieu de JavaScript. La console navigateur affiche : `Refused to execute script ... MIME type ('application/json') is not executable`.

## 🔍 Cause Racine
Metro compile le bundle d'entrée (`index.bundle`). Si **n'importe quel import** dans l'arbre de dépendances pointe vers un fichier inexistant, Metro échoue et retourne son rapport d'erreur en `application/json` au lieu du JavaScript compilé.

**Symptômes typiques :**
- `500 Internal Server Error` sur `/index.bundle`
- MIME type `application/json` au lieu de `application/javascript`
- La page reste blanche
- Le `transform.routerRoot` dans l'URL indique qu'Expo Router a bien détecté le dossier `src/app`

## 🛠️ Méthode de Résolution

### Étape 1 : Identifier les imports manquants
Examiner tous les fichiers dans `src/app/` et `src/screens/` et lister les imports relatifs :
```bash
# Les modules critiques absents dans un projet Expo généré
src/stores/weatherStore.ts (ou zustand)
src/hooks/useSystemTheme.ts
src/hooks/useBackgroundLocation.ts
src/hooks/useBatteryOptimization.ts
src/services/haptics.ts
src/services/backgroundTasks.ts
src/screens/SettingsScreen.tsx
```

### Étape 2 : Créer des stubs fonctionnels
Pour chaque module manquant, créer un stub minimal compatible Web :
```typescript
// Exemple : src/hooks/useBackgroundLocation.ts
import { useCallback } from 'react';
export function useBackgroundLocation() {
  const startBackgroundUpdates = useCallback(() => {}, []);
  const stopBackgroundUpdates = useCallback(() => {}, []);
  return { startBackgroundUpdates, stopBackgroundUpdates };
}
```

### Étape 3 : Vérifier les dépendances npm
S'assurer que `@shopify/flash-list`, `date-fns`, et autres libs utilisées sont dans `package.json`.

### Étape 4 : Laisser Metro recompiler
Metro détecte automatiquement les nouveaux fichiers. **Rafraîchir** `http://localhost:8081`.

## 💡 Règle d'Architecture
> Dans un monorepo pnpm + Expo, Metro compile **tout l'arbre d'imports** avant de répondre. Un seul fichier manquant = erreur 500 globale.

## 📈 Impact
- TTI restaurée après création des stubs
- Le `weatherStore` pointe sur l'API Gateway locale pour permettre les données réelles

[ID: SOP_014_METRO_500_MODULES_MANQUANTS]
