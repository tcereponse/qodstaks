# BLUEPRINT - gamezz

## 1. VISION & STRATEGIC POSITIONING

**Mission**: Créer une plateforme de référencement de jeux vidéo moderne, intuitive et complète qui permet aux joueurs de découvrir, organiser et partager leur collection de jeux.

**Positionnement Unique**:
- **Centralisation Intelligente**: Une base de données unifiée de jeux vidéo avec métadonnées enrichies
- **Expérience Visuelle Premium**: Interface moderne avec génération d'images pour les jeux manquants
- **Accessibilité Universelle**: Application web vanilla (HTML/CSS/JS) fonctionnant sur tous les navigateurs
- **Personnalisation Avancée**: Système de notation, collections personnelles, filtres intelligents

**Public Cible**:
- Joueurs occasionnels et hardcore
- Collectionneurs de jeux vidéo
- Développeurs indépendants cherchant à référencer leurs jeux
- Journalistes et critiques de jeux

## 2. CORE TECHNICAL OBJECTIVES

### Fonctionnels (Critiques) :
1. **Référencement des Jeux** : CRUD complet pour les jeux vidéo
2. **Recherche & Filtrage** : Recherche en temps réel avec filtres multiples
3. **Collections Personnelles** : Système de collections utilisateur
4. **Génération d'Images** : Génération automatique d'images pour jeux sans visuel
5. **Interface Responsive** : Design adaptatif mobile/desktop

### Non-Fonctionnels :
- **Performance** : Temps de chargement < 2s, recherche < 100ms
- **Scalabilité** : Architecture modulaire pour extensions futures
- **Maintenabilité** : Code propre, documentation complète
- **Accessibilité** : WCAG 2.1 AA compliance
- **Sécurité** : Validation des données côté client et serveur

## 3. PENTAGON ARCHITECTURE (Vanilla Web Adaptation)

### Niveau 1 : Central (Gateway)
- **index.html** : Point d'entrée unique de l'application
- **Service Router** : Navigation SPA avec History API
- **UI Controller** : Gestionnaire d'interface principale

### Niveau 2 : Transmission (Events)
- **event-bus.js** : Système de communication inter-modules
- **state-manager.js** : Gestion d'état global (pattern Observer)
- **api-client.js** : Client HTTP pour communications externes

### Niveau 3 : Substation (Logic)
- **game-manager.js** : Logique métier des jeux
- **search-engine.js** : Moteur de recherche et filtrage
- **image-generator.js** : Service de génération d'images
- **collection-manager.js** : Gestion des collections utilisateur

### Niveau 4 : Microgrid (Data)
- **local-storage.js** : Persistance locale des données
- **cache-manager.js** : Système de cache optimisé
- **data-sync.js** : Synchronisation avec backend (future)

### Niveau 5 : EndUser (State)
- **user-preferences.js** : Préférences utilisateur
- **ui-state.js** : État de l'interface
- **session-manager.js** : Gestion de session

## 4. DATA MODELS

### Entité : Game (Jeu Vidéo)
```javascript
{
  id: "string-uuid",
  title: "string",           // Titre du jeu
  slug: "string",           // URL-friendly
  description: "string",     // Description détaillée
  releaseDate: "date",      // Date de sortie
  platforms: ["string"],    // ["PC", "PS5", "Xbox", "Switch"]
  genres: ["string"],       // ["RPG", "FPS", "Aventure"]
  developer: "string",      // Développeur
  publisher: "string",      // Éditeur
  rating: "number",         // 0-5 étoiles
  coverImage: "string",     // URL de l'image
  screenshots: ["string"],  // URLs des captures
  tags: ["string"],         // Mots-clés
  createdAt: "timestamp",
  updatedAt: "timestamp"
}
```

### Entité : UserCollection (Collection Utilisateur)
```javascript
{
  id: "string-uuid",
  userId: "string",         // ID utilisateur (future auth)
  name: "string",           // Nom de la collection
  description: "string",    // Description
  games: ["game-id"],      // Liste des IDs de jeux
  isPublic: "boolean",      // Collection publique/privée
  coverImage: "string",     // Image de couverture
  createdAt: "timestamp",
  updatedAt: "timestamp"
}
```

### Entité : GeneratedImage (Image Générée)
```javascript
{
  id: "string-uuid",
  gameId: "string",         // ID du jeu associé
  prompt: "string",         // Prompt utilisé
  imageUrl: "string",       // URL de l'image générée
  model: "string",          // Modèle d'IA utilisé
  style: "string",          // Style artistique
  createdAt: "timestamp"
}
```

## 5. TECH STACK SELECTION

**Stack Choisi** : `vanilla-web` (HTML/CSS/JS)

**Justification** :
1. **Simplicité & Performance** : Pas de surcharge de framework, chargement instantané
2. **Universalité** : Fonctionne sur tous les navigateurs sans dépendances
3. **Maintenabilité** : Architecture claire et modulaire
4. **Évolutivité** : Facile à étendre avec des micro-services
5. **Coût** : Hébergement statique peu coûteux

**Structure Simple** :
```
gamezz/
├── index.html              # Point d'entrée
├── style.css              # Styles globaux
├── script.js              # Point d'entrée JS
├── assets/                # Ressources statiques
│   ├── css/              # Modules CSS
│   ├── js/               # Modules JavaScript
│   └── img/              # Images
├── components/            # Composants réutilisables
└── services/             # Services métier
```

**Dépendances** :
```json
{
  "devDependencies": {
    "live-server": "^1.2.2",      // Serveur de développement
    "prettier": "^3.0.0",         // Formateur de code
    "eslint": "^8.0.0"            // Linter JavaScript
  }
}
```

## 6. AGENT CORE COMPETENCIES

### Compétences Requises (basées sur `project-development`) :

1. **Architecture de Pipeline** :
   - Design du flux de données jeu → affichage
   - Optimisation des performances de recherche
   - Gestion du cache et de la persistance

2. **Développement Assisté par Agent** :
   - Génération de code pour composants répétitifs
   - Création de templates de jeux
   - Génération de documentation technique

3. **Estimation de Coût** :
   - Optimisation des appels API (génération d'images)
   - Gestion du stockage local
   - Planification de la scalabilité

4. **Choix Technique** :
   - Évaluation des solutions de génération d'images
   - Sélection des algorithmes de recherche
   - Architecture de persistance des données

### Implémentation des Compétences :

**Skill : Image Generation Pipeline**
```javascript
// services/image-generator.js
class ImageGenerator {
  constructor() {
    this.cache = new Map();
    this.fallbackImages = this.loadFallbackImages();
  }
  
  async generateForGame(gameData) {
    // 1. Vérifier le cache
    if (this.cache.has(gameData.id)) {
      return this.cache.get(gameData.id);
    }
    
    // 2. Générer le prompt
    const prompt = this.createPrompt(gameData);
    
    // 3. Appeler le service d'IA (future implémentation)
    // Pour MVP : utiliser des images de fallback
    const imageUrl = this.getFallbackImage(gameData.genres);
    
    // 4. Mettre en cache
    this.cache.set(gameData.id, imageUrl);
    
    return imageUrl;
  }
  
  createPrompt(gameData) {
    return `Video game cover art for "${gameData.title}", 
            genre: ${gameData.genres.join(', ')}, 
            style: modern digital art, professional game cover`;
  }
  
  getFallbackImage(genres) {
    // Logique pour sélectionner une image par défaut basée sur le genre
    const genreMap = {
      'RPG': 'assets/img/fallback/rpg.jpg',
      'FPS': 'assets/img/fallback/fps.jpg',
      'Aventure': 'assets/img/fallback/adventure.jpg',
      // ...
    };
    
    return genreMap[genres[0]] || 'assets/img/fallback/default.jpg';
  }
}
```

**Skill : Search Optimization Engine**
```javascript
// services/search-engine.js
class SearchEngine {
  constructor(games) {
    this.games = games;
    this.index = this.buildIndex();
  }
  
  buildIndex() {
    // Créer un index inversé pour la recherche rapide
    const index = {
      titles: new Map(),
      genres: new Map(),
      platforms: new Map(),
      tags: new Map()
    };
    
    this.games.forEach(game => {
      // Indexation par titre
      game.title.toLowerCase().split(' ').forEach(word => {
        if (!index.titles.has(word)) index.titles.set(word, []);
        index.titles.get(word).push(game.id);
      });
      
      // Indexation par genre
      game.genres.forEach(genre => {
        const key = genre.toLowerCase();
        if (!index.genres.has(key)) index.genres.set(key, []);
        index.genres.get(key).push(game.id);
      });
      
      // Indexation similaire pour plates-formes et tags
    });
    
    return index;
  }
  
  search(query, filters = {}) {
    const startTime = performance.now();
    
    let results = new Set();
    
    // Recherche par texte
    if (query) {
      const queryWords = query.toLowerCase().split(' ');
      queryWords.forEach(word => {
        if (this.index.titles.has(word)) {
          this.index.titles.get(word).forEach(id => results.add(id));
        }
      });
    }
    
    // Application des filtres
    if (filters.genres && filters.genres.length > 0) {
      const genreResults = new Set();
      filters.genres.forEach(genre => {
        const key = genre.toLowerCase();
        if (this.index.genres.has(key)) {
          this.index.genres.get(key).forEach(id => genreResults.add(id));
        }
      });
      
      // Intersection avec les résultats existants
      if (results.size > 0) {
        results = new Set([...results].filter(id => genreResults.has(id)));
      } else {
        results = genreResults;
      }
    }
    
    // Conversion en objets complets
    const gameResults = [...results].map(id => 
      this.games.find(g => g.id === id)
    ).filter(Boolean);
    
    const searchTime = performance.now() - startTime;
    console.log(`Search completed in ${searchTime.toFixed(2)}ms`);
    
    return {
      results: gameResults,
      count: gameResults.length,
      time: searchTime
    };
  }
}
```

## 7. IMPLEMENTATION ROADMAP

### Phase 1 : Fondation (Semaine 1)
- [ ] Structure de base HTML/CSS/JS
- [ ] Système de routing SPA
- [ ] Gestion d'état global
- [ ] Composants UI de base

### Phase 2 : Core Features (Semaine 2)
- [ ] CRUD des jeux vidéo
- [ ] Moteur de recherche
- [ ] Système de filtres
- [ ] Collections utilisateur

### Phase 3 : Image Generation (Semaine 3)
- [ ] Service de génération d'images
- [ ] Cache d'images
- [ ] Fallback system
- [ ] Gallery view

### Phase 4 : Polish & Performance (Semaine 4)
- [ ] Optimisation des performances
- [ ] Tests cross-browser
- [ ] Documentation
- [ ] Déploiement

## 8. QUALITY ASSURANCE

### Tests à Implémenter :
1. **Tests Unitaires** : Fonctions de recherche, génération d'images
2. **Tests d'Intégration** : Flux utilisateur complets
3. **Tests de Performance** : Temps de chargement, recherche
4. **Tests Cross-Browser** : Compatibilité navigateurs

### Métriques de Succès :
- Temps de chargement initial < 2s
- Recherche en temps réel < 100ms
- Taux de satisfaction utilisateur > 90%
- Couverture de code > 80%

## 9. ÉVOLUTION FUTURE

### Extensions Possibles :
1. **Authentification** : Système de comptes utilisateurs
2. **API Externe** : Intégration RAWG/IGDB
3. **Mobile App** : Version PWA progressive
4. **Social Features** : Partage, commentaires, notes
5. **Import/Export** : Synchronisation avec d'autres plateformes

### Scalabilité :
- Migration vers backend Node.js/Express si nécessaire
- Base de données PostgreSQL pour données structurées
- CDN pour les images générées
- Micro-services pour fonctionnalités spécifiques

---

**STATUT** : Blueprint complet et prêt pour l'implémentation.  
**PROCHAINES ÉTAPES** : Création de la structure de fichiers et implémentation de la Phase 1.  
**VALIDATION REQUISE** : Exécuter `/check` après génération des fichiers pour vérifier la cohérence.