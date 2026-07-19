# Erreur Rencontrée : Incompatibilité ts-node avec Node.js 22 (ERR_UNKNOWN_FILE_EXTENSION)

## ❌ Problème
Lors de l'exécution d'un fichier `.ts` avec `npx ts-node server.ts` sous Node.js v22.16.0, le système lève une erreur `TypeError: Unknown file extension ".ts"`. Node 22 a durci les règles ESM/CJS, rendant le loader ts-node plus complexe à configurer à la volée.

## 🔍 Cause Racine
Incompatibilité entre le loader de modules par défaut de Node 22 et la méthode d'enregistrement de ts-node pour les fichiers TypeScript sans configuration de projet lourde.

## ✅ Résolution (Atomic Fix)
1. **Conversion en JavaScript Pur** : Pour les serveurs Gateway légers, privilégier le `.js` natif avec des types via JSDoc ou simplement garder la structure de classe sans compilation.
2. **Utilisation de require()** : Revenir à `require` pour Express et Socket.io afin de maximiser la compatibilité avec l'écosystème Windows/Node sans loaders additionnels.

## 🛡️ Prévention
Pour les outils de type *Scaffolding* ou *Gateway*, privilégier le JavaScript pur pour assurer le fonctionnement "au quart de tour" chez l'utilisateur final sans dépendances globales compliquées.

[ID: ERR_013_NODE22_TSNODE_EXTENSION]
