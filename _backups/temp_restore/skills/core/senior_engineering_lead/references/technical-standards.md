# Standards Techniques - Architecture Premium

Guide pour l'implémentation de solutions robustes et performantes.

## 1. Gateway & Backend
- **Framework** : Node.js / Express / Socket.io.
- **Routage LLM** : Implémenter un gestionnaire de sessions capable de basculer entre les modèles (Gemini, DeepSeek, OpenAI).
- **WebSockets** : Utiliser des événements typés pour le streaming (`chat:stream`, `chat:done`, `chat:error`).
- **Persistence** : Prisma avec PostgreSQL ou SQLite (selon l'environnement).

## 2. Mobile (Frontend)
- **Framework** : React Native avec Expo (SDK récent).
- **Styling** : NativeWind (Tailwind CSS) pour une cohérence UI/UX rapide.
- **Architecture** : Pattern Atomic Design (Components, Features, Screens).
- **Offline** : Gestion de la mise en cache via SWR ou React Query.

## 3. Sécurité
- **Authentification** : JWT (JSON Web Tokens) avec rotation des secrets.
- **Dons** : Masquage systématique des clés API et tokens dans les logs.
- **Tunneling** : ngrok comme standard pour l'exposition du Gateway au mobile.
