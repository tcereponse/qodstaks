# SOP - Patterns de Layout Avancés (Masonry & Organic Clip-path)

## 📝 Contexte de la Solution
Documentation des techniques de mise en page complexes utilisées pour la Phase 5 de `devgame__react_native` afin de rompre avec les structures de grilles traditionnelles et créer un impact visuel "Premium".

## 🛠️ Pattern 1 : Masonry Grid (CSS Grid)
Utilisé pour la section **Features** pour afficher des cartes de tailles différentes de manière harmonieuse.
- **Logique** : Utilisation de `grid-template-columns` avec `repeat(4, 1fr)` et des classes utilitaires (`.large`, `.medium`) utilisant `grid-column: span X` et `grid-row: span Y`.
- **Interactivité** : Effets de survol (hover) avec `transform: translateY(-5px)` et changement de fond pour accentuer la profondeur.

## 🚀 Pattern 2 : Organic Clip-path Layout
Utilisé pour la section **Contact** pour donner un aspect "liquide" ou "futuriste" aux images sans charger des fichiers transparents lourds.
- **Technique** : Application de la propriété `clip-path` avec des polygones complexes.
- **Exemple** : 
  ```css
  clip-path: polygon(30% 0%, 70% 0%, 100% 30%, 100% 70%, 70% 100%, 30% 100%, 0% 70%, 0% 30%);
  ```
- **Avantage** : Permet d'encapsuler des images standards (JPG/PNG) dans des formes géométriques uniques tout en conservant les performances.

## 📈 Impact
Ces patterns permettent de sortir des sentiers battus du web design standard et d'élever le projet au rang de "Portfolio Showcase" haute performance.

[ID: SOP_017_ADVANCED_LAYOUT_PATTERNS]
