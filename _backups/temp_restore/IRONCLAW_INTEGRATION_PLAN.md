# Plan d’Amélioration Qodstaks — Intégration des Innovations IronClaw

Date: 2026-02-20

Ce document transforme la liste d’innovations inspirées d’IronClaw en **roadmap technique actionnable** (priorités, composants, dépendances, critères d’acceptation, tests).

## Principes

- **Local-first par défaut**: pas d’exposition réseau sans auth forte + configuration explicite.
- **Défense en profondeur**: contrôles côté backend (source de vérité), UI en “guardrail” seulement.
- **Capacités explicites**: toute intégration/outillage déclare ses accès (fichiers, réseau, secrets).
- **Fail-fast**: pas de secrets par défaut (refus de démarrer si config manquante).

## État actuel (déjà implémenté dans Qodstaks)

### Stabilisation JSON (Windows paths) — forge-backend

- Parsing JSON robuste (mitige `Bad Unicode escape in JSON`) : `services/forge-backend/src/aiService.js` (`robustParse()` et callsites)
- Script de smoke test : `services/forge-backend/scripts/robustParseSmoke.js`

### Sécurité P0 — gateway

- **Prompt Injection Defense (PID) minimal (inbound)** : `services/gateway/src/safety/inbound-filter.ts` (branché dans `services/gateway/src/index.ts` + WhatsApp)
- **Leak redaction minimal (outbound)** : `services/gateway/src/safety/outbound-filter.ts` (branché dans `services/gateway/src/index.ts` + WhatsApp)

### Autonomie documentaire (référence IronClaw vendored)

- Snapshot docs/specs : `docs/ironclaw/README.md` (inclut network security, tools, workspace, setup, telegram/channels)

## Priorités (TL;DR)

- **P0 (sécurité / contrôle)**: 1, 2, 3, 7, 10, 13
- **P1 (robustesse / autonomie)**: 4, 8, 9, 11, 12, 14
- **P2 (qualité RAG / canaux)**: 5, 6, 15, 16

---

## (1) Sécurité & Isolation — Sandbox WASM pour Skills

- **Composants**: `services/gateway`, `engine/` (ou `services/forge-backend` selon où vivent les skills)
- **But**: exécuter skills/“tools” tiers dans une sandbox WASM (pas d’accès système implicite).
- **Dépendances**:
  - Choix runtime: `wasmtime` (recommandé), `wasmer`, ou exécution via process isolé.
  - Format de “capabilities” (fichier JSON) pour allowlist I/O.
- **Livrable P0 minimal**:
  - Charger un module WASM “tool” depuis un répertoire `skills/wasm/`.
  - Limites: pas de FS par défaut, pas de réseau par défaut.
- **AC**:
  - Un tool WASM malveillant ne peut pas lire un fichier hors allowlist.
- **Tests**:
  - Tool test tentant de lire un fichier système, attendu: refus.

## (2) Guardrails — Leak Detection (sortie LLM)

- **Composants**: `services/gateway`
- **But**: scanner et **redacter** les secrets avant émission vers Socket/HTTP/WhatsApp.
- **Livrable P0 minimal**:
  - Middleware `outboundFilter(text) -> {text, findings[]}`.
  - Patterns: clés API (OpenAI/Google/Supabase), JWT, tokens “sess_…”, clés privées, URLs avec creds.
- **Implémentation actuelle**:
  - Filtre : `services/gateway/src/safety/outbound-filter.ts`
  - Intégration : `services/gateway/src/index.ts`, `services/gateway/src/services/whatsapp-service.ts`
- **AC**:
  - Un message contenant `sk-...` est redigé (ex: `sk-***REDACTED***`).
- **Tests**:
  - Tests unitaires sur patterns + tests d’intégration sur route chat.

## (3) Défense contre Prompt Injection (PID)

- **Composants**: `services/gateway`
- **But**: réduire la surface d’attaque via détection/sanitisation des entrées (et éventuellement outils).
- **Livrable P0 minimal**:
  - Détection de patterns: instructions “ignore”, “system prompt”, “exfiltrate”, chain-of-thought bait, etc.
  - Stratégie: `warn` + `sanitize` (ne pas casser UX).
- **Implémentation actuelle**:
  - Filtre : `services/gateway/src/safety/inbound-filter.ts`
  - Intégration : `services/gateway/src/index.ts`, `services/gateway/src/services/whatsapp-service.ts`
- **AC**:
  - Les contenus injection connus sont signalés et neutralisés dans le prompt envoyé au LLM.

## (4) Automatisation — Heartbeat Proactif

- **Composants**: `engine/routines` (ou nouveau `services/heartbeat`)
- **But**: checks périodiques + auto-réparation de service (redémarrage, purge cache, etc.).
- **Livrable P1**:
  - Scheduler cron-like + exécutions idempotentes.
- **AC**:
  - Détecte un service down et remonte un événement + action optionnelle.

## (5) RAG — Recherche Hybride avec RRF (BM25 + vector)

- **Composants**: `services/rag-engine`
- **But**: fusionner résultats FTS et vectoriels via RRF.
- **Livrable P2**:
  - Implémentation RRF + expérimentation `precision@k`.
- **AC**:
  - Mesure améliorée vs baseline (dataset interne).

## (6) Canal Telegram — MTProto (GramJS)

- **Composants**: `services/gateway/channels`
- **But**: meilleures perfs et fonctionnalités user-bot.
- **Livrable P2**:
  - Connecteur GramJS optionnel, derrière feature flag.

## (7) Skills à Autorité Atténuée (Trusted vs Installed)

- **Composants**: `engine/agent/skills` ou `services/gateway`
- **But**: permettre d’installer des skills tiers sans donner des droits dangereux.
- **Livrable P0**:
  - Répertoires séparés: `skills/trusted/` vs `skills/installed/`.
  - Plafond d’outils: installed = read-only.
- **AC**:
  - Une skill installed ne peut pas déclencher actions host / write-file.

## (8) Mémoire — Compaction & Journalisation Auto

- **Composants**: `engine/agent/memory` + `services/rag-engine/workspace`
- **But**: résumer les vieux tours dans un journal quotidien persistant.
- **Livrable P1**:
  - Job de compaction + écriture `daily/YYYY-MM-DD.md`.

## (9) Undo/Redo avec Checkpoints

- **Composants**: `services/forge-backend` (ou layer agent)
- **But**: rollback de session (messages + variables + fichiers ciblés).
- **Livrable P1**:
  - Checkpoint par tour (metadata) + commandes `/undo` `/redo`.

## (10) Protection financière — Cost Guard & Rate Limiting

- **Composants**: `services/gateway`
- **But**: éviter runaway agent (budget + rate).
- **Livrable P0**:
  - Compteur coûts (approx) + seuil daily.
  - Limiteur de fréquence par user/token.

## (11) Self-Repair (stuck jobs + outils défaillants)

- **Composants**: `services/forge-backend`, `engine/`
- **But**: détecter jobs bloqués et tenter réparations.
- **Livrable P1**:
  - Heuristiques “stuck” + backoff + re-run.

## (12) Exécution parallèle des outils

- **Composants**: `engine/agent/dispatcher`
- **But**: réduire latence sur tours multi-outils.
- **Livrable P1**:
  - Exécution concurrente sous contraintes (max parallel, dépendances).

## (13) Identité & Valeurs — SOUL/IDENTITY/AGENTS

- **Composants**: `nucleus/identity` (ou racine repo)
- **But**: rendre le comportement stable et éditable.
- **Livrable P0**:
  - Fichiers `SOUL.md`, `IDENTITY.md`, `AGENTS.md` + injection dans prompts.

## (14) Hooks événementiels

- **Composants**: `services/forge-backend/events` (à créer)
- **But**: interception de flux (BeforeInbound, BeforeToolCall, …) sans patch core.
- **Livrable P1**:
  - Bus d’événements + API plugin.

## (15) Workspace hiérarchique (daily/, projects/, context/)

- **Composants**: `services/rag-engine/workspace`
- **But**: mémoire structurée type FS virtuel.
- **Livrable P2**:
  - API tree/list/read/write + conventions.

## (16) WASM Channels sandboxés

- **Composants**: `services/gateway/channels`
- **But**: isoler connecteurs tiers (Telegram/Slack/…)
- **Livrable P2**:
  - Format `capabilities.json` par channel + runtime WASM.

---

## Plan de vérification (exécutable)

### Tests automatiques

- **WASM sandbox**: tool malintentionné tente de lire un fichier interdit -> refus.
- **Leak detection**: réponse LLM contenant `sk-...` -> redaction.
- **RRF**: benchmark `precision@k` sur dataset.

### Vérifications manuelles

- Heartbeat: simuler service down, vérifier detection + remédiation.
- Telegram MTProto: envoyer médias lourds, vérifier stabilité.

---

## Découpage par sprints (proposition)

- **Sprint P0 (sécurité & contrôle)**: (2), (3), (7), (10), (13)
- **Sprint P1 (robustesse)**: (4), (8), (9), (11), (12), (14)
- **Sprint P2 (RAG & channels)**: (1), (5), (6), (15), (16)

---

## Backlog concret (Sprint 0 → Sprint P0)

### Sprint 0 — Stabilisation (fait)

- ✅ **Fix JSON Windows paths** (évite `Bad Unicode escape in JSON` sur sorties IA)
  - Où: `services/forge-backend/src/aiService.js` (parseur `robustParse()` + callsites)
  - Validation: `services/forge-backend/scripts/robustParseSmoke.js`
- ✅ **Leak redaction minimal** (sortie IA)
  - Où: `services/gateway/src/safety/outbound-filter.ts` + intégration `services/gateway/src/index.ts` + `services/gateway/src/services/whatsapp-service.ts`

### Sprint P0 — Sécurité & contrôle (fait)

- ✅ **Prompt Injection Defense (PID) minimal**
  - Où: `services/gateway/src/safety/inbound-filter.ts` + intégration `services/gateway/src/index.ts` + `services/gateway/src/services/whatsapp-service.ts`

### Sprint P0 — Autonomie (fait)

- ✅ **Docs IronClaw vendored** (référence interne Qodstaks)
  - Où: `docs/ironclaw/README.md`

### Sprint P0 — Sécurité & contrôle (fait)

- ✅ **Cost guard + rate limiting** (gateway)
  - Objectif: éviter runaway (budget journalier + burst) + refus propre (HTTP 429 / message user)
  - Où:
    - Points d’entrée : `services/gateway/src/index.ts` (HTTP `/api/chat`, Socket `chat:request`, audio `/api/audio/transcribe`)
    - WhatsApp : `services/gateway/src/services/whatsapp-service.ts`
    - Modules : `services/gateway/src/guards/` (`enforce.ts`, `rate-limiter.ts`, `daily-budget.ts`, `guard-state.ts`, `request-key.ts`)
  - AC:
    - Au-delà du budget journalier: aucune requête LLM n’est effectuée.
    - Au-delà du rate-limit: réponse contrôlée (429 / message) + headers `Retry-After`.
- ✅ **Skills trust model** (trusted vs installed)
  - Objectif: skills “installed” = non-exécutables (atténuation forte) ; trusted = exécutable
  - Où:
    - Trust + exécution : `services/gateway/src/services/skills-manager.ts`, `services/gateway/src/services/skill-trust.ts`
    - API minimale : `services/gateway/src/index.ts` (`GET /api/skills`, `POST /api/skills/execute`)
  - AC:
    - Une skill “installed” est bloquée à l’exécution (même si elle existe sur disque).

### Sprint P0 — Durcissement des actions host (fait)

- ✅ **Atténuation des “Tiger actions” (WRITE_FILE/OPEN_IDE/OPEN_APP/CLOSE_URL/OPEN_URL)**
  - Objectif: empêcher toute action host déclenchée par une sortie LLM pour un utilisateur non privilégié.
  - Où:
    - Policy : `services/gateway/src/actions/action-policy.ts`
    - Gating : `services/gateway/src/index.ts` (`handleTigerActionsWithContext`)
    - Primitives durcies : `services/gateway/src/services/project-manager.ts`, `services/gateway/src/services/web-service.ts`
  - AC:
    - Les actions sont **admin-only** (via rôle JWT) et certaines sont désactivées par défaut via env flags.
