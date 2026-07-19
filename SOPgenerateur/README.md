# 🗄️ Système d'Archivage SOP & Strategic Architecture

> **Repository Master Index & Knowledge Engine**
> Ce répertoire sert de "Source de Vérité" pour toutes les décisions architecturales et solutions techniques. Il est désormais intégré comme **Moteur de Connaissances** par défaut pour le projet `spec-generator`.

## 🔌 Intégration QODSTACK (câblage opérationnel)
- Workflow officiel: [QODSTACK_OPERATIONAL_WORKFLOW.md](QODSTACK_OPERATIONAL_WORKFLOW.md)
- Le pipeline `ÉTAT SYSTÈME — Post-Forge Autonomy` archive automatiquement les cycles dans:
  - `solutions_fournies/` si le cycle finit en `readyToLaunch=true`
  - `erreurs_rencontrees/` si le cycle est en échec ou incomplet
- Cette boucle transforme chaque projet terminé en connaissance réutilisable pour les projets futurs.

## 🏗️ Strategic Architecture & Solutions
High-level documentation of the infrastructure and system design.
- [**016 - Forge Pipeline Hardening & Intégrité HTML**](solutions_fournies/016_forge_pipeline_hardening.md) - *Auditeur HTML post-build, export `generateText`, règle nucleus vanilla-web.*
- [**015 - Cross-Pollination Hub & Selective DNA Injection**](solutions_fournies/015_cross_pollination_selective_dna.md) - *Filtrage granulaire (Design, Features, Services) pour injection d'ADN source.*
- [**013 - Tiger Road 50 : Autonomous Landing & Self-Healing**](solutions_fournies/013_%20tiger_road_autonomous_landing_self_healing.md) - *Portail autonome Node.js 22 avec monitoring WebSocket et Safe-Mode UI.*
- [**011 - Stabilisation React 19, tRPC v11 & NativeWind v4**](solutions_fournies/011_stabilisation_react19_trpc11_nativewind.md) - *Correctifs critiques Node-Modules et Routers.*
- [**008 - Metro Bundler Strategic Architecture**](solutions_fournies/008_architecture_metro_windows_senior.md) - *Protocol resolution and performance.*
- [**006 - Expo SDK 54 Lifecycle & Integration**](solutions_fournies/006_protocol_expo54_rag_autonome.md) - *Version matrix and NativeWind stability.*
- [**005 - Dependency Engine Strategy (NPM Fallback)**](solutions_fournies/005_install_dependencies.md) - *Mitigating Win32 runtime errors.*
- [**004 - Metro Core Component Restoration**](solutions_fournies/004_restauration_metro.md) - *Fixing TerminalReporter resolution.*
- [**002 - Electron Agent & Binary Recovery**](solutions_fournies/002_reparation_electron_expo.md) - *Atomic binary installs and native builds.*
- [**001 - Infrastructure Emergency Protocol**](solutions_fournies/001_protocole_deblocage.md) - *Port cleanup and process termination.*

## 🐛 Technical Recovery Logs
Incident reports and recovery procedures for specific failure modes.
- [**013 - Node.js 22 & ts-node ERR_UNKNOWN_FILE_EXTENSION**](erreurs_rencontrees/013_node22_tsnode_extension_error.md) - *Incompatibilité ESM/CJS ts-node sous Node 22 → migration JS pur.*
- [**008 - Phantom Dependency Resolution (Babel)**](erreurs_rencontrees/008_resolution_babel_types_missing_pnpm.md) - *Fixing @babel/types.*
- [**005 - 006 - Dependency & Versioning Conflicts**](erreurs_rencontrees/005_006_dependency_versioning_conflicts.md) - *Dotenv and SDK 54 failures.*
- [**002 - 004 - Multi-Component Resolution Failures**](erreurs_rencontrees/002_004_electron_metro_stabilization.md) - *Electron, GPU, and TerminalReporter logs.*
- [**001 - Infrastructure Gridlock & Persistence**](erreurs_rencontrees/001_deblocage_initial.md) - *Process locks and socket collisions.*

---
*Documentation maintained by Project Engineering Lead.*

## 📌 Technical Index
| Archive ID | Domain | Documentation Link | Status |
| :--- | :--- | :--- | :--- |
| **ARCH-008** | **Metro/Web** |- [ARCH-008 : Architecture Metro & Optimisation Windows](file:///e:/SOP/solutions_fournies/008_architecture_metro_windows_senior.md)
- [ARCH-009 : Implémentation du Mouchard Strategic (Diagnostic Deep Trace)](file:///e:/SOP/solutions_fournies/009_mouchard_diagnostic_metro_windows.md)
- [ARCH-011 : Stabilisation React 19, tRPC & NativeWind v4](file:///e:/SOP/solutions_fournies/011_stabilisation_react19_trpc11_nativewind.md)
- [ARCH-012 : Architecture de Jeu & Stabilisation Visuelle (Solar)](solutions_fournies/012_architecture_jeu_stabilisation_visuelle.md)
  | ✅ Validated |
| **ARCH-013** | **Node/Gateway** | [Tiger Road 50 : Autonomous Landing & Self-Healing](solutions_fournies/013_%20tiger_road_autonomous_landing_self_healing.md) | ✅ Validated |
| **ARCH-015** | **AI/Forge** | [Cross-Pollination Hub & Selective DNA Injection](solutions_fournies/015_cross_pollination_selective_dna.md) | ✅ Validated |
| **ARCH-019** | **AI/Forge** | [Stabilisation Monorepo P5 & Delta-Missions v10](solutions_fournies/019_v10_monorepo_p5_stabilization.md) | ✅ Validated |
| **RECOV-019** | **Monorepo** | [Log: Gridlock Monorepo (pnpm & Turbo 2.0)](erreurs_rencontrees/019_monorepo_gridlock_pnpm_turbo2.md) | ✅ Validated |
| **RECOV-016** | **Vanilla-Web** | [Incident: Fichiers 404 + SyntaxError export (gamezz)](solutions_fournies/016_forge_pipeline_hardening.md) | ✅ Validated |
| **RECOV-013** | **Node.js 22** | [Log: ERR_UNKNOWN_FILE_EXTENSION (ts-node)](erreurs_rencontrees/013_node22_tsnode_extension_error.md) | ✅ Validated |
| **RECOV-008** | **Babel/pnpm** | [Resolution: Phantom Dependencies (@babel/types)](erreurs_rencontrees/008_resolution_babel_types_missing_pnpm.md) | ✅ Validated |
| **RECOV-011** | **React/Web** | [Log: Crash Component is not a constructor (React 19)](erreurs_rencontrees/011_recov_component_constructor_react19.md) | ✅ Validated |
| **RECOV-012** | **ECS/Rendering** | [Log: Collision & Rendering Sync Errors](erreurs_rencontrees/012_recov_rendering_collisions_ecs.md) | ✅ Validated |
| **RECOV-007** | **Electron** | [Log: Agent Recovery & Binary Management](erreurs_rencontrees/007_echec_installation_electron_postgres.md) | ✅ Validated |
| **SYS-001** | **System** | [Infrastructure Emergency Protocol](solutions_fournies/001_protocole_deblocage.md) | ✅ Validated |

---
> *Note: This repository belongs to the senior engineering architecture pipeline. All updates must follow strict technical documentation standards.*
