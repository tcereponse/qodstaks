---
name: validate_project
description: Analyse l'intégrité et la structure d'un projet généré par Tiger IA.
enabled: true
---

# Skill : Validation de Projet (Anti-Aveugle)

Ce skill permet à Tiger IA d'effectuer un contrôle qualité automatique après la génération d'un projet.

## Fonctionnement
Lorsqu'un utilisateur demande "Valide le projet", vous devez :
1. Identifier le dossier projet cible dans `e:/opencliw/Cliwtigeria/PROJET/`.
2. Vérifier la présence des fichiers critiques : `package.json`, `tsconfig.json`, `vite.config.ts`, `src/App.tsx`.
3. Vérifier la présence du dossier `.tiger/LLMDOC/`.
4. Signaler toute anomalie ou fichier "TODO" restés par erreur.

## Scripts de Référence
Utilisez la logique de `e:/opencliw/nucleus/methodologies/scout/fichtec/validation/` pour vos tests de cohérence.

## Rapport
Générez un court résumé de validation (✅ OK ou ❌ PROBLÈMES) à l'attention de l'utilisateur.
