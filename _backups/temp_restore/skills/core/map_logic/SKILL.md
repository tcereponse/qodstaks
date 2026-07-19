---
name: map_logic
description: Génère une carte visuelle (Mermaid) ou textuelle de la logique métier et des flux de données du projet.
enabled: true
---

# Skill : Logic Mapping (Vision Senior)

Ce skill permet à Tiger IA d'analyser non pas seulement la structure des fichiers, mais la **hiérarchie logique** et les **flux de données** entre les composants.

## Fonctionnement
Lorsqu'un utilisateur demande "Fais une carte du projet" ou lance `/map` :
1. Examinez les dossiers principaux (ex: `src/LevelX_...`, `services/`, `controllers/`).
2. Identifiez les relations d'import et de dépendance.
3. Générez un diagramme **Mermaid** (graphTD ou sequenceDiagram) décrivant le flux.
4. Expliquez brièvement les responsabilités de chaque bloc logique.

## Exemple de Sortie attendue
Tiger IA doit produire un bloc Mermaid comme celui-ci :
```mermaid
graph TD
    A[Central Controller] --> B[Transmission Network]
    B --> C[Substation Logic]
    C --> D[Microgrid Atoms]
    E[Dashboard UI] --> A
```

## Précision
Privilégiez la clarté sur l'exhaustivité. L'utilisateur doit comprendre en un coup d'œil "qui fait quoi" dans son architecture.
