# SOP - Standards de Design Premium Gaming (Zentry-like)

## 📝 Contexte de la Solution
Définition des standards visuels et interactifs pour les projets de type "Showcase Gaming" de haute qualité, basés sur les améliorations apportées au projet `devgame__react_native`.

## 🛠️ Architecture Visuelle
- **Typographie Dominante** : Utilisation de polices sans-serif massives (ex: `Space Grotesk`) avec un `font-weight: 900` et un `line-height` réduit (0.85 - 0.9) pour les titres Hero.
- **Glassmorphism Avancé** : Combinaison de `backdrop-filter: blur(15px)`, de fonds semi-transparents (`rgba(255, 255, 255, 0.05)`) et de bordures fines subtiles pour les éléments de navigation et les boutons.
- **Grilles Dynamiques** : Layouts de type "Masonry" ou asymétriques utilisant CSS Grid pour rompre la monotonie des structures en colonnes.

## 🚀 Patterns d'Animation (Scroll-Triggered)
1. **Auto-Blur** : Flou gaussien progressif et fondu (opacity) qui se dissipe lorsque l'élément entre dans le viewport.
2. **Auto-Take-Full** : Mise à l'échelle (scale) d'un conteneur d'image ou vidéo passant de 0.8/0.9 à 1.0 lors du scroll pour créer un effet d'immersion.
3. **Animated Gradients** : Utilisation de `background-clip: text` avec des animations de translation sur des gradients lineaires pour donner de la vie aux titres statiques.

## 💡 Solutions d'Interactivité
- **Orchestration Vidéo** : Logique JavaScript permettant de changer la source (`src`) des vidéos de fond avec des effets de transition (fade-out/fade-in) pour dynamiser la navigation.
- **Isolated Controllers** : Utilisation de composants JS légers (`header.js`, `hero-section.js`) chargés dynamiquement pour faciliter la maintenance sans framework lourd.

## 📈 Impact
Transforme un site statique en une expérience cinématique immersive, augmentant significativement la perception de valeur et la qualité "pro" du livrable final.

[ID: SOP_015_PREMIUM_GAMING_UI_STANDARDS]
