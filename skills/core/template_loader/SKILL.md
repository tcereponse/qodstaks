---
name: template_loader
description: Permet à Tiger IA de charger des templates de code Fichtec (Vite, React, Tailwind, TS)
---

# Skill : Template Loader (Fichtec)

## Objectif
Donner accès à Tiger IA aux templates de haute qualité hérités de ScoutAI. Ce skill automatise la lecture des fichiers de configuration et de structure dans `nucleus/methodologies/scout/fichtec/`.

## Utilisation

**Commande Client** : `/template <categorie> <nom>`

**Comportement :**
1. Recherche dans le dossier correspondant à la catégorie.
2. Lit les fichiers de configuration (ex: `vite.config.ts`, `tailwind.config.js`).
3. Injecte le contenu dans le contexte de génération de Tiger IA.

## Catégories Disponibles
- `vite` : Configurations Vite optimisées.
- `react` : Templates de composants et structure de base.
- `tailwind` : Fichiers de configuration CSS et thèmes.
- `typescript` : `tsconfig.json` pré-configurés.
- `component` : Templates de composants Atomiques/Moléculaires.

## Exemple d'Instruction Système
"Tiger, utilise le template `vite-react-ts` de la catégorie `vite` pour initialiser ce projet."

## Notes Techniques
- Racine des templates : `e:/opencliw/nucleus/methodologies/scout/fichtec/`
- Priorise l'autonomie et la rigueur ScoutAI (Zéro TODO).
