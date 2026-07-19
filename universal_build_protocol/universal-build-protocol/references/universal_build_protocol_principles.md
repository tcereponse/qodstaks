# Principes du Protocole de Build Universel

Ce document établit les principes fondamentaux d'un protocole de build universel, conçu pour être générique et adaptatif à diverses piles technologiques (stacks), tout en s'appuyant sur la méthodologie stratégique définie par les documents `v9canvas`.

## 1. Objectif Principal : Adaptabilité et Cohérence

L'objectif est de permettre à l'agent de découper un projet en étapes logiques et gérables, indépendamment de la stack technique choisie par l'utilisateur (par exemple, Python, React, Rust, Go, etc.). La cohérence est maintenue par l'adhésion aux structures stratégiques et aux artefacts de documentation du `v9canvas`.

## 2. Composants Clés du Protocole

Le protocole repose sur l'interprétation et l'application de plusieurs documents clés, qui servent de contrats entre l'intention de l'utilisateur et l'exécution de l'agent :

### 2.1. `blueprint.md` : La Vision Architecturale

Ce document définit la vision globale, les objectifs fonctionnels et non fonctionnels, et l'architecture **Pentagon 5-Level**. Pour un protocole universel, l'agent doit extraire :

*   **Niveaux d'Abstraction** : Les 5 niveaux (Central Controller, Transmission Network, Substation, Microgrid, EndUser) représentent des couches logiques indépendantes de la stack. L'agent doit mapper les fonctionnalités spécifiques de la stack à ces niveaux.
*   **Fonctionnalités Clés** : Les exigences fonctionnelles (par exemple, Canvas Parser, Interaction Engine, Multi-Tenant Dashboard) doivent être identifiées comme des capacités à implémenter, quelle que soit la technologie.
*   **Contraintes Non Fonctionnelles** : Les exigences de performance, scalabilité, sécurité, etc., guident les choix technologiques et d'implémentation.

### 2.2. `implementation_plan.md` : La Feuille de Route Détaillée

Ce plan décompose le projet en phases et sous-phases, avec des estimations et des tâches spécifiques. Pour l'adaptabilité, l'agent doit :

*   **Découpage en Phases Logiques** : Les phases (par exemple, Foundation, Backend Services, Core Business Logic) sont des étapes de haut niveau qui peuvent être appliquées à n'importe quel projet.
*   **Identification des Artefacts** : Les fichiers et dossiers mentionnés (`package.json`, `src/db/index.ts`, etc.) servent d'exemples de types d'artefacts. L'agent doit les traduire en équivalents spécifiques à la stack (par exemple, `requirements.txt` pour Python, `Cargo.toml` pour Rust).
*   **Dépendances Inter-Phases** : Le protocole doit respecter l'ordre des phases pour assurer une construction progressive et stable.

### 2.3. `demande manus .txt` : Le Contrat de Découpage en Build Modules

Ce document, tel que fourni par l'utilisateur, formalise le découpage en 4 modules de build (`foundation_infra`, `canvas_engine`, `apps_ui`, `advanced_features`) et leurs sous-étapes. C'est le cœur de l'adaptabilité, car il définit comment l'agent doit organiser son travail :

*   **Modules de Build Abstraits** : Ces modules sont des regroupements logiques de fonctionnalités qui peuvent être implémentés avec n'importe quelle stack.
*   **Étapes Internes LLM-Friendly** : Chaque module est subdivisé en étapes granulaires, conçues pour être traitées par un LLM sans dépasser les limites de tokens. L'agent doit être capable de générer des fichiers spécifiques à la stack pour chaque étape.
*   **Mapping aux Niveaux Pentagon** : Le document lie explicitement les modules de build aux niveaux de l'architecture Pentagon, assurant une cohérence architecturale.

### 2.4. `build_protocol_v2.ts` (ou équivalent) : Le Modèle de Configuration

Ce fichier (ou son équivalent dans une autre stack) sert de modèle pour la configuration du protocole. Il définit les types de modules, les étapes et les paramètres de contrôle pour l'agent. Il doit être générique et extensible.

### 2.5. Règle d'Or : Meta-fichiers Obligatoires

Pour garantir l'autonomie et l'intégrité du projet généré, l'agent doit suivre cette règle stricte :
- **Manifeste de Dépendances** : Chaque répertoire racine d'un service ou d'une application (ex: `apps/mobile/`, `services/gateway/`) **DOIT** contenir son propre fichier de gestion des dépendances (`package.json`, `requirements.txt`, etc.) dès sa création.
- **Environnement Racine** : Le fichier `.env.local` (ou équivalent) doit être généré dès la phase initiale pour centraliser les secrets et configurations.
- **Cohérence Workspace** : Le fichier racine (`package.json` du monorepo) doit être synchronisé pour inclure tous les nouveaux services/apps créés.

## 3. Processus d'Adaptation de l'Agent

Lorsqu'un nouvel utilisateur initie un projet avec une stack différente, l'agent suivra les étapes suivantes :

1.  **Analyse de la Stack Cible** : L'agent identifie la stack demandée (par exemple, Python/Django, Rust/Actix-web, React/Next.js) et ses conventions (structure de dossiers, gestion des dépendances, frameworks).
2.  **Interprétation des Documents Stratégiques** : L'agent lit `blueprint.md`, `implementation_plan.md`, et `demande manus .txt`.
3.  **Mapping des Artefacts** : Pour chaque artefact mentionné dans `implementation_plan.md` et `demande manus .txt`, l'agent détermine l'équivalent dans la stack cible (par exemple, `packages/shared/prisma/schema.prisma` devient `my_project/models.py` pour Django).
4.  **Génération des Fichiers Spécifiques à la Stack** : Pour chaque sous-étape d'un module de build, l'agent génère le code, la configuration et la structure de fichiers appropriés à la stack, en respectant les principes du `blueprint` et de l'`implementation_plan`.
5.  **Validation et Audit** : L'agent utilise les listes de contrôle (`VALIDATION_CHECKLIST.md`) et les résultats attendus de l'audit pour vérifier la conformité de l'implémentation.

## 4. Avantages du Protocole Universel

*   **Réutilisabilité** : La méthodologie `v9canvas` peut être appliquée à une multitude de projets et de stacks.
*   **Cohérence** : Maintien d'une structure architecturale et d'une qualité de documentation élevées, quel que soit le projet.
*   **Efficacité LLM** : Le découpage en étapes granulaires optimise l'utilisation des LLM en évitant la surcharge de tokens.
*   **Flexibilité** : L'utilisateur peut choisir sa stack préférée sans compromettre la rigueur du processus de développement.

Ce protocole sert de fondation pour la création de projets complexes, en garantissant une approche structurée et adaptable, digne d'un ingénieur senior.
