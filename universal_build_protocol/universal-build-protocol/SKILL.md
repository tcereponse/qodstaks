---
name: universal-build-protocol
description: "Guide pour l'application d'un protocole de build universel et adaptatif (UBP v2 — Sub-Batch Mode). Basé sur la méthodologie v9canvas. Utiliser pour : planifier, découper et orchestrer la création de projets complexes en appels IA atomiques (LLM-friendly, anti-troncature JSON)."
---

# Protocole de Build Universel v2 (Universal Build Protocol — Sub-Batch Mode)

Ce skill fournit à l'agent Tiger la méthodologie pour décomposer et construire des projets logiciels de manière structurée, en s'appuyant sur les principes du projet `v9canvas_`.

## ⚡ Changements v2 (Sub-Batch Mode)

**Problème résolu** : les anciennes versions demandaient à l'IA de générer 10-20 fichiers en un seul appel JSON. Cela provoquait des troncatures (`max_tokens: 8192 → JSON coupé → PHASE FAILURE`).

**Solution v2** :
- Chaque phase est découpée en **sous-batches de 4 fichiers maximum** par appel IA.
- Chaque appel utilise `max_tokens: 16384` (x2 vs avant).
- Logs : `[BATCH X/N] Generating: file1.ts, file2.ts, ...`
- Filet de sécurité : un appel de récupération ciblé si des fichiers sont encore manquants après tous les batches.

## Quand utiliser ce Skill

Utiliser chaque fois qu'un utilisateur demande la création ou la planification d'un nouveau projet logiciel, avec des documents de spécification (`blueprint.md`, `implementation_plan.md`). Particulièrement pertinent pour les stacks : Python, React, Vite, React Native, Next.js, Electron, etc.

## Principes Clés

1. **Adaptabilité de la Stack** : Traduire les exigences en artefacts spécifiques à la stack.
2. **Cohérence Architecturale** : Maintenir l'architecture **Pentagon 5-Level** comme cadre conceptuel.
3. **Granularité LLM-Friendly** : Découper les tâches en étapes atomiques (≤4 fichiers par appel).
4. **Documentation comme Contrat** : Les documents stratégiques sont les sources uniques de vérité.

## Architecture Pentagon 5-Level (Obligatoire)

Chaque fichier généré DOIT respecter cette hiérarchie :

| Niveau | Dossier | Responsabilité |
|--------|---------|---------------|
| 1 — Central Controller | `src/Level1_CentralController/` | Routing, Gateways, Entrypoints |
| 2 — Transmission Network | `src/Level2_TransmissionNetwork/` | API Services, Data Flow, Controllers |
| 3 — Substation | `src/Level3_Substation/` | Business Logic, Services, Domain Logic |
| 4 — Industrial Supply | `src/Level4_IndustrialSupply/` | Database, Storage, Infrastructure, State |
| 5 — End User | `src/Level5_EndUser/` | UI, Components, Bindings, Frontend Assets |

## Workflow d'Application du Protocole v2

1. **Initialisation du Projet** : Squelette adapté à la stack cible.
2. **Analyse des Spécifications** :
   - `specs/BLUEPRINT.md` : Vision, objectifs, architecture Pentagon.
   - `specs/IMPLEMENTATION_PLAN.md` : Phases, tâches, artefacts attendus.
   - `.tiger/LLMDOC/*` : Contrats d'interface, schémas, catalogue UI.
3. **Sub-Batch Execution** : Pour chaque phase :
   - Extraire `expectedFiles` depuis le plan.
   - Découper en batches de 4.
   - Appel IA focalisé par batch (`max_tokens: 16384`).
   - Filet de sécurité si fichiers manquants.
4. **Modules Génériques** (de `generic_build_engine_config.ts`) :
   - `M0.x` — Environment Setup
   - `M1.x` — Foundation & Infra
   - `M2.x` — Canvas Engine & Interaction
   - `M3.x` — Apps UI (Mobile & Admin)
   - `M4.x` — Advanced Features & SDK
5. **Audit & Rapport** : Rapport de conformité à la fin de chaque phase.

## Configuration Tiger Build (aiService.js)

```javascript
const UBP_BATCH_SIZE = 4;       // fichiers max par appel IA
const MAX_TOKENS = 16384;       // doublé vs v1 (8192)
// Logs: [UBP] N sub-batch(es) × 4 files — max_tokens: 16384
// Logs: [BATCH 1/N] Generating: file1.ts, file2.ts, ...
// Logs: [UBP SAFETY NET] Still missing X files after all batches
```

## Ressources Bundlées

- `references/universal_build_protocol_principles.md` : Principes fondamentaux.
- `references/generic_build_engine_config.ts` : Modèle de configuration générique (M0.x → M4.x).
- `references/guide_strategique_universel_qodstaks.md` : Guide complet v9canvas_.
- `references/audit_modules_v9canvas.md` : Exemple d'audit de modules.
