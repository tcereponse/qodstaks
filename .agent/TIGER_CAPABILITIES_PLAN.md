# 🐯 TIGER AI — PLAN D'IMPLÉMENTATION COMPLET
## Qodstaks → Agent Tiger : Toutes les Compétences de QoD

**Date** : 2026-02-23 | **Target** : `services/forge-backend` + `apps/forge-ui` (onglet RetroFit)

---

## ✅ DÉJÀ IMPLÉMENTÉ (Session précédente)

| Fichier | Contenu |
|---|---|
| `src/services/webService.js` | OPEN_URL, CLOSE_URL, OPEN_APP, YOUTUBE_SEARCH, OPEN_IDE, OPEN_APP via shell:AppsFolder, Comet |
| `src/services/skillInterceptor.js` | Bypass cognitif pré-IA, Tiger Actions regex, patterns (youtube, open_url, open_app, open_ide, windows, nuclear, senior_lead) |
| `src/services/smartCache.js` | AdaptiveCache TTL multi-instances + RequestMemoizer |
| `src/services/audioService.js` | STT via Gemini multimodal + TTS via Google Cloud TTS |
| `server.js` (modifié) | Imports, /api/chat enrichi, /api/audio/transcribe, /api/cache/stats, /api/actions/* |

---

## 🔴 À IMPLÉMENTER — Liste complète

### 📦 BLOC 1 — BACKEND (forge-backend)

#### 1.1 Message History (Ring Buffer)
- **Fichier** : `src/services/messageHistory.js`
- **Fonction** : Ring buffer de 50 messages avec ID unique, partagé entre toutes les sessions
- **Endpoint** : `GET /api/history` — retourne l'historique
- **Endpoint** : `POST /api/history/push` — ajoute manuellement
- **Intégration** : Injectée dans `/api/chat` pour stocker user + AI messages
- **Source QoD** : `gateway/src/index.ts:messageHistory + addToHistory()`

#### 1.2 Pako Compression (Socket.IO / HTTP)
- **Fichier** : `src/services/pakoCompressor.js`
- **Fonction** : Compresse payloads > 1024 bytes avec pako.deflate, décompresse pako.inflate
- **Intégration** : Utilisé dans `/api/chat` pour les grandes réponses IA
- **Source QoD** : `gateway/src/index.ts:encode()/decode()`
- **Package** : `pako` (npm install pako)

#### 1.3 API Key Manager
- **Fichier** : `src/services/apiKeyManager.js`
- **Fonction** : Lecture/écriture .env pour 10 providers AI (DeepSeek, Gemini, OpenAI, Anthropic, etc.)
- **Endpoints** :
  - `GET /api/keys` — liste providers avec masquage des clés
  - `POST /api/keys/:provider` — enregistre une clé
  - `DELETE /api/keys/:provider` — supprime une clé
- **Source QoD** : `engine/api-key-manager.js`

#### 1.4 JWT Auth Middleware (forge-backend autonome)
- **Fichier** : `src/middleware/jwtAuth.js`
- **Fonction** : Middleware Express JWT simple (optionnel en dev local)
- **Source QoD** : `gateway/src/services/auth-service.ts`

#### 1.5 Latency Tracker
- **Fichier** : Ajout direct dans `server.js`
- **Fonction** : Track lastAiLatency global, exposé dans `/api/status`
- **Source QoD** : `gateway/src/index.ts:lastAiLatency`

#### 1.6 WhatsApp Status Endpoint
- **Endpoint** : `GET /api/whatsapp/status` — proxy vers Gateway :18789
- **Endpoint** : `POST /api/whatsapp/send` — envoie un message WA via Gateway
- **Note** : WhatsApp Bot est DÉJÀ dans Gateway :18789. Le forge-backend l'utilise via proxy.

---

### 🎨 BLOC 2 — FRONTEND RETROVIEW (forge-ui)

#### 2.1 Tiger Capabilities Panel
- **Fichier** : `components/TigerCapabilitiesPanel.tsx`
- **Contenu** :
  - 🎙️ Bouton Voice Input (STT via `/api/audio/transcribe`)
  - 📺 Bouton YouTube Search direct
  - 🌐 Bouton Open URL
  - ⚡ Bouton Open App
  - 💻 Bouton Open IDE
  - 🔑 API Key Manager UI
  - 📊 Cache Stats en temps réel
  - 📜 Message History viewer (ring buffer)

#### 2.2 Voice Recorder Component
- **Fichier** : `components/VoiceRecorder.tsx`
- **Contenu** :
  - Bouton mic avec animation
  - MediaRecorder API → base64 → `/api/audio/transcribe`
  - Affiche transcription dans le chat
  - Si `respondWithAI=true` → réponse audio + texte

#### 2.3 Tiger Actions Visual Feed
- **Fichier** : Intégration dans `TigerUnifiedPanel.tsx`
- **Contenu** :
  - Feed en temps réel des actions Tiger exécutées (OPEN_URL, OPEN_APP, etc.)
  - Badge animé pour chaque action détectée dans la réponse IA
  - Click pour annuler/rejouer

#### 2.4 API Key Manager Panel
- **Fichier** : `components/ApiKeyManager.tsx`
- **Contenu** :
  - Liste des 10 providers avec icônes
  - Input masqué pour entrer les clés
  - Sauvegarde via `/api/keys/:provider`
  - Indicateur vert/rouge pour chaque provider

#### 2.5 Cache Stats Widget
- **Intégration** : Dans le header de RetroView
- **Contenu** : Hit rate des caches en temps réel via `/api/cache/stats`

#### 2.6 WhatsApp Status Indicator
- **Intégration** : Dans la barre de statut de TigerUnifiedPanel
- **Contenu** : 
  - Indicateur vert/rouge état WhatsApp connexion
  - QR Code si non connecté
  - Stats messages reçus/envoyés

#### 2.7 Message History Sidebar
- **Intégration** : Onglet dans TigerUnifiedPanel
- **Contenu** : Ring buffer des 50 derniers messages (user + AI), filtrable par source

---

### 🔧 BLOC 3 — SKILLS COMPLÉMENTAIRES

#### 3.1 Skill: windows_commands_helper
- **Fichier** : `e:/Qodstaks/skills/windows/index.js`
- **Fonction** : Exécute des commandes PowerShell/CMD spécifiques via webService
- **Triggers** : "exécute", "run command", "ouvre explorer", "git status"

#### 3.2 Skill: youtube_search
- **Fichier** : Amélioration du skill existant dans `/Qodstaks/skills/youtube/`
- **Fonction** : Utilise webService.searchYouTube directement

#### 3.3 Skill: whatsapp
- **Fichier** : `e:/Qodstaks/skills/whatsapp/index.js`
- **Fonction** : Envoie des messages WhatsApp via le Gateway (proxy)
- **Triggers** : "envoie sur whatsapp", "WhatsApp", "message vocal"

#### 3.4 Skill: ui_doctor
- **Amélioration** : Intégrer webService pour ouvrir le browser sur localhost après audit

---

## 📋 ORDRE D'IMPLÉMENTATION RECOMMANDÉ

### 🏃 Phase 1 — Backend Core (30 min)
1. `messageHistory.js` + intégration server.js
2. `pakoCompressor.js` + intégration server.js
3. `apiKeyManager.js` + endpoints /api/keys
4. `jwtAuth.js` middleware (léger, optionnel)
5. Latency tracker dans /api/status

### 🎨 Phase 2 — Frontend RetroFit (45 min)
1. `TigerCapabilitiesPanel.tsx` — panneau principal
2. `VoiceRecorder.tsx` — bouton micro + STT
3. `ApiKeyManager.tsx` — gestion clés API
4. Intégration dans `RetroView.tsx` — onglet "Tiger Controls"

### 🔗 Phase 3 — Skills & Connecteurs (20 min)
1. Skill windows_commands dans /skills/
2. WhatsApp status proxy endpoint
3. Cache Stats dans RetroView header

---

## 🏗️ ARCHITECTURE FINALE

```
forge-backend (port 18791)
├── server.js                    ← Point d'entrée principal
├── src/
│   ├── aiService.js             ← LLM calls, Project generation
│   ├── services/
│   │   ├── webService.js        ✅ OPEN_URL, OPEN_APP, OPEN_IDE, etc.
│   │   ├── skillInterceptor.js  ✅ Bypass cognitif pré-IA + Tiger Actions
│   │   ├── smartCache.js        ✅ AdaptiveCache + RequestMemoizer
│   │   ├── audioService.js      ✅ STT (Gemini) + TTS (Google)
│   │   ├── messageHistory.js    🔴 À créer
│   │   ├── pakoCompressor.js    🔴 À créer
│   │   └── apiKeyManager.js     🔴 À créer
│   └── middleware/
│       └── jwtAuth.js           🔴 À créer (optionnel)

forge-ui (port 3001)
└── components/
    ├── RetroView.tsx            ← Onglet principal Tiger
    ├── TigerUnifiedPanel.tsx    ← Chat + Skills + Actions
    ├── TigerCapabilitiesPanel.tsx  🔴 À créer
    ├── VoiceRecorder.tsx        🔴 À créer
    └── ApiKeyManager.tsx        🔴 À créer

gateway (port 18789) — DÉJÀ COMPLET
├── src/
│   ├── services/
│   │   ├── whatsapp-service.ts  ✅ WhatsApp Bot complet
│   │   ├── web-service.ts       ✅ Actions URL/App/IDE
│   │   ├── ai-service.ts        ✅ STT + TTS
│   │   └── project-manager.ts   ✅ SmartCache + IDE
│   └── index.ts                 ✅ Pako, JWT, History, SkillInterceptor
```
Plan d’implémentation complet pour rendre Qodstaks autonome (Tiger AI, onglet retrofit)
Ce plan détaille, par dossier/fichier, tout ce qui doit être copié, adapté ou créé pour couvrir toutes les compétences/fonctionnalités listées, en respectant la structure de Qodstaks et en évitant les doublons.

1. AUDIO/VOIX (STT + TTS)
STT (Transcription Audio via Gemini)

Copier/adapter : ai-service.ts:transcribeAudio (dans ai-service.ts)
Endpoint : /api/audio/transcribe (dans index.ts)
TTS (Text-to-Speech via Google TTS API)

Copier/adapter : ai-service.ts:generateSpeech (dans ai-service.ts)
Réponse vocale WhatsApp

Copier/adapter : whatsapp-service.ts (dans whatsapp-service.ts)
Ajouter gestion message vocal entrant/sortant
2. INTÉGRATIONS MESSAGERIE
WhatsApp Bot (Baileys, QR Code)

Copier/adapter : whatsapp-service.ts (dans whatsapp-service.ts)
Gérer connexion, QR code, réception/envoi messages
WhatsApp → IA → WhatsApp

Copier/adapter : handleIncomingMessage (dans whatsapp-service.ts)
Synchronisation multi-canaux (WA + Web + Mobile)

Ajouter : Historique partagé via Socket.IO (index.ts, méthode addToHistory)
3. CONTRÔLE ORDINATEUR (Actions IA)
Ouvrir/Fermer URL, Navigateur, App, IDE

Copier/adapter : web-service.ts (openUrl, closeBrowser, launchApp, searchYouTube)
Copier/adapter : project-manager.ts:openInIde, writeFile
Scripts PowerShell pour Windows (ouvrir/fermer apps)
Comet App (Perplexity)

Copier/adapter : web-service.ts (support Perplexity)
4. SYSTÈME DE SKILLS / AGENTS
SkillInterceptor cognitif

Copier/adapter : index.ts:skillInterceptor (dans index.ts)
SkillsManager local

Vérifier/adapter : skills-manager.js (chargement dynamique JS dans skills-manager.js)
Skill patterns (regex)

Copier/adapter : patterns de détection dans skills-manager.js
5. RAG / MÉMOIRE / CONTEXTE
Smart Cache (TTL, eviction auto)

Copier/adapter : project-manager.ts:AdaptiveCache (dans project-manager.ts)
Historique messages (ring buffer)

Copier/adapter : index.ts:messageHistory (dans index.ts)
6. AUTH / SÉCURITÉ
JWT Auth middleware

Copier/adapter : auth-service.ts, middleware JWT dans auth.ts
Ajouter gestion token dans headers Socket.IO
Login /api/login

Copier/adapter : endpoint dans index.ts
API Key Manager

Copier/adapter : api-key-manager.js (lecture/écriture .env)
7. COMPRESSION & PERFORMANCE
Pako Compression

Copier/adapter : index.ts:encode/decode (compresser gros payloads avant envoi Socket.IO)
Latency Tracker

Copier/adapter : index.ts:lastAiLatency
8. TESTS & VALIDATION
Tests unitaires/E2E pour chaque module ajouté
Créer/adapter tests dans tests et tests
Checklist technique (à cocher lors de l’implémentation)
 Copier/adapter tous les services manquants (audio, WhatsApp, web, skills, cache, etc.)
 Ajouter endpoints REST manquants dans index.ts
 Ajouter/completer les middlewares de sécurité (JWT, API Key)
 Ajouter la compression Pako sur Socket.IO
 Ajouter la gestion de la latence IA
 Ajouter/adapter les tests unitaires/E2E
 Vérifier l’intégration dans l’UI (onglet retrofit, Tiger AI)
 Documenter chaque ajout dans le README ou la doc technique
Remarque :
Chaque fichier/service copié doit être adapté à la structure Qodstaks (import, chemin, dépendances).
Si tu veux le contenu d’un fichier précis ou un exemple d’adaptation, précise la compétence ou le service à prioriser.

