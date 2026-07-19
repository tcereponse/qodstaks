# Plan Master "100% Top Clean" pour la Forge Souveraine

## 1. Vision et Objectifs

L'objectif de ce plan master est de transformer la Forge Souveraine en une **usine logicielle autonome et industrielle**, capable de générer, déployer et maintenir des applications de tout type (SaaS, sites web, pages CTO, etc.) avec une qualité et une fiabilité irréprochables. Le concept de "100% Top Clean" implique une automatisation maximale, une documentation auto-validée, une sécurité intégrée et une adaptabilité multi-stack/multi-cloud.

## 2. Architecture de Référence "Industrialisée"

L'architecture de la Forge sera enrichie pour inclure les dimensions d'infrastructure et de déploiement, en s'appuyant sur les principes suivants :

### 2.1. Arborescence des Projets (Standardisée)

Chaque projet généré par la Forge suivra une arborescence stricte et prédictible, facilitant la compréhension par les agents et les humains.

```
[PROJECT_ROOT]/
│
├── 🧠 Intelligence & Méta/                 # Métadonnées du projet et directives générales
│   ├── project                             # Nom, version, description du projet
│   ├── structure                           # Structure logique du projet
│   ├── files                               # Liste des fichiers générés/attendus
│   ├── nuclear_manifest.json               # Manifeste étendu (maturity_level, deployment, stacks)
│   ├── UI_UX_SPEC.md 🎨                    # Spécifications UI/UX
│   ├── blueprint.md                        # Plan détaillé de l'application
│   ├── README.md                           # README général du projet
│   ├── AGENT_README.md                     # **NOUVEAU**: Guide d'onboarding pour les agents (ordre de lecture, règles)
│   ├── .cursorrules                        # Règles spécifiques pour Cursor/agents
│   └── ORIGINAL_PROMPT.txt                 # Prompt initial ayant généré le projet
│
├── 🐯 .tiger/                              # Documentation Cognitive pour les agents
│   ├── LLMDOC/                             # Documentation structurée pour LLM
│   │   ├── 01_CONTEXT.md                   # Contexte global du projet
│   │   ├── 02_ARCHITECTURE.md              # Architecture technique (avec schémas infra)
│   │   ├── 03_SPECIFICATIONS.md            # Spécifications fonctionnelles
│   │   ├── 04_PROTOCOLS.md                 # **ÉTENDU**: Protocoles (sécurité, logging, monitoring, secrets)
│   │   ├── 05_UI_UX_AUDIT.md 🎨            # Audit UI/UX
│   │   └── 06_METHODOLOGY.md ⚙️            # Méthodologie de développement (avec auto-checks QA)
│   ├── solutions_fournies.md               # Solutions implémentées
│   └── erreurs_rencontrees.md              # Erreurs et leçons apprises
│
├── 📝 specs/                               # Spécifications détaillées
│   ├── BLUEPRINT.md                        # Plan détaillé
│   └── IMPLEMENTATION_PLAN.md              # Plan d'implémentation
│
├── 🤖 skills/                              # Alpha-Skills pour les agents
│   ├── uiux_sup_design.skill.yaml          # Skill pour le design UI/UX
│   ├── cognitive_pipeline.skill.yaml       # Skill pour le pipeline cognitif
│   ├── qa_agent.skill.yaml                 # **NOUVEAU**: Skill pour l'assurance qualité automatique
│   ├── iac-generator.skill.yaml            # **NOUVEAU**: Skill pour la génération d'Infrastructure-as-Code
│   └── cicd-pipeline-generator.skill.yaml  # **NOUVEAU**: Skill pour la génération de pipelines CI/CD
│
├── 🧱 .agent/skills/                       # Skills internes de l'agent
│
├── 🔐 security/                           # **NOUVEAU**: Dossier pour la sécurité
│   ├── secrets.template.json               # Modèle de gestion des secrets (ignoré par Git)
│   └── SECURITY_CHECKLIST.md               # Checklist de sécurité pour le projet
│
├── 🪐 infrastructure/                     # **NOUVEAU**: Infrastructure-as-Code (IaC)
│   ├── terraform/                          # Fichiers Terraform/OpenTofu
│   ├── ansible/                            # Playbooks Ansible
│   └── Dockerfile                          # Définition du conteneur applicatif
│
├── 🔄 .github/workflows/                   # **NOUVEAU**: Pipelines CI/CD (GitHub Actions, GitLab CI, etc.)
│   ├── build-and-test.yml                  # Workflow de build et tests
│   └── deploy-production.yml               # Workflow de déploiement en production
│
├── 🏗️ staks-build/src/                     # Code source de l'application générée
│   ├── Level1_CentralController/
│   ├── Level2_Transmission/
│   ├── Level3_Substation/
│   ├── Level4_Microgrid/
│   └── Level5_EndUser/
│
└── 📁 projects/                            # Projets générés (ex: FORGE_AUDIT.md)
    └── FORGE_AUDIT.md                      # Rapport d'audit du projet
```

### 2.2. `nuclear_manifest.json` (Étendu)

Le manifeste central sera enrichi pour inclure des métadonnées critiques pour l'industrialisation :

```json
{
  "project_name": "NomDuProjet",
  "version": "1.0.0",
  "description": "Description du projet.",
  "maturity_level": "draft" | "beta" | "prod", # **NOUVEAU**: Niveau de maturité du projet
  "stack": {
    "frontend": "react" | "vue" | "angular" | "static",
    "backend": "nodejs" | "python" | "go" | "none",
    "database": "postgresql" | "mysql" | "mongodb" | "none"
  },
  "deployment": { # **NOUVEAU**: Cible et stratégie de déploiement
    "target": "aws" | "gcp" | "azure" | "vercel" | "netlify" | "bare-metal",
    "region": "eu-west-3",
    "strategy": "blue-green" | "canary" | "rolling",
    "domain": "monprojet.com"
  },
  "features": [
    "authentication",
    "api_rest",
    "database_orm"
  ],
  "agent_rules": [
    "Ne jamais générer de code sans avoir lu AGENT_README.md",
    "Toujours mettre à jour FORGE_AUDIT.md en fin de processus"
  ]
}
```

## 3. Protocoles de Communication Agent-Humain

Pour une interaction fluide et sans ambiguïté :

*   **`AGENT_README.md` (Obligatoire)** : Ce fichier sera le premier lu par tout agent ou développeur. Il définira l'ordre de lecture des documents clés et les règles d'or à suivre. Il servira de contrat initial.
*   **Validation des Entrées** : Avant toute génération, l'agent validera la présence et la conformité des fichiers de spécification (`nuclear_manifest.json`, `UI_UX_SPEC.md`, `blueprint.md`).
*   **Rapports Détaillés** : Le `FORGE_AUDIT.md` sera systématiquement généré en fin de processus, incluant un résumé des actions, des tests QA, et des liens vers les logs de déploiement.
*   **Mode `prod`** : Lorsque `maturity_level` est à `prod`, l'agent proposera un plan de changement détaillé avant toute modification majeure, et journalisera toutes ses actions.

## 4. Mécanismes d'Auto-Correction et de QA

L'industrialisation passe par l'auto-validation et l'auto-correction :

*   **Alpha-Skill `qa_agent.skill.yaml`** : Un agent QA dédié, activé par ce skill, vérifiera la cohérence entre les spécifications et le code généré, la validité des fichiers YAML, et l'intégrité de l'arborescence.
*   **Hooks de Pré-Commit/Pré-Déploiement** : Intégration de vérifications automatiques (linting, tests unitaires, analyse statique de code) dans les pipelines CI/CD.
*   **Monitoring & Alerting** : Les pipelines de déploiement incluront la configuration de base pour le monitoring (Prometheus, Grafana) et l'alerting (PagerDuty, Slack) pour les environnements de production.

## 5. Gestion des Secrets et Sécurité

La sécurité sera une préoccupation dès la conception :

*   **Dossier `security/`** : Contenant `secrets.template.json` (pour définir les variables d'environnement sensibles sans les committer) et `SECURITY_CHECKLIST.md` (pour les bonnes pratiques).
*   **Intégration SAST/DAST** : Les pipelines CI/CD incluront des étapes d'analyse de sécurité statique (SAST) et dynamique (DAST) pour détecter les vulnérabilités.
*   **Rotation des Clés** : Le protocole `04_PROTOCOLS.md` décrira les procédures de rotation des clés et de gestion des accès.

## 6. Pipeline Industriel Enrichi (Prompt → Prod)

Le pipeline de la Forge sera étendu pour couvrir l'intégralité du cycle de vie :

1.  **ONBOARD** : Lecture `AGENT_README.md`, chargement des skills, validation des prérequis.
2.  **CRAFT** : Analyse du prompt, création/mise à jour de `blueprint.md`, `UI_UX_SPEC.md`.
3.  **DRAFT (Code & Infra)** : Génération du code applicatif (Pentagone), génération de l'IaC (`infrastructure/`), génération des pipelines CI/CD (`.github/workflows/`).
4.  **REVIEW & BUILD** : Exécution des auto-checks QA (`qa_agent.skill.yaml`), build et tests via CI.
5.  **DEPLOY & AUDIT** : Déploiement automatisé (staging/prod) via CI/CD, génération du `FORGE_AUDIT.md` final.

Ce plan master fournit une feuille de route claire pour atteindre une Forge Souveraine "100% Top Clean", capable de s'adapter à tous les types de projets et de stacks, tout en garantissant qualité, sécurité et automatisation.
