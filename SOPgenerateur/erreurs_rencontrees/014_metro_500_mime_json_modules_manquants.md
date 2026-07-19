# Erreur Rencontrée : Metro 500 — MIME type 'application/json' (Modules Manquants)

## ❌ Problème
Accès à `http://localhost:8081` : page blanche. La console navigateur affiche :

```
Failed to load resource: 500 (Internal Server Error)
Refused to execute script from 'http://localhost:8081/index.bundle?platform=web&...'
because its MIME type ('application/json') is not executable
```

## 🔍 Cause Racine
Metro Bundle Server échoue à compiler le bundle JavaScript car **un ou plusieurs fichiers importés dans l'arbre de dépendances n'existent pas physiquement** sur le disque. Plutôt que de servir du JavaScript, Metro renvoie son rapport d'erreur en JSON avec un code HTTP 500.

Les modules typiquement absents dans un projet Expo généré mais non finalisé :
- `src/stores/weatherStore.ts`
- `src/hooks/useSystemTheme.ts`, `useBackgroundLocation.ts`, `useBatteryOptimization.ts`
- `src/services/haptics.ts`, `backgroundTasks.ts`
- `src/screens/SettingsScreen.tsx`

## ✅ Résolution
Créer des **stubs fonctionnels** pour chaque module manquant (voir SOP_014).
Les stubs doivent être compatibles Web (pas d'API native réelle en mode web).

## 🛡️ Prévention
- Toujours vérifier que **tous les imports** dans `src/app/` et `src/screens/` pointent vers des fichiers existants avant de lancer Metro
- Utiliser `expo start --web 2>&1 | grep "Cannot find module"` pour diagnostiquer
- Pour un monorepo pnpm : vérifier aussi les exports de `@scope/ui-components` qui sont souvent partiellement implémentés

[ID: ERR_014_METRO_500_MIME_JSON_MODULES_MANQUANTS]
