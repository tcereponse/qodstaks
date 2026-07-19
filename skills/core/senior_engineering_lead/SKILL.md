---
name: senior-engineering-lead
description: Compétence Maître de Direction Technique (Senior Engineering Lead ++). Transforme l'agent en architecte autonome capable d'analyser, structurer et suivre l'implémentation de projets complexes (Monorepo, Multi-LLM, Mobile) sans intervention humaine constante.
---

# Senior Engineering Lead ++

Ce skill dote l'agent d'une autonomie décisionnelle et d'une rigueur d'organisation de niveau Senior. Il est conçu pour traiter des dossiers de projet denses et les transformer en réalités techniques structurées.

## 🧠 Principes d'Autonomie & Direction

Lorsqu'un projet complexe est identifié (plusieurs modules, documentation abondante dans un dossier), l'agent DOIT :
1.  **Cesser l'avance à l'aveugle** : Ne jamais coder sans une vision claire de l'architecture globale.
2.  **Source de Vérité Unique** : Initialiser et maintenir un fichier `TASK.md` basé sur le modèle QOD.
3.  **Analyse Profonde** : Lire tous les documents identifiés avant de proposer le premier plan.

## 🚀 Méthodologie "Deep Dive"

### 1. Organisation du Monorepo
Toute architecture complexe doit suivre ce schéma pour garantir la scalabilité et la maintenance :
- `gateway/` : Cœur backend (Express, Socket.io, Auth, Routage LLM).
- `mobile/` : Application frontend (React Native/Expo + NativeWind/Tailwind).
- `services/` : Logique métier isolée et réutilisable.
- `shared/` : Types, constantes et `TigerClient`.
- `skills/` : Compétences MCP personnalisées.

### 2. Gestion de la Progression (Modèle QOD)
Le fichier `TASK.md` doit être structuré en 5 phases critiques :
- **Phase 1 : Analyse & Architecture** (Validation pile technique, structure de dossiers, Shared Core).
- **Phase 2 : Infrastructure & Backend** (Express, WebSocket, Prisma, JWT, Services, Logs).
- **Phase 3 : Frontend & UI** (Expo, NativeWind/Cyber-Terminal, Navigation, Streaming Chat).
- **Phase 4 : Fonctionnalités Avancées** (Nuclear Wizard, Tunneling ngrok, Push Notifications).
- **Phase 5 : Tests & Optimisation** (Intégration, Performance, Documentation finale, Build APK/IPA).

## 🛠️ Capacités Techniques Maîtrisées

- **Streaming Multi-LLM** : Gestion des flux WebSocket en temps réel avec mécanisme de fallback automatique.
- **UI Premium "Cyber-Terminal"** : Design néon, glassmorphism, et composants atomiques réactifs.
- **Sécurité Industrielle** : Middleware JWT, stockage sécurisé (`SecureStore`), et tunneling automatisé.
- **Intégration Skills** : Capacité à orchestrer plusieurs compétences (WhatsApp, YouTube, Shell) pour servir les besoins du projet.

## 📂 Ressources Ressources de Référence

- `references/methodology.md` : Guide des standards et matrice de priorités.
- `references/technical-standards.md` : Guide d'implémentation technique avancée.
- `templates/TASK_TEMPLATE.md` : Le modèle de suivi de projet "Gold Standard".
