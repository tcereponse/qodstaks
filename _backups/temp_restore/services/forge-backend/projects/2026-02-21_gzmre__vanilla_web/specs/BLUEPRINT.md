# BLUEPRINT - gzmre

## 1. VISION & STRATEGIC POSITIONING

**Problème à résoudre** : La prolifération des plateformes de jeux vidéo (Steam, Epic, Xbox, PlayStation, Nintendo) rend difficile la centralisation et le suivi de sa collection. Les solutions existantes sont soit trop complexes (Backloggd), soit trop limitées (listes Excel).

**Positionnement unique** : gzmre se positionne comme le **"Notion des jeux vidéo"** - une interface minimaliste, rapide et personnalisable pour référencer, organiser et découvrir des jeux. L'accent est mis sur l'expérience utilisateur fluide et la personnalisation avancée.

**Avantage compétitif** :
- **100% client-side first** : Fonctionne sans connexion après chargement initial
- **Interface "zero-UI"** : Navigation au clavier, raccourcis omniprésents
- **Système de tags intelligents** : Auto-complétion basée sur la communauté
- **Widget SDK embarqué** : Permet d'intégrer sa collection sur n'importe quel site
- **Génération d'images sociales** : Création automatique de bannières pour partager sa collection

## 2. CORE TECHNICAL OBJECTIVES

### Fonctionnels (Critiques) :
1. **Référencement manuel/automatique** : Ajout de jeux via formulaire ou recherche API
2. **Système de collection** : Status (À jouer, En cours, Terminé, Abandonné)
3. **Filtrage avancé** : Par plateforme, genre, durée, note, tags personnalisés
4. **Statistiques visuelles** : Dashboard avec graphiques et métriques
5. **Export/Import** : Formats JSON, CSV, compatibilité avec autres plateformes
6. **Partage social** : Génération d'images, liens partageables
7. **Widget SDK** : Iframe/Web Component pour intégration externe
8. **Synchronisation cloud** : Backup et multi-appareils
9. **Système de review** : Notes et commentaires
10. **Découverte** : Recommandations basées sur la collection

### Non-Fonctionnels :
- **Performance** : <100ms pour les interactions UI, FCP <1s
- **Offline-first** : Fonctionnalité complète sans connexion
- **SEO** : Pages statiques générées pour chaque jeu
- **Accessibilité** : WCAG 2.1 AA, navigation clavier complète
- **Sécurité** : Validation côté client et serveur, sanitization XSS
- **Scalabilité** : Architecture microservices-ready
- **Maintenabilité** : Code modulaire, tests automatisés

## 3. PENTAGON ARCHITECTURE (Vanilla Web Adapté)

### **Niveau 1 : Central (Gateway)**
**Responsabilité** : Interface utilisateur, routage, gestion des requêtes

**Composants** :
- `index.html` : Point d'entrée unique (SPA architecture)
- `router.js` : Système de routage client-side (Hash/History API)
- `app-controller.js` : Orchestrateur principal de l'application
- `ui-manager.js` : Gestion des transitions, modales, notifications
- `keyboard-shortcuts.js` : Système de raccourcis globaux
- `theme-manager.js` : Dark/light mode, thèmes personnalisés

**Tech Justification** : Single Page Application pour fluidité, Hash Router pour compatibilité GitHub Pages, Web Components pour isolation.

### **Niveau 2 : Transmission (Events & Communication)**
**Responsabilité** : Communication inter-composants, événements, WebSocket

**Composants** :
- `event-bus.js` : Pub/Sub system pour découplage
- `websocket-client.js` : Connexion temps-réel pour notifications
- `sync-manager.js` : Synchronisation cloud (IndexedDB ↔ API)
- `notification-center.js` : Gestion notifications (Toast, Push API)
- `telegram-bot.js` : Intégration Telegram pour alerts
- `discord-webhook.js` : Intégration Discord pour partage

**Tech Justification** : Event Bus pour architecture événementielle, Service Worker pour notifications push, WebSocket pour temps réel.

### **Niveau 3 : Substation (Business Logic)**
**Responsabilité** : Logique métier, règles, transformations

**Composants** :
- `game-manager.js` : CRUD jeux, validation, métadonnées
- `collection-logic.js` : Gestion collection, statistiques
- `search-engine.js` : Recherche full-text, filtres avancés
- `recommendation-engine.js` : Algorithmes de recommandation
- `image-generator.js` : Génération images sociales (Canvas API)
- `review-system.js` : Système de notes et commentaires
- `import-export.js` : Transformations de formats

**Tech Justification** : Modules purs sans side-effects, algorithmes optimisés pour performance client-side.

### **Niveau 4 : Microgrid (Data & Storage)**
**Responsabilité** : Persistance locale, cache, gestion état

**Composants** :
- `local-database.js` : Wrapper IndexedDB avec schéma
- `cache-manager.js` : Cache LRU pour données API
- `state-store.js` : Gestion état global (Redux-like)
- `file-upload.js` : Upload images vers R2/S3 (presigned URLs)
- `cron-scheduler.js` : Tâches périodiques (nettoyage, backup)
- `analytics-tracker.js` : Analytics privacy-friendly

**Tech Justification** : IndexedDB pour stockage structuré offline, localStorage pour préférences, Service Worker pour cache réseau.

### **Niveau 5 : EndUser (UI Components & Widgets)**
**Responsabilité** : Composants réutilisables, widgets, UI atoms

**Composants** :
- `components/` : Web Components réutilisables
  - `game-card/` : Carte jeu avec interactions
  - `collection-grid/` : Grille responsive
  - `filter-sidebar/` : Panneau filtres avancés
  - `stats-dashboard/` : Visualisations données
  - `review-editor/` : Éditeur markdown
- `widget-sdk/` : SDK pour intégration externe
  - `embed.js` : Script d'intégration
  - `widget-component.js` : Web Component exportable
  - `api-wrapper.js` : API publique pour développeurs
- `admin-ui/` : Interface administration
  - `user-management/`
  - `content-moderation/`
  - `analytics-dashboard/`

**Tech Justification** : Web Components pour réutilisabilité et encapsulation, Shadow DOM pour isolation CSS.

## 4. DATA MODELS (Entity Modeling)

### **Game (Jeu)**
```javascript
{
  id: "uuidv4", // Identifiant unique
  slug: "the-witcher-3-wild-hunt", // URL-friendly
  title: "The Witcher 3: Wild Hunt", // Nom officiel
  alternative_titles: ["W3", "Witcher 3"], // Recherche
  description: "RPG en monde ouvert...", // Markdown supporté
  release_date: "2015-05-19", // ISO 8601
  platforms: ["pc", "ps4", "xbox-one", "switch"], // Codes normalisés
  genres: ["rpg", "action", "open-world"], // Tags normalisés
  developers: ["CD Projekt Red"], // Array
  publishers: ["CD Projekt"], // Array
  playtime: { // Durées en heures
    main: 51.5,
    extra: 16.5,
    completionist: 102.5
  },
  metacritic_score: 93, // 0-100
  user_score: 9.2, // 0-10
  esrb_rating: "M", // PEGI, ESRB
  cover_image: "https://...", // URL R2/S3
  screenshots: ["https://...", ...], // Array URLs
  videos: ["youtube_id", ...], // IDs YouTube
  websites: { // Liens externes
    official: "https://...",
    steam: "https://...",
    wikipedia: "https://..."
  },
  tags: ["fantasy", "choices-matter", "monster-hunting"], // User-generated
  created_at: "2024-01-01T00:00:00Z",
  updated_at: "2024-01-01T00:00:00Z",
  metadata: { // Données brutes API
    rawg_id: 3328,
    igdb_id: 1942
  }
}
```

### **CollectionEntry (Entrée Collection)**
```javascript
{
  id: "uuidv4",
  user_id: "user_uuid", // Référence utilisateur
  game_id: "game_uuid", // Référence jeu
  status: "playing", // planned, playing, completed, paused, dropped
  rating: 9, // 0-10 (0 = non noté)
  review: "## Mon avis\n\nExcellent jeu...", // Markdown
  playtime_logged: 45.5, // Heures jouées
  date_started: "2024-01-15",
  date_finished: "2024-02-20",
  platform_played: "pc", // Plateforme utilisée
  completion_percentage: 100, // 0-100
  is_favorite: true,
  tags: ["completed-2024", "goty-contender"], // Tags personnels
  notes: "À rejouer en Death March", // Notes privées
  private: false, // Visibilité publique
  created_at: "2024-01-15T10:30:00Z",
  updated_at: "2024-02-20T18:45:00Z"
}
```

### **User (Utilisateur)**
```javascript
{
  id: "uuidv4",
  username: "gamemaster", // Unique
  email: "user@example.com",
  display_name: "Game Master",
  avatar_url: "https://...", // R2/S3
  bio: "Passionné de RPG...", // Markdown
  preferences: {
    theme: "dark", // dark, light, auto
    language: "fr",
    timezone: "Europe/Paris",
    default_view: "grid", // grid, list, compact
    privacy: {
      collection_public: true,
      reviews_public: true,
      activity_public: false
    },
    notifications: {
      email: true,
      telegram: false,
      discord: true
    }
  },
  stats: { // Calculées
    total_games: 150,
    total_playtime: 2500,
    average_rating: 7.8,
    completion_rate: 65
  },
  subscription: {
    tier: "free", // free, pro, enterprise
    stripe_customer_id: "cus_...",
    current_period_end: "2024-12-31",
    features: {
      max_games: 1000, // -1 = unlimited
      custom_tags: true,
      advanced_stats: true,
      widget_sdk: true,
      api_access: false
    }
  },
  social: {
    telegram_chat_id: "123456789",
    discord_webhook: "https://...",
    connected_accounts: ["steam", "psn"] // OAuth
  },
  created_at: "2024-01-01T00:00:00Z",
  last_login: "2024-03-15T14:30:00Z"
}
```

### **ImageGenerationLog (Log Génération Images)**
```javascript
{
  id: "uuidv4",
  user_id: "user_uuid",
  template: "collection_banner", // collection_banner, game_card, stats_share
  data: { // Données utilisées
    games_count: 150,
    top_genres: ["RPG", "Action"],
    total_hours: 2500,
    favorite_game: "The Witcher 3"
  },
  image_url: "https://r2.bucket/generated/...", // URL R2
  config: { // Configuration génération
    theme: "dark",
    layout: "modern",
    colors: ["#FF6B6B", "#4ECDC4"],
    include_logo: true,
    watermark: "gzmre.com"
  },
  created_at: "2024-03-15T14:30:00Z",
  expires_at: "2024-06-15T14:30:00Z" // Auto-cleanup
}
```

## 5. TECH STACK SELECTION

### **Stack Principal : Vanilla Web (HTML/CSS/JS)**
**Justification** :
1. **Performance maximale** : Pas de overhead framework
2. **Portabilité** : Fonctionne partout (GitHub Pages, Netlify, Vercel)
3. **Maintenance** : Pas de dépendances à mettre à jour
4. **SEO friendly** : Contrôle total sur le rendu
5. **Coût** : Hébergement statique gratuit

### **Extensions et Librairies** :
- **Routing** : Custom router (History API)
- **State Management** : Custom store (Observer pattern)
- **UI Components** : Web Components natifs
- **Styling** : CSS Variables + Utility classes
- **Icons** : SVG sprites
- **Charts** : Canvas API (lightweight)
- **Markdown** : Marked.js (client-side)
- **Date/Time** : date-fns (tree-shakable)
- **Validation** : Zod (runtime type checking)

### **Backend Services (Serverless)** :
- **Auth** : Clerk/NextAuth (JWT)
- **Database** : Supabase (PostgreSQL + Realtime)
- **File Storage** : Cloudflare R2 (S3-compatible)
- **Serverless Functions** : Vercel/Netlify Functions
- **Cron Jobs** : GitHub Actions / Vercel Cron
- **Email** : Resend
- **Payments** : Stripe (Checkout + Elements)
- **Notifications** : OneSignal (Push) + Telegram Bot API
- **Analytics** : Plausible (privacy-friendly)

### **Dev Tools** :
- **Bundler** : Vite (dev server + build)
- **Linting** : ESLint + Prettier
- **Testing** : Vitest + Playwright
- **CI/CD** : GitHub Actions
- **Monitoring** : Sentry (error tracking)
- **Performance** : Web Vitals + Lighthouse CI

## 6. AGENT CORE COMPETENCIES (MCP Skills)

### **project-development** (Activé)
- **Architecture Pipeline** : Design du flux données client/server
- **Task-Model Fit** : Évaluation des approches (SPA vs MPA)
- **Cost Estimation** : Calcul coûts hébergement/services
- **Agent-Assisted Dev** : Génération code via prompts structurés

### **frontend-design** (Requis)
- **Design System** : Création système design cohérent
- **Responsive Patterns** : Adaptabilité mobile/desktop
- **Animation Strategy** : Micro-interactions performantes
- **Accessibility Audit** : Conformité WCAG 2.1

### **ui-ux-pro-max** (Requis)
- **User Flow Mapping** : Parcours utilisateur optimisés
- **Prototyping** : Wireframes interactifs
- **Usability Testing** : Tests A/B intégrés
- **Visual Hierarchy** : Priorisation contenu

### **web-design-guidelines** (Requis)
- **SEO Optimization** : Meta tags, structured data
- **Performance Budget** : Limites taille/requêtes
- **Security Headers** : CSP, HSTS, CORS
- **PWA Compliance** : Manifest, service worker

## 7. STRUCTURE DE FICHIERS COMPLÈTE

```
gzmre/
├── index.html                    # Point d'entrée SPA
├── manifest.json                 # PWA manifest
├── robots.txt                    # SEO rules
├── sitemap.xml                   # Generated sitemap
├── .prettierrc                   # Formatting rules
├── vite.config.js                # Build configuration
├── package.json                  # Dependencies
│
├── assets/
│   ├── css/
│   │   ├── reset.css            # CSS reset
│   │   ├── variables.css        # CSS custom properties
│   │   ├── utilities.css        # Utility classes
│   │   ├── components.css       # Component styles
│   │   └── themes/              # Theme variations
│   │       ├── dark.css
│   │       ├── light.css
│   │       └── gaming.css
│   │
│   ├── js/
│   │   ├── lib/                 # Third-party wrappers
│   │   │   ├── marked.js        # Markdown processor
│   │   │   ├── date-fns.js      # Date utilities
│   │   │   └── zod.js           # Validation
│   │   │
│   │   └── vendors/             # CDN fallbacks
│   │       ├── chart.js
│   │       └── turndown.js
│   │
│   └── img/
│       ├── icons/               # SVG icons sprite
│       ├── logos/               # Brand assets
│       ├── placeholders/